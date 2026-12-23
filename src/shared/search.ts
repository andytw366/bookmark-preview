import { tagQuery } from './groups';
import { hostnameOf, normalizeUrl } from './url';

/**
 * 搜尋字的語法與比對，書籤與隱私空間共用一份 —— 兩邊各寫一份的話，同一句話在兩邊會找到
 * 不一樣的東西。
 *
 * - 空白隔開的每個字都要出現（標題或網址都算）；`"整段"` 用引號包起來就當成一個字
 * - `-字`：不要出現
 * - `site:github.com`：主機名稱是它、或它的子網域
 * - `in:食譜`：放在名稱含有這個字的資料夾裡（隔幾層都算）
 * - `is:duplicate`：同一個網址收了兩次以上；`is:recent`：30 天內加入的，新的在前
 * - `#名稱`：群組成員（見 `tagQuery`），整句都是名稱，不與上面的混用
 *
 * 比對前兩邊都先 `foldText`：不分大小寫，也不分全形半形（注音、日文輸入法很容易打出全形英數）。
 *
 * 純函式，不碰 storage 也不碰 DOM。隱私空間的搜尋字只在畫面那一側的記憶體裡用。
 */
export interface SearchQuery {
  /** `#名稱` 的名稱；不是 tag 搜尋就是 null（這時其餘欄位才有意義） */
  tag: string | null;
  terms: string[];
  not: string[];
  sites: string[];
  folders: string[];
  duplicate: boolean;
  recent: boolean;
}

export const RECENT_DAYS = 30;
export const RECENT_QUERY = 'is:recent';
export const DUPLICATE_QUERY = 'is:duplicate';

export function foldText(text: string): string {
  // 純 ASCII 正規化後不會變；網址幾乎都是，省下這一步第一次搜尋才不會頓
  return (/^[\x20-\x7e]*$/u.test(text) ? text : text.normalize('NFKC')).toLowerCase();
}

/** 一個字：前面可以有 `-` 與 `site:` 這類前綴，值可以用引號包起來（引號沒打完也算） */
const TOKEN = /(-?)(?:(site|in|is):)?(?:"([^"]*)"?|(\S+))/giu;

/** 空白的搜尋字回 null */
export function parseQuery(raw: string): SearchQuery | null {
  const query: SearchQuery = {
    tag: tagQuery(raw),
    terms: [],
    not: [],
    sites: [],
    folders: [],
    duplicate: false,
    recent: false,
  };
  if (query.tag !== null) {
    return query;
  }
  const text = raw.trim();
  if (text === '') {
    return null;
  }
  for (const [whole, minus, prefix, quoted, bare] of text.matchAll(TOKEN)) {
    const value = foldText(quoted ?? bare ?? '').trim();
    if (value === '') {
      continue;
    }
    const key = prefix?.toLowerCase();
    if (minus === '-') {
      // 排除只支援一般的字；`-site:x` 照字面找不到任何東西，等於沒作用
      query.not.push(key === undefined ? value : `${key}:${value}`);
    } else if (key === 'site') {
      query.sites.push(value.replace(/^(?:https?:\/\/)?(?:www\.)?/u, '').replace(/\/.*$/u, ''));
    } else if (key === 'in') {
      query.folders.push(value);
    } else if (key === 'is' && /^dup/u.test(value)) {
      query.duplicate = true;
    } else if (key === 'is' && /^(?:recent|new)/u.test(value)) {
      query.recent = true;
    } else {
      // 認不得的 `is:什麼` 照字面找
      query.terms.push(key === undefined ? value : foldText(whole));
    }
  }
  // 只打了引號之類：照原字找，不要變成「什麼都符合」
  if (!hasCondition(query)) {
    query.terms.push(foldText(text));
  }
  return query;
}

function hasCondition(query: SearchQuery): boolean {
  return (
    query.terms.length + query.not.length + query.sites.length + query.folders.length > 0 ||
    query.duplicate ||
    query.recent
  );
}

/** 只找書籤的條件：有任何一個時，資料夾不列進結果 */
export function linksOnly(query: SearchQuery): boolean {
  return query.sites.length > 0 || query.duplicate || query.recent;
}

interface Folded {
  title: string;
  url: string;
}

/*
 * 折過的文字記在節點身上：每打一個字都要掃過全部書籤，重複 `normalize` 是那一趟裡最貴的部分。
 * 用 WeakMap：樹重讀時節點整批換新，舊的自己消失。解析網址更貴，而且只有 `site:` 與找重複
 * 用得到，所以另外記、用到才算 —— 放在一起的話，幾千筆的第一個字就會頓一下。
 */
const foldedLinks = new WeakMap<object, Folded>();
const foldedNames = new WeakMap<object, string>();
const pages = new WeakMap<object, string>();

export interface SearchableLink {
  title: string;
  url: string;
}

export function foldLink(link: SearchableLink): Folded {
  const cached = foldedLinks.get(link);
  if (cached !== undefined) {
    return cached;
  }
  const folded = { title: foldText(link.title), url: foldText(link.url) };
  foldedLinks.set(link, folded);
  return folded;
}

/** 「同一個網址」的判準，與縮圖的鍵同一套 */
function pageOf(link: SearchableLink): string {
  const cached = pages.get(link);
  if (cached !== undefined) {
    return cached;
  }
  const page = normalizeUrl(link.url);
  pages.set(link, page);
  return page;
}

function onSites(link: SearchableLink, sites: readonly string[]): boolean {
  if (sites.length === 0) {
    return true;
  }
  const host = hostnameOf(link.url).toLowerCase();
  return sites.every((site) => host === site || host.endsWith(`.${site}`));
}

export function foldName(owner: object, name: string): string {
  const cached = foldedNames.get(owner);
  if (cached !== undefined) {
    return cached;
  }
  const folded = foldText(name);
  foldedNames.set(owner, folded);
  return folded;
}

/** 資料夾名稱合不合一般的字（`in:` 由呼叫端用 `insideFolders` 看它的上層） */
export function folderMatches(query: SearchQuery, foldedName: string): boolean {
  return (
    !linksOnly(query) &&
    query.terms.length > 0 &&
    query.terms.every((term) => foldedName.includes(term)) &&
    !query.not.some((term) => foldedName.includes(term))
  );
}

/** `in:` 的每一個名稱，都有某一層上層資料夾符合 */
export function insideFolders(query: SearchQuery, ancestors: readonly string[]): boolean {
  return query.folders.every((name) => ancestors.some((ancestor) => ancestor.includes(name)));
}

/** 命中的程度：標題就湊齊了每個字的排前面，要靠網址才湊齊的排後面。不合回 null */
export function linkRank(query: SearchQuery, link: SearchableLink): 0 | 1 | null {
  const { title, url } = foldLink(link);
  if (!onSites(link, query.sites)) {
    return null;
  }
  if (query.not.some((term) => title.includes(term) || url.includes(term))) {
    return null;
  }
  let rank: 0 | 1 = 0;
  for (const term of query.terms) {
    if (!title.includes(term)) {
      if (!url.includes(term)) {
        return null;
      }
      rank = 1;
    }
  }
  return rank;
}

export interface LinkHit<T> {
  item: T;
  link: SearchableLink;
  addedAt: number | null;
  rank: 0 | 1;
}

/**
 * 命中的書籤排成要顯示的順序，並套用要看過全部才知道的條件（重複、最近）。
 *
 * `counts` 是**整個空間**每個網址收了幾次，不是命中的那些 —— `is:duplicate in:工作` 要找得到
 * 「另一份放在別的資料夾」的重複。
 */
export function arrangeHits<T>(
  query: SearchQuery,
  hits: readonly LinkHit<T>[],
  counts: ReadonlyMap<string, number>,
  now: number = Date.now(),
): T[] {
  let list = [...hits];
  if (query.duplicate) {
    list = list.filter((hit) => (counts.get(pageOf(hit.link)) ?? 0) > 1);
  }
  if (query.recent) {
    const since = now - RECENT_DAYS * 86_400_000;
    list = list
      .filter((hit) => hit.addedAt !== null && hit.addedAt >= since)
      .sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0));
  } else if (!query.duplicate) {
    list.sort((a, b) => a.rank - b.rank);
  }
  if (query.duplicate) {
    // 同一個網址的排在一起，才看得出是哪幾個重複
    const first = new Map<string, number>();
    list.forEach((hit, index) => {
      const page = pageOf(hit.link);
      if (!first.has(page)) {
        first.set(page, index);
      }
    });
    list.sort((a, b) => (first.get(pageOf(a.link)) ?? 0) - (first.get(pageOf(b.link)) ?? 0));
  }
  return list.map((hit) => hit.item);
}

export function countPages(links: Iterable<SearchableLink>): Map<string, number> {
  const out = new Map<string, number>();
  for (const link of links) {
    const page = pageOf(link);
    out.set(page, (out.get(page) ?? 0) + 1);
  }
  return out;
}

/**
 * `text` 裡要標出來的範圍（原字串的索引，已合併重疊）。
 *
 * 折過的字與原字長度可能不同（全形、合字），所以一個字元一個字元折並記下它來自哪裡。
 */
export function highlightRanges(text: string, raw: string): [number, number][] {
  const query = parseQuery(raw);
  if (query === null || query.tag !== null || query.terms.length === 0) {
    return [];
  }
  let folded = '';
  const from: number[] = [];
  const to: number[] = [];
  let at = 0;
  for (const char of text) {
    const piece = foldText(char);
    for (let i = 0; i < piece.length; i += 1) {
      from.push(at);
      to.push(at + char.length);
    }
    folded += piece;
    at += char.length;
  }
  const found: [number, number][] = [];
  for (const term of query.terms) {
    // 每個字只標第一個位置：這裡是幫眼睛找到在哪裡，不必每個都標
    const start = folded.indexOf(term);
    const begin = from[start];
    const end = to[start + term.length - 1];
    if (start !== -1 && begin !== undefined && end !== undefined) {
      found.push([begin, end]);
    }
  }
  found.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of found) {
    const last = merged.at(-1);
    if (last !== undefined && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push(range);
    }
  }
  return merged;
}
