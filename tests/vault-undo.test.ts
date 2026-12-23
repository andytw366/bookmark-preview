import { beforeEach, describe, expect, it } from 'vitest';
import type { PrivateBookmark, PrivateFolder, VaultPayload } from '@/shared/types';
import {
  emptyLayout,
  folderColumns,
  vaultChildren,
  vaultGroupEntry,
  vaultGroupOf,
  withFolderColumns,
  withFolderOrder,
  withGroup,
  withGroupOf,
  type VaultLayout,
} from '@/shared/vault-layout';
import { mergeVaults } from '@/shared/vault-merge';
import { removeFromVault, restoreToVault, type RemovedFromVault } from '@/shared/vault-undo';

const record = (id: string, folderId: string | null, createdAt = 1): PrivateBookmark => ({
  id,
  url: `https://${id}.example/`,
  title: id,
  folderId,
  createdAt,
  updatedAt: 1,
});
const folder = (id: string, parentId: string | null): PrivateFolder => ({ id, name: id, parentId, updatedAt: 1 });

let payload: VaultPayload;
let layout: VaultLayout;
let serial: number;
const newId = (): string => `new${String((serial += 1))}`;

/** 名稱在復原後不變，用它比對「看起來一不一樣」 */
function shown(folderName: string | null, from: VaultLayout = layout): string[] {
  const folders = payload.folders.filter((item) => item.deleted !== true);
  const bookmarks = payload.bookmarks.filter((item) => item.deleted !== true).sort((a, b) => b.createdAt - a.createdAt);
  const at = folderName === null ? null : (folders.find((item) => item.name === folderName)?.id ?? 'missing');
  return vaultChildren(folders, bookmarks, at, from).map((child) =>
    child.kind === 'folder' ? child.folder.name : child.record.title,
  );
}

function remove(...ids: string[]): RemovedFromVault {
  const removed = removeFromVault(payload, layout, ids, 10);
  if (removed === null) {
    throw new Error('nothing removed');
  }
  return removed;
}

beforeEach(() => {
  serial = 0;
  payload = {
    version: 1,
    folders: [folder('F', null), folder('G', 'F')],
    bookmarks: [record('a', null, 3), record('b', null, 2), record('c', null, 1), record('x', 'F', 2), record('y', 'F', 1), record('z', 'G')],
  };
  layout = withFolderOrder(emptyLayout(), null, ['c', 'F', 'a', 'b'], new Set(['a', 'b', 'c', 'F']), 1);
});

describe('刪除與復原', () => {
  it('書籤回到原本的位置，加入時間不變', () => {
    const removed = remove('a');
    expect(shown(null)).toEqual(['c', 'F', 'b']);
    ({ layout } = restoreToVault(payload, layout, removed, newId, 20));
    expect(shown(null)).toEqual(['c', 'F', 'a', 'b']);
    expect(payload.bookmarks.find((item) => item.id === 'new1')?.createdAt).toBe(3);
  });

  it('復原之後與「已經收到刪除」的雲端合併，不會又被刪掉', () => {
    const removed = remove('a');
    const remote = structuredClone(payload);
    restoreToVault(payload, layout, removed, newId, 20);
    const merged = mergeVaults(payload, remote).payload;
    expect(merged.bookmarks.filter((item) => item.deleted !== true).map((item) => item.title)).toContain('a');
  });

  it('刪資料夾：內容移到上一層；復原時搬回去，子資料夾也是', () => {
    const removed = remove('F');
    expect(shown(null).sort()).toEqual(['G', 'a', 'b', 'c', 'x', 'y']);
    ({ layout } = restoreToVault(payload, layout, removed, newId, 20));
    expect(shown(null)).toEqual(['c', 'F', 'a', 'b']);
    expect(shown('F')).toEqual(['G', 'x', 'y']);
    expect(shown('G')).toEqual(['z']);
  });

  it('同一批裡有資料夾、它的子資料夾與裡面的書籤', () => {
    const removed = remove('F', 'G', 'x');
    expect(shown(null).sort()).toEqual(['a', 'b', 'c', 'y', 'z']);
    ({ layout } = restoreToVault(payload, layout, removed, newId, 20));
    expect(shown('F')).toEqual(['G', 'x', 'y']);
    expect(shown('G')).toEqual(['z']);
  });

  it('復原前又被搬走的內容留在後來搬去的地方', () => {
    const removed = remove('G');
    const z = payload.bookmarks.find((item) => item.id === 'z');
    if (z !== undefined) {
      z.folderId = null;
    }
    ({ layout } = restoreToVault(payload, layout, removed, newId, 20));
    expect(shown('G')).toEqual([]);
    expect(shown(null)).toContain('z');
  });

  it('上層資料夾在這段時間也被刪了：放到最上層，不會變成看不見', () => {
    const removed = remove('z');
    remove('G');
    ({ layout } = restoreToVault(payload, layout, removed, newId, 20));
    expect(shown(null)).toContain('z');
  });

  it('群組成員資格與欄數一起回來', () => {
    layout = withFolderColumns(withGroupOf(withGroup(layout, 'g', { folderId: 'F', name: 'Trip', color: 2 }, 1), ['x', 'y'], 'g', 1), 'F', 5, 1);
    const removed = remove('F', 'x', 'y');
    // 這段時間群組因為沒有成員而被清掉
    layout = withGroup(layout, 'g', { folderId: 'F', name: 'Trip', color: 2, deleted: true }, 15);
    const restored = restoreToVault(payload, layout, removed, newId, 20);
    const at = restored.ids.get('F') ?? '';
    expect(vaultGroupEntry(restored.layout, 'g')).toMatchObject({ folderId: at, name: 'Trip', color: 2 });
    expect(vaultGroupOf(restored.layout)(restored.ids.get('x') ?? '')).toBe('g');
    expect(folderColumns(restored.layout, at)).toBe(5);
  });

  it('沒排過的資料夾不會因為復原而被寫死順序', () => {
    const removed = remove('x');
    ({ layout } = restoreToVault(payload, layout, removed, newId, 20));
    expect(Object.keys(layout.sections.order ?? {})).toEqual(['~root']);
    expect(shown('F')).toEqual(['G', 'x', 'y']);
  });

  it('找不到任何一筆時什麼都不做', () => {
    expect(removeFromVault(payload, layout, ['nope'], 1)).toBeNull();
  });
});
