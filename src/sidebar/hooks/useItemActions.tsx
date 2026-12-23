import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { t, tn } from '@/shared/i18n';
import { request } from '@/shared/messages';
import { Button } from '../../ui/Button';
import { Menu } from '../../ui/Menu';
import { anchorOf, type MenuAnchor } from '../lib/keys';
import type { Notify } from './useNotice';
import type { VaultApi } from './useVault';

export type Space = 'bookmarks' | 'vault';

export interface DeleteTarget {
  id: string;
  title: string;
  /** 裡面有東西的資料夾 */
  filled: boolean;
}

/** 一次開超過這麼多個分頁就先問 */
const OPEN_WITHOUT_ASKING = 10;

type Pending =
  | { kind: 'delete'; space: Space; targets: DeleteTarget[]; at: MenuAnchor; batch: boolean }
  | { kind: 'open'; space: Space; urls: string[]; at: MenuAnchor; batch: boolean };

/**
 * 兩個空間、側邊欄與全頁瀏覽共用的「刪除（可復原）」與「全部開啟」。
 *
 * 刪單一個書籤不問，直接刪並給「復原」：每次都問，手會養成連按兩下的習慣，確認框就沒有意義了。
 * 有內容的資料夾、或一次好幾個才先問 —— 那時要說清楚影響到什麼。
 */
export function useItemActions({
  notify,
  reload,
  vault,
  onBatch,
}: {
  notify: Notify;
  reload: () => void;
  vault: VaultApi;
  /** 對多選的東西動過手之後退出多選 */
  onBatch: () => void;
}) {
  const [pending, setPending] = useState<Pending | null>(null);
  /** 正在刪的 id：同一筆還沒消失之前再按一次 Delete 不該再送一次 */
  const deleting = useRef(new Set<string>());

  // 上鎖時收掉隱私空間的確認框：上面有資料夾的名稱，而且它畫在兩個分頁之外
  const unlocked = vault.state?.status === 'unlocked';
  useEffect(() => {
    if (!unlocked) {
      setPending((current) => (current?.space === 'vault' ? null : current));
    }
  }, [unlocked]);

  /*
   * 刪掉焦點所在的那一列之後，焦點會掉到 <body>，用鍵盤一路刪的人等於每刪一個就被丟出清單。
   * 記下它在第幾格，等它真的消失之後把焦點放到補上來的那一個。
   */
  const refocus = useRef<{ id: string; cell: number; until: number } | null>(null);
  useEffect(() => {
    const wanted = refocus.current;
    if (wanted === null) {
      return;
    }
    if (Date.now() > wanted.until) {
      refocus.current = null;
      return;
    }
    if (document.querySelector(`[data-id="${CSS.escape(wanted.id)}"]`) !== null) {
      return;
    }
    refocus.current = null;
    if (document.activeElement !== null && document.activeElement !== document.body) {
      return;
    }
    for (const cell of [wanted.cell, wanted.cell - 1]) {
      const next = document.querySelector<HTMLElement>(`[data-cell="${String(cell)}"] [data-nav]`);
      if (next !== null) {
        next.focus();
        return;
      }
    }
  });

  const fail = (cause: unknown): void => {
    notify(cause instanceof Error ? cause.message : String(cause));
  };

  const remove = async (space: Space, targets: readonly DeleteTarget[], batch: boolean): Promise<void> => {
    const ids = targets.map((target) => target.id).filter((id) => !deleting.current.has(id));
    if (ids.length === 0) {
      return;
    }
    for (const id of ids) {
      deleting.current.add(id);
    }
    const [first] = targets;
    const cell =
      first === undefined
        ? undefined
        : document.querySelector<HTMLElement>(`[data-id="${CSS.escape(first.id)}"]`)?.dataset.cell;
    if (first !== undefined && cell !== undefined) {
      refocus.current = { id: first.id, cell: Number(cell), until: Date.now() + 3_000 };
    }
    if (batch) {
      onBatch();
    }
    try {
      const report = await request(space === 'vault' ? 'vault/delete' : 'bookmarks/delete', { ids });
      const { undo } = report;
      // 隱私書籤的名稱不寫進提示：提示可能在上鎖之後還留在畫面上一下子
      const done =
        space === 'bookmarks' && targets.length === 1 && first !== undefined && report.done === 1
          ? t('deleted_named', first.title || t('folder_untitled'))
          : t('deleted_items', tn('unit_items', report.done));
      notify(
        report.failed > 0 ? `${done} ${tn('unit_failed', report.failed)}` : done,
        undo === null
          ? undefined
          : {
              label: t('action_undo'),
              onClick: () => {
                void request(space === 'vault' ? 'vault/undo-delete' : 'bookmarks/undo-delete', { undo }).then(
                  () => {
                    notify(t('undo_done'));
                    refresh(space);
                  },
                  (cause: unknown) => {
                    fail(cause);
                    refresh(space);
                  },
                );
              },
            },
      );
    } catch (cause) {
      fail(cause);
    } finally {
      for (const id of ids) {
        deleting.current.delete(id);
      }
    }
    refresh(space);
  };

  const refresh = (space: Space): void => {
    if (space === 'vault') {
      void vault.reload();
    } else {
      reload();
    }
  };

  /**
   * 畫面上看起來空的資料夾不一定是空的：小書籤（`javascript:`）、`place:` 查詢與分隔線不列出來，
   * 刪資料夾卻會一起刪掉。所以刪之前問 Firefox 一次。
   */
  const reallyFilled = async (id: string): Promise<boolean> => {
    try {
      const [node] = await browser.bookmarks.getSubTree(id);
      return (node?.children?.length ?? 0) > 0;
    } catch {
      return false;
    }
  };

  /** `batch`：對象是多選勾起來的，做完要退出多選 */
  const askDelete = (space: Space, targets: DeleteTarget[], at: MenuAnchor, batch = false): void => {
    const [only] = targets;
    if (only === undefined) {
      return;
    }
    const ask = (list: DeleteTarget[]): void => {
      setPending({ kind: 'delete', space, targets: list, at, batch });
    };
    if (targets.length > 1 || only.filled) {
      ask(targets);
    } else if (space === 'vault') {
      void remove(space, targets, batch);
    } else {
      void reallyFilled(only.id).then((filled) => {
        if (filled) {
          ask([{ ...only, filled }]);
        } else {
          void remove(space, targets, batch);
        }
      });
    }
  };

  const openNow = (urls: string[], batch: boolean): void => {
    if (batch) {
      onBatch();
    }
    void request('bookmarks/open-many', { urls }).then(({ failed }) => {
      if (failed > 0) {
        notify(t('open_all_failed', tn('unit_failed', failed)));
      }
    }, fail);
  };

  const openMany = (space: Space, urls: string[], at: MenuAnchor, batch = false): void => {
    if (urls.length > OPEN_WITHOUT_ASKING) {
      setPending({ kind: 'open', space, urls, at, batch });
    } else if (urls.length > 0) {
      openNow(urls, batch);
    }
  };

  /**
   * 清單上的 Delete／F2。沒處理就回 false，交給原本的方向鍵巡覽。
   *
   * 多選中按 Delete 刪的是勾起來的那些，不是焦點所在的那一個：畫面上標示「會被動到」的是勾選。
   */
  const onItemKey = (
    event: ReactKeyboardEvent<HTMLElement>,
    actions: {
      targetOf: (id: string) => DeleteTarget | null;
      selected: DeleteTarget[] | null;
      space: Space;
      edit: (id: string, at: MenuAnchor) => void;
    },
  ): boolean => {
    const target = event.target as HTMLElement;
    const item = target.closest<HTMLElement>('[data-id]');
    const id = item?.dataset.id;
    if (
      (event.key !== 'Delete' && event.key !== 'F2') ||
      event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
      item === null ||
      id === undefined ||
      target.closest('input, textarea, [data-group-label]') !== null
    ) {
      return false;
    }
    // 按住 Delete 不放會一路刪下去，而只有最後一次能復原
    if (event.repeat) {
      event.preventDefault();
      return true;
    }
    const at = anchorOf(target);
    const focused = actions.targetOf(id);
    event.preventDefault();
    if (event.key === 'F2') {
      if (focused !== null) {
        actions.edit(id, at);
      }
    } else if (actions.selected !== null) {
      askDelete(actions.space, actions.selected, at, true);
    } else if (focused !== null) {
      askDelete(actions.space, [focused], at);
    }
    return true;
  };

  const close = (): void => {
    setPending(null);
  };

  let popover: ReactNode = null;
  if (pending?.kind === 'open') {
    popover = (
      <Menu x={pending.at.x} y={pending.at.y} variant="prompt" onClose={close}>
        <p className="menu__title">{t('open_all_confirm', pending.urls.length)}</p>
        <div className="menu__actions">
          <Button variant="ghost" data-autofocus="" onClick={close}>
            {t('action_cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              close();
              openNow(pending.urls, pending.batch);
            }}
          >
            {t('open_all_go')}
          </Button>
        </div>
      </Menu>
    );
  } else if (pending?.kind === 'delete') {
    const { space, targets, at, batch } = pending;
    const [first] = targets;
    const filled = targets.some((target) => target.filled);
    popover = (
      <Menu x={at.x} y={at.y} variant="prompt" onClose={close}>
        <p className="menu__title">
          {targets.length === 1
            ? t('delete_confirm_named', first?.title || t('folder_untitled'))
            : t('delete_confirm_many', tn('unit_items', targets.length))}
        </p>
        {filled ? (
          <p className="menu__note">{space === 'vault' ? t('vault_delete_folder_note') : t('delete_folder_note')}</p>
        ) : null}
        {/* 焦點給「取消」：連按兩次 Enter 不該就刪掉東西。用 data-autofocus 的理由見 Popover */}
        <div className="menu__actions">
          <Button variant="ghost" data-autofocus="" onClick={close}>
            {t('action_cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              close();
              void remove(space, targets, batch);
            }}
          >
            {t('action_delete_confirm')}
          </Button>
        </div>
      </Menu>
    );
  }

  return { askDelete, openMany, onItemKey, popover };
}
