import type { Theme } from './types';
import { getSettings, onSettingsChanged } from '@/storage/settings';

const KEY = 'theme';

function apply(theme: Theme): void {
  if (theme === 'auto') {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }
}

/**
 * 套用「外觀」設定，並跟著設定變動。每個頁面在第一次繪製之前呼叫。
 *
 * 設定存在 `storage.local`，讀它一定是非同步的，等它回來才套用的話深色使用者每次開頁都會閃一下白。
 * 所以同時在 `localStorage` 留一份只給第一次繪製用；它只有 light／dark 兩種值，不含任何私人資料。
 */
export function initTheme(): void {
  const remember = (theme: Theme): void => {
    apply(theme);
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // 無痕視窗可能不給寫；頂多第一眼是系統的顏色
    }
  };
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') {
      apply(saved);
    }
  } catch {
    // 同上
  }
  void getSettings().then(({ theme }) => {
    remember(theme);
  });
  onSettingsChanged(({ theme }) => {
    remember(theme);
  });
}
