import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/i18n";
import { applicationApi } from "@/services/api";

/* ===== Status Tracker ===== */
const statuses = ["submitted", "under_review", "interview", "accepted"];

const StatusTracker = ({ current = 0 }: { current: number }) => (
  <div className="flex items-center gap-2 w-full">
    {statuses.map((s, i) => (
      <div key={s} className="flex items-center gap-2 flex-1">
        <motion.div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${
            i <= current ? "bg-cyan text-cyan-foreground" : "bg-surface-high text-text-secondary"
          }`}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: i * 0.1 }}
        >
          {i + 1}
        </motion.div>
        {i < statuses.length - 1 && (
          <div className="flex-1 h-px relative">
            <div className="absolute inset-0 bg-surface-high" />
            <motion.div
              className="absolute inset-y-0 start-0 bg-cyan"
              initial={{ width: "0%" }}
              animate={{ width: i < current ? "100%" : "0%" }}
              transition={{ delay: i * 0.15, duration: 0.4 }}
            />
          </div>
        )}
      </div>
    ))}
  </div>
);

/* ===== Quick Stat Card ===== */
const StatCard = ({
  icon: Icon, label, value, sub,
}: {
  icon: React.ElementType; label: string; value: string; sub?: string;
}) => (
  <motion.div
    className="glass rounded-xl p-5 border-glow"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="flex items-center gap-3 mb-3">
      <div className="w-9 h-9 rounded-lg bg-cyan/10 flex items-center justify-center">
        <Icon size={16} className="text-cyan" />
      </div>
      <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary">{label}</span>
    </div>
    <p className="font-display font-bold text-lg text-foreground">{value}</p>
    {sub && <p className="font-body text-xs text-text-secondary mt-1">{sub}</p>}
  </motion.div>
);

/* ===== News Feed ===== */
/* ===== Main ===== */
const DashboardOverview = () => {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const displayName = user?.full_name || user?.email?.split("@")[0] || "";
  const [appStatus, setAppStatus] = useState<string | null>(null);
  const [appSubmittedAt, setAppSubmittedAt] = useState<string | null>(null);
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    applicationApi.getMine()
      .then(({ data }) => {
        const app = data.data as Record<string, unknown>;
        setAppStatus((app?.status as string) ?? null);
        setAppSubmittedAt((app?.created_at as string) ?? null);
      })
      .catch(() => {
        setAppStatus(null);
      })
      .finally(() => setAppLoading(false));
  }, []);

  const statusIndex = appStatus
    ? ["submitted", "under_review", "interview", "accepted"].indexOf(appStatus)
    : -1;

  const statusLabel = appStatus ? t(`dash.status.${appStatus}`) : t("dash.status.none");

  const formatDate = (d: string | null) => {
    if (!d) return "—";
    try { return new Date(d).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { month: "short", day: "numeric", year: "numeric" }); }
    catch { return d; }
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-extrabold text-2xl md:text-3xl text-foreground mb-1">
          {displayName ? t("dash.welcome", { name: displayName }) : t("dash.welcomeNoName")}
        </h1>
        <p className="font-body text-sm text-text-secondary">{t("dash.overviewSub")}</p>
      </motion.div>

      {/* Status Card */}
      <div className="glass rounded-xl p-6 border-glow">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-foreground">{t("dash.appStatus")}</h2>
          <span className="px-3 py-1 rounded-full bg-cyan/10 text-cyan font-mono text-[11px]">
            {appLoading ? t("dash.loading") : statusLabel}
          </span>
        </div>
        {appStatus ? (
          <>
            <StatusTracker current={statusIndex >= 0 ? statusIndex : 0} />
            <div className="flex gap-2 mt-4">
              {statuses.map((s, i) => (
                <span key={s} className={`flex-1 text-center font-mono text-[9px] tracking-wide ${i <= statusIndex ? "text-cyan" : "text-text-secondary"}`}>
                  {t(`dash.status.${s}`)}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="font-body text-sm text-text-secondary py-4">
            {appLoading ? t("dash.loading") : t("dash.noApp")}{" "}
            {!appLoading && !appStatus && (
              <a href="/apply" className="text-cyan hover:underline">{t("nav.apply")}</a>
            )}
          </p>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileText} label={t("dash.nav.application")} value={appLoading ? "…" : statusLabel} sub={appSubmittedAt ? t("dash.submittedOn", { date: formatDate(appSubmittedAt) }) : t("dash.status.none")} />
      </div>
    </div>
  );
};

export default DashboardOverview;
