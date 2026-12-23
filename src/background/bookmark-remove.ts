import type { DeleteReport } from '@/shared/messages';
import { t } from '@/shared/i18n';
import { gridsFor, restoreGrids, type GridSnapshot } from './bookmark-grid';
import { assertNotSyncFolder } from './sync-folder-guard';
import { createUndoSlot } from './undo-slot';

/**
 * 刪除原生書籤（單筆與多筆同一條路）與復原。
 *
 * Firefox 沒有給擴充套件「復原刪除」的 API，所以刪之前先記下整棵子樹與它們的群組，
 * 復原時重新建立。**重建的書籤有新的 id，加入時間也變成現在**（API 不讓人指定）——
 * 位置、資料夾結構、分隔線、群組都會回來。預覽圖以網址為鍵，孤兒整理延後到復原的
 * 期限之後才做（`bookmark-watcher.ts`），所以也還在。
 */
type Node = browser.bookmarks.BookmarkTreeNode;

interface Removed {
  /** 刪除前的子樹，照原本的位置排序：由前往後放回去，每一筆的 index 才會是對的 */
  nodes: Node[];
  grids: GridSnapshot[];
}

const undo = createUndoSlot<Removed>();

function isFolder(node: Node): boolean {
  return node.type === 'folder' || (node.type === undefined && node.url === undefined);
}

function foldersIn(node: Node): string[] {
  return isFolder(node) ? [node.id, ...(node.children ?? []).flatMap(foldersIn)] : [];
}

function idsIn(node: Node): string[] {
  return [node.id, ...(node.children ?? []).flatMap(idsIn)];
}

export async function deleteBookmarks(ids: readonly string[]): Promise<DeleteReport> {
  await assertNotSyncFolder(...ids);
  let failed = 0;
  const found: Node[] = [];
  for (const id of new Set(ids)) {
    try {
      const [node] = await browser.bookmarks.getSubTree(id);
      if (node !== undefined) {
        found.push(node);
      }
    } catch {
      failed += 1;
    }
  }
  // 勾了資料夾又勾了裡面的東西：跟著資料夾一起走就好，不要各刪一次（第二次會失敗）
  const inside = new Set(found.flatMap((node) => idsIn(node).slice(1)));
  const nodes = found
    .filter((node) => !inside.has(node.id))
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const grids = await gridsFor([
    ...new Set(nodes.flatMap((node) => [...foldersIn(node), ...(node.parentId === undefined ? [] : [node.parentId])])),
  ]);

  const removed: Node[] = [];
  for (const node of nodes) {
    try {
      // `remove` 只刪得掉空資料夾；資料夾一律整棵刪 —— 確認提示已經說了會連同裡面一起刪
      await (isFolder(node) ? browser.bookmarks.removeTree(node.id) : browser.bookmarks.remove(node.id));
      removed.push(node);
    } catch {
      failed += 1;
    }
  }
  return {
    done: removed.length,
    failed,
    undo: removed.length === 0 ? null : undo.put({ nodes: removed, grids }),
  };
}

export async function undoDeleteBookmarks(token: string): Promise<void> {
  const removed = undo.take(token);
  if (removed === null) {
    throw new Error(t('undo_expired'));
  }
  const ids = new Map<string, string>();
  let failed = 0;

  const create = async (node: Node, parentId: string | undefined, index: number | undefined): Promise<void> => {
    const place = {
      ...(parentId === undefined ? {} : { parentId }),
      ...(index === undefined ? {} : { index }),
    };
    try {
      const made = await browser.bookmarks.create(
        node.type === 'separator'
          ? { ...place, type: 'separator' }
          : { ...place, title: node.title, ...(node.url === undefined ? {} : { url: node.url }) },
      );
      ids.set(node.id, made.id);
      for (const child of node.children ?? []) {
        // 省略 index = 接在最後；照順序建就是原本的順序
        await create(child, made.id, undefined);
      }
    } catch {
      failed += 1;
    }
  };

  for (const node of removed.nodes) {
    let count: number | null = null;
    if (node.parentId !== undefined) {
      try {
        count = (await browser.bookmarks.getChildren(node.parentId)).length;
      } catch {
        // 上層在這段時間也被刪了：交給 Firefox 的預設位置（其他書籤），總比救不回來好
      }
    }
    if (count === null) {
      await create(node, undefined, undefined);
    } else {
      await create(node, node.parentId, Math.min(node.index ?? count, count));
    }
  }
  await restoreGrids(removed.grids, ids);
  if (failed > 0) {
    throw new Error(t('undo_partial', failed));
  }
}
