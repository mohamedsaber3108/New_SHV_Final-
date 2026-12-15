import { ExternalLink } from "lucide-react";
import { useI18n } from "@/i18n";
import { localized, type PortfolioCompany } from "@/services/content";

const CompanyCard = ({ c }: { c: PortfolioCompany }) => {
  const { lang } = useI18n();
  return (
    <article className="flex h-full flex-col scroll-rise rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        {c.logo ? (
          <img src={c.logo} alt="" className="h-11 w-11 rounded-lg object-contain" loading="lazy" />
        ) : (
          <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 font-display text-sm font-bold text-primary">
            {c.name.slice(0, 2)}
          </span>
        )}
        {c.stage && <span className="rounded-full bg-surface px-2.5 py-1 font-mono text-[10px] text-text-secondary">{c.stage}</span>}
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{c.name}</h3>
      <p className="mt-1 flex-1 font-body text-sm text-text-secondary">{localized(lang, c.one_liner, c.one_liner_ar)}</p>
      <div className="mt-4 flex items-center justify-between gap-3 font-body text-xs text-text-secondary">
        <span>{[c.sector, c.country].filter(Boolean).join(" · ")}</span>
        {c.website && (
          <a href={c.website} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[24px] min-w-[24px] items-center gap-1 rounded text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="sr-only">{c.name}</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
};

/** Published companies from the admin. */
const PortfolioGrid = ({ companies }: { companies: PortfolioCompany[] }) => (
  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {companies.map((c) => (
      <li key={`${c.name}-${c.website}`}>
        <CompanyCard c={c} />
      </li>
    ))}
  </ul>
);

export default PortfolioGrid;
