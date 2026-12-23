/**
 * 最小的 Marionette 客戶端：不需要 Xvfb、geckodriver 或任何額外套件就能驅動 `firefox --headless`。
 *
 * 每次啟動都用全新的暫存 profile；擴充套件的內部 UUID 先寫死在 prefs 裡，頁面網址因此是固定的。
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createConnection, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const EXTENSION_ID = 'bookmark-preview@andytw366.github.io';
const UUID = '7d1f5c8e-3b0a-4c52-9a57-0123456789ab';
export const ORIGIN = `moz-extension://${UUID}`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 讓系統挑一個沒人用的埠，平行跑兩份才不會互撞 */
async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function connect(port, isAlive) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (!isAlive()) {
      throw new Error('Firefox exited before Marionette was ready');
    }
    const socket = await new Promise((resolve) => {
      const candidate = createConnection({ port, host: '127.0.0.1' });
      candidate.once('connect', () => resolve(candidate));
      candidate.once('error', () => resolve(null));
    });
    if (socket !== null) {
      return socket;
    }
    await sleep(100);
  }
  throw new Error('Marionette did not start within 30s');
}

export async function launch({ firefox, extension, dark = false, width = 1280, height = 900, locale, prefs = {} }) {
  const profile = mkdtempSync(join(tmpdir(), 'bookmark-preview-e2e-'));
  const port = await freePort();
  const all = {
    'marionette.port': port,
    'extensions.webextensions.uuids': JSON.stringify({ [EXTENSION_ID]: UUID }),
    'browser.aboutwelcome.enabled': false,
    'browser.startup.homepage_override.mstone': 'ignore',
    'browser.shell.checkDefaultBrowser': false,
    'datareporting.policy.dataSubmissionEnabled': false,
    'toolkit.telemetry.enabled': false,
    'app.update.enabled': false,
    'layout.css.prefers-color-scheme.content-override': dark ? 0 : 1,
    ...(locale === undefined ? {} : { 'intl.locale.requested': locale }),
    ...prefs,
  };
  writeFileSync(
    join(profile, 'user.js'),
    Object.entries(all)
      .map(([key, value]) => `user_pref(${JSON.stringify(key)}, ${JSON.stringify(value)});`)
      .join('\n'),
  );

  const child = spawn(
    firefox,
    ['--headless', '--marionette', '--no-remote', '--profile', profile],
    { stdio: 'ignore', env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1', MOZ_HEADLESS_WIDTH: String(width), MOZ_HEADLESS_HEIGHT: String(height) } },
  );
  let alive = true;
  const exited = new Promise((resolve) => {
    child.once('exit', () => {
      alive = false;
      resolve();
    });
  });
  const cleanUp = async () => {
    if (alive) {
      child.kill('SIGTERM');
      await Promise.race([exited, sleep(5_000)]);
      if (alive) {
        child.kill('SIGKILL');
        await exited;
      }
    }
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };

  try {
    const socket = await connect(port, () => alive);
    const pending = new Map();
    let buffer = Buffer.alloc(0);
    let nextId = 1;
    socket.on('error', () => undefined);
    socket.on('close', () => {
      for (const { reject } of pending.values()) {
        reject(new Error('Marionette connection closed'));
      }
      pending.clear();
    });
    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      for (;;) {
        const colon = buffer.indexOf(58);
        if (colon < 0) return;
        const end = colon + 1 + Number(buffer.subarray(0, colon).toString());
        if (buffer.length < end) return;
        const message = JSON.parse(buffer.subarray(colon + 1, end).toString());
        buffer = buffer.subarray(end);
        if (!Array.isArray(message)) continue; // 開場白
        const [, id, error, result] = message;
        const waiter = pending.get(id);
        pending.delete(id);
        if (error) waiter?.reject(new Error(`${error.error}: ${error.message}`));
        else waiter?.resolve(result);
      }
    });
    const send = (command, params = {}) =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        const body = JSON.stringify([0, id, command, params]);
        socket.write(`${Buffer.byteLength(body)}:${body}`);
      });

    await send('WebDriver:NewSession', { capabilities: { alwaysMatch: { unhandledPromptBehavior: 'ignore' } } });
    await send('WebDriver:SetTimeouts', { script: 10_000, pageLoad: 10_000, implicit: 0 });
    await send('Addon:Install', { path: extension, temporary: true });

    return makeDriver(send, async () => {
      socket.destroy();
      await cleanUp();
    });
  } catch (error) {
    await cleanUp();
    throw error;
  }
}

function makeDriver(send, close) {
  /** 在頁面裡執行 `fn(...args)`（可以是 async），回傳值要能 JSON 化 */
  const run = async (fn, ...args) => {
    const { value } = await send('WebDriver:ExecuteAsyncScript', {
      script: `const done = arguments[arguments.length - 1];
        const args = Array.prototype.slice.call(arguments, 0, -1);
        Promise.resolve().then(() => (${fn.toString()})(...args)).then(
          (value) => done({ value: value === undefined ? null : value }),
          (error) => done({ error: String(error) + ' ' + ((error && error.stack) || '') }));`,
      args,
      newSandbox: false,
      sandbox: null,
    });
    if (value.error !== undefined) throw new Error(value.error);
    return value.value;
  };

  /** 等到 `fn` 回傳真值；逾時就丟錯（訊息帶著等的是什麼） */
  const until = async (label, fn, ...args) => {
    const deadline = Date.now() + 8_000;
    let last;
    while (Date.now() < deadline) {
      last = await run(fn, ...args);
      if (last) return last;
      await sleep(40);
    }
    throw new Error(`timed out waiting for: ${label} (last: ${JSON.stringify(last)})`);
  };

  const inChrome = async (work) => {
    await send('Marionette:SetContext', { value: 'chrome' });
    try {
      return await work();
    } finally {
      await send('Marionette:SetContext', { value: 'content' });
    }
  };

  const center = (selector, nth) =>
    until(
      `element ${selector} [${nth}]`,
      (css, index) => {
        const element = document.querySelectorAll(css)[index];
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return rect.width === 0
          ? null
          : { x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) };
      },
      selector,
      nth,
    );

  const pointer = (actions) =>
    send('WebDriver:PerformActions', {
      actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions }],
    });

  const KEYS = {
    Enter: '\uE007', Escape: '\uE00C', Tab: '\uE004', Backspace: '\uE003', Up: '\uE013', Down: '\uE015',
    Left: '\uE012', Right: '\uE014', Home: '\uE011', End: '\uE010', Shift: '\uE008', Control: '\uE009',
    Delete: '\uE017', F2: '\uE032', F10: '\uE03A',
  };

  const driver = {
    send,
    run,
    until,
    inChrome,
    sleep,
    close,
    /**
     * 新版 Firefox 不讓 WebDriver:Navigate 進 moz-extension:，所以從瀏覽器那一側載入。
     * 先經過 about:blank：只差 #hash 的兩個網址否則會被當成同一份文件，頁面不會重載。
     */
    goto: async (path) => {
      const url = path.startsWith('/') ? ORIGIN + path : path;
      for (const target of ['about:blank', url]) {
        await inChrome(() =>
          send('WebDriver:ExecuteScript', {
            script: `const policy = WebExtensionPolicy.getByID('${EXTENSION_ID}');
              gBrowser.selectedBrowser.loadURI(Services.io.newURI(arguments[0]), {
                triggeringPrincipal: arguments[0].startsWith('moz-extension:')
                  ? policy.extension.principal
                  : Services.scriptSecurityManager.getSystemPrincipal(),
              });`,
            args: [target],
          }),
        );
        const deadline = Date.now() + 8_000;
        for (;;) {
          // 換頁途中執行環境會消失，那種錯誤只代表「還沒好」
          const ready = await run((want) => location.href === want && document.readyState === 'complete', target).catch(
            () => false,
          );
          if (ready) break;
          if (Date.now() > deadline) throw new Error(`navigation timed out: ${target}`);
          await sleep(25);
        }
      }
    },
    /** 呼叫背景頁（與 `shared/messages.ts` 的 `request` 同一種信封） */
    request: async (kind, payload = null) => {
      const result = await run(
        (k, p) => browser.runtime.sendMessage({ channel: 'request', kind: k, payload: p === null ? undefined : p }),
        kind,
        payload,
      );
      if (!result.ok) throw new Error(`${kind}: ${result.error}`);
      return result.data;
    },
    click: async (selector, { nth = 0, button = 0 } = {}) => {
      const at = await center(selector, nth);
      await pointer([
        { type: 'pointerMove', duration: 0, ...at },
        { type: 'pointerDown', button },
        { type: 'pointerUp', button },
      ]);
    },
    hover: async (selector, nth = 0) => {
      await pointer([{ type: 'pointerMove', duration: 0, ...(await center(selector, nth)) }]);
    },
    /** 按鍵；`press('Control', 'Shift', 'Down')` 是組合鍵 */
    press: async (...keys) => {
      const values = keys.map((key) => KEYS[key] ?? key);
      await send('WebDriver:PerformActions', {
        actions: [
          {
            type: 'key',
            id: 'keyboard',
            actions: [
              ...values.map((value) => ({ type: 'keyDown', value })),
              ...values.toReversed().map((value) => ({ type: 'keyUp', value })),
            ],
          },
        ],
      });
    },
    type: async (text) => {
      await send('WebDriver:PerformActions', {
        actions: [
          {
            type: 'key',
            id: 'keyboard',
            actions: [...text].flatMap((value) => [
              { type: 'keyDown', value },
              { type: 'keyUp', value },
            ]),
          },
        ],
      });
    },
    /** 把分頁內容縮成側邊欄的寬度（真的側邊欄是同一份頁面，只差在窄） */
    viewport: async (width) => {
      await inChrome(() =>
        send('WebDriver:ExecuteScript', {
          script: `const box = gBrowser.selectedBrowser;
            box.style.maxWidth = arguments[0] === null ? '' : arguments[0] + 'px';`,
          args: [width],
        }),
      );
      await sleep(150);
    },
    /** 直接授予 <all_urls>（權限提示是 XUL 面板，這裡驗的不是它） */
    grantHosts: () =>
      inChrome(async () => {
        const { value } = await send('WebDriver:ExecuteAsyncScript', {
          script: `const done = arguments[arguments.length - 1];
            const { ExtensionPermissions } = ChromeUtils.importESModule('resource://gre/modules/ExtensionPermissions.sys.mjs');
            const policy = WebExtensionPolicy.getByID(arguments[0]);
            ExtensionPermissions.add(arguments[0], { permissions: [], origins: ['<all_urls>'] }, policy.extension)
              .then(() => done('ok'), (error) => done(String(error)));`,
          args: [EXTENSION_ID],
        });
        if (value !== 'ok') throw new Error(value);
      }),
    screenshot: async (file) => {
      const { value } = await send('WebDriver:TakeScreenshot', { full: false, hash: false });
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, Buffer.from(value, 'base64'));
    },
  };
  return driver;
}
