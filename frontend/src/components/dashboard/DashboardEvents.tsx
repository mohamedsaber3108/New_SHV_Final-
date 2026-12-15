import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Tag, LayoutGrid, List } from "lucide-react";
import { eventsApi } from "@/services/api";
import { useI18n } from "@/i18n";
import { localized } from "@/services/content";
import { PanelEmpty, PanelError, PanelLoading } from "./DashboardStates";

interface ApiEvent {
  uuid: string;
  title: string;
  date: string;
  location: string;
  description: string;
  title_ar?: string;
  description_ar?: string;
  registration_url?: string;
  tags: string[];
  is_published: boolean;
}

const DashboardEvents = () => {
  const { t, lang } = useI18n();
  const [view, setView] = useState<"grid" | "list">("grid");
  const { data: events = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard", "events"],
    retry: false,
    queryFn: async () => ((await eventsApi.list(1)).data.data?.results ?? []) as ApiEvent[],
  });

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { month: "short", day: "numeric", year: "numeric" });
  };

  if (isLoading) return <PanelLoading />;
  if (isError) return <PanelError onRetry={() => void refetch()} title={t("dash.eventsErrorTitle")} body={t("dash.eventsError")} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display font-extrabold text-2xl text-foreground">{t("dash.nav.events")}</h1>
        <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
          <button
            onClick={() => setView("grid")}
            aria-label={t("dash.gridView")}
            aria-pressed={view === "grid"}
            className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${view === "grid" ? "bg-primary/10 text-primary" : "text-text-secondary"}`}
          >
            <LayoutGrid size={14} aria-hidden="true" />
          </button>
          <button
            onClick={() => setView("list")}
            aria-label={t("dash.listView")}
            aria-pressed={view === "list"}
            className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${view === "list" ? "bg-primary/10 text-primary" : "text-text-secondary"}`}
          >
            <List size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {events.length === 0 ? (
        <PanelEmpty icon={CalendarDays} title={t("dash.noEvents")} />
      ) : (
        <div className={view === "grid" ? "grid sm:grid-cols-2 gap-4" : "space-y-3"}>
          {events.map((e) => (
            <div
              key={e.uuid}
              className={`scroll-rise rounded-2xl border border-border bg-card p-5 ${view === "list" ? "flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6" : ""}`}
            >
              <div className={view === "list" ? "flex-1" : ""}>
                <h3 className="font-display font-semibold text-foreground mb-2">{localized(lang, e.title, e.title_ar)}</h3>
                <p className="font-body text-xs text-text-secondary mb-3">{localized(lang, e.description, e.description_ar)}</p>
                <div className="flex flex-wrap gap-3 text-text-secondary font-mono text-[10px]">
                  <span className="flex items-center gap-1"><CalendarDays size={11} aria-hidden="true" />{formatDate(e.date)}</span>
                  {e.location && <span className="flex items-center gap-1"><MapPin size={11} aria-hidden="true" />{e.location}</span>}
                </div>
                {e.tags && e.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {e.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full bg-surface-high font-mono text-[9px] text-text-secondary flex items-center gap-1">
                        <Tag size={8} aria-hidden="true" />{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {e.registration_url && (
                <a
                  href={e.registration_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press mt-4 inline-flex min-h-[44px] shrink-0 items-center rounded-lg bg-primary/10 px-4 py-2 font-body text-xs font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t("events.register")}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardEvents;
