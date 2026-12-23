import { useEffect, useState } from 'react';

/**
 * 有範圍的整數輸入框。
 *
 * 打字的途中不寫入，離開欄位或按 Enter 才夾進範圍並存檔。每按一鍵就存的話，清空重打時
 * 欄位會立刻彈回舊值（刪不掉第一個數字），途中的半個數字也會真的生效 —— 自動上鎖要改成
 * 30 分鐘，中間有一刻是 3 分鐘。
 */
export function NumberField({
  value,
  min,
  max,
  label,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  label: string;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (): void => {
    const typed = Math.round(Number(draft));
    const next = draft.trim() === '' || !Number.isFinite(typed) ? value : Math.min(max, Math.max(min, typed));
    setDraft(String(next));
    if (next !== value) {
      onCommit(next);
    }
  };

  return (
    <input
      className="input input--lg input--num"
      type="number"
      min={min}
      max={max}
      aria-label={label}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commit();
        }
      }}
    />
  );
}
