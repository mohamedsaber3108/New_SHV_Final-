import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import { useT } from "@/i18n";

// Interim list: replaced by the new IA in task 7.1.
const navLinks = [
  { key: "nav.about", path: "/about" },
  { key: "nav.portfolio", path: "/portfolio" },
  { key: "nav.network", path: "/ecosystem" },
  { key: "nav.cohorts", path: "/programs" },
  { key: "nav.events", path: "/events" },
  { key: "nav.insights", path: "/insights" },
];

const DiamondIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="shrink-0">
    <path
      d="M10 1L19 10L10 19L1 10L10 1Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
      className="text-cyan"
    />
    <path
      d="M10 5L15 10L10 15L5 10L10 5Z"
      fill="currentColor"
      className="text-cyan"
      opacity="0.4"
    />
  </svg>
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const location = useLocation();
  const t = useT();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "glass border-b border-cyan/15 backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            dir="ltr"
            className="flex items-center gap-2 group"
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
          >
            <DiamondIcon />
            <span className="font-display font-bold text-xl text-foreground">
              SHV
            </span>
            <motion.span
              className="font-display text-sm text-text-secondary overflow-hidden whitespace-nowrap"
              initial={false}
              animate={{ width: logoHovered ? "auto" : 0, opacity: logoHovered ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            >
              tart Hub Ventures
            </motion.span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative font-body text-sm tracking-wide py-1 transition-colors duration-200 ${
                    isActive ? "text-cyan" : "text-text-secondary hover:text-foreground"
                  }`}
                >
                  {t(link.key)}
                  <span
                    className={`absolute bottom-0 start-0 h-px bg-cyan transition-all duration-300 ${
                      isActive ? "w-full" : "w-0"
                    }`}
                  />
                  <span className="absolute bottom-0 start-0 h-px bg-cyan w-0 group-hover:w-full transition-all duration-300 hover:w-full" 
                    style={{ width: isActive ? '100%' : undefined }}
                  />
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <LanguageSwitcher />
            <ThemeToggle />
            <Link
              to="/login"
              className="font-body text-sm text-text-secondary hover:text-foreground transition-colors"
            >
              {t("nav.login")}
            </Link>
            <Link
              to="/apply"
              className="glass border-glow px-5 py-2 rounded-lg font-body text-sm text-cyan hover:glow-cyan transition-all duration-300 hover:shadow-[0_0_20px_rgba(232,146,42,0.12)]"
            >
              {t("nav.apply")}
            </Link>
          </div>

          <button
            className="lg:hidden text-foreground p-2"
            aria-label={mobileOpen ? t("nav.close") : t("nav.menu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-background/98 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {[...navLinks, { key: "nav.apply", path: "/apply" }, { key: "nav.login", path: "/login" }].map(
              (link, i) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                >
                  <Link
                    to={link.path}
                    className={`font-display text-2xl ${
                      location.pathname === link.path
                        ? "text-cyan"
                        : "text-foreground hover:text-cyan"
                    } transition-colors`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {t(link.key)}
                  </Link>
                </motion.div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
