import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
}

const SEO = ({ title, description, path = "" }: SEOProps) => {
  const siteName = "Start Hub Ventures";
  const fullTitle = title ? `${title} | ${siteName}` : `${siteName} — Venture Studio & Venture Lab`;
  const desc = description || "Start Hub Ventures is a global Venture Studio & Venture Lab building and investing at the intersection of ecosystems, capital, and innovation.";
  const url = `https://starthubventures.com${path}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
    </Helmet>
  );
};

export default SEO;
