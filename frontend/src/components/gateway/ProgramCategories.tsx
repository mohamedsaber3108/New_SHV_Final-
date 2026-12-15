import { Link } from "react-router-dom";
import { Bot, Cloud, Code2, Headphones, Users, type LucideIcon } from "lucide-react";
import { useT } from "@/i18n";

export const PROGRAM_CATEGORIES: { id: string; icon: LucideIcon }[] = [
  { id: "cloud-credits", icon: Cloud },
  { id: "ai-model-credits", icon: Bot },
  { id: "cx-ai", icon: Headphones },
  { id: "crm", icon: Users },
  { id: "devtools", icon: Code2 },
];

/**
 * Empty state for the programs list: shows the kinds of programs SHV is building,
 * without naming any vendor, plus the apply call to action.
 */
const ProgramCategories = () => {
  const t = useT();
  return (
    <div className="card-lift scroll-rise rounded-2xl border border-border bg-card p-6 md:p-8">
      <h3 className="font-display text-2xl font-semibold text-foreground">{t("gateway.programs.emptyTitle")}</h3>
      <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-text-secondary">
        {t("gateway.programs.emptyBody")}
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PROGRAM_CATEGORIES.map(({ id, icon: Icon }) => (
          <li
            key={id}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 font-body text-sm text-foreground"
          >
            <Icon size={18} className="shrink-0 text-primary" aria-hidden="true" />
            {t(`gateway.categories.${id}`)}
          </li>
        ))}
      </ul>
      <Link
        to="/apply?type=startup"
        className="mt-6 inline-block rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {t("gateway.cta")}
      </Link>
    </div>
  );
};

export default ProgramCategories;
