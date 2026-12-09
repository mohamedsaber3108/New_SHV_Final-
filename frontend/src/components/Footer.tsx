import { Link } from "react-router-dom";
import { Linkedin, Twitter, Instagram, Send } from "lucide-react";
import { useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useT } from "@/i18n";

// Interim lists: replaced by the new IA in task 7.1.
const footerLinks = {
  company: [
    { key: "nav.about", path: "/about" },
    { key: "nav.portfolio", path: "/portfolio" },
    { key: "nav.network", path: "/ecosystem" },
    { key: "nav.cohorts", path: "/programs" },
    { key: "nav.invest", path: "/invest" },
  ],
  resources: [
    { key: "nav.insights", path: "/insights" },
    { key: "nav.events", path: "/events" },
    { key: "nav.apply", path: "/apply" },
    { key: "footer.dashboard", path: "/dashboard" },
  ],
};

const socialLinks = [
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Twitter, href: "#", label: "X / Twitter" },
  { icon: Instagram, href: "#", label: "Instagram" },
];

const Footer = () => {
  const [email, setEmail] = useState("");
  const t = useT();

  return (
    <footer className="relative z-10 mt-20">
      <div
        className="h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, #E8922A, #D9512B, #E8922A, transparent)",
        }}
      />

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 1L19 10L10 19L1 10L10 1Z" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-cyan" />
                <path d="M10 5L15 10L10 15L5 10L10 5Z" fill="currentColor" className="text-cyan" opacity="0.4" />
              </svg>
              <span className="font-display font-bold text-lg text-foreground">
                Start Hub Ventures
              </span>
            </div>
            <p className="font-body text-sm text-text-secondary leading-relaxed">
              {t("footer.tagline")}
            </p>
            <div className="flex gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center text-text-secondary hover:text-cyan hover:shadow-[0_0_16px_rgba(232,146,42,0.12)] transition-all duration-300"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-foreground mb-5">
              {t("footer.company")}
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="font-body text-sm text-text-secondary hover:text-cyan transition-colors duration-200"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-foreground mb-5">
              {t("footer.resources")}
            </h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="font-body text-sm text-text-secondary hover:text-cyan transition-colors duration-200"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm uppercase tracking-widest text-foreground mb-5">
              {t("footer.newsletterTitle")}
            </h4>
            <p className="font-body text-sm text-text-secondary mb-4">
              {t("footer.newsletterBody")}
            </p>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setEmail("");
              }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("footer.emailPlaceholder")}
                aria-label={t("footer.emailPlaceholder")}
                dir="ltr"
                className="flex-1 px-4 py-2 rounded-lg bg-surface border border-cyan/10 text-foreground font-body text-sm placeholder:text-text-secondary focus:outline-none focus:border-cyan/40 transition-colors"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium hover:shadow-[0_0_16px_rgba(232,146,42,0.14)] transition-all duration-300 flex items-center gap-1"
              >
                <Send size={14} className="rtl:-scale-x-100" aria-label={t("footer.subscribe")} />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-cyan/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-body text-text-secondary">
            <span>© {new Date().getFullYear()} Start Hub Ventures. {t("footer.rights")}</span>
            <span className="font-mono text-cyan/40 uppercase tracking-widest text-[10px]">
              {t("footer.built")}
            </span>
            <div className="flex gap-4">
              <LanguageSwitcher />
              <a href="#" className="hover:text-cyan transition-colors">{t("footer.privacy")}</a>
              <a href="#" className="hover:text-cyan transition-colors">{t("footer.terms")}</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
