import { Link } from "react-router-dom";
import LanguageSwitcher from "./LanguageSwitcher";
import { Instagram, Linkedin, Mail, Twitter } from "lucide-react";
import { MORE_NAV, PRIMARY_NAV, visibleNav } from "./navItems";
import { DEFAULT_SETTINGS, useSiteSettings } from "@/services/content";
import { useT } from "@/i18n";

const linkClass =
  "rounded font-body text-sm text-text-secondary transition-colors duration-200 hover:text-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const JOIN = [
  { key: "footer.joinStartup", path: "/apply?type=startup" },
  { key: "footer.joinVendor", path: "/apply?type=vendor" },
  { key: "footer.joinPartner", path: "/apply?type=partner" },
];

const Column = ({ title, items }: { title: string; items: { key: string; path: string }[] }) => {
  const t = useT();
  return (
    <div>
      <h2 className="mb-5 font-display text-sm font-semibold uppercase tracking-widest text-foreground">{title}</h2>
      <ul className="space-y-3">
        {items.map((link) => (
          <li key={link.path}>
            <Link to={link.path} className={linkClass}>
              {t(link.key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Footer = () => {
  const t = useT();
  const { data: site = DEFAULT_SETTINGS } = useSiteSettings();
  // Only links the owner filled in Site settings are shown.
  const social = [
    { href: site.linkedin_url, label: "LinkedIn", Icon: Linkedin },
    { href: site.x_url, label: "X", Icon: Twitter },
    { href: site.instagram_url, label: "Instagram", Icon: Instagram },
    { href: site.contact_email ? `mailto:${site.contact_email}` : "", label: site.contact_email, Icon: Mail },
  ].filter((s) => s.href);
  return (
    <footer className="relative z-10 mt-20">
      <div
        className="h-px w-full"
        style={{ background: "linear-gradient(90deg, transparent, #E8922A, #D9512B, #E8922A, transparent)" }}
      />

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <div className="flex items-center gap-2" dir="ltr">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 1L19 10L10 19L1 10L10 1Z" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-cyan" />
                <path d="M10 5L15 10L10 15L5 10L10 5Z" fill="currentColor" className="text-cyan" opacity="0.4" />
              </svg>
              <span className="font-display text-lg font-bold text-foreground">Start Hub Ventures</span>
            </div>
            <p className="font-body text-sm leading-relaxed text-text-secondary">{t("footer.tagline")}</p>
            {social.length > 0 && (
              <ul className="flex gap-3">
                {social.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} aria-label={label} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:text-cyan">
                      <Icon size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Column title={t("footer.products")} items={PRIMARY_NAV} />
          <Column title={t("footer.company")} items={visibleNav(MORE_NAV, site)} />
          <Column title={t("footer.join")} items={JOIN} />
        </div>

        <div className="mt-16 border-t border-cyan/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 font-body text-xs text-text-secondary md:flex-row">
            <span>
              © {new Date().getFullYear()} Start Hub Ventures. {t("footer.rights")}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-secondary">{t("footer.built")}</span>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Link to="/privacy" className="transition-colors hover:text-cyan">
                {t("footer.privacy")}
              </Link>
              <Link to="/terms" className="transition-colors hover:text-cyan">
                {t("footer.terms")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
