import { describe, expect, it } from 'vitest';
import { highlightRanges, parseQuery } from '@/shared/search';
import type { BookmarkNode, PrivateBookmark, PrivateFolder } from '@/shared/types';
import { emptyLayout } from '@/shared/vault-layout';
import { searchTree } from '@/sidebar/lib/tree';
import { searchVault } from '@/sidebar/lib/vault-tree';

const DAY = 86_400_000;
const now = Date.now();

interface Item {
  id: string;
  title: string;
  url: string;
  folder: 'Work' | 'Deep' | null;
  added: number;
}

/** 同一份資料在兩個空間各建一次：語法是共用的，結果就必須一樣 */
const ITEMS: Item[] = [
  { id: 'a', title: 'React Hooks guide', url: 'https://react.dev/hooks', folder: null, added: now - 90 * DAY },
  { id: 'b', title: 'State notes', url: 'https://blog.example/react-hooks', folder: 'Work', added: now - 2 * DAY },
  { id: 'c', title: 'Ｒｅａｃｔ 中文', url: 'https://zh.react.dev/', folder: 'Deep', added: now - DAY },
  { id: 'd', title: 'Same page', url: 'https://react.dev/hooks#top', folder: 'Deep', added: now - 50 * DAY },
  { id: 'e', title: 'notreact.dev', url: 'https://notreact.dev/', folder: null, added: now - 60 * DAY },
];

function tree(): BookmarkNode[] {
  const base = { parentId: null, source: 'native' as const };
  const links = (folder: Item['folder']): BookmarkNode[] =>
    ITEMS.filter((item) => item.folder === folder).map((item) => ({
      ...base,
      kind: 'link',
      id: item.id,
      title: item.title,
      url: item.url,
      dateAdded: item.added,
    }));
  const deep: BookmarkNode = { ...base, kind: 'folder', id: 'Deep', title: 'Deep', dateAdded: null, children: links('Deep') };
  const work: BookmarkNode = {
    ...base,
    kind: 'folder',
    id: 'Work',
    title: 'Work React',
    dateAdded: null,
    children: [deep, ...links('Work')],
  };
  return [work, ...links(null)];
}

const folders: PrivateFolder[] = [
  { id: 'Work', name: 'Work React', parentId: null, updatedAt: 1 },
  { id: 'Deep', name: 'Deep', parentId: 'Work', updatedAt: 1 },
];
const records: PrivateBookmark[] = ITEMS.map((item) => ({
  id: item.id,
  title: item.title,
  url: item.url,
  folderId: item.folder,
  createdAt: item.added,
  updatedAt: 1,
}));

function both(query: string): string[] {
  const native = searchTree(tree(), query).nodes.map((node) => node.id);
  const vault = searchVault(folders, records, emptyLayout(), query).map((hit) =>
    hit.kind === 'folder' ? hit.folder.id : hit.record.id,
  );
  expect([...vault].sort()).toEqual([...native].sort());
  return native;
}

describe('搜尋語法（書籤與隱私空間結果相同）', () => {
  it('每個字都要出現，順序與相鄰與否不拘；標題湊齊的排在靠網址的前面', () => {
    expect(both('hooks react')).toEqual(['a', 'd', 'b'].sort((x, y) => (x === 'a' ? -1 : y === 'a' ? 1 : 0)));
    expect(both('guide react')).toEqual(['a']);
    expect(both('"react hooks"')).toEqual(['a']);
  });

  it('不分全形半形', () => {
    expect(both('react 中文')).toEqual(['c']);
    expect(both('ＳＴＡＴＥ')).toEqual(['b']);
  });

  it('site: 含子網域，但不是字尾相同就算', () => {
    expect(both('site:react.dev').sort()).toEqual(['a', 'c', 'd']);
    expect(both('site:https://www.react.dev/x').sort()).toEqual(['a', 'c', 'd']);
  });

  it('in: 看任何一層上層；資料夾名稱只比對自己', () => {
    expect(both('in:work').sort()).toEqual(['b', 'c', 'd']);
    expect(both('in:work in:deep same')).toEqual(['d']);
    expect(both('work')).toEqual(['Work']);
  });

  it('- 排除', () => {
    expect(both('hooks -guide').sort()).toEqual(['b', 'd']);
  });

  it('is:duplicate 用同一頁的判準（片段不算不同頁），條件外的那一份也算數', () => {
    expect(both('is:duplicate').sort()).toEqual(['a', 'd']);
    expect(both('is:duplicate in:deep')).toEqual(['d']);
  });

  it('is:recent 新的在前', () => {
    expect(both('is:recent')).toEqual(['c', 'b']);
    expect(searchVault(folders, records, emptyLayout(), 'is:recent').map((hit) => hit.kind === 'bookmark' && hit.record.id)).toEqual(['c', 'b']);
  });

  it('打到一半的語法不會變成「什麼都符合」', () => {
    expect(both('site:')).toEqual([]);
    expect(both('"')).toEqual([]);
    expect(parseQuery('   ')).toBeNull();
  });
});

describe('標出符合的字', () => {
  const marked = (text: string, query: string) => highlightRanges(text, query).map(([a, b]) => text.slice(a, b));
  it('多個字、全形、重疊', () => {
    expect(marked('React Hooks guide', 'guide react')).toEqual(['React', 'guide']);
    expect(marked('Ｒｅａｃｔ 中文', 'react')).toEqual(['Ｒｅａｃｔ']);
    expect(marked('abcdef', 'abcd cdef')).toEqual(['abcdef']);
    expect(marked('😀 ok', 'ok')).toEqual(['ok']);
  });
  it('條件與 tag 不標', () => {
    expect(marked('work', 'in:work')).toEqual([]);
    expect(marked('#work', '#work')).toEqual([]);
  });
});
