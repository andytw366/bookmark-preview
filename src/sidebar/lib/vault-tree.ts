import { tagMatches, tagQuery, type TagHit } from '@/shared/groups';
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
import type { PrivateBookmark, PrivateFolder } from '@/shared/types';
import {
  vaultChildren,
  vaultGroupEntry,
  vaultGroupOf,
  type VaultChild,
  type VaultLayout,
} from '@/shared/vault-layout';
import type { CrumbPath } from '../components/Breadcrumb';

/**
 * 從資料夾往上走到根，組出麵包屑要的路徑。
 *
 * 隱私空間的資料夾是自己一套（`PrivateFolder`，靠 `parentId` 串起來），
 * 不能用一般書籤的 `pathTo` —— 那個吃的是已經建好的樹索引。
 */
export function vaultPathTo(folders: PrivateFolder[], folderId: string | null): CrumbPath[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const path: CrumbPath[] = [];
  let cursor = folderId;
  // 有上限是為了防資料損毀造成的環狀 parentId 讓 UI 卡死
  for (let depth = 0; cursor !== null && depth < 32; depth += 1) {
    const folder = byId.get(cursor);
    if (folder === undefined) {
      break;
    }
    path.unshift({ id: folder.id, title: folder.name });
    cursor = folder.parentId;
  }
  return path;
}

/**
 * 隱私空間的搜尋，語法與排序和書籤那邊（`searchTree`）是同一份（`shared/search.ts`）；
 * `#名稱` 找名稱相符的群組成員（跨資料夾）。
 *
 * 全在記憶體裡做（解開的資料本來就在畫面這邊），搜尋字不送去任何地方。
 * 結果照資料夾由上往下走（每個資料夾照它的版面順序），同一個群組的成員因此排在一起。
 */
export function searchVault<F extends PrivateFolder, B extends PrivateBookmark>(
  folders: readonly F[],
  bookmarks: readonly B[],
  layout: VaultLayout,
  raw: string,
): VaultChild<F, B>[] {
  const query = parseQuery(raw);
  if (query === null) {
    return [];
  }
  const { tag } = query;
  const groupOf = vaultGroupOf(layout);
  /** 記錄所在的群組合不合：群組還在、在同一個資料夾、名稱相符 */
  const tagged = (record: B): boolean => {
    const groupId = groupOf(record.id);
    const entry = groupId === null ? null : vaultGroupEntry(layout, groupId);
    return entry !== null && tag !== null && entry.folderId === record.folderId && tagMatches(entry.name, tag);
  };
  const hits: LinkHit<VaultChild<F, B>>[] = [];
  const folderHits: VaultChild<F, B>[] = [];
  const seen = new Set<string | null>();
  const walk = (folderId: string | null, depth: number, ancestors: readonly string[]): void => {
    // 環狀 parentId（資料損毀）不要讓它無窮遞迴
    if (seen.has(folderId) || depth > 32) {
      return;
    }
    seen.add(folderId);
    const inside = insideFolders(query, ancestors);
    for (const child of vaultChildren(folders, bookmarks, folderId, layout)) {
      if (child.kind === 'folder') {
        const name = foldName(child.folder, child.folder.name);
        if (tag === null && inside && folderMatches(query, name)) {
          folderHits.push(child);
        }
        walk(child.folder.id, depth + 1, [...ancestors, name]);
        continue;
      }
      const { record } = child;
      const rank = tag !== null ? (tagged(record) ? 0 : null) : inside ? linkRank(query, record) : null;
      if (rank !== null) {
        hits.push({ item: child, link: record, addedAt: record.createdAt, rank });
      }
    }
  };
  walk(null, 0, []);
  return [...folderHits, ...arrangeHits(query, hits, query.duplicate ? countPages(bookmarks) : new Map())];
}

/** `#名稱` 搜尋找到的群組（搜尋結果裡照樣畫出來）。不是 tag 搜尋回空陣列 */
export function vaultTagHits(bookmarks: readonly PrivateBookmark[], layout: VaultLayout, query: string): TagHit[] {
  const tag = tagQuery(query);
  if (tag === null) {
    return [];
  }
  const groupOf = vaultGroupOf(layout);
  return Object.keys(layout.sections.groups ?? {}).flatMap((id) => {
    const entry = vaultGroupEntry(layout, id);
    if (entry === null || !tagMatches(entry.name, tag)) {
      return [];
    }
    return [
      {
        folderId: entry.folderId,
        group: { id, name: entry.name, color: entry.color, ...(entry.pinned === true ? { pinned: true } : {}) },
        members: bookmarks
          .filter((record) => record.folderId === entry.folderId && groupOf(record.id) === id)
          .map((record) => record.id),
      },
    ];
  });
}

/** 刪除要用的那幾個欄位（與書籤那邊的 `deleteTargetOf` 對應）。找不到回 null */
export function vaultDeleteTarget(
  folders: readonly PrivateFolder[],
  bookmarks: readonly PrivateBookmark[],
  id: string,
): { id: string; title: string; filled: boolean } | null {
  const folder = folders.find((candidate) => candidate.id === id);
  if (folder !== undefined) {
    const filled =
      folders.some((candidate) => candidate.parentId === id) || bookmarks.some((record) => record.folderId === id);
    return { id, title: folder.name, filled };
  }
  const record = bookmarks.find((candidate) => candidate.id === id);
  return record === undefined ? null : { id, title: record.title, filled: false };
}
