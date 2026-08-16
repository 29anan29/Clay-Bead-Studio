import { useCallback, useEffect, useState } from 'react';
import { I18N, LANG_STORAGE_KEY, type LangKey } from '../constants/config';

const fmt = (s: string, vars?: Record<string, string | number>): string =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : s;

type Dict = (typeof I18N)['en'];

export function useI18n(): {
  lang: LangKey;
  setLang: (l: LangKey) => void;
  t: (key: keyof Dict, vars?: Record<string, string | number>) => string;
} {
  const [lang, setLang] = useState<LangKey>(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'zh' ? 'zh' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const t = useCallback(
    (key: keyof Dict, vars?: Record<string, string | number>): string => {
      const dict = I18N[lang] ?? I18N.en;
      return fmt((dict[key] ?? I18N.en[key] ?? key) as string, vars);
    },
    [lang],
  );

  return { lang, setLang, t };
}
