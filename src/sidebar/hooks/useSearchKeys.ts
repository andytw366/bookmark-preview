import { useEffect, useRef } from 'react';

/**
 * `/` 聚焦搜尋框（焦點已經在輸入框裡時不攔，那是要打字）。
 *
 * 直接找畫面上的那一個搜尋框：側邊欄的書籤頁與隱私空間頁各畫各的，用 ref 得一路傳上來。
 */
export function useSlashToSearch(): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest('input, textarea, select, [contenteditable="true"]') != null;
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const box = document.querySelector<HTMLInputElement>('.search__input');
        if (box !== null) {
          event.preventDefault();
          box.focus();
          box.select();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}

/** 多選中按 Esc 退出多選。選單、確認框開著時 Esc 是關掉它們，不是退出多選 */
export function useEscape(active: boolean, onEscape: () => void): void {
  const latest = useRef(onEscape);
  latest.current = onEscape;
  useEffect(() => {
    if (!active) {
      return;
    }
    const onKey = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      if (
        event.key === 'Escape' &&
        target?.closest('input, textarea') == null &&
        document.querySelector('.menu, .overlay') === null
      ) {
        latest.current();
      }
    };
    // capture：要在選單自己處理 Esc（然後從畫面上消失）之前看
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
    };
  }, [active]);
}
