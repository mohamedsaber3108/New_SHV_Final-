import { CalendarDays, ExternalLink, MapPin } from "lucide-react";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import SectionHeader from "@/components/sections/SectionHeader";
import { useI18n } from "@/i18n";
import { localized, useEvents, type SiteEvent } from "@/services/content";

const formatDate = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

const EventCard = ({ e }: { e: SiteEvent }) => {
  const { t, lang } = useI18n();
  return (
    <article className="flex h-full flex-col card-lift scroll-rise rounded-2xl border border-border bg-card p-6">
      <p className="flex items-center gap-2 font-body text-sm text-primary">
        <CalendarDays size={16} aria-hidden="true" /> {formatDate(e.date, lang)}
      </p>
      <h3 className="mt-2 font-display text-xl font-semibold text-foreground">{localized(lang, e.title, e.title_ar)}</h3>
      {e.location && (
        <p className="mt-1 flex items-center gap-2 font-body text-sm text-text-secondary">
          <MapPin size={14} aria-hidden="true" /> {e.location}
        </p>
      )}
      {(e.description || e.description_ar) && (
        <p className="mt-3 flex-1 font-body text-sm leading-relaxed text-text-secondary">{localized(lang, e.description, e.description_ar)}</p>
      )}
      {e.registration_url && (
        <a
          href={e.registration_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 self-start font-body text-sm font-medium text-primary hover:underline"
        >
          {t("events.register")} <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
    </article>
  );
};

/** /events — events published in the admin, split into upcoming and past. */
const EventsPage = () => {
  const { t } = useI18n();
  const { data: events = [], isLoading } = useEvents();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today);
  const past = events.filter((e) => e.date < today).reverse();

  const grid = (items: SiteEvent[]) => (
    <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((e) => (
        <li key={e.uuid}>
          <EventCard e={e} />
        </li>
      ))}
    </ul>
  );

  return (
    <div>
      <SEO page="events" path="/events" />
      <PageHero eyebrow={t("nav.events")} title={t("events.title")} />
      {!isLoading && (
        <>
          <Section labelledBy="events-upcoming">
            <SectionHeader title={<span id="events-upcoming">{t("events.upcoming")}</span>} />
            {upcoming.length === 0 ? <p className="mt-4 font-body text-text-secondary">{t("events.empty")}</p> : grid(upcoming)}
          </Section>
          {past.length > 0 && (
            <Section tone="surface" labelledBy="events-past">
              <SectionHeader title={<span id="events-past">{t("events.past")}</span>} />
              {grid(past)}
            </Section>
          )}
        </>
      )}
    </div>
  );
};

export default EventsPage;
