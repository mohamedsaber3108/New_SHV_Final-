import { Fragment } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import { CardsSkeleton, EmptyState, ErrorState } from "@/components/sections/DataStates";
import { useI18n } from "@/i18n";
import { readingMinutes } from "@/lib/ics";
import { localized, useArticle, useArticles, type Article } from "@/services/content";

const locale = (lang: string) => (lang === "ar" ? "ar-EG" : "en-GB");

const formatDate = (iso: string | null, lang: string) =>
  iso ? new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium" }).format(new Date(iso)) : "";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const BackLink = () => {
  const { t } = useI18n();
  return (
    <Link to="/insights" className={`btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg font-body text-primary hover:underline ${focusRing}`}>
      <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" /> {t("insights.back")}
    </Link>
  );
};

const ArticleCard = ({ a }: { a: Article }) => {
  const { t, lang } = useI18n();
  const minutes = readingMinutes(localized(lang, a.body ?? "", a.body_ar));
  const meta = [
    a.author,
    formatDate(a.published_at, lang),
    minutes > 0 ? t("insights.readMin", { n: new Intl.NumberFormat(locale(lang)).format(minutes) }) : "",
  ].filter(Boolean);
  return (
    <article className="flex h-full flex-col overflow-hidden card-lift scroll-rise rounded-2xl border border-border bg-card focus-within:ring-2 focus-within:ring-ring">
      {a.cover && <img src={a.cover} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />}
      <div className="flex flex-1 flex-col p-6">
        {a.category && (
          <p className="w-fit rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest text-primary">{a.category}</p>
        )}
        <h2 className="mt-3 font-display text-xl font-semibold text-foreground">
          <Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none">
            {localized(lang, a.title, a.title_ar)}
          </Link>
        </h2>
        <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-text-secondary">{localized(lang, a.excerpt, a.excerpt_ar)}</p>
        {meta.length > 0 && <p className="mt-4 font-body text-xs text-text-secondary">{meta.join(" · ")}</p>}
      </div>
    </article>
  );
};

/** /insights: articles published in the admin (Site content > Insights). */
export const InsightsList = () => {
  const { t } = useI18n();
  const { data: articles = [], isLoading, isError, refetch } = useArticles();
  return (
    <div>
      <SEO page="insights" path="/insights" />
      <PageHero eyebrow={t("nav.insights")} title={t("insights.title")} />
      <Section>
        {isLoading ? (
          <CardsSkeleton />
        ) : isError ? (
          <ErrorState message={t("insights.error")} onRetry={() => void refetch()} />
        ) : articles.length === 0 ? (
          <EmptyState message={t("insights.empty")} action={{ label: t("nav.cohorts"), to: "/cohorts" }} />
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <li key={a.slug} className="relative">
                <ArticleCard a={a} />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
};

/**
 * Body text. Blank lines start new paragraphs. A block whose lines all start with "- " is a list,
 * and a single line starting with "## " is a heading. Nothing else is interpreted.
 */
const Body = ({ text }: { text: string }) => (
  <>
    {text
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean)
      .map((block, i) => {
        const lines = block.split("\n").map((l) => l.trim());
        if (lines.length === 1 && lines[0].startsWith("## ")) {
          return (
            <h2 key={i} className="pt-4 font-display text-2xl font-semibold text-foreground">
              {lines[0].slice(3)}
            </h2>
          );
        }
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="list-disc space-y-2 ps-6 marker:text-primary">
              {lines.map((l, j) => (
                <li key={j}>{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {l}
              </Fragment>
            ))}
          </p>
        );
      })}
  </>
);

/** /insights/:slug: one published article, with Article structured data built from its real fields. */
export const InsightDetail = () => {
  const { slug = "" } = useParams();
  const { t, lang } = useI18n();
  const { data: article, isLoading, isError, refetch } = useArticle(slug);

  if (isLoading) {
    return (
      <Section>
        <CardsSkeleton count={1} className="max-w-[70ch]" />
      </Section>
    );
  }
  if (isError) {
    return (
      <Section>
        <h1 className="sr-only">{t("insights.title")}</h1>
        <ErrorState message={t("insights.error")} onRetry={() => void refetch()} />
        <div className="mt-6">
          <BackLink />
        </div>
      </Section>
    );
  }
  if (!article) {
    return (
      <Section>
        <SEO title={t("insights.notFound")} noindex />
        <h1 className="font-display text-3xl font-bold text-foreground">{t("insights.notFound")}</h1>
        <div className="mt-6">
          <BackLink />
        </div>
      </Section>
    );
  }

  const title = localized(lang, article.title, article.title_ar);
  const description = localized(lang, article.excerpt, article.excerpt_ar);
  const body = localized(lang, article.body ?? "", article.body_ar);
  const minutes = readingMinutes(body);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const url = `${origin}/insights/${article.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    ...(description && { description }),
    ...(article.cover && { image: article.cover }),
    ...(article.published_at && { datePublished: article.published_at }),
    ...(article.author && { author: { "@type": "Person", name: article.author } }),
    ...(article.category && { articleSection: article.category }),
    inLanguage: lang,
    mainEntityOfPage: url,
  };
  const subtitle = [
    article.author,
    formatDate(article.published_at, lang),
    minutes > 0 ? t("insights.readMin", { n: new Intl.NumberFormat(locale(lang)).format(minutes) }) : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div>
      <SEO title={title} description={description} path={`/insights/${article.slug}`} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <PageHero eyebrow={article.category} title={title} subtitle={subtitle || undefined} />
      <Section>
        <article className="max-w-[70ch] space-y-5 font-body text-lg leading-[1.8] text-foreground">
          {article.cover && <img src={article.cover} alt="" className="w-full rounded-2xl" />}
          <Body text={body} />
        </article>
        <div className="mt-10">
          <BackLink />
        </div>
      </Section>
    </div>
  );
};

export default InsightsList;
