import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useT } from "@/i18n";

const ThemeToggle = () => {
  const t = useT();
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("theme") as "dark" | "light") || "dark";
    }
    return "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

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
