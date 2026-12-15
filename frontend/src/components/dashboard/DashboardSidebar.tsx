import { Link, useLocation } from "react-router-dom";
import {
  BarChart3, Briefcase, FolderOpen, CalendarDays, Mail, Settings,
  ChevronLeft, ChevronRight, LogOut, Rocket,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/i18n";
import { flags } from "@/lib/flags";

const navItems = [
  { key: "overview", icon: BarChart3, path: "/dashboard" },
  ...(flags.dashboardV2 ? [{ key: "programs", icon: Rocket, path: "/dashboard/programs" }] : []),
  { key: "application", icon: Briefcase, path: "/dashboard/application" },
  { key: "portfolio", icon: FolderOpen, path: "/dashboard/portfolio" },
  { key: "events", icon: CalendarDays, path: "/dashboard/events" },
  { key: "messages", icon: Mail, path: "/dashboard/messages" },
  { key: "settings", icon: Settings, path: "/dashboard/settings" },
];

const itemBase =
  "relative flex min-h-[44px] shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 font-body text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const DashboardSidebar = ({
  collapsed, setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}) => {
  const location = useLocation();
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const displayName = user?.full_name || user?.email?.split("@")[0] || t("dash.user");
  const initials = displayName.slice(0, 2).toUpperCase();
  // Labels stay in the DOM when collapsed so every link keeps its accessible name.
  const label = `truncate ${collapsed ? "md:sr-only" : ""}`;

  return (
    // Below md this is a horizontal tab strip under the header; from md it is the side column.
    <aside
      className={`z-20 flex w-full shrink-0 flex-col border-b border-border bg-card md:sticky md:top-0 md:h-screen md:border-b-0 md:border-e md:transition-[width] md:duration-200 motion-reduce:transition-none ${
        collapsed ? "md:w-16" : "md:w-60"
      }`}
    >
      <div className="hidden items-center gap-3 border-b border-border p-4 md:flex">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary" aria-hidden="true">
          <span className="font-display text-xs font-bold text-primary-foreground">{initials}</span>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="truncate font-display text-sm font-semibold text-foreground">{displayName}</p>
            <p dir="ltr" className="truncate text-start font-mono text-[10px] text-text-secondary">{user?.email}</p>
          </div>
        )}
      </div>

      <nav aria-label={t("dash.navLabel")} className="flex gap-1 overflow-x-auto px-2 py-2 md:flex-1 md:flex-col md:overflow-visible md:py-4">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? "page" : undefined}
              title={collapsed ? t(`dash.nav.${item.key}`) : undefined}
              className={`${itemBase} ${active ? "bg-primary/10 text-primary" : "text-text-secondary hover:bg-surface-high hover:text-foreground"}`}
            >
              {active && <span aria-hidden="true" className="absolute start-0 top-1/2 hidden h-5 w-0.5 -translate-y-1/2 rounded-e bg-primary md:block" />}
              <item.icon size={18} aria-hidden="true" className="shrink-0" />
              <span className={label}>{t(`dash.nav.${item.key}`)}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => void signOut()}
          className={`${itemBase} text-text-secondary hover:bg-destructive/10 hover:text-destructive md:hidden`}
        >
          <LogOut size={18} aria-hidden="true" className="shrink-0" />
          <span>{t("dash.signOut")}</span>
        </button>
      </nav>

      <div className="hidden space-y-1 border-t border-border p-2 md:block">
        <button
          type="button"
          onClick={() => void signOut()}
          title={collapsed ? t("dash.signOut") : undefined}
          className={`${itemBase} w-full text-text-secondary hover:bg-destructive/10 hover:text-destructive`}
        >
          <LogOut size={18} aria-hidden="true" className="shrink-0" />
          <span className={label}>{t("dash.signOut")}</span>
        </button>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? t("dash.expand") : t("dash.collapse")}
          aria-expanded={!collapsed}
          className="flex min-h-[44px] w-full items-center justify-center rounded-lg text-text-secondary transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {collapsed ? <ChevronRight size={16} aria-hidden="true" className="rtl:-scale-x-100" /> : <ChevronLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />}
        </button>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
