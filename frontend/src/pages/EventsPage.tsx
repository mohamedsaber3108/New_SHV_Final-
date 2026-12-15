import { CalendarDays, CalendarPlus, ExternalLink, MapPin } from "lucide-react";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import { CardsSkeleton, EmptyState, ErrorState } from "@/components/sections/DataStates";
import { useI18n } from "@/i18n";
import { localized, useEvents, type SiteEvent } from "@/services/content";
import { eventIcs } from "@/lib/ics";

const formatDate = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const downloadIcs = (e: SiteEvent, title: string, description: string) => {
  const url = URL.createObjectURL(new Blob([eventIcs(e, title, description)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${e.title.replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "event"}.ics`;
  a.click();
  URL.revokeObjectURL(url);
};

const EventCard = ({ e, upcoming }: { e: SiteEvent; upcoming: boolean }) => {
  const { t, lang } = useI18n();
  const title = localized(lang, e.title, e.title_ar);
  const description = localized(lang, e.description, e.description_ar);
  return (
    <article className="flex h-full flex-col scroll-rise rounded-2xl border border-border bg-card p-6">
      <p className="flex items-center gap-2 font-body text-sm text-primary">
        <CalendarDays size={16} aria-hidden="true" /> {formatDate(e.date, lang)}
      </p>
      <h3 className="mt-2 font-display text-xl font-semibold text-foreground">{title}</h3>
      {e.location && (
        <p className="mt-1 flex items-center gap-2 font-body text-sm text-text-secondary">
          <MapPin size={14} aria-hidden="true" /> {e.location}
        </p>
      )}
      {description && <p className="mt-3 flex-1 font-body text-sm leading-relaxed text-text-secondary">{description}</p>}
      {e.tags?.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {e.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-surface px-2.5 py-1 font-mono text-[10px] text-text-secondary">
              {tag}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        {e.registration_url && (
          <a
            href={e.registration_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-[24px] items-center gap-1.5 rounded font-body text-sm font-medium text-primary hover:underline ${focusRing}`}
          >
            {t("events.register")} <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
        {upcoming && (
          <button
            type="button"
            onClick={() => downloadIcs(e, title, description)}
            className={`inline-flex min-h-[24px] items-center gap-1.5 rounded font-body text-sm font-medium text-primary hover:underline ${focusRing}`}
          >
            <CalendarPlus size={14} aria-hidden="true" /> {t("events.addToCalendar")}
          </button>
        )}
      </div>
    </article>
  );
};

const EventGrid = ({ items, upcoming }: { items: SiteEvent[]; upcoming: boolean }) => (
  <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {items.map((e) => (
      <li key={e.uuid}>
        <EventCard e={e} upcoming={upcoming} />
      </li>
    ))}
  </ul>
);

/** /events: events published in the admin, split into upcoming (soonest first) and past (latest first) by their date. */
const EventsPage = () => {
  const { t } = useI18n();
  const { data: events = [], isLoading, isError, refetch } = useEvents();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <SEO page="events" path="/events" />
      <PageHero eyebrow={t("nav.events")} title={t("events.title")} />
      {isLoading ? (
        <Section>
          <CardsSkeleton />
        </Section>
      ) : isError ? (
        <Section>
          <ErrorState message={t("events.error")} onRetry={() => void refetch()} />
        </Section>
      ) : (
        <>
          <Section labelledBy="events-upcoming">
            <SectionHeader title={<span id="events-upcoming">{t("events.upcoming")}</span>} />
            {upcoming.length === 0 ? (
              <div className="mt-6">
                <EmptyState message={t("events.empty")} action={{ label: t("nav.cohorts"), to: "/cohorts" }} />
              </div>
            ) : (
              <EventGrid items={upcoming} upcoming />
            )}
          </Section>
          {past.length > 0 && (
            <Section tone="surface" labelledBy="events-past">
              <SectionHeader title={<span id="events-past">{t("events.past")}</span>} />
              <EventGrid items={past} upcoming={false} />
            </Section>
          )}
        </>
      )}
    </div>
  );
};

export default EventsPage;
