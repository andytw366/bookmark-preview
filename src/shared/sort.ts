import { hostnameOf } from './url';

/** 「排序方式」：一次性地把資料夾重排成某個順序（之後照樣可以拖），不是一個會自己維持的狀態 */
export type SortBy = 'name' | 'newest' | 'oldest' | 'site';

export const SORTS: readonly SortBy[] = ['name', 'newest', 'oldest', 'site'];

export interface Sortable {
  id: string;
  title: string;
  /** 沒有網址的是資料夾 */
  url?: string | undefined;
  addedAt: number | null;
}

/**
 * 資料夾永遠在前、照名稱排：隱私資料夾沒有加入時間，兩個空間要一致就只有名稱可用。
 * 同分時照名稱再照原本的順序，按兩次結果不會跳動。
 */
export function sortedIds(items: readonly Sortable[], by: SortBy, locale?: string): string[] {
  const text = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const label = (item: Sortable): string => item.title || (item.url === undefined ? '' : hostnameOf(item.url));
  const compare = (a: Sortable, b: Sortable): number => {
    const byName = text.compare(label(a), label(b));
    if (a.url === undefined || b.url === undefined) {
      return a.url === b.url ? byName : a.url === undefined ? -1 : 1;
    }
    switch (by) {
      case 'name':
        return byName;
      case 'newest':
        return (b.addedAt ?? 0) - (a.addedAt ?? 0) || byName;
      case 'oldest':
        return (a.addedAt ?? 0) - (b.addedAt ?? 0) || byName;
      case 'site':
        return text.compare(hostnameOf(a.url), hostnameOf(b.url)) || byName;
    }
  };
  return [...items].sort(compare).map((item) => item.id);
}
