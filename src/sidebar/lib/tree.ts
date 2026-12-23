import type { TagHit } from '@/shared/groups';
import {
  arrangeHits,
  countPages,
  folderMatches,
  foldName,
  insideFolders,
  linkRank,
  parseQuery,
  type LinkHit,
} from '@/shared/search';
import type { BookmarkFolder, BookmarkLink, BookmarkNode } from '@/shared/types';

export interface TreeIndex {
  byId: Map<string, BookmarkNode>;
  parentOf: Map<string, string | null>;
}

export function buildIndex(roots: BookmarkNode[]): TreeIndex {
  const byId = new Map<string, BookmarkNode>();
  const parentOf = new Map<string, string | null>();

  const walk = (nodes: BookmarkNode[], parentId: string | null): void => {
    for (const node of nodes) {
      byId.set(node.id, node);
      parentOf.set(node.id, parentId);
      if (node.kind === 'folder') {
        walk(node.children, node.id);
      }
    }
  };

  walk(roots, null);
  return { byId, parentOf };
}

/** 能不能刪、刪之前要不要問。Firefox 的永久資料夾（最上層那幾個）刪不掉，回 null */
export function deleteTargetOf(
  index: TreeIndex,
  id: string,
): { id: string; title: string; filled: boolean } | null {
  const node = index.byId.get(id);
  return node === undefined || (index.parentOf.get(id) ?? null) === null
    ? null
    : { id, title: node.title, filled: node.kind === 'folder' && node.children.length > 0 };
}

/** 從根到指定資料夾的路徑，用於麵包屑。 */
export function pathTo(index: TreeIndex, folderId: string): BookmarkFolder[] {
  const path: BookmarkFolder[] = [];
  let cursor: string | null = folderId;

  while (cursor !== null) {
    const node = index.byId.get(cursor);
    if (node === undefined) {
      break;
    }
    if (node.kind === 'folder') {
      path.unshift(node);
    }
    cursor = index.parentOf.get(cursor) ?? null;
  }

  return path;
}

/**
 * 搜尋結果的上限。
 *
 * 上限原本是 300，理由是「沒有上限會一次渲染數千列而卡頓」。**清單改成虛擬
 * 滾動之後那個理由消失了** —— 渲染量只跟視窗大小有關，與結果筆數無關
 * （實測 3000 筆從約 220 毫秒降到 8 毫秒）。
 *
 * 仍然留一個上限，但它現在的用途不同：搜尋走的是整棵樹，命中數是使用者輸入
 * 決定的，一個字元可能命中全部書籤。上限只是不讓結果陣列無界成長，
 * 順便保住「已達顯示上限」那句提示。五千筆遠超過任何人會捲完的量。
 */
const SEARCH_LIMIT = 5000;

export interface SearchOutcome {
  /** 命中的資料夾在前（找資料夾通常就是要進去），書籤在後：標題就湊齊的先，再來是靠網址的 */
  nodes: BookmarkNode[];
  truncated: boolean;
}

/** 每個網址收了幾次。整棵樹算一次就記住（樹重讀時根陣列會換新） */
const pagesIn = new WeakMap<readonly BookmarkNode[], Map<string, number>>();

function pageCounts(roots: BookmarkNode[]): Map<string, number> {
  const cached = pagesIn.get(roots);
  if (cached !== undefined) {
    return cached;
  }
  const links: BookmarkLink[] = [];
  const walk = (nodes: BookmarkNode[]): void => {
    for (const node of nodes) {
      if (node.kind === 'link') {
        links.push(node);
      } else {
        walk(node.children);
      }
    }
  };
  walk(roots);
  const counts = countPages(links);
  pagesIn.set(roots, counts);
  return counts;
}

/**
 * 全樹搜尋。忽略目前所在的資料夾。語法見 `shared/search.ts`。
 *
 * `#名稱`：`hits`（名稱相符的群組）的成員，跨資料夾。群組資料在背景頁，由呼叫端先問好
 * （`useTagSearch`）；還沒問到時傳 null，結果是空的。
 */
export function searchTree(
  roots: BookmarkNode[],
  raw: string,
  hits: readonly TagHit[] | null = null,
): SearchOutcome {
  const query = parseQuery(raw);
  if (query === null) {
    return { nodes: [], truncated: false };
  }
  const tagged = new Set(hits?.flatMap((hit) => hit.members));
  const folders: BookmarkNode[] = [];
  const links: LinkHit<BookmarkLink>[] = [];

  const walk = (nodes: BookmarkNode[], ancestors: readonly string[]): void => {
    const inside = insideFolders(query, ancestors);
    for (const node of nodes) {
      if (node.kind === 'folder') {
        const name = foldName(node, node.title);
        if (query.tag === null && inside && folderMatches(query, name)) {
          folders.push(node);
        }
        walk(node.children, query.folders.length === 0 ? ancestors : [...ancestors, name]);
        continue;
      }
      if (query.tag !== null) {
        if (tagged.has(node.id)) {
          links.push({ item: node, link: node, addedAt: node.dateAdded, rank: 0 });
        }
        continue;
      }
      const rank = inside ? linkRank(query, node) : null;
      if (rank !== null) {
        links.push({ item: node, link: node, addedAt: node.dateAdded, rank });
      }
    }
  };

  walk(roots, []);
  const nodes = [...folders, ...arrangeHits(query, links, query.duplicate ? pageCounts(roots) : new Map())];
  return { nodes: nodes.slice(0, SEARCH_LIMIT), truncated: nodes.length > SEARCH_LIMIT };
}

/*
 * 算過的子樹記下來。
 *
 * 資料夾列上的「N 個書籤」會遞迴整棵子樹，而它在**每一次重繪**都重算一遍 ——
 * 一個裝了幾千筆的資料夾，光是捲動就會反覆走完整棵樹。
 *
 * 用 WeakMap 以 children 陣列本身當鍵，而不是自己維護一份索引：
 * 書籤樹每次重讀都是整棵重建（`bookmark-tree.ts` 全程 `map`，沒有原地修改），
 * 所以陣列的識別本身就是「這份資料有沒有變」的正確判準，不會有失效的問題，
 * 也不必把一個計數表從 App 一路傳到每一列。
 */
const counted = new WeakMap<readonly BookmarkNode[], number>();

export function countLinks(nodes: BookmarkNode[]): number {
  const cached = counted.get(nodes);
  if (cached !== undefined) {
    return cached;
  }
  const total = nodes.reduce(
    (sum, node) => sum + (node.kind === 'link' ? 1 : countLinks(node.children)),
    0,
  );
  counted.set(nodes, total);
  return total;
}
