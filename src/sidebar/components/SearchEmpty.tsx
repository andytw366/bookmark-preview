import { t } from '@/shared/i18n';

/** 搜尋不到東西。`hint` 時順便說還能怎麼找 —— 這是最需要知道語法的時候 */
export function SearchEmpty({ hint }: { hint: boolean }) {
  return (
    <div className="empty">
      <p>{t('search_no_match')}</p>
      {hint ? <p className="empty__hint">{t('search_syntax_hint')}</p> : null}
    </div>
  );
}
