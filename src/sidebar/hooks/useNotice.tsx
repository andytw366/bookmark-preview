import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Toast } from '../../ui/Toast';

export interface NoticeAction {
  label: string;
  onClick: () => void;
}

interface Notice {
  id: number;
  text: string;
  action: NoticeAction | undefined;
}

/** 提示存在多久。背景頁清孤兒預覽圖的時間（`bookmark-watcher.ts`）要比它長，復原才接得回來 */
export const NOTICE_MS = 10_000;

export type Notify = (text: string | null, action?: NoticeAction) => void;

/**
 * 操作結果的提示（側邊欄與全頁瀏覽共用），一次一則，新的蓋掉舊的。
 *
 * 倒數只由 `Toast` 負責。這裡以前另外有一個 10 秒的計時器，於是滑鼠停在提示上時
 * `Toast` 雖然暫停了，訊息還是照樣消失 —— 現在上面有「復原」可以按，那就是按到一半不見。
 */
export function useNotice(): { notify: Notify; toast: ReactNode } {
  const [notice, setNotice] = useState<Notice | null>(null);
  const serial = useRef(0);
  const notify = useCallback<Notify>((text, action) => {
    serial.current += 1;
    setNotice(text === null ? null : { id: serial.current, text, action });
  }, []);
  const toast =
    notice === null ? null : (
      <Toast
        // 同一句話連續出現兩次也要重新計時
        key={notice.id}
        timeout={NOTICE_MS}
        onClose={() => {
          notify(null);
        }}
        action={
          notice.action === undefined
            ? undefined
            : {
                label: notice.action.label,
                onClick: () => {
                  notify(null);
                  notice.action?.onClick();
                },
              }
        }
      >
        {notice.text}
      </Toast>
    );
  return { notify, toast };
}
