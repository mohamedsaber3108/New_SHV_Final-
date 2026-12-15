import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SEO from "@/components/SEO";
import { useT } from "@/i18n";

const LINKS = [
  { to: "/", key: "notFound.home" },
  { to: "/gateway", key: "nav.gateway" },
  { to: "/cohorts", key: "nav.cohorts" },
  { to: "/apply", key: "nav.apply" },
] as const;

const NotFound = () => {
  const t = useT();
  return (
    <>
      <SEO title={t("notFound.title")} description={t("notFound.body")} noindex />
      <section className="relative z-10 flex min-h-[70vh] items-center overflow-hidden py-16">
        <div aria-hidden="true" className="hero-aurora pointer-events-none absolute -inset-[20%] opacity-70" />
        <div className="container relative mx-auto px-6">
          <p aria-hidden="true" dir="ltr" className="font-display text-[7rem] font-extrabold leading-none text-primary/25 md:text-[11rem]">
            404
          </p>
          <h1 className="-mt-2 font-display text-3xl font-bold text-foreground md:text-5xl">{t("notFound.title")}</h1>
          <p className="mt-4 max-w-md font-body text-lg text-text-secondary">{t("notFound.body")}</p>
          <nav aria-label={t("notFound.explore")} className="mt-8">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-primary/80">{t("notFound.explore")}</p>
            <ul className="flex flex-wrap gap-3">
              {LINKS.map((l, i) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className={`btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 font-body text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                      i === 0 ? "bg-primary text-primary-foreground hover:opacity-90" : "border border-primary/40 text-primary hover:bg-primary/10"
                    }`}
                  >
                    {t(l.key)} <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </>
  );
};

export default NotFound;
