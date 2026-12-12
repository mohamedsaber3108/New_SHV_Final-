import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Tag, LayoutGrid, List, Loader2 } from "lucide-react";
import { eventsApi } from "@/services/api";
import { useI18n } from "@/i18n";
import { localized } from "@/services/content";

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
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    eventsApi.list(1)
      .then(({ data }) => {
        const results = (data.data?.results ?? []) as ApiEvent[];
        setEvents(results);
      })
      .catch(() => setError("dash.eventsError"))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-cyan" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="font-body text-sm text-destructive">{t(error)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-2xl text-foreground">{t("dash.nav.events")}</h1>
        <div className="flex gap-1 glass rounded-lg p-1">
          <button
            onClick={() => setView("grid")}
            aria-label={t("dash.gridView")}
            aria-pressed={view === "grid"}
            className={`p-2 rounded-md transition-colors ${view === "grid" ? "bg-cyan/10 text-cyan" : "text-text-secondary"}`}
          >
            <LayoutGrid size={14} />
          </button>
          <button
            onClick={() => setView("list")}
            aria-label={t("dash.listView")}
            aria-pressed={view === "list"}
            className={`p-2 rounded-md transition-colors ${view === "list" ? "bg-cyan/10 text-cyan" : "text-text-secondary"}`}
          >
            <List size={14} />
          </button>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-20">
          <CalendarDays size={40} className="text-text-secondary mx-auto mb-4" />
          <p className="font-body text-sm text-text-secondary">{t("dash.noEvents")}</p>
        </div>
      ) : (
        <div className={view === "grid" ? "grid sm:grid-cols-2 gap-4" : "space-y-3"}>
          {events.map((e, i) => (
            <motion.div
              key={e.uuid}
              className={`glass rounded-xl p-5 hover:border-cyan/20 transition-all ${view === "list" ? "flex items-center gap-6" : ""}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className={view === "list" ? "flex-1" : ""}>
                <h3 className="font-display font-semibold text-foreground mb-2">{localized(lang, e.title, e.title_ar)}</h3>
                <p className="font-body text-xs text-text-secondary mb-3">{localized(lang, e.description, e.description_ar)}</p>
                <div className="flex flex-wrap gap-3 text-text-secondary font-mono text-[10px]">
                  <span className="flex items-center gap-1"><CalendarDays size={11} />{formatDate(e.date)}</span>
                  {e.location && <span className="flex items-center gap-1"><MapPin size={11} />{e.location}</span>}
                </div>
                {e.tags && e.tags.length > 0 && (
                  <div className="flex gap-1.5 mt-3">
                    {e.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full bg-surface-high font-mono text-[9px] text-text-secondary flex items-center gap-1">
                        <Tag size={8} />{tag}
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
                  className="mt-4 inline-block px-4 py-2 rounded-lg bg-cyan/10 text-cyan font-body text-xs font-medium shrink-0"
                >
                  {t("events.register")}
                </a>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardEvents;
