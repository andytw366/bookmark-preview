import { useState } from 'react';
import { asBookmarkUrl } from '@/shared/bookmark-url';
import { t } from '@/shared/i18n';
import { Button } from '../../ui/Button';
import { Menu } from '../../ui/Menu';

/**
 * 編輯名稱與網址（資料夾只有名稱）。書籤與隱私空間的右鍵選單共用。
 *
 * `onSave` 只收到真的改了的欄位；什麼都沒改就直接關掉，不送出一次沒有意義的寫入。
 */
export function EditForm({
  x,
  y,
  title,
  url,
  onSave,
  onClose,
}: {
  x: number;
  y: number;
  title: string;
  url?: string | undefined;
  onSave: (change: { title?: string; url?: string }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(title);
  const [address, setAddress] = useState(url ?? '');
  const [invalid, setInvalid] = useState(false);

  return (
    <Menu x={x} y={y} variant="prompt" onClose={onClose}>
      <form
        className="editform"
        onSubmit={(event) => {
          event.preventDefault();
          const nextTitle = name.trim();
          const nextUrl = url === undefined || address.trim() === url ? url : asBookmarkUrl(address);
          if (nextUrl === null) {
            setInvalid(true);
            return;
          }
          const change = {
            // 名稱清空＝維持原本的：沒有名字的資料夾在清單裡認不出來
            ...(nextTitle !== '' && nextTitle !== title ? { title: nextTitle } : {}),
            ...(nextUrl !== undefined && nextUrl !== url ? { url: nextUrl } : {}),
          };
          if (Object.keys(change).length > 0) {
            onSave(change);
          }
          onClose();
        }}
      >
        <label className="editform__field">
          <span>{t('edit_name')}</span>
          <input
            className="input"
            value={name}
            autoFocus
            data-autofocus=""
            onFocus={(event) => {
              event.target.select();
            }}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </label>
        {url === undefined ? null : (
          <label className="editform__field">
            <span>{t('edit_url')}</span>
            <input
              className="input"
              value={address}
              inputMode="url"
              spellCheck={false}
              aria-invalid={invalid}
              onChange={(event) => {
                setAddress(event.target.value);
                setInvalid(false);
              }}
            />
          </label>
        )}
        {invalid ? (
          <p className="editform__error" role="alert">
            {t('edit_url_invalid')}
          </p>
        ) : null}
        <div className="menu__actions">
          <Button variant="ghost" onClick={onClose}>
            {t('action_cancel')}
          </Button>
          <Button type="submit" variant="primary">
            {t('action_save')}
          </Button>
        </div>
      </form>
    </Menu>
  );
}
