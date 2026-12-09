import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FileText, Calendar, Clock, Package, Newspaper,
  ExternalLink, Download, Sparkles,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { applicationApi } from "@/services/api";
import dashboardData from "@/data/dashboard.json";

/* ===== Status Tracker ===== */
const statuses = ["Submitted", "Under Review", "Interview", "Accepted"];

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
              className="absolute inset-y-0 left-0 bg-cyan"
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
const ICONS = { Sparkles, Calendar, Newspaper, FileText, Package, ExternalLink, Clock } as const;
type IconName = keyof typeof ICONS;
interface Claim { verified?: boolean; icon: string }

/** Items from dashboard.json are shown only after the owner confirms them (verified: true). */
const confirmed = <T extends Claim>(rows: T[]) => rows.filter((x) => x.verified === true && x.icon in ICONS);
const newsItems = confirmed(dashboardData.news as (Claim & { title: string; desc: string })[]);
const resources = confirmed(dashboardData.resources as (Claim & { title: string })[]);
const extraCards = confirmed(dashboardData.stat_cards as (Claim & { key: string; label: string; value: string; sub: string })[]);
const iconOf = (name: string) => ICONS[name as IconName];

/* ===== Main ===== */
const DashboardOverview = () => {
  const { user } = useAuth();
  const displayName = user?.full_name || user?.email?.split("@")[0] || "there";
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

  const statusLabel = appStatus
    ? appStatus.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Not Submitted";

  const formatDate = (d: string | null) => {
    if (!d) return "—";
    try { return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
    catch { return d; }
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-extrabold text-2xl md:text-3xl text-foreground mb-1">
          Welcome back, {displayName} 👋
        </h1>
        <p className="font-body text-sm text-text-secondary">Here's what's happening with your application.</p>
      </motion.div>

      {/* Status Card */}
      <div className="glass rounded-xl p-6 border-glow">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-foreground">Application Status</h2>
          <span className="px-3 py-1 rounded-full bg-cyan/10 text-cyan font-mono text-[11px]">
            {appLoading ? "Loading..." : statusLabel}
          </span>
        </div>
        {appStatus ? (
          <>
            <StatusTracker current={statusIndex >= 0 ? statusIndex : 0} />
            <div className="flex gap-2 mt-4">
              {statuses.map((s, i) => (
                <span key={s} className={`flex-1 text-center font-mono text-[9px] tracking-wide ${i <= statusIndex ? "text-cyan" : "text-text-secondary"}`}>
                  {s}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="font-body text-sm text-text-secondary py-4">
            {appLoading ? "Loading application..." : "You haven't submitted an application yet."}{" "}
            {!appLoading && !appStatus && (
              <a href="/apply" className="text-cyan hover:underline">Apply now →</a>
            )}
          </p>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileText} label="Application" value={appLoading ? "…" : statusLabel} sub={appSubmittedAt ? `Submitted ${formatDate(appSubmittedAt)}` : "Not submitted yet"} />
        {extraCards.map((c) => (
          <StatCard key={c.key} icon={iconOf(c.icon)} label={c.label} value={c.value} sub={c.sub} />
        ))}
      </div>

      {(newsItems.length > 0 || resources.length > 0) && <div className="grid lg:grid-cols-3 gap-6">
        {/* News Feed */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="font-display font-semibold text-foreground mb-2">Latest Updates</h2>
          {newsItems.map((n, i) => (
            <motion.div
              key={n.title}
              className="glass rounded-xl p-4 flex items-start gap-4 hover:border-cyan/20 transition-all cursor-pointer"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="w-9 h-9 rounded-lg bg-cyan/10 flex items-center justify-center shrink-0">
                {(() => { const Icon = iconOf(n.icon); return <Icon size={16} className="text-cyan" />; })()}
              </div>
              <div>
                <p className="font-body text-sm text-foreground font-medium">{n.title}</p>
                <p className="font-body text-xs text-text-secondary mt-0.5">{n.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Resources */}
        <div>
          <h2 className="font-display font-semibold text-foreground mb-3">Resources</h2>
          <div className="space-y-3">
            {resources.map((r) => (
              <motion.button
                key={r.title}
                className="w-full glass rounded-xl p-4 flex items-center gap-3 text-left group"
                whileHover={{ boxShadow: "0 0 20px hsl(var(--cyan) / 0.1)" }}
              >
                <div className="w-9 h-9 rounded-lg bg-cyan/10 flex items-center justify-center shrink-0 group-hover:bg-cyan/20 transition-colors">
                  {(() => { const Icon = iconOf(r.icon); return <Icon size={16} className="text-cyan" />; })()}
                </div>
                <span className="font-body text-sm text-foreground flex-1">{r.title}</span>
                <Download size={14} className="text-text-secondary group-hover:text-cyan transition-colors" />
              </motion.button>
            ))}
          </div>
        </div>
      </div>}
    </div>
  );
};

export default DashboardOverview;
