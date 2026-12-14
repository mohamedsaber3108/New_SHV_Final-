import { Helmet } from "react-helmet-async";
import { useI18n } from "@/i18n";

interface SEOProps {
  /** Look up `<page>.seo.title` and `<page>.seo.description` in the active language. */
  page?: string;
  /** Or pass already-translated text. These win over `page`. */
  title?: string;
  description?: string;
  path?: string;
}

const SEO = ({ page, title, description, path = "" }: SEOProps) => {
  const { t, lang } = useI18n();
  const siteName = "Start Hub Ventures";
  const pageTitle = title ?? (page ? t(`${page}.seo.title`) : undefined);
  const fullTitle = pageTitle ? `${pageTitle} | ${siteName}` : `${siteName} — ${t("seo.default.title")}`;
  const desc = description ?? (page ? t(`${page}.seo.description`) : t("seo.default.description"));
  // Canonical links follow the domain the site is served from (shv.usamif.com today).
  const origin = typeof window !== "undefined" ? window.location.origin : "https://shv.usamif.com";
  const url = `${origin}${path}`;

  return (
    <Helmet>
      <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} />
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content={lang === "ar" ? "ar_AR" : "en_US"} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
    </Helmet>
  );
};

export default SEO;
