import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import en from "./en.json";
import ar from "./ar.json";

export type Lang = "en" | "ar";
export const LANGUAGES: Lang[] = ["en", "ar"];
export const STORAGE_KEY = "shv-lang";

type Dict = { [key: string]: string | Dict };
const dictionaries: Record<Lang, Dict> = { en: en as Dict, ar: ar as Dict };

const lookup = (dict: Dict, key: string): string | undefined => {
  let node: string | Dict | undefined = dict;
  for (const part of key.split(".")) {
    if (node === undefined || typeof node === "string") return undefined;
    node = node[part];
  }
  return typeof node === "string" ? node : undefined;
};

/** Translate `key` for `lang`. Falls back to English, then to the key itself. */
export const translate = (lang: Lang, key: string, vars?: Record<string, string | number>): string => {
  const raw = lookup(dictionaries[lang], key) ?? lookup(dictionaries.en, key) ?? key;
  return vars ? raw.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`)) : raw;
};

export const dirOf = (lang: Lang): "ltr" | "rtl" => (lang === "ar" ? "rtl" : "ltr");

/** True when `key` exists in `lang` or in English. */
export const hasKey = (lang: Lang, key: string): boolean =>
  lookup(dictionaries[lang], key) !== undefined || lookup(dictionaries.en, key) !== undefined;

const readStoredLang = (): Lang => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "ar" || stored === "en" ? stored : "en";
  } catch {
    return "en";
  }
};

interface I18nValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Like `t`, but returns `fallback` (e.g. copy that came from the API) when the key is missing. */
  tOr: (key: string, fallback: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export const I18nProvider = ({ children, initialLang }: { children: ReactNode; initialLang?: Lang }) => {
  const [lang, setLangState] = useState<Lang>(() => initialLang ?? readStoredLang());

  // Keep <html lang dir> in sync so CSS logical properties and screen readers follow the language.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dirOf(lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be blocked (private mode); the language still changes for this visit */
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      dir: dirOf(lang),
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      tOr: (key, fallback) => (hasKey(lang, key) ? translate(lang, key) : fallback),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nValue => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
};

/** Returns the translate function: `const t = useT(); t("nav.gateway")`. */
export const useT = () => useI18n().t;
