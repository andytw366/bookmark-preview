import { useState } from 'react';
import { request } from '@/shared/messages';
import type { BookmarkNode } from '@/shared/types';
import { folderHash } from '../lib/gallery-history';
import { knownDigest } from '../lib/thumb-cache';
import { Menu, MenuItem, MenuSeparator } from '../../ui/Menu';
import { PreviewModeItem } from './PreviewModeItem';
import { EditForm } from './EditForm';
import { FolderPicker } from './FolderPicker';
import { ReorderItems, type ReorderActions } from './ReorderItems';
import { TagItems, type TagActions } from './TagItems';
import { t } from '@/shared/i18n';

export interface MenuTarget {
  node: BookmarkNode;
  x: number;
  y: number;
  /** 直接打開編輯（F2），不經過選單 */
  edit?: true;
}

interface RowMenuProps {
  /** Firefox 的永久資料夾（書籤工具列…）：不能改名、搬移、刪除，那幾項就不列 */
  permanent: boolean;
  onDelete: (node: BookmarkNode) => void;
  onOpenAll: (urls: string[]) => void;
  target: MenuTarget;
  /** 隱私空間鎖著時不提供「移入隱私空間」 */
  canMoveToVault: boolean;
  onClose: () => void;
  onOpen: (url: string, newTab: boolean) => void;
  onMoveToVault: (node: BookmarkNode) => void;
  onChanged: () => void;
  onNotice: (message: string) => void;
  /** 全頁瀏覽的「往前移／往後移」。省略就不顯示（側邊欄、搜尋結果、最上層） */
  reorder?: ReorderActions | undefined;
  /** 全頁瀏覽的群組（＝ tag）項目。省略就不顯示 */
  tag?: TagActions | undefined;
}

/**
 * 書籤列的右鍵選單，補上原生書籤欄該有的操作。
 *
 * 自己畫而不是用 menus API：menus 是掛在瀏覽器層級的，
 * 要對應到「使用者右鍵的是哪一列」得靠額外傳遞狀態，
 * 而且沒辦法做「移動到…」這種需要即時載入資料夾清單的子選單。
 */
export function RowMenu({
  permanent,
  onDelete,
  onOpenAll,
  target,
  canMoveToVault,
  onClose,
  onOpen,
  onMoveToVault,
  onChanged,
  onNotice,
  reorder,
  tag,
}: RowMenuProps) {
  const { node } = target;
  const [editing, setEditing] = useState(target.edit === true);
  const [choosingFolder, setChoosingFolder] = useState(false);

  const run = (work: () => Promise<unknown>): void => {
    void work().then(
      () => {
        onChanged();
        onClose();
      },
      (cause: unknown) => {
        // 失敗要說出來：原本這裡只關掉選單，看起來就像按了沒反應
        onNotice(cause instanceof Error ? cause.message : String(cause));
        onChanged();
        onClose();
      },
    );
  };

  if (editing) {
    return (
      <EditForm
        x={target.x}
        y={target.y}
        title={node.title}
        url={node.kind === 'link' ? node.url : undefined}
        onClose={onClose}
        onSave={(change) => {
          run(async () => request('bookmarks/update', { id: node.id, ...change }));
        }}
      />
    );
  }

  if (choosingFolder) {
    return (
      <FolderPicker
        x={target.x}
        y={target.y}
        disabledId={node.parentId}
        onClose={onClose}
        onPick={(parentId) => {
          run(async () => request('bookmarks/move', { id: node.id, parentId }));
        }}
      />
    );
  }

  const urls = node.kind === 'folder' ? node.children.flatMap((child) => (child.kind === 'link' ? [child.url] : [])) : [];

  return (
    <Menu x={target.x} y={target.y} role="menu" onClose={onClose}>
      {node.kind === 'link' ? (
        <>
          <MenuItem
            icon="open-new"
            label={t('action_open_in_new_tab')}
            onClick={() => {
              onOpen(node.url, true);
              onClose();
            }}
          />
          <MenuItem
            icon="copy"
            label={t('action_copy_url')}
            onClick={() => {
              void navigator.clipboard.writeText(node.url).catch(() => undefined);
              onClose();
            }}
          />
          <MenuSeparator />
          <MenuItem
            icon="refresh"
            label={t('action_refresh_thumb')}
            title={t('refresh_thumb_hint')}
            onClick={() => {
              const url = node.url;
              onClose();
              onNotice(t('refresh_thumb_running'));
              void request('thumbs/refresh', { url }).then(
                (report) => {
                  onNotice(report.detail);
                },
                (cause: unknown) => {
                  onNotice(cause instanceof Error ? cause.message : String(cause));
                },
              );
            }}
          />
          <PreviewModeItem
            thumbKey={knownDigest(node.url)}
            send={async (mode) => request('thumbs/set-mode', { url: node.url, mode })}
            onClose={onClose}
            onNotice={onNotice}
          />
        </>
      ) : (
        // 只有書籤這邊有：隱私資料夾的 id 不能出現在網址上（理由見 gallery-history）
        <>
          <MenuItem
            icon="tabs"
            label={t('open_all', urls.length)}
            title={t('open_all_hint')}
            disabled={urls.length === 0}
            onClick={() => {
              onClose();
              onOpenAll(urls);
            }}
          />
          <MenuItem
            icon="gallery"
            label={t('row_open_in_gallery')}
            onClick={() => {
              void browser.tabs.create({
                url: `${browser.runtime.getURL('gallery/index.html')}${folderHash(node.id)}`,
              });
              onClose();
            }}
          />
        </>
      )}

      {permanent ? null : (
        <>
          <MenuSeparator />
          <MenuItem
            icon="rename"
            label={node.kind === 'folder' ? t('action_rename') : t('action_edit')}
            onClick={() => {
              setEditing(true);
            }}
          />
          <MenuItem
            icon="folder-move"
            label={t('action_move_to')}
            onClick={() => {
              setChoosingFolder(true);
            }}
          />
          {reorder !== undefined ? <ReorderItems reorder={reorder} onClose={onClose} /> : null}
          {tag !== undefined ? (
            <TagItems tag={tag} x={target.x} y={target.y} isFolder={node.kind === 'folder'} onClose={onClose} />
          ) : null}

          {canMoveToVault ? (
            <>
              <MenuSeparator />
              {/* 資料夾是整棵子樹一起移入，講清楚才不會以為只搬了資料夾這個殼 */}
              <MenuItem
                icon="move-in"
                label={node.kind === 'folder' ? t('row_import_folder') : t('row_import')}
                onClick={() => {
                  onMoveToVault(node);
                  onClose();
                }}
              />
            </>
          ) : null}

          <MenuSeparator />
          <MenuItem
            icon="trash"
            label={t('action_delete')}
            danger
            onClick={() => {
              onClose();
              onDelete(node);
            }}
          />
        </>
      )}
    </Menu>
  );
}
