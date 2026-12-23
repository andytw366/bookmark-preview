import type { ThumbRecord } from '@/shared/types';
import { t } from '@/shared/i18n';

/**
 * 縮圖的 IndexedDB 存取層。
 *
 * 背景頁與側邊欄同屬一個擴充套件 origin，因此共用同一個 IndexedDB。
 * 側邊欄直接讀取而不透過訊息傳圖，可以省掉每張縮圖的序列化來回 ——
 * 這在一次渲染數十張縮圖時差別很明顯。
 *
 * 例外是隱私書籤的縮圖：那些是密文，解密金鑰只存在背景頁記憶體，
 * 必須向背景頁索取明文（見 M3）。
 */
const DB_NAME = 'bookmark-preview';
const DB_VERSION = 1;
const STORE = 'thumbs';

let cached: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  cached ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'key' });
        store.createIndex('capturedAt', 'capturedAt');
      }
    };
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      cached = null;
      reject(request.error ?? new Error(t('thumbdb_open_failed')));
    };
  });
  return cached;
}

function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = work(tx.objectStore(STORE));
        request.onsuccess = () => {
          resolve(request.result);
        };
        request.onerror = () => {
          reject(request.error ?? new Error(t('thumbdb_request_failed')));
        };
      }),
  );
}

export async function getThumb(key: string): Promise<ThumbRecord | undefined> {
  return run<ThumbRecord | undefined>('readonly', (store) => store.get(key) as IDBRequest<ThumbRecord | undefined>);
}

export async function putThumb(record: ThumbRecord): Promise<void> {
  await run('readwrite', (store) => store.put(record));
}

export async function deleteThumb(key: string): Promise<void> {
  await run('readwrite', (store) => store.delete(key));
}

/** 一次刪很多張：同一個交易，不要一張一個（幾千張時差很多） */
export async function deleteThumbs(keys: readonly string[]): Promise<void> {
  if (keys.length === 0) {
    return;
  }
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const key of keys) {
      store.delete(key);
    }
    tx.oncomplete = () => {
      resolve();
    };
    tx.onabort = () => {
      reject(tx.error ?? new Error(t('thumbdb_request_failed')));
    };
  });
}

/** 一筆一筆走過去，同時只有一張圖在記憶體裡（`getAll` 會把整個資料庫的圖都載進來） */
async function eachThumb(visit: (record: ThumbRecord) => void): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor === null) {
        resolve();
        return;
      }
      visit(cursor.value as ThumbRecord);
      cursor.continue();
    };
    request.onerror = () => {
      reject(request.error ?? new Error(t('thumbdb_request_failed')));
    };
  });
}

export async function listKeys(): Promise<string[]> {
  const keys = await run<IDBValidKey[]>('readonly', (store) => store.getAllKeys());
  return keys.map(String);
}

export interface ThumbUsage {
  count: number;
  bytes: number;
}

/** `include` 決定哪些鍵算進來（預設全部） */
export async function usage(include: (key: string) => boolean = () => true): Promise<ThumbUsage> {
  const total: ThumbUsage = { count: 0, bytes: 0 };
  await eachThumb((record) => {
    if (include(record.key)) {
      total.count += 1;
      total.bytes += record.bytes.byteLength;
    }
  });
  return total;
}

/** 刪除早於 cutoff 的縮圖（只動 `include` 認可的鍵，預設全部），回傳刪除筆數。 */
export async function pruneOlderThan(cutoff: number, include: (key: string) => boolean = () => true): Promise<number> {
  // 只讀索引上的鍵，不碰圖片本身
  const keys = await run<IDBValidKey[]>('readonly', (store) =>
    store.index('capturedAt').getAllKeys(IDBKeyRange.upperBound(cutoff, true)),
  );
  const stale = keys.map(String).filter(include);
  await deleteThumbs(stale);
  return stale.length;
}

/** 只保留 keep 集合中的縮圖，用於清掉已刪除書籤留下的孤兒。 */
export async function pruneMissing(keep: ReadonlySet<string>): Promise<number> {
  const keys = await listKeys();
  const orphans = keys.filter((key) => !keep.has(key));
  await deleteThumbs(orphans);
  return orphans.length;
}
