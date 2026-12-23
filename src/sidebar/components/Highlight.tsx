import type { ReactNode } from 'react';
import { highlightRanges } from '@/shared/search';

/**
 * 搜尋結果裡把符合的字加上底色（`<mark>`）。範圍由 `highlightRanges` 算，與搜尋的比對規則
 * 是同一份 —— `site:`、`#名稱` 這類條件不是標題裡的字，不標。
 */
export function Highlight({ text, query }: { text: string; query: string | undefined }) {
  const ranges = query === undefined ? [] : highlightRanges(text, query);
  if (ranges.length === 0) {
    return <>{text}</>;
  }
  const out: ReactNode[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    out.push(text.slice(at, start), <mark key={start}>{text.slice(start, end)}</mark>);
    at = end;
  }
  out.push(text.slice(at));
  return <>{out}</>;
}
