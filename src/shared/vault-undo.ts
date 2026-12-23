import type { PrivateBookmark, PrivateFolder, VaultPayload } from './types';
import {
  folderColumns,
  folderOrder,
  vaultGroupEntry,
  vaultGroupOf,
  withFolderColumns,
  withFolderOrder,
  withGroup,
  withGroupOf,
  type VaultLayout,
} from './vault-layout';

export interface RemovedGroup {
  folderId: string | null;
  name: string;
  color: number;
  pinned?: true;
}

/**
 * 隱私空間的刪除與復原。純函式：不碰 storage、不碰加密，由 `background/vault.ts` 在鎖裡呼叫。
 *
 * **復原是用新的 id 重建，不是把墓碑拿掉。** 跨裝置合併的規則是「墓碑永遠贏」
 * （`vault-merge.ts` 第 3 條）：刪除可能在按下「復原」之前就同步出去了，拿掉本機的墓碑，
 * 下一次合併照樣把它刪掉 —— 使用者看到的是「復原了，過一會兒又不見」。
 *
 * 刪除資料夾時內容移到上一層（不一起刪），所以復原還要把那些內容搬回來。
 */
export interface RemovedFromVault {
  bookmarks: PrivateBookmark[];
  folders: PrivateFolder[];
  /** 因為資料夾被刪而移到上層的：原本在哪個資料夾、被移到哪裡 */
  lifted: { id: string; from: string; to: string | null }[];
  /** 刪除前受影響的資料夾排過的順序。沒排過的不記：復原時照預設排序就會回到原位 */
  orders: { folderId: string | null; ids: string[] }[];
  columns: { folderId: string; columns: number }[];
  /** 記錄 id → 群組 id */
  memberOf: [string, string][];
  groups: [string, RemovedGroup][];
}

function isAlive(item: { deleted?: true }): boolean {
  return item.deleted !== true;
}

/** 標記刪除（直接改 `payload`），回傳復原需要的東西。沒有任何一筆找得到時回 null */
export function removeFromVault(
  payload: VaultPayload,
  layout: VaultLayout,
  ids: readonly string[],
  now: number,
): RemovedFromVault | null {
  const wanted = new Set(ids);
  const bookmarks = payload.bookmarks.filter((record) => isAlive(record) && wanted.has(record.id));
  const folders = payload.folders.filter((folder) => isAlive(folder) && wanted.has(folder.id));
  if (bookmarks.length + folders.length === 0) {
    return null;
  }
  const gone = new Map(folders.map((folder) => [folder.id, folder]));
  /** 往上找第一個還在的資料夾 */
  const survivor = (folderId: string | null): string | null => {
    let cursor = folderId;
    for (let depth = 0; cursor !== null && gone.has(cursor); depth += 1) {
      if (depth > 32) {
        return null;
      }
      cursor = gone.get(cursor)?.parentId ?? null;
    }
    return cursor;
  };

  const groupOf = vaultGroupOf(layout);
  const parents = new Set<string | null>([
    ...bookmarks.map((record) => record.folderId),
    ...folders.flatMap((folder) => [folder.id, folder.parentId]),
  ]);
  const groups = new Map<string, RemovedGroup>();
  const noteGroup = (groupId: string): void => {
    const entry = vaultGroupEntry(layout, groupId);
    if (entry !== null) {
      const { folderId, name, color, pinned } = entry;
      groups.set(groupId, { folderId, name, color, ...(pinned === true ? { pinned } : {}) });
    }
  };
  const memberOf = bookmarks.flatMap((record): [string, string][] => {
    const groupId = groupOf(record.id);
    if (groupId === null) {
      return [];
    }
    noteGroup(groupId);
    return [[record.id, groupId]];
  });
  for (const [groupId] of Object.entries(layout.sections.groups ?? {})) {
    const owner = vaultGroupEntry(layout, groupId)?.folderId;
    if (owner !== undefined && owner !== null && gone.has(owner)) {
      noteGroup(groupId);
    }
  }

  const removed: RemovedFromVault = {
    bookmarks: bookmarks.map((record) => ({ ...record })),
    folders: folders.map((folder) => ({ ...folder })),
    lifted: [],
    orders: [...parents].flatMap((folderId) => {
      const order = folderOrder(layout, folderId);
      return order === null ? [] : [{ folderId, ids: [...order] }];
    }),
    columns: folders.flatMap((folder) => {
      const columns = folderColumns(layout, folder.id);
      return columns === null ? [] : [{ folderId: folder.id, columns }];
    }),
    memberOf,
    groups: [...groups],
  };

  for (const record of payload.bookmarks) {
    if (isAlive(record) && !wanted.has(record.id) && record.folderId !== null && gone.has(record.folderId)) {
      const to = survivor(record.folderId);
      removed.lifted.push({ id: record.id, from: record.folderId, to });
      record.folderId = to;
      record.updatedAt = now;
    }
  }
  for (const folder of payload.folders) {
    if (isAlive(folder) && !wanted.has(folder.id) && folder.parentId !== null && gone.has(folder.parentId)) {
      const to = survivor(folder.parentId);
      removed.lifted.push({ id: folder.id, from: folder.parentId, to });
      folder.parentId = to;
      folder.updatedAt = now;
    }
  }
  for (const item of [...bookmarks, ...folders]) {
    item.deleted = true;
    item.updatedAt = now;
  }
  return removed;
}

/**
 * 放回去（直接改 `payload`，回傳新的版面與「舊 id → 新 id」）。
 *
 * 刪除之後到復原之前別的東西可能變了：上層資料夾也被刪了就放到最上層；被移出去的內容若已經
 * 又被搬到別處，就尊重後來的那次搬動，不搬回來。
 */
export function restoreToVault(
  payload: VaultPayload,
  layout: VaultLayout,
  removed: RemovedFromVault,
  newId: () => string,
  now: number,
): { layout: VaultLayout; ids: Map<string, string> } {
  const ids = new Map([...removed.folders, ...removed.bookmarks].map((item) => [item.id, newId()]));
  const mapped = (id: string): string => ids.get(id) ?? id;
  const live = new Set(payload.folders.filter(isAlive).map((folder) => folder.id));
  const home = (folderId: string | null): string | null =>
    folderId === null ? null : (ids.get(folderId) ?? (live.has(folderId) ? folderId : null));

  for (const { deleted: _deleted, ...folder } of removed.folders) {
    payload.folders.push({ ...folder, id: mapped(folder.id), parentId: home(folder.parentId), updatedAt: now });
  }
  for (const { deleted: _deleted, ...record } of removed.bookmarks) {
    payload.bookmarks.push({ ...record, id: mapped(record.id), folderId: home(record.folderId), updatedAt: now });
  }
  for (const { id, from, to } of removed.lifted) {
    const record = payload.bookmarks.find((item) => item.id === id && isAlive(item));
    if (record !== undefined && record.folderId === to) {
      record.folderId = mapped(from);
      record.updatedAt = now;
    }
    const folder = payload.folders.find((item) => item.id === id && isAlive(item));
    if (folder !== undefined && folder.parentId === to) {
      folder.parentId = mapped(from);
      folder.updatedAt = now;
    }
  }

  let next = layout;
  for (const [groupId, entry] of removed.groups) {
    const folderId = home(entry.folderId);
    const current = vaultGroupEntry(next, groupId);
    // 群組還在原處就不動它：這段時間可能改過名字或顏色
    if (current === null || current.folderId !== folderId) {
      next = withGroup(next, groupId, { ...entry, folderId }, now);
    }
  }
  for (const [id, groupId] of removed.memberOf) {
    next = withGroupOf(next, [mapped(id)], groupId, now);
  }
  for (const { folderId, columns } of removed.columns) {
    next = withFolderColumns(next, mapped(folderId), columns, now);
  }
  for (const { folderId, ids: before } of removed.orders) {
    const target = home(folderId);
    if (folderId !== null && target === null) {
      continue;
    }
    const here = [
      ...payload.folders.filter((folder) => isAlive(folder) && folder.parentId === target),
      ...payload.bookmarks.filter((record) => isAlive(record) && record.folderId === target),
    ].map((item) => item.id);
    const order = before.map(mapped);
    const known = new Set(order);
    next = withFolderOrder(next, target, [...order, ...here.filter((id) => !known.has(id))], new Set(here), now);
  }
  return { layout: next, ids };
}
