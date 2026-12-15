import { Link } from "react-router-dom";
import type { Cohort, CohortStatus } from "@/services/gateway";
import { useI18n } from "@/i18n";

const formatDate = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

const GROUPS: CohortStatus[] = ["open", "upcoming", "past"];

const CohortCard = ({ cohort }: { cohort: Cohort }) => {
  const { t, tOr, lang } = useI18n();
  const theme = tOr(`cohorts.names.${cohort.id}.theme`, cohort.theme);
  const meta: string[] = [];
  if (cohort.size_target) meta.push(t("cohorts.size", { n: cohort.size_target }));
  if (cohort.weeks) meta.push(t("cohorts.weeks", { n: cohort.weeks }));

  let dates: string;
  if (cohort.dates_tba) dates = t("cohorts.datesTba");
  else if (cohort.applications_open && cohort.apply_close)
    dates = t("cohorts.applyUntil", { date: formatDate(cohort.apply_close, lang) });
  else if (cohort.apply_open) dates = t("cohorts.appsOpenOn", { date: formatDate(cohort.apply_open, lang) });
  else dates = t("cohorts.datesTba");

  return (
    <article className="flex h-full flex-col card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-widest text-text-secondary">{cohort.name}</p>
        {cohort.applications_open && (
          <span className="rounded-full border border-primary/40 px-2.5 py-0.5 font-body text-xs text-primary">
            {t("cohorts.applicationsOpen")}
          </span>
        )}
      </div>
      <h3 className="mt-2 font-display text-xl font-semibold text-foreground">{theme}</h3>
      {meta.length > 0 && <p className="mt-2 font-body text-sm text-text-secondary">{meta.join(" · ")}</p>}
      <p className="mt-3 flex-1 font-body text-sm text-text-secondary">{dates}</p>
      {cohort.applications_open && (
        <Link
          to={`/apply?type=startup&cohort=${encodeURIComponent(cohort.id)}`}
          className="mt-5 inline-block self-start rounded-lg bg-primary px-5 py-2.5 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {t("cohorts.apply")}
        </Link>
      )}
    </article>
  );
};

/** Cohorts grouped by open / upcoming / past. Empty groups are skipped. */
const CohortList = ({ cohorts }: { cohorts: Cohort[] }) => {
  const { t } = useI18n();
  return (
    <div className="space-y-12">
      {GROUPS.map((group) => {
        const items = cohorts.filter((c) => c.status === group);
        if (items.length === 0) return null;
        return (
          <section key={group} aria-labelledby={`cohorts-${group}`}>
            <h2 id={`cohorts-${group}`} className="mb-5 font-display text-2xl font-semibold text-foreground">
              {t(`cohorts.group.${group}`)}
            </h2>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((c) => (
                <li key={c.id}>
                  <CohortCard cohort={c} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export { CohortCard };
export default CohortList;
