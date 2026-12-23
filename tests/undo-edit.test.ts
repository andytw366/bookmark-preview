import { describe, expect, it } from 'vitest';
import { createUndoSlot, UNDO_TTL_MS } from '@/background/undo-slot';
import { applyOp, buildBoard } from '@/shared/board';
import { asBookmarkUrl } from '@/shared/bookmark-url';
import { restoreGroups } from '@/shared/groups';

describe('復原的暫存', () => {
  it('只認最近一次、只能用一次、會過期、可以清掉', () => {
    let now = 0;
    let serial = 0;
    const slot = createUndoSlot<string>(() => now, () => String((serial += 1)));
    const first = slot.put('a');
    const second = slot.put('b');
    expect(slot.take(first)).toBeNull();
    expect(slot.take(second)).toBe('b');
    expect(slot.take(second)).toBeNull();
    const late = slot.put('c');
    now = UNDO_TTL_MS + 1;
    expect(slot.take(late)).toBeNull();
    const cleared = slot.put('d');
    slot.clear();
    expect(slot.take(cleared)).toBeNull();
  });
});

describe('復原後的群組', () => {
  const group = (id: string, members: string[], name = id) => ({ id, name, color: 0, members });
  const ids = new Map([['b', 'B']]);

  it('放回原本的相對位置；名稱用現在的；這段時間加入的留著', () => {
    expect(restoreGroups([group('g', ['a', 'b', 'c'])], [group('g', ['a', 'c', 'n'], 'renamed')], ids)).toEqual([
      group('g', ['a', 'B', 'c', 'n'], 'renamed'),
    ]);
  });
  it('整組被刪光的補回來，還留在別處的成員不拉回來', () => {
    expect(restoreGroups([group('g', ['a', 'b'])], [], ids)).toEqual([group('g', ['B'])]);
  });
  it('沒有相關的就不動', () => {
    expect(restoreGroups([group('g', ['a'])], [group('g', ['a'])], ids)).toBeNull();
  });
});

describe('排序', () => {
  const board = buildBoard({
    stored: null,
    fixed: false,
    children: ['d', 'b', 'x', 'y', 'a'],
    autoColumns: 3,
    groups: [{ id: 'g', name: '', color: 0 }],
    groupOf: (id) => (id === 'x' || id === 'y' ? 'g' : null),
  });
  const ctx = { isLink: () => true, newId: () => 'n' };
  it('群組維持一段，沒列到的接在最後，再套一次原本的順序就完全還原', () => {
    const sorted = applyOp(board, { kind: 'arrange', order: ['a', 'y', 'b', 'x'] }, ctx);
    expect(sorted.grid.cells).toEqual(['a', 'y', 'x', 'b', 'd']);
    expect([...sorted.memberOf]).toEqual([...board.memberOf]);
    expect(applyOp(sorted, { kind: 'arrange', order: board.grid.cells }, ctx).grid.cells).toEqual(board.grid.cells);
  });
});

describe('編輯時打的網址', () => {
  it.each([
    ['example.com/a', 'https://example.com/a'],
    ['  http://a.test ', 'http://a.test'],
    ['localhost:3000/x', 'https://localhost:3000/x'],
    ['ftp://a.test/f', 'ftp://a.test/f'],
  ])('%s', (input, expected) => {
    expect(asBookmarkUrl(input)).toBe(expected);
  });
  it.each(['', 'two words', 'javascript:alert(1)', 'about:config', 'https://', 'data:,x'])('不收 %s', (input) => {
    expect(asBookmarkUrl(input)).toBeNull();
  });
});
