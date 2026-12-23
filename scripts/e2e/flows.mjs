#!/usr/bin/env node
/**
 * 在真的 Firefox 裡跑一遍主要流程（headless，不需要 Xvfb）：
 *
 *   npm run build && FIREFOX=/path/to/firefox npm run e2e [-- 名稱…]
 *
 * 每一組各開一個全新 profile 的 Firefox，同時跑。側邊欄用的是同一份頁面開在縮窄的分頁裡，
 * 真的側邊欄外殼（開關、寬度拖曳）不在這裡驗。設定 `E2E_SHOTS=目錄` 會把沿途的畫面存下來。
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './marionette.mjs';

const extension = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');
const firefox = process.env.FIREFOX;
const shots = process.env.E2E_SHOTS;
const TOOLBAR = 'toolbar_____';
const PASSWORD = 'correct horse battery';

if (!firefox) {
  console.error('Set FIREFOX to the path of a Firefox binary (140 or later).');
  process.exit(2);
}

const seed = (d, items, parentId = TOOLBAR) =>
  d.run(
    async (list, parent) => {
      const make = async (nodes, into) => {
        const ids = {};
        for (const [title, body] of nodes) {
          const isFolder = Array.isArray(body);
          const node = await browser.bookmarks.create({ parentId: into, title, ...(isFolder ? {} : { url: body }) });
          ids[title] = node.id;
          if (isFolder) Object.assign(ids, await make(body, node.id));
        }
        return ids;
      };
      return make(list, parent);
    },
    items,
    parentId,
  );
const children = (d, id = TOOLBAR) =>
  d.run(async (folder) => (await browser.bookmarks.getChildren(folder)).map((node) => node.title), id);
const untilTitles = (d, want) =>
  d.until(
    `titles ${JSON.stringify(want)}`,
    (expected) =>
      JSON.stringify([...document.querySelectorAll('.row__title, .gcard__title')].map((el) => el.textContent.trim())) ===
      JSON.stringify(expected),
    want,
  );
const untilChildren = async (d, want, id = TOOLBAR) => {
  await d.until(
    `children ${JSON.stringify(want)}`,
    async (folder, expected) =>
      JSON.stringify((await browser.bookmarks.getChildren(folder)).map((node) => node.title)) === JSON.stringify(expected),
    id,
    want,
  );
};
const setQuery = async (d, text) => {
  await d.click('.search__input');
  await d.press('Control', 'a');
  await d.press('Backspace');
  await d.type(text);
};
/** 點選單裡圖示是 `icon` 的那一項（文字會隨語言變） */
const menuItem = async (d, icon) => {
  const nth = await d.until(
    `menu item ${icon}`,
    (name) => {
      const at = [...document.querySelectorAll('.menu .mi')].findIndex((el) => el.querySelector(`.ico[data-icon="${name}"]`));
      return at === -1 ? null : { at };
    },
    icon,
  );
  await d.click('.menu .mi', { nth: nth.at });
};
const undo = (d) => d.click('.toast .link');
const focusedId = (d) => d.run(() => document.activeElement?.closest('[data-id]')?.dataset.id ?? null);

const LINKS = [
  ['Zebra', 'https://zebra.example/animals'],
  ['Apple pie recipe', 'https://food.example/pie'],
  ['Mango', 'https://food.example/mango'],
  ['ＧｉｔＨｕｂ docs', 'https://docs.github.com/'],
];

const flows = {
  async sidebar(d, shot) {
    const ids = await seed(d, [['Work', [['Inner', 'https://inner.example/'], ['Deep', [['Bottom', 'https://zebra.example/animals']]]]], ...LINKS]);
    await d.request('settings/patch', { density: 'row' });
    await d.viewport(320);
    await d.goto('/sidebar/index.html');
    await d.click(`[data-folder="${TOOLBAR}"]`);
    const all = ['Work', ...LINKS.map(([title]) => title)];
    await untilTitles(d, all);

    // 搜尋：多個字不分順序、全形半形、site:、重複
    await setQuery(d, 'recipe food');
    await untilTitles(d, ['Apple pie recipe']);
    await setQuery(d, 'github');
    await untilTitles(d, ['ＧｉｔＨｕｂ docs']);
    await setQuery(d, 'site:food.example -pie');
    await untilTitles(d, ['Mango']);
    await setQuery(d, 'nothing at all');
    await d.until('syntax hint', () => document.querySelector('.empty__hint') !== null);
    await shot('sidebar-no-match');
    await d.press('Escape');
    await d.click('.toolbar .ib', { nth: await d.run(() => document.querySelectorAll('.toolbar .ib').length - 1) });
    await shot('sidebar-more');
    await d.press('Escape');

    // 鍵盤：/ 進搜尋、↓ 進清單、Enter 開第一筆
    await d.press('/');
    await d.until('search focused', () => document.activeElement?.classList.contains('search__input'));
    await d.press('Down');
    assert.equal(await focusedId(d), ids.Work);

    // Delete：單一書籤不問，焦點留在清單裡，復原後回到原位
    await d.press('Down');
    await d.press('Delete');
    await untilChildren(d, all.filter((title) => title !== 'Zebra'));
    await d.until('focus moved to the next row', (id) => document.activeElement?.closest('[data-id]')?.dataset.id === id, ids['Apple pie recipe']);
    await shot('sidebar-deleted');
    await undo(d);
    await untilChildren(d, all);

    // 有內容的資料夾先問，焦點在「取消」；復原後整棵回來
    await d.run((id) => document.querySelector(`[data-id="${id}"] [data-nav]`).focus(), ids.Work);
    await d.press('Delete');
    await d.until('cancel focused', () => document.activeElement?.hasAttribute('data-autofocus'));
    await shot('sidebar-confirm');
    await d.press('Escape');
    assert.deepEqual(await children(d), all);
    await d.press('Delete');
    await d.click('.menu .btn--danger');
    await untilChildren(d, all.slice(1));
    await undo(d);
    await untilChildren(d, all);
    const work = await d.run(async (parent) => (await browser.bookmarks.getChildren(parent))[0].id, TOOLBAR);
    await untilChildren(d, ['Inner', 'Deep'], work);

    // 看起來空、其實裝著小書籤的資料夾也要先問
    await seed(d, [['Looks empty', [['Bookmarklet', 'javascript:void(0)']]]]);
    await d.until('row', () => [...document.querySelectorAll('.row__title')].some((el) => el.textContent === 'Looks empty'));
    await d.run(() => [...document.querySelectorAll('.row')].find((el) => el.textContent.includes('Looks empty')).focus());
    await d.press('Delete');
    await d.click('.menu .btn--danger');
    await untilChildren(d, all);

    // 捲到下面之後在搜尋框按 ↓，要到真正的第一筆
    await seed(d, Array.from({ length: 60 }, (_, at) => [`Filler ${at}`, `https://filler.example/${at}`]), 'menu________');
    await setQuery(d, 'filler');
    await d.until('results', () => document.querySelectorAll('.row').length > 5);
    await d.run(() => { document.querySelector('.body').scrollTop = 1500; });
    await d.until('scrolled away', () => document.querySelector('[data-cell="0"]') === null);
    await d.press('Down');
    await d.until('first result', () => document.activeElement?.closest('[data-cell]')?.dataset.cell === '0');
    await setQuery(d, '');
    await untilTitles(d, all);

    // F2：改名稱與網址；不能用的網址會說明
    await d.until('list settled', (id) => document.querySelector(`[data-id="${id}"] [data-nav]`) !== null, ids.Mango);
    await d.run((id) => document.querySelector(`[data-id="${id}"] [data-nav]`).focus(), ids.Mango);
    await d.press('F2');
    await d.until('name field', () => document.activeElement?.matches('.editform input'));
    await d.type('Papaya');
    await d.press('Tab');
    await d.press('Control', 'a');
    await d.type('javascript:alert(1)');
    await d.press('Enter');
    await d.until('address refused', () => document.querySelector('.editform__error') !== null);
    await shot('sidebar-edit');
    await d.press('Control', 'a');
    await d.type('food.example/papaya');
    await d.press('Enter');
    await d.until(
      'bookmark updated',
      async (id) => {
        const [node] = await browser.bookmarks.get(id);
        return node.title === 'Papaya' && node.url === 'https://food.example/papaya';
      },
      ids.Mango,
    );

    // 排序與它的復原
    const before = ['Work', 'Zebra', 'Apple pie recipe', 'Papaya', 'ＧｉｔＨｕｂ docs'];
    await untilTitles(d, before);
    await d.click('.toolbar .ib', { nth: await d.run(() => document.querySelectorAll('.toolbar .ib').length - 1) });
    await menuItem(d, 'sort');
    await shot('sidebar-sort');
    await d.click('.menu .mi', { nth: 0 });
    await untilTitles(d, ['Work', 'Apple pie recipe', 'ＧｉｔＨｕｂ docs', 'Papaya', 'Zebra']);
    await undo(d);
    await untilTitles(d, before);

    // 多選刪除：先問，一次復原
    await d.click('.toolbar .ib', { nth: await d.run(() => [...document.querySelectorAll('.toolbar .ib')].findIndex((el) => el.querySelector('[data-icon="select"]'))) });
    await d.click('.selhead');
    await d.click('.toolbar--select .ib', { nth: 1 });
    await shot('sidebar-select');
    await menuItem(d, 'trash');
    await d.click('.menu .btn--danger');
    await untilChildren(d, []);
    await undo(d);
    await untilChildren(d, before);

    // 240px、英文與中文都不能橫向溢出
    await d.viewport(240);
    assert.equal(await d.run(() => document.documentElement.scrollWidth > window.innerWidth), false);
    await shot('sidebar-240');
  },

  async gallery(d, shot) {
    const ids = await seed(d, [
      ['One', [['a', 'https://a.example/']]],
      ['Two', [['b', 'https://b.example/'], ['c', 'https://c.example/']]],
      ['Three', [['d', 'https://d.example/'], ['e', 'https://e.example/'], ['f', 'https://f.example/']]],
      ...LINKS,
    ]);
    await d.goto(`/gallery/index.html#folder=${TOOLBAR}`);
    const all = ['One', 'Two', 'Three', ...LINKS.map(([title]) => title)];
    await untilTitles(d, all);
    await shot('gallery');

    await d.run((id) => document.querySelector(`[data-id="${id}"] [data-nav]`).focus(), ids.Mango);
    await d.press('Delete');
    await untilChildren(d, all.filter((title) => title !== 'Mango'));
    await undo(d);
    await untilChildren(d, all);

    // 群組：成員刪掉再復原，仍在群組裡、位置不變
    await d.request('grid/apply', {
      folderId: TOOLBAR,
      columns: 4,
      op: { kind: 'tag', ids: [ids.Zebra, ids['Apple pie recipe']], name: 'fruit' },
    });
    await d.until('group drawn', () => document.querySelector('[data-group-label]') !== null);
    await d.run((id) => document.querySelector(`[data-id="${id}"] [data-nav]`).focus(), ids.Zebra);
    await d.press('Delete');
    await d.until('member gone', (id) => document.querySelector(`[data-id="${id}"]`) === null, ids.Zebra);
    await undo(d);
    await setQuery(d, '#fruit');
    await untilTitles(d, ['Zebra', 'Apple pie recipe']);
    await d.press('Escape');

    // 右鍵：全部開啟；永久資料夾沒有刪除
    await d.click(`[data-id="${ids.Two}"] [data-nav]`, { button: 2 });
    await shot('gallery-folder-menu');
    await menuItem(d, 'tabs');
    await d.until('two tabs opened', async () => (await browser.tabs.query({})).length === 3);
    await d.goto('/gallery/index.html');
    await d.click(`[data-id="${TOOLBAR}"] [data-nav]`, { button: 2 });
    await d.until('menu', () => document.querySelector('.menu') !== null);
    assert.equal(await d.run(() => document.querySelector('.menu [data-icon="trash"]')), null);
    await d.press('Escape');

    await setQuery(d, 'is:duplicate');
    await d.until('no duplicates', () => document.querySelector('.empty') !== null);
    await seed(d, [['Zebra again', 'https://zebra.example/animals#top']], ids.One);
    await d.until('duplicates found', () => document.querySelectorAll('.gcard').length === 2);
  },

  async vault(d, shot) {
    const ids = await seed(d, [['Secret folder', [['Hush one', 'https://hush.example/one'], ['Hush two', 'https://hush.example/two']]], ['Hush three', 'https://hush.example/three']]);
    await d.request('settings/patch', { density: 'row', vaultEntry: 'tab' });
    await d.request('vault/create', { password: PASSWORD });
    await d.request('vault/import-many', { bookmarkIds: [ids['Secret folder'], ids['Hush three']], purgeHistory: false });
    await d.viewport(320);
    await d.goto('/sidebar/index.html');
    await d.click('[role="tab"]', { nth: 1 });
    await untilTitles(d, ['Secret folder', 'Hush three']);

    await setQuery(d, 'hush -three');
    await untilTitles(d, ['Hush one', 'Hush two']);
    await d.press('Escape');

    // 單一刪除與復原
    await d.press('Down');
    await d.press('Down');
    await d.press('Delete');
    await untilTitles(d, ['Secret folder']);
    assert.equal(await d.run(() => document.querySelector('.toast').textContent.includes('Hush')), false);
    await undo(d);
    await untilTitles(d, ['Secret folder', 'Hush three']);

    // 刪資料夾：內容移到上一層，復原後回到資料夾裡
    await d.click('[data-folder]', { button: 2 });
    await shot('vault-folder-menu');
    await menuItem(d, 'trash');
    await shot('vault-confirm');
    await d.click('.menu .btn--danger');
    await d.until('contents lifted', () => document.querySelectorAll('.row__title').length === 3);
    await undo(d);
    await untilTitles(d, ['Secret folder', 'Hush three']);
    await d.click('[data-folder]');
    await untilTitles(d, ['Hush one', 'Hush two']);

    // 編輯
    await d.click('.row--link', { button: 2 });
    await menuItem(d, 'rename');
    await d.until('name field', () => document.activeElement?.matches('.editform input'));
    await d.type('Quiet one');
    await d.press('Enter');
    await untilTitles(d, ['Quiet one', 'Hush two']);

    // 編輯框開著時上鎖：上面的名稱與網址要跟著消失
    await d.run(() => document.querySelector('.row--link').focus());
    await d.press('F2');
    await d.until('edit open', () => document.querySelector('.editform') !== null);
    await d.request('vault/lock');
    await d.until('edit closed on lock', () => document.querySelector('.editform') === null);
    await d.request('vault/unlock', { password: PASSWORD });

    // 上鎖之後復原代號就失效，而且儲存空間裡沒有明文
    const [first] = await d.request('vault/list');
    const { undo: token } = await d.request('vault/delete', { ids: [first.id] });
    assert.ok(token);
    await d.request('vault/lock');
    await d.until('locked', () => document.querySelector('input[type="password"]') !== null);
    await d.request('vault/unlock', { password: PASSWORD });
    await assert.rejects(d.request('vault/undo-delete', { undo: token }));
    const stored = await d.run(async () => JSON.stringify(await browser.storage.local.get(null)));
    assert.equal(/hush|quiet|secret folder/i.test(stored), false);
  },

  async addPage(d, shot) {
    const server = createServer((_, response) => {
      response.setHeader('content-type', 'text/html');
      response.end('<!doctype html><title>Fixture page</title><h1>Fixture</h1>');
    });
    await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
    const url = `http://127.0.0.1:${server.address().port}/`;
    try {
      // 最上層不列空的永久資料夾，先放一筆進去
      await seed(d, [LINKS[0]]);
      await d.grantHosts();
      await d.goto('/sidebar/index.html');
      await d.until('host access', () => browser.permissions.contains({ origins: ['<all_urls>'] }));
      await d.goto('/sidebar/index.html');
      await d.click(`[data-folder="${TOOLBAR}"]`);
      const button = () => document.querySelector('.nav [data-icon="page-plus"]')?.closest('button') ?? null;
      assert.equal(await d.run(button), null, 'an extension page itself cannot be added');
      // 頁面放到背景，讓測試頁成為「目前頁面」—— 側邊欄真正的處境
      await d.run((address) => browser.tabs.create({ url: address, active: true }).then(() => undefined), url);
      await d.until('button shows up', () => {
        const found = document.querySelector('.nav [data-icon="page-plus"]')?.closest('button');
        return found?.title.includes('Fixture page');
      });
      await d.run(() => document.querySelector('.nav [data-icon="page-plus"]').closest('button').click());
      await untilChildren(d, ['Zebra', 'Fixture page']);
      await d.until('already there', () => document.querySelector('.nav [data-icon="page-plus"]')?.closest('button').disabled);
    } finally {
      server.close();
    }
    void shot;
  },

  async options(d, shot) {
    await d.goto('/options/index.html');
    const background = () => getComputedStyle(document.body).backgroundColor;
    await d.click('#appearance [role="radio"], #appearance .seg button', { nth: 2 });
    await d.until('dark', () => document.documentElement.dataset.theme === 'dark');
    const dark = await d.run(background);
    await shot('options-dark');
    await d.goto('/gallery/index.html');
    assert.equal(await d.run(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await d.run(background), dark);
    await d.goto('/options/index.html');
    await d.click('#appearance [role="radio"], #appearance .seg button', { nth: 1 });
    await d.until('light', () => document.documentElement.dataset.theme === 'light');
    assert.notEqual(await d.run(background), dark);

    // 數字：清空重打的途中不寫入，超出範圍夾回來
    await d.click('#previews .input--num');
    await d.press('Control', 'a');
    await d.press('Backspace');
    await d.type('45');
    assert.notEqual((await d.request('settings/get')).thumbMaxAgeDays, 45);
    await d.press('Enter');
    await d.until('saved', async () => {
      const reply = await browser.runtime.sendMessage({ channel: 'request', kind: 'settings/get' });
      return reply.data.thumbMaxAgeDays === 45;
    });
    await shot('options-light');
  },
};

const wanted = process.argv.slice(2);
const names = Object.keys(flows).filter((name) => wanted.length === 0 || wanted.includes(name));
let failed = 0;
await Promise.all(
  names.map(async (name, at) => {
    const started = Date.now();
    // 兩種語言、兩種主題都要走到，不必每一組都跑四遍
    const d = await launch({ firefox, extension, dark: at % 2 === 1 });
    const shot = async (label) => {
      if (shots) await d.screenshot(join(shots, `${label}.png`));
    };
    try {
      await d.goto('/options/index.html');
      await flows[name](d, shot);
      console.log(`ok    ${name} (${Date.now() - started} ms)`);
    } catch (error) {
      failed += 1;
      console.log(`FAIL  ${name}: ${error.stack}`);
      if (shots) await d.screenshot(join(shots, `FAIL-${name}.png`)).catch(() => undefined);
    } finally {
      await d.close();
    }
  }),
);
process.exit(failed === 0 ? 0 : 1);
