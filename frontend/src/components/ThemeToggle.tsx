import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useT } from "@/i18n";

const ThemeToggle = () => {
  const t = useT();
  // First render is always "dark" so it matches the pre-rendered HTML; the saved choice is read after mount.
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("theme") === "light") setTheme("light");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme, ready]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <button
      onClick={toggle}
      className="relative w-9 h-9 rounded-lg glass border border-border flex items-center justify-center hover:border-primary/30 transition-colors duration-200"
      aria-label={theme === "dark" ? t("common.switchToLight") : t("common.switchToDark")}
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
        transition={{ duration: 0.25 }}
      >
        {theme === "dark" ? (
          <Sun size={16} className="text-primary" />
        ) : (
          <Moon size={16} className="text-primary" />
        )}
      </motion.div>
    </button>
  );
};

export default ThemeToggle;
