/**
 * 「復原刪除」的暫存：只記最近一次，放在記憶體裡。
 *
 * 不寫進 storage 是刻意的。隱私空間那一份含有明文的標題與網址，本來就不能落地；
 * 一般書籤那一份寫下來則等於把使用者剛刪掉的東西又留了一份。背景頁最快也要閒置約 30 秒
 * 才會被卸載，比畫面上「復原」按鈕存在的時間長，所以記憶體就夠了。
 *
 * 每一筆有自己的 token：畫面上的按鈕只復原它自己那一次，不會按到後來那次的刪除。
 */
export const UNDO_TTL_MS = 60_000;

export interface UndoSlot<T> {
  put: (value: T) => string;
  /** 取出並清空（一次只能復原一次）。過期、已用過、或被後來的刪除取代時回 null */
  take: (token: string) => T | null;
  clear: () => void;
}

export function createUndoSlot<T>(
  now: () => number = Date.now,
  newToken: () => string = () => crypto.randomUUID(),
): UndoSlot<T> {
  let held: { token: string; value: T; at: number } | null = null;
  return {
    put: (value) => {
      held = { token: newToken(), value, at: now() };
      return held.token;
    },
    take: (token) => {
      const current = held;
      if (current === null || current.token !== token) {
        return null;
      }
      held = null;
      return now() - current.at > UNDO_TTL_MS ? null : current.value;
    },
    clear: () => {
      held = null;
    },
  };
}
