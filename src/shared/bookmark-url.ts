import { isPreviewableUrl } from './url';

/**
 * 使用者在「編輯」裡打的網址 → 可以存的網址；不能存回 null。
 *
 * 沒打協定就補 `https://`。清單不顯示的那幾種（`javascript:`、`place:`、`about:` …）不收：
 * 存得進去，但那一列會從畫面上消失，看起來像是把書籤弄丟了。
 */
export function asBookmarkUrl(input: string): string | null {
  const text = input.trim();
  if (text === '' || /\s/u.test(text)) {
    return null;
  }
  // `localhost:3000` 的冒號前面看起來像協定；後面緊接著數字的是連接埠
  const full = /^[a-z][a-z0-9+.-]*:(?!\d)/iu.test(text) ? text : `https://${text}`;
  try {
    const { protocol, hostname } = new URL(full);
    if ((protocol === 'http:' || protocol === 'https:') && hostname === '') {
      return null;
    }
  } catch {
    return null;
  }
  return isPreviewableUrl(full) ? full : null;
}
