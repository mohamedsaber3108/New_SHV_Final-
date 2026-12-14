import { Languages } from "lucide-react";
import { useI18n } from "@/i18n";

/** Toggles EN <-> AR. The label shows the language you will switch to. */
const LanguageSwitcher = ({ className = "" }: { className?: string }) => {
  const { lang, setLang, t } = useI18n();
  const next = lang === "en" ? "ar" : "en";
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      lang={next}
      aria-label={`${t("common.language")}: ${next === "ar" ? "العربية" : "English"}`}
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-2.5 font-body text-sm text-text-secondary transition-colors hover:border-primary/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
    >
      <Languages size={16} aria-hidden="true" />
      <span>{next === "ar" ? "ع" : "EN"}</span>
    </button>
  );
};

export default LanguageSwitcher;
