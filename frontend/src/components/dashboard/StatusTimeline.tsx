import { Check, Circle, Heart } from "lucide-react";
import { useI18n } from "@/i18n";

/**
 * Application status timeline. Stages come from the real `status` only.
 * The API stores no per-stage dates, so the only dates shown are `created_at` (on "Submitted")
 * and `updated_at` (as "Last updated", never as the date of a stage).
 * Declined is final: we cannot know how far the application got, so earlier stages are not claimed.
 */
const STAGES = ["submitted", "under_review", "interview", "accepted"] as const;
const DECLINED_STAGES = ["submitted", "declined"] as const;

const fmt = (iso: string | null | undefined, lang: string) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { month: "short", day: "numeric", year: "numeric" });
};

const StatusTimeline = ({ status, createdAt, updatedAt }: { status: string; createdAt?: string | null; updatedAt?: string | null }) => {
  const { t, lang } = useI18n();
  const stages: readonly string[] = status === "declined" ? DECLINED_STAGES : STAGES;
  const currentIdx = Math.max(0, stages.indexOf(status));
  const submitted = fmt(createdAt, lang);
  const updated = fmt(updatedAt, lang);

  return (
    <div>
      <ol className="space-y-0" aria-label={t("dash.timeline.label")}>
        {stages.map((s, i) => {
          const current = i === currentIdx;
          const done = i < currentIdx || (current && (s === "accepted" || s === "declined"));
          const last = i === stages.length - 1;
          const Icon = s === "declined" ? Heart : done ? Check : Circle;
          return (
            <li key={s} aria-current={current ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
              {!last && (
                <span aria-hidden="true" className={`absolute start-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${i < currentIdx ? "bg-primary" : "bg-border"}`} />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                  current ? "border-primary bg-primary text-primary-foreground" : done ? "border-primary bg-card text-primary" : "border-border bg-card text-text-secondary"
                }`}
              >
                <Icon size={14} />
              </span>
              <div className="min-w-0 pt-1">
                <p className={`font-display text-sm ${current ? "font-bold text-foreground" : "font-medium text-text-secondary"}`}>
                  {t(`dash.status.${s}`)}
                  <span className="sr-only">
                    {" — "}
                    {current ? t("dash.timeline.current") : done ? t("dash.timeline.done") : t("dash.timeline.upcoming")}
                  </span>
                </p>
                {s === "submitted" && submitted && <p className="font-body text-xs text-text-secondary">{submitted}</p>}
                {current && <p className="mt-0.5 font-body text-xs text-text-secondary">{t(`dash.timeline.hint.${s}`)}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {updated && <p className="mt-4 border-t border-border pt-3 font-body text-xs text-text-secondary">{t("dash.timeline.updated", { date: updated })}</p>}
    </div>
  );
};

export default StatusTimeline;
