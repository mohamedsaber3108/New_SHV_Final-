import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { m } from "framer-motion";
import { ChevronDown, Menu, User } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import ShvMark from "./ShvMark";
import LanguageSwitcher from "./LanguageSwitcher";
import { MORE_NAV as ALL_MORE, PRIMARY_NAV, isActivePath, visibleNav } from "./navItems";
import { DEFAULT_SETTINGS, localized, useSiteSettings } from "@/services/content";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/i18n";


const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:border-primary/30 hover:text-foreground " +
  focusRing;

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const { pathname } = useLocation();
  const { t, dir, lang } = useI18n();
  const { data: site = DEFAULT_SETTINGS } = useSiteSettings();
  const MORE_NAV = visibleNav(ALL_MORE, site);
  const announcement = localized(lang, site.announcement, site.announcement_ar);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the sheet after any navigation.
  useEffect(() => setSheetOpen(false), [pathname]);

  const moreActive = MORE_NAV.some((i) => isActivePath(pathname, i.path));

  return (
    <>
    {announcement && (
      <div className="fixed inset-x-0 top-0 z-50 flex h-8 items-center justify-center gap-2 bg-primary px-4 font-body text-xs text-primary-foreground">
        <span className="truncate">{announcement}</span>
        {site.announcement_url && (
          <Link to={site.announcement_url} className="shrink-0 underline underline-offset-2">
            {t("common.announcementMore")}
          </Link>
        )}
      </div>
    )}
    <nav
      aria-label={t("nav.main")}
      className={`fixed inset-x-0 ${announcement ? "top-8" : "top-0"} z-40 transition-all duration-300 ${
        scrolled ? "glass border-b border-cyan/15 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      {/* Skip link lives inside the navigation landmark, so it is not content outside a landmark. */}
      <a
        href="#main"
        className="sr-only rounded-lg bg-primary px-4 py-2 font-body text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-2 focus:z-[100] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("common.skipToContent")}
      </a>
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-6">
        <Link
          to="/"
          dir="ltr"
          className={`group flex items-center gap-2 rounded ${focusRing}`}
          onMouseEnter={() => setLogoHovered(true)}
          onMouseLeave={() => setLogoHovered(false)}
          aria-label="SHV — Start Hub Ventures"
        >
          <ShvMark />
          <span className="font-display text-xl font-bold text-foreground">SHV</span>
          <m.span
            className="hidden overflow-hidden whitespace-nowrap font-display text-sm text-text-secondary lg:inline"
            initial={false}
            animate={{ width: logoHovered ? "auto" : 0, opacity: logoHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            aria-hidden="true"
          >
            tart Hub Ventures
          </m.span>
        </Link>

        {/* Desktop: five sections, a More menu, then Apply and a compact icon group */}
        <ul className="hidden items-center gap-7 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActivePath(pathname, item.path);
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded py-1 font-body text-sm tracking-wide transition-colors duration-200 ${focusRing} ${
                    active ? "text-cyan" : "text-text-secondary hover:text-foreground"
                  }`}
                >
                  {t(item.key)}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 start-0 h-0.5 rounded-full bg-cyan transition-all duration-300 ${active ? "w-full opacity-100" : "w-0 opacity-0"}`}
                  />
                </Link>
              </li>
            );
          })}
          <li>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={`flex items-center gap-1 rounded py-1 font-body text-sm tracking-wide transition-colors duration-200 ${focusRing} ${
                  moreActive ? "text-cyan" : "text-text-secondary hover:text-foreground"
                }`}
              >
                {t("nav.more")}
                <ChevronDown size={14} aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[10rem]">
                {MORE_NAV.map((item) => (
                  <DropdownMenuItem key={item.path} asChild>
                    <Link to={item.path} aria-current={isActivePath(pathname, item.path) ? "page" : undefined}>
                      {t(item.key)}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link to="/login" aria-label={t("nav.login")} title={t("nav.login")} className={iconButton}>
            <User size={16} aria-hidden="true" />
          </Link>
          <Link
            to="/apply"
            className={`btn-press ms-1 rounded-lg bg-primary px-5 py-2 font-body text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 ${focusRing}`}
          >
            {t("nav.apply")}
          </Link>
        </div>

        {/* Below lg: a sheet. Radix gives it a focus trap, Escape to close and focus return. */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/apply"
            className={`btn-press rounded-lg bg-primary px-4 py-2 font-body text-sm font-medium text-primary-foreground ${focusRing}`}
          >
            {t("nav.apply")}
          </Link>
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger className={iconButton} aria-label={t("nav.menu")}>
              <Menu size={20} aria-hidden="true" />
            </SheetTrigger>
            {/* Slides in from the reading-start edge's opposite side: right in English, left in Arabic. */}
            <SheetContent side={dir === "rtl" ? "left" : "right"} className="flex flex-col">
              <SheetTitle className="font-display text-lg text-foreground">{t("nav.main")}</SheetTitle>
              <SheetDescription className="sr-only">{t("nav.main")}</SheetDescription>
              <ul className="mt-4 flex flex-col overflow-y-auto">
                {[...PRIMARY_NAV, ...MORE_NAV].map((item, i) => (
                  <m.li
                    key={item.path}
                    initial={{ opacity: 0, x: dir === "rtl" ? -12 : 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.25 }}
                    className={i === PRIMARY_NAV.length ? "mt-3 border-t border-border pt-3" : ""}
                  >
                    <SheetClose asChild>
                      <Link
                        to={item.path}
                        aria-current={isActivePath(pathname, item.path) ? "page" : undefined}
                        className={`block rounded py-2.5 font-display text-lg transition-colors ${focusRing} ${
                          isActivePath(pathname, item.path) ? "text-cyan" : "text-foreground hover:text-cyan"
                        }`}
                      >
                        {t(item.key)}
                      </Link>
                    </SheetClose>
                  </m.li>
                ))}
              </ul>
              <SheetClose asChild>
                <Link to="/apply" className={`btn-press mt-6 block rounded-lg bg-primary px-5 py-3 text-center font-body text-sm font-medium text-primary-foreground ${focusRing}`}>
                  {t("nav.apply")}
                </Link>
              </SheetClose>
              <div className="mt-auto flex items-center gap-2 border-t border-border pt-4">
                <LanguageSwitcher />
                <ThemeToggle />
                <SheetClose asChild>
                  <Link to="/login" aria-label={t("nav.login")} title={t("nav.login")} className={iconButton}>
                    <User size={16} aria-hidden="true" />
                  </Link>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
    </>
  );
};

export default Navbar;
