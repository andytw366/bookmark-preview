import { useEffect, useState } from 'react';
import { isPreviewableUrl } from '@/shared/url';

export interface CurrentPage {
  url: string;
  title: string;
}

/**
 * 側邊欄所在視窗目前那個分頁，給「加入目前頁面」用。
 *
 * 分頁的網址只有拿到網站存取權限時才讀得到（沒有它 `tab.url` 是 undefined），那時回 null，
 * 按鈕就不出現。只留在記憶體裡，不寫到任何地方。
 */
export function useCurrentPage(enabled: boolean): CurrentPage | null {
  const [page, setPage] = useState<CurrentPage | null>(null);

  useEffect(() => {
    if (!enabled) {
      setPage(null);
      return;
    }
    let alive = true;
    const read = (): void => {
      void browser.tabs.query({ active: true, currentWindow: true }).then(
        ([tab]) => {
          if (!alive) {
            return;
          }
          const url = tab?.url;
          const next = url !== undefined && isPreviewableUrl(url) ? { url, title: tab?.title ?? url } : null;
          setPage((current) => (current?.url === next?.url && current?.title === next?.title ? current : next));
        },
        () => undefined,
      );
    };
    const onUpdated = (_id: number, change: browser.tabs._OnUpdatedChangeInfo, tab: browser.tabs.Tab): void => {
      if (tab.active && (change.url !== undefined || change.title !== undefined || change.status === 'complete')) {
        read();
      }
    };
    read();
    browser.tabs.onActivated.addListener(read);
    browser.tabs.onUpdated.addListener(onUpdated);
    return () => {
      alive = false;
      browser.tabs.onActivated.removeListener(read);
      browser.tabs.onUpdated.removeListener(onUpdated);
    };
  }, [enabled]);

  return page;
}
