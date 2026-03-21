import { useState, useMemo } from "react";
import SEO from "@/components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Search, Clock, User, X } from "lucide-react";

type Category = "Analysis" | "Opinion" | "Report" | "Strategy" | "Behind the Scenes" | "Event" | "Deep Dive" | "Partner Spotlight";

interface Article {
  title: string;
  excerpt: string;
  category: Category;
  author: string;
  date: string;
  readTime: string;
  tags: string[];
  featured?: boolean;
}

const catGradient: Record<Category, string> = {
  Analysis: "from-cyan/20 to-purple/12",
  Opinion: "from-purple/20 to-cyan/10",
  Report: "from-cyan/25 to-purple/8",
  Strategy: "from-purple/15 to-cyan/12",
  "Behind the Scenes": "from-purple/15 to-cyan/8",
  Event: "from-cyan/15 to-purple/10",
  "Deep Dive": "from-cyan/18 to-purple/15",
  "Partner Spotlight": "from-purple/20 to-cyan/12",
};

const catBadge: Record<Category, string> = {
  Analysis: "bg-cyan/10 text-cyan border-cyan/15",
  Opinion: "bg-purple/10 text-purple border-purple/15",
  Report: "bg-cyan/12 text-cyan border-cyan/20",
  Strategy: "bg-purple/10 text-purple border-purple/15",
  "Behind the Scenes": "bg-purple/10 text-purple border-purple/15",
  Event: "bg-cyan/10 text-cyan border-cyan/15",
  "Deep Dive": "bg-cyan/10 text-cyan border-cyan/15",
  "Partner Spotlight": "bg-purple/12 text-purple border-purple/20",
};

const featured: Article = {
  title: "Why Ecosystem-Driven Investment Outperforms Traditional VC",
  excerpt: "Traditional venture capital optimizes for returns through equity ownership. But what if the highest-performing model isn't about owning more — it's about connecting more? We break down 3 years of data showing why ecosystem-first strategies generate outsized outcomes for founders and investors alike.",
  category: "Analysis",
  author: "John Carter",
  date: "Mar 1, 2025",
  readTime: "12 min read",
  tags: ["Ecosystem", "VC", "Data"],
  featured: true,
};

const articles: Article[] = [
  { title: "The Rise of Venture Studios in Emerging Markets", excerpt: "Venture studios are reshaping how startups are built in MENA, Africa, and Southeast Asia — and the model is only accelerating.", category: "Analysis", author: "Sarah Al-Hassan", date: "Feb 20, 2025", readTime: "8 min", tags: ["Venture Studio", "Emerging Markets"] },
  { title: "Non-Dilutive Investment: Why Credits Beat Cash", excerpt: "Cloud credits, SaaS toolkits, and consulting hours deliver more value per dollar than traditional cash investments at pre-seed.", category: "Opinion", author: "John Carter", date: "Feb 12, 2025", readTime: "6 min", tags: ["Investment", "Credits"] },
  { title: "MENA's Startup Ecosystem: 2025 State of Play", excerpt: "A comprehensive look at the region's startup landscape — funding trends, sector breakdowns, and the rise of cross-border founders.", category: "Report", author: "Layla Ibrahim", date: "Jan 30, 2025", readTime: "15 min", tags: ["MENA", "Report", "2025"] },
  { title: "How to Build Sector-Agnostic but Pattern-Specific", excerpt: "Being sector-agnostic doesn't mean being pattern-blind. Here's how we identify repeatable patterns across diverse industries.", category: "Strategy", author: "Marcus Webb", date: "Jan 18, 2025", readTime: "7 min", tags: ["Strategy", "Patterns"] },
  { title: "From Lab to Portfolio: Our Venture Building Process", excerpt: "A behind-the-scenes look at how SHV takes ideas from internal labs to fully operational portfolio companies.", category: "Behind the Scenes", author: "Marcus Webb", date: "Jan 5, 2025", readTime: "10 min", tags: ["Process", "Venture Building"] },
  { title: "RAISE Summit 2024 Recap: What We Learned", excerpt: "Key takeaways from RAISE Summit — from founder panels to investor roundtables and everything in between.", category: "Event", author: "Sarah Al-Hassan", date: "Dec 20, 2024", readTime: "5 min", tags: ["RAISE", "Event", "Recap"] },
  { title: "Cloud Credits as Investment Currency", excerpt: "Why $500K in cloud credits can be more transformative than $500K in cash for early-stage startups building on modern infrastructure.", category: "Deep Dive", author: "John Carter", date: "Dec 10, 2024", readTime: "9 min", tags: ["Cloud", "Investment"] },
  { title: "Flowly AI: Why AI Holding Companies Are the Future", excerpt: "Our partner Flowly AI is pioneering the AI holding company model. Here's why we think it's the next evolution in venture.", category: "Partner Spotlight", author: "Layla Ibrahim", date: "Nov 28, 2024", readTime: "7 min", tags: ["AI", "Flowly", "Partner"] },
];

const categories: (Category | "All")[] = ["All", "Analysis", "Strategy", "Opinion", "Report", "Partner Spotlight", "Event", "Deep Dive", "Behind the Scenes"];

const authorInitials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

const ArticleCard = ({ article, index }: { article: Article; index: number }) => (
  <motion.div
    className="glass rounded-xl overflow-hidden group cursor-pointer hover:-translate-y-1 transition-all duration-300 hover:shadow-[0_0_24px_rgba(232,146,42,0.06)]"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95 }}
    transition={{ delay: index * 0.06 }}
    layout
  >
    <div className={`h-28 bg-gradient-to-br ${catGradient[article.category]} relative`}>
      <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-mono border ${catBadge[article.category]}`}>
        {article.category}
      </span>
    </div>
    <div className="p-5">
      <h3 className="font-display font-bold text-foreground mb-2 leading-tight group-hover:text-cyan transition-colors">
        {article.title}
      </h3>
      <p className="font-body text-xs text-text-secondary leading-relaxed mb-4 line-clamp-2">
        {article.excerpt}
      </p>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan to-purple flex items-center justify-center">
          <span className="font-mono text-[8px] text-cyan-foreground">{authorInitials(article.author)}</span>
        </div>
        <span className="font-body text-[11px] text-text-secondary">{article.author}</span>
        <span className="text-text-secondary text-[11px]">·</span>
        <span className="font-mono text-[10px] text-text-secondary">{article.date}</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {article.tags.slice(0, 2).map((t) => (
            <span key={t} className="px-2 py-0.5 rounded-full bg-surface-high font-mono text-[9px] text-text-secondary">{t}</span>
          ))}
        </div>
        <span className="flex items-center gap-1 font-mono text-[10px] text-text-secondary">
          <Clock size={10} /> {article.readTime}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-1 text-cyan font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity">
        Read Article <motion.span initial={{ x: 0 }} whileHover={{ x: 4 }}><ArrowRight size={12} /></motion.span>
      </div>
    </div>
  </motion.div>
);

const InsightsPage = () => {
  const [category, setCategory] = useState<Category | "All">("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let list = articles;
    if (category !== "All") list = list.filter((a) => a.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((a) => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.tags.some((t) => t.toLowerCase().includes(q)));
    }
    return list;
  }, [category, query]);

  return (
    <div>
      <SEO title="Insights" description="Articles, research, and thought leadership from Start Hub Ventures." path="/insights" />
      <section className="pt-16 pb-12">
        <div className="container mx-auto px-6">
          <motion.h1 className="font-display font-extrabold text-4xl md:text-6xl text-gradient mb-4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            Insights & Perspectives
          </motion.h1>
          <motion.p className="font-body text-lg text-text-secondary max-w-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            Thinking from the intersection of ecosystems, capital, and venture building.
          </motion.p>
        </div>
      </section>

      <section className="pb-12">
        <div className="container mx-auto px-6">
          <motion.div
            className="glass rounded-2xl overflow-hidden border-glow group cursor-pointer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="grid md:grid-cols-2">
              <div className={`h-48 md:h-auto bg-gradient-to-br ${catGradient[featured.category]} relative min-h-[200px]`}>
                <span className={`absolute top-5 left-5 px-3 py-1 rounded-full text-[11px] font-mono border ${catBadge[featured.category]}`}>
                  {featured.category}
                </span>
                <div className="absolute bottom-5 left-5 flex gap-1.5">
                  {featured.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-full bg-surface/60 font-mono text-[9px] text-foreground">{t}</span>
                  ))}
                </div>
              </div>
              <div className="p-8 md:p-10 flex flex-col justify-center">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-cyan mb-3">Featured Article</span>
                <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-4 leading-tight group-hover:text-cyan transition-colors">
                  {featured.title}
                </h2>
                <p className="font-body text-sm text-text-secondary leading-relaxed mb-6">{featured.excerpt}</p>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan to-purple flex items-center justify-center">
                      <span className="font-mono text-[9px] text-cyan-foreground">{authorInitials(featured.author)}</span>
                    </div>
                    <div>
                      <span className="font-body text-xs text-foreground block">{featured.author}</span>
                      <span className="font-mono text-[10px] text-text-secondary">{featured.date} · {featured.readTime}</span>
                    </div>
                  </div>
                </div>
                <motion.button
                  className="self-start px-6 py-2.5 rounded-lg bg-gradient-to-r from-cyan to-purple text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2"
                  whileHover={{ boxShadow: "0 0 20px rgba(232,146,42,0.2)" }}
                  whileTap={{ scale: 0.97 }}
                >
                  Read Article <ArrowRight size={14} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pb-4">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap items-center gap-3">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg font-mono text-[11px] tracking-wide transition-all whitespace-nowrap ${
                  category === c ? "bg-gradient-to-r from-cyan to-purple text-cyan-foreground" : "glass text-text-secondary hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
            <div className="ml-auto">
              <motion.div
                className="flex items-center glass rounded-lg overflow-hidden"
                animate={{ width: searchOpen ? 240 : 36 }}
                transition={{ duration: 0.3 }}
              >
                <button onClick={() => { setSearchOpen(!searchOpen); if (searchOpen) setQuery(""); }} className="p-2 shrink-0 text-text-secondary hover:text-foreground transition-colors">
                  {searchOpen ? <X size={16} /> : <Search size={16} />}
                </button>
                {searchOpen && (
                  <motion.input
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search articles..."
                    className="bg-transparent font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none pr-3 w-full"
                    autoFocus
                  />
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container mx-auto px-6">
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((a, i) => (
                <ArticleCard key={a.title} article={a} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="font-body text-text-secondary">No articles match your filters.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default InsightsPage;
