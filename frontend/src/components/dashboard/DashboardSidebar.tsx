import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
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

  return (
    <motion.aside
      className="sticky top-0 h-screen glass border-e border-cyan/10 flex flex-col z-20 shrink-0"
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.2 }}
    >
      {/* Logo + Avatar */}
      <div className="p-4 border-b border-cyan/10 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan to-purple flex items-center justify-center shrink-0">
          <span className="font-display font-bold text-xs text-cyan-foreground">{initials}</span>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="font-display font-semibold text-sm text-foreground truncate">{displayName}</p>
            <p className="font-mono text-[10px] text-text-secondary truncate">{user?.email}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm relative ${
                active
                  ? "bg-cyan/10 text-cyan"
                  : "text-text-secondary hover:text-foreground hover:bg-surface-high"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute start-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cyan rounded-e"
                />
              )}
              <item.icon size={18} className="shrink-0" />
              {!collapsed && <span className="font-body truncate">{t(`dash.nav.${item.key}`)}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-2 border-t border-cyan/10 space-y-1">
        <button
          onClick={() => signOut()}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-secondary hover:text-destructive hover:bg-destructive/10 transition-all text-sm w-full"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span className="font-body">{t("dash.signOut")}</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? t("dash.expand") : t("dash.collapse")}
          className="flex items-center justify-center w-full py-2 text-text-secondary hover:text-foreground transition-colors"
        >
          {collapsed ? <ChevronRight size={16} className="rtl:-scale-x-100" /> : <ChevronLeft size={16} className="rtl:-scale-x-100" />}
        </button>
      </div>
    </motion.aside>
  );
};

export default DashboardSidebar;
