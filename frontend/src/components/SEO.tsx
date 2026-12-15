import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { useI18n } from "@/i18n";

interface SEOProps {
  /** Look up `<page>.seo.title` and `<page>.seo.description` in the active language. */
  page?: string;
  /** Or pass already-translated text. These win over `page`. */
  title?: string;
  description?: string;
  path?: string;
  /** Keep this page out of search results (404, sign-in, dashboard). */
  noindex?: boolean;
}

const SEO = ({ page, title, description, path, noindex = false }: SEOProps) => {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const siteName = "Start Hub Ventures";
  const pageTitle = title ?? (page ? t(`${page}.seo.title`) : undefined);
  const fullTitle = pageTitle ? `${pageTitle} | ${siteName}` : `${siteName} — ${t("seo.default.title")}`;
  const desc = description ?? (page ? t(`${page}.seo.description`) : t("seo.default.description"));
  // Canonical links follow the domain the site is served from (shv.usamif.com today).
  const origin = typeof window !== "undefined" ? window.location.origin : "https://shv.usamif.com";
  const url = `${origin}${path ?? pathname}`;
  const image = `${origin}/og-image.png`;

  return (
    <Helmet>
      <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} />
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, follow" />}
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:image" content={image} />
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
