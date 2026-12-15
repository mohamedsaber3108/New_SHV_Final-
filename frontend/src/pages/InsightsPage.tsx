import { Link, useParams } from "react-router-dom";
import SEO from "@/components/SEO";
import PageHero from "@/components/sections/PageHero";
import Section from "@/components/sections/Section";
import { useI18n } from "@/i18n";
import { localized, useArticle, useArticles, type Article } from "@/services/content";

const formatDate = (iso: string | null, lang: string) =>
  iso ? new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium" }).format(new Date(iso)) : "";

const ArticleCard = ({ a }: { a: Article }) => {
  const { lang } = useI18n();
  return (
    <article className="flex h-full flex-col overflow-hidden card-lift scroll-rise rounded-2xl border border-border bg-card">
      {a.cover && <img src={a.cover} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />}
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-primary">{a.category}</p>
        <h2 className="mt-2 font-display text-xl font-semibold text-foreground">
          <Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0 hover:underline">
            {localized(lang, a.title, a.title_ar)}
          </Link>
        </h2>
        <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-text-secondary">{localized(lang, a.excerpt, a.excerpt_ar)}</p>
        <p className="mt-4 font-body text-xs text-text-secondary">
          {[a.author, formatDate(a.published_at, lang)].filter(Boolean).join(" · ")}
        </p>
      </div>
    </article>
  );
};

/** /insights — articles published in the admin (Site content > Insights). */
export const InsightsList = () => {
  const { t } = useI18n();
  const { data: articles = [], isLoading } = useArticles();
  return (
    <div>
      <SEO page="insights" path="/insights" />
      <PageHero eyebrow={t("nav.insights")} title={t("insights.title")} />
      <Section>
        {isLoading ? null : articles.length === 0 ? (
          <p className="font-body text-text-secondary">{t("insights.empty")}</p>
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

/** /insights/:slug — one published article. Blank lines in the body start new paragraphs. */
export const InsightDetail = () => {
  const { slug = "" } = useParams();
  const { t, lang } = useI18n();
  const { data: article, isLoading } = useArticle(slug);
  if (isLoading) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!article) {
    return (
      <Section>
        <h1 className="font-display text-3xl font-bold text-foreground">{t("insights.notFound")}</h1>
        <Link to="/insights" className="mt-4 inline-block text-primary hover:underline">{t("insights.back")}</Link>
      </Section>
    );
  }
  const title = localized(lang, article.title, article.title_ar);
  const body = localized(lang, article.body ?? "", article.body_ar);
  return (
    <div>
      <SEO title={title} description={localized(lang, article.excerpt, article.excerpt_ar)} path={`/insights/${article.slug}`} />
      <PageHero
        eyebrow={article.category}
        title={title}
        subtitle={[article.author, formatDate(article.published_at, lang)].filter(Boolean).join(" · ")}
      />
      <Section>
        <div className="max-w-3xl space-y-5 font-body text-lg leading-relaxed text-foreground">
          {article.cover && <img src={article.cover} alt="" className="w-full rounded-xl" />}
          {body.split(/\n\s*\n/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Link to="/insights" className="mt-10 inline-block text-primary hover:underline">{t("insights.back")}</Link>
      </Section>
    </div>
  );
};

export default InsightsList;
