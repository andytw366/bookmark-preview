import { useState } from 'react';
import { request } from '@/shared/messages';
import type { PrivateBookmark, PrivateFolder } from '@/shared/types';
import { vaultThumbKey } from '@/shared/url';
import { Menu, MenuHeader, MenuItem, MenuSeparator } from '../../ui/Menu';
import { EditForm } from './EditForm';
import { PreviewModeItem } from './PreviewModeItem';
import { ReorderItems, type ReorderActions } from './ReorderItems';
import { TagItems, type TagActions } from './TagItems';
import { t } from '@/shared/i18n';

/** `edit`：直接打開編輯（F2），不經過選單 */
export type VaultMenuTarget =
  | { kind: 'bookmark'; record: PrivateBookmark; x: number; y: number; edit?: true }
  | { kind: 'folder'; folder: PrivateFolder; x: number; y: number; edit?: true };

interface VaultRowMenuProps {
  target: VaultMenuTarget;
  folders: PrivateFolder[];
  onClose: () => void;
  onOpen: (url: string, newTab: boolean) => void;
  onMoveOut: (id: string) => void;
  /** 移出並自己挑落點；不用這個時走設定裡的預設資料夾 */
  onExportTo: (id: string, x: number, y: number) => void;
  onDelete: (id: string) => void;
  onOpenAll: (urls: string[]) => void;
  /** 目標是資料夾時，直接放在裡面的書籤網址 */
  urls: string[];
  onMoveToFolder: (id: string, folderId: string | null) => void;
  /** 搬移資料夾本身。不能與 `onMoveToFolder` 共用：那條路送的是搬書籤的訊息 */
  onMoveFolder: (id: string, parentId: string | null) => void;
  onRenameFolder: (id: string, name: string) => void;
  /** 重新命名書籤成功後要重讀清單 */
  onChanged: () => void;
  onNotice: (message: string) => void;
  /** 全頁瀏覽的「往前移／往後移」。省略就不顯示（側邊欄、搜尋結果、最上層） */
  reorder?: ReorderActions | undefined;
  /** 全頁瀏覽的群組（＝ tag）項目。省略就不顯示 */
  tag?: TagActions | undefined;
}

interface FolderChoice {
  id: string;
  name: string;
  depth: number;
}

/**
 * 攤平成有縮排深度的清單，供「移動到…」顯示。
 *
 * `excludeSubtreeOf` 是搬資料夾時用的：**自己的子孫不能當目標**，否則就是環狀
 * parentId。背景頁擋得下來，但讓使用者選一個必定失敗的目標本來就沒有意義 ——
 * 而且那條錯誤訊息還會讓人以為是別的問題。
 */
function flatten(
  folders: PrivateFolder[],
  parentId: string | null,
  depth: number,
  excludeSubtreeOf: string | null = null,
): FolderChoice[] {
  const out: FolderChoice[] = [];
  for (const folder of folders.filter((item) => item.parentId === parentId)) {
    if (folder.id === excludeSubtreeOf) {
      continue;
    }
    out.push({ id: folder.id, name: folder.name, depth });
    // 深度上限防資料損毀造成的環狀 parentId 讓遞迴爆掉
    if (depth < 16) {
      out.push(...flatten(folders, folder.id, depth + 1, excludeSubtreeOf));
    }
  }
  return out;
}

/**
 * 隱私空間裡的右鍵選單，書籤與資料夾共用一個元件（以 target.kind 分流）。
 *
 * 為什麼不直接用 `RowMenu`：隱私書籤**不在 Firefox 的書籤樹裡**，
 * 所以那邊的每一個操作（`bookmarks/update`、`bookmarks/move`、
 * `bookmarks/delete`）都不適用 —— 它們認的是原生書籤 ID。這裡的每一項
 * 都得走 vault 專屬訊息，由背景頁在解鎖狀態下改動加密資料。
 */
export function VaultRowMenu({
  target,
  folders,
  onClose,
  onOpen,
  onMoveOut,
  onExportTo,
  onDelete,
  onOpenAll,
  urls,
  onMoveToFolder,
  onMoveFolder,
  onRenameFolder,
  onChanged,
  onNotice,
  reorder,
  tag,
}: VaultRowMenuProps) {
  const initialName = target.kind === 'bookmark' ? target.record.title : target.folder.name;
  const [editing, setEditing] = useState(target.edit === true);
  const [choosingFolder, setChoosingFolder] = useState(false);

  if (editing) {
    return (
      <EditForm
        x={target.x}
        y={target.y}
        title={initialName}
        url={target.kind === 'bookmark' ? target.record.url : undefined}
        onClose={onClose}
        onSave={(change) => {
          if (target.kind === 'folder') {
            if (change.title !== undefined) {
              onRenameFolder(target.folder.id, change.title);
            }
            return;
          }
          void request('vault/update', { id: target.record.id, ...change }).then(onChanged, (cause: unknown) => {
            onNotice(cause instanceof Error ? cause.message : String(cause));
          });
        }}
      />
    );
  }

  if (choosingFolder) {
    const movingFolder = target.kind === 'folder';
    const current = movingFolder ? target.folder.parentId : target.record.folderId;
    const movingId = movingFolder ? target.folder.id : target.record.id;
    // 搬資料夾與搬書籤是兩條不同的訊息（不同的 id 空間、不同的規則）
    const move = (destination: string | null): void => {
      if (movingFolder) {
        onMoveFolder(movingId, destination);
      } else {
        onMoveToFolder(movingId, destination);
      }
      onClose();
    };
    // 搬資料夾時把自己整棵子樹拿掉；自己那一項在下面也一併排除了
    const choices = flatten(folders, null, 0, movingFolder ? movingId : null);
    return (
      <Menu x={target.x} y={target.y} variant="list" onClose={onClose}>
        <MenuHeader>{t('action_move_to')}</MenuHeader>
        <MenuItem
          icon="folder"
          label={t('folder_top_level')}
          disabled={current === null}
          onClick={() => {
            move(null);
          }}
        />
        {choices.map((choice) => (
          <MenuItem
            key={choice.id}
            icon="folder"
            label={`${'\u2003'.repeat(choice.depth)}${choice.name || t('folder_untitled')}`}
            disabled={choice.id === current}
            onClick={() => {
              move(choice.id);
            }}
          />
        ))}
      </Menu>
    );
  }

  const targetId = target.kind === 'folder' ? target.folder.id : target.record.id;

  return (
    <Menu x={target.x} y={target.y} role="menu" onClose={onClose}>
      {target.kind === 'bookmark' ? (
        <>
          <MenuItem
            icon="open-new"
            label={t('action_open_in_new_tab')}
            onClick={() => {
              onOpen(target.record.url, true);
              onClose();
            }}
          />
          <MenuItem
            icon="copy"
            label={t('action_copy_url')}
            onClick={() => {
              void navigator.clipboard.writeText(target.record.url).catch(() => undefined);
              onClose();
            }}
          />
          <MenuSeparator />
          <MenuItem
            icon="refresh"
            label={t('action_refresh_thumb')}
            title={t('vault_refresh_thumb_hint')}
            onClick={() => {
              const id = target.record.id;
              onClose();
              onNotice(t('refresh_thumb_running'));
              void request('vault/refresh-thumb', { id }).then(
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
            thumbKey={vaultThumbKey(target.record.id)}
            send={async (mode) => request('vault/set-thumb-mode', { id: target.record.id, mode })}
            onClose={onClose}
            onNotice={onNotice}
          />
          <MenuSeparator />
        </>
      ) : (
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
          <MenuSeparator />
        </>
      )}

      <MenuItem
        icon="rename"
        label={target.kind === 'folder' ? t('action_rename') : t('action_edit')}
        onClick={() => {
          setEditing(true);
        }}
      />
      {/* 資料夾也能搬 —— 多選已經可以勾它了，單筆選單沒有反而不一致 */}
      <MenuItem
        icon="folder-move"
        label={t('action_move_to')}
        onClick={() => {
          setChoosingFolder(true);
        }}
      />
      {reorder !== undefined ? <ReorderItems reorder={reorder} onClose={onClose} /> : null}
      {tag !== undefined ? (
        <TagItems tag={tag} x={target.x} y={target.y} isFolder={target.kind === 'folder'} onClose={onClose} />
      ) : null}

      {/* 「移出」自成一組，和一般的「移動到…」分開，避免搞混。
          資料夾與書籤都能移出：資料夾會連同子樹在原生書籤裡重建，與移入對稱 */}
      <MenuSeparator />
      <MenuItem
        icon="move-out"
        label={target.kind === 'folder' ? t('vault_export_folder') : t('vault_export')}
        title={target.kind === 'folder' ? t('vault_export_folder_hint') : t('vault_export_hint')}
        onClick={() => {
          onMoveOut(targetId);
          onClose();
        }}
      />
      <MenuItem
        icon="move-out"
        label={t('vault_export_to')}
        title={t('vault_export_to_hint')}
        onClick={() => {
          onExportTo(targetId, target.x, target.y);
          onClose();
        }}
      />

      <MenuSeparator />
      <MenuItem
        icon="trash"
        label={t('action_delete')}
        danger
        onClick={() => {
          onClose();
          onDelete(targetId);
        }}
      />
    </Menu>
  );
}
