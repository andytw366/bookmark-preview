import { describe, expect, it } from 'vitest';
import { applyOp, buildBoard } from '@/shared/board';
import { sortedIds, type Sortable } from '@/shared/sort';

const items: Sortable[] = [
  { id: 'b10', title: 'Item 10', url: 'https://z.example/', addedAt: 3 },
  { id: 'fz', title: 'Zoo', addedAt: null },
  { id: 'b2', title: 'item 2', url: 'https://a.example/', addedAt: 1 },
  { id: 'fa', title: 'apps', addedAt: 9 },
  { id: 'none', title: '', url: 'https://m.example/', addedAt: null },
];

describe('排序資料夾', () => {
  it('資料夾永遠在前、照名稱；書籤照選的方式', () => {
    expect(sortedIds(items, 'name', 'en')).toEqual(['fa', 'fz', 'b2', 'b10', 'none']);
    expect(sortedIds(items, 'newest', 'en')).toEqual(['fa', 'fz', 'b10', 'b2', 'none']);
    expect(sortedIds(items, 'oldest', 'en')).toEqual(['fa', 'fz', 'none', 'b2', 'b10']);
    expect(sortedIds(items, 'site', 'en')).toEqual(['fa', 'fz', 'b2', 'none', 'b10']);
  });

  it('套用之後群組仍是一段，用原本的順序再套一次就回到原狀', () => {
    const start = ['c', 'g2', 'g1', 'a'];
    const board = buildBoard({
      stored: null,
      fixed: false,
      children: start,
      autoColumns: 1,
      groups: [{ id: 'g', name: 'tag', color: 0 }],
      groupOf: (id) => (id.startsWith('g') ? 'g' : null),
    });
    const context = { isLink: () => true, newId: () => 'new' };
    const sorted = applyOp(board, { kind: 'arrange', order: ['a', 'g1', 'c', 'g2'] }, context);
    expect(sorted.grid.cells.filter((id) => id !== '')).toEqual(['a', 'g1', 'g2', 'c']);
    const back = applyOp(sorted, { kind: 'arrange', order: start }, context);
    expect(back.grid.cells.filter((id) => id !== '')).toEqual(start);
  });
});
