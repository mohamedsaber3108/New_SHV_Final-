import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import SEO from "@/components/SEO";
import {
  Globe, ArrowRight, Handshake, Rocket, BarChart3, Calendar,
  Send, Building2, Users, Zap, Target, Layers,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

/* ===== HERO with animated map lines ===== */
const HeroMap = () => {
  const nodes = useMemo(() => [
    { x: 200, y: 175 }, { x: 590, y: 240 }, { x: 620, y: 235 }, { x: 540, y: 215 },
    { x: 480, y: 280 }, { x: 690, y: 245 }, { x: 560, y: 300 }, { x: 840, y: 185 },
    { x: 310, y: 330 }, { x: 500, y: 155 }, { x: 760, y: 295 },
  ], []);
  const center = { x: 500, y: 250 };

  return (
    <svg viewBox="0 0 1000 500" className="absolute inset-0 w-full h-full opacity-20">
      {nodes.map((n, i) => (
        <g key={i}>
          <motion.line
            x1={center.x} y1={center.y} x2={n.x} y2={n.y}
            stroke="hsl(var(--cyan))" strokeWidth="0.5"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.3 }}
            transition={{ duration: 1.5, delay: i * 0.15 }}
          />
          <motion.circle
            cx={n.x} cy={n.y} r="4" fill="hsl(var(--cyan))"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 0.6, 0.3] }}
            transition={{ duration: 2, delay: i * 0.15, repeat: Infinity, repeatDelay: 3 }}
          />
        </g>
      ))}
      <circle cx={center.x} cy={center.y} r="8" fill="hsl(var(--cyan))" opacity="0.5" />
      <motion.circle
        cx={center.x} cy={center.y} r="8" fill="none" stroke="hsl(var(--cyan))" strokeWidth="1"
        animate={{ r: [8, 20, 8], opacity: [0.4, 0, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
    </svg>
  );
};

/* ===== Hub & Spokes Infographic ===== */
const HubSpokes = () => {
  const spokes = [
    { label: "Founders", angle: 0 }, { label: "Investors", angle: 60 },
    { label: "Cloud Partners", angle: 120 }, { label: "Gov & Regulators", angle: 180 },
    { label: "Accelerators", angle: 240 }, { label: "Corporates", angle: 300 },
  ];
  const R = 120, CX = 160, CY = 160;

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-xs mx-auto">
      {spokes.map((s, i) => {
        const rad = (s.angle * Math.PI) / 180;
        const x = CX + R * Math.cos(rad);
        const y = CY + R * Math.sin(rad);
        return (
          <g key={s.label}>
            <motion.line
              x1={CX} y1={CY} x2={x} y2={y}
              stroke="hsl(var(--cyan) / 0.2)" strokeWidth="1"
              initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            />
            <circle cx={x} cy={y} r="24" fill="hsl(var(--background))" stroke="hsl(var(--cyan) / 0.3)" strokeWidth="1" />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="hsl(var(--foreground))" fontSize="7" fontFamily="DM Sans">
              {s.label}
            </text>
          </g>
        );
      })}
      <circle cx={CX} cy={CY} r="30" fill="hsl(var(--cyan) / 0.1)" stroke="hsl(var(--cyan) / 0.4)" strokeWidth="1.5" />
      <text x={CX} y={CY - 5} textAnchor="middle" fill="hsl(var(--cyan))" fontSize="10" fontFamily="Syne" fontWeight="700">SHV</text>
      <text x={CX} y={CY + 8} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">Hub</text>
    </svg>
  );
};

/* ===== Strategic Partners ===== */
const partners = [
  {
    name: "USAM",
    icon: Building2,
    color: "cyan",
    desc: "United Systems for Advancing Markets — a strategic vehicle for connecting startups to government and enterprise ecosystems across the Middle East.",
    how: "Co-investment in portfolio companies, joint ecosystem events, and market access facilitation for SHV startups entering MENA markets.",
    value: "Startups get enterprise pipeline and regulatory navigation. USAM gets deal flow and innovation scouting.",
  },
  {
    name: "RAISE Summit",
    icon: Calendar,
    color: "purple",
    desc: "The flagship regional summit connecting 3,000+ founders, investors, and ecosystem builders. SHV is a founding investment partner.",
    how: "SHV co-curates the investor track, hosts portfolio demo days, and scouts investment opportunities from summit participants.",
    value: "Founders get stage time and investor access. RAISE gets curated startup content and SHV's portfolio network.",
  },
  {
    name: "Flowly AI",
    icon: Zap,
    color: "gold",
    desc: "An AI holding company pioneering the model of building, acquiring, and scaling AI-native companies under one umbrella.",
    how: "SHV provides venture studio support, ecosystem introductions, and co-investment. Flowly provides AI expertise and technical infrastructure.",
    value: "SHV portfolio companies get AI capabilities. Flowly gets distribution channels and ecosystem access.",
  },
];

const colorMap: Record<string, { border: string; bg: string; text: string }> = {
  cyan: { border: "border-cyan/20", bg: "bg-cyan/10", text: "text-cyan" },
  purple: { border: "border-purple/20", bg: "bg-purple/10", text: "text-purple" },
  gold: { border: "border-gold/20", bg: "bg-gold/10", text: "text-gold" },
};

/* ===== Region Tabs ===== */
const regions = [
  { id: "mena", label: "MENA", companies: 8, partners: 5, note: "Our home base. Deep ecosystem relationships across Saudi Arabia, UAE, Egypt, Jordan, and Bahrain.", dots: [{ x: 590, y: 240 }, { x: 620, y: 235 }, { x: 540, y: 215 }, { x: 580, y: 220 }] },
  { id: "africa", label: "Africa", companies: 5, partners: 3, note: "Rapidly growing presence in Nigeria, Kenya, Ghana, and South Africa — focusing on fintech, agritech, and climate.", dots: [{ x: 480, y: 280 }, { x: 560, y: 300 }, { x: 460, y: 275 }, { x: 535, y: 380 }] },
  { id: "asia", label: "Asia", companies: 4, partners: 2, note: "Strategic investments in India, Pakistan, Singapore, and Japan. Focus on SaaS, AI, and developer tools.", dots: [{ x: 690, y: 245 }, { x: 660, y: 215 }, { x: 760, y: 295 }, { x: 840, y: 185 }] },
  { id: "americas", label: "Americas", companies: 3, partners: 2, note: "Portfolio companies in the US and Brazil. Cross-border bridge for MENA-Americas expansion.", dots: [{ x: 200, y: 175 }, { x: 310, y: 330 }] },
  { id: "europe", label: "Europe", companies: 3, partners: 2, note: "Presence in UK, Germany, and France. Focus on deep tech, cybersecurity, and regulatory-heavy sectors.", dots: [{ x: 465, y: 145 }, { x: 500, y: 155 }, { x: 480, y: 160 }] },
];

/* ===== Partnership Types ===== */
const partnershipTypes = [
  { icon: Layers, label: "Co-Investment", desc: "Co-invest alongside SHV in portfolio companies with shared due diligence and deal flow." },
  { icon: Rocket, label: "Program Partner", desc: "Contribute credits, tools, or mentorship to our cohort programs." },
  { icon: Calendar, label: "Event Partner", desc: "Co-host or sponsor ecosystem events, summits, and demo days." },
  { icon: Globe, label: "Market Access", desc: "Open doors to new markets for SHV portfolio companies through your network." },
];

/* ===== Logo Marquee ===== */
const logoNames = [
  ["AWS", "Google Cloud", "Azure", "Stripe", "Notion", "Figma", "Vercel", "Linear", "Slack", "HubSpot"],
  ["Y Combinator", "Techstars", "500 Global", "Seedstars", "Flat6Labs", "Antler", "Plug and Play", "SOSV", "Endeavor", "Village Global"],
  ["Saudi Aramco", "Mubadala", "SoftBank", "Sequoia", "a16z", "Tiger Global", "Accel", "Index Ventures", "GV", "NEA"],
];

const LogoMarquee = () => (
  <section className="py-16 overflow-hidden">
    <div className="container mx-auto px-6 mb-8">
      <h2 className="font-mono text-xs tracking-[0.2em] uppercase text-text-secondary text-center">Our Network</h2>
    </div>
    {logoNames.map((row, r) => (
      <div key={r} className="relative mb-4">
        <div
          className={`flex gap-8 ${r % 2 === 0 ? "animate-marquee" : "animate-marquee-reverse"}`}
          style={{ width: "max-content" }}
        >
          {[...row, ...row].map((name, i) => (
            <div
              key={`${name}-${i}`}
              className="flex items-center justify-center px-6 py-3 glass rounded-lg min-w-[140px] opacity-40 hover:opacity-100 transition-opacity duration-300 cursor-default"
            >
              <span className="font-display font-semibold text-xs text-text-secondary whitespace-nowrap">{name}</span>
            </div>
          ))}
        </div>
      </div>
    ))}
  </section>
);

/* ===== Partner Form ===== */
const PartnerForm = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", org: "", type: "", message: "" });
  const update = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.org.trim()) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    toast({ title: "Request sent ✓", description: "We'll be in touch soon." });
    setForm({ name: "", org: "", type: "", message: "" });
  };
  const cls = "w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="font-body text-sm text-foreground block mb-1.5">Your Name <span className="text-destructive">*</span></label><input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Full name" className={cls} /></div>
        <div><label className="font-body text-sm text-foreground block mb-1.5">Organization <span className="text-destructive">*</span></label><input value={form.org} onChange={(e) => update("org", e.target.value)} placeholder="Company or fund" className={cls} /></div>
      </div>
      <div>
        <label className="font-body text-sm text-foreground block mb-1.5">Partnership Type</label>
        <select value={form.type} onChange={(e) => update("type", e.target.value)} className={`${cls} appearance-none bg-transparent`}>
          <option value="" className="bg-surface">Select...</option>
          <option value="Co-Investment" className="bg-surface">Co-Investment</option>
          <option value="Program Partner" className="bg-surface">Program Partner</option>
          <option value="Event Partner" className="bg-surface">Event Partner</option>
          <option value="Market Access" className="bg-surface">Market Access</option>
        </select>
      </div>
      <div><label className="font-body text-sm text-foreground block mb-1.5">Message</label>
        <textarea value={form.message} onChange={(e) => update("message", e.target.value)} placeholder="Tell us about the partnership opportunity" rows={3} className={`${cls} resize-none`} />
      </div>
      <motion.button type="submit" className="px-6 py-3 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2" whileHover={{ boxShadow: "0 0 25px hsl(var(--cyan) / 0.3)" }} whileTap={{ scale: 0.97 }}>
        <Send size={14} /> Let's Talk
      </motion.button>
    </form>
  );
};

/* ===== PAGE ===== */
const EcosystemPage = () => {
  const [activeRegion, setActiveRegion] = useState("mena");
  const region = regions.find((r) => r.id === activeRegion)!;

  return (
    <div>
      <SEO title="Ecosystem" description="Our global ecosystem network — strategic partners, regional presence, and partnership opportunities." path="/ecosystem" />
      {/* Hero */}
      <section className="relative pt-16 pb-20 overflow-hidden">
        <HeroMap />
        <div className="container mx-auto px-6 relative z-10">
          <motion.h1 className="font-display font-extrabold text-4xl md:text-6xl text-gradient mb-4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            Global Ecosystem Network
          </motion.h1>
          <motion.p className="font-body text-lg text-text-secondary max-w-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            We operate at the intersection of ecosystems, borders, and innovation.
          </motion.p>
        </div>
      </section>

      {/* Ecosystem Model */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="font-mono text-xs tracking-[0.2em] uppercase text-cyan block mb-3">Our Model</span>
              <h2 className="font-display font-bold text-3xl md:text-4xl text-foreground mb-6">Beyond Investment: The Ecosystem Model</h2>
              <p className="font-body text-text-secondary leading-relaxed mb-4">
                SHV doesn't just invest in startups — we invest in ecosystems. We believe the most sustainable returns come from building interconnected networks where founders, investors, cloud providers, corporates, and governments create compounding value together.
              </p>
              <p className="font-body text-text-secondary leading-relaxed">
                Our hub-and-spoke model places SHV at the center of a global network, channeling resources, introductions, and capital to where they create the most impact.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <HubSpokes />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Strategic Partners */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <motion.h2 className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-4" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            Strategic Partners
          </motion.h2>
          <p className="font-body text-text-secondary text-center mb-12 max-w-xl mx-auto">Deep, bidirectional partnerships that create value across the entire ecosystem.</p>

          <div className="space-y-8">
            {partners.map((p, i) => {
              const c = colorMap[p.color];
              return (
                <motion.div
                  key={p.name}
                  className={`glass rounded-2xl p-8 md:p-10 border ${c.border}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="grid md:grid-cols-3 gap-8">
                    <div>
                      <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center mb-4`}>
                        <p.icon size={22} className={c.text} />
                      </div>
                      <h3 className="font-display font-bold text-2xl text-foreground mb-3">{p.name}</h3>
                      <p className="font-body text-sm text-text-secondary leading-relaxed">{p.desc}</p>
                    </div>
                    <div>
                      <h4 className="font-mono text-[10px] tracking-[0.2em] uppercase text-text-secondary mb-3">How It Works</h4>
                      <p className="font-body text-sm text-text-secondary leading-relaxed">{p.how}</p>
                    </div>
                    <div>
                      <h4 className="font-mono text-[10px] tracking-[0.2em] uppercase text-text-secondary mb-3">Value Exchange</h4>
                      <p className="font-body text-sm text-text-secondary leading-relaxed">{p.value}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Region Tabs */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <motion.h2 className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-10" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            Ecosystem Regions
          </motion.h2>

          <div className="flex justify-center gap-2 mb-10 flex-wrap">
            {regions.map((r) => (
              <button
                key={r.id}
                onClick={() => setActiveRegion(r.id)}
                className={`px-5 py-2 rounded-lg font-mono text-xs tracking-wide transition-all ${activeRegion === r.id ? "bg-cyan text-cyan-foreground" : "glass text-text-secondary hover:text-foreground"}`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <motion.div
            key={activeRegion}
            className="glass rounded-2xl p-8 border-glow"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <svg viewBox="0 0 400 200" className="w-full">
                  <rect width="400" height="200" fill="none" />
              {[50, 100, 150].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="hsl(var(--cyan) / 0.04)" />)}
                  {[100, 200, 300].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="200" stroke="hsl(var(--cyan) / 0.04)" />)}
                  {region.dots.map((d, i) => (
                    <g key={i}>
                      <motion.circle
                        cx={(d.x / 1000) * 400} cy={(d.y / 500) * 200} r="6"
                        fill="hsl(var(--cyan) / 0.15)"
                        animate={{ r: [6, 10, 6], opacity: [0.15, 0.3, 0.15] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                      />
                      <circle cx={(d.x / 1000) * 400} cy={(d.y / 500) * 200} r="3" fill="hsl(var(--cyan))" opacity="0.7" />
                    </g>
                  ))}
                </svg>
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-foreground mb-4">{region.label}</h3>
                <p className="font-body text-sm text-text-secondary leading-relaxed mb-6">{region.note}</p>
                <div className="flex gap-6">
                  <div>
                    <span className="font-display font-bold text-2xl text-gradient">{region.companies}</span>
                    <span className="font-body text-xs text-text-secondary block">Companies</span>
                  </div>
                  <div>
                    <span className="font-display font-bold text-2xl text-gradient">{region.partners}</span>
                    <span className="font-body text-xs text-text-secondary block">Partners</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Logo Marquee */}
      <LogoMarquee />

      {/* Become a Partner */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <motion.h2 className="font-display font-bold text-3xl md:text-4xl text-foreground text-center mb-4" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            Become an Ecosystem Partner
          </motion.h2>
          <p className="font-body text-text-secondary text-center mb-12 max-w-xl mx-auto">
            Join our network and unlock co-investment, program collaboration, and cross-border market access.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
            {partnershipTypes.map((pt, i) => (
              <motion.div
                key={pt.label}
                className="glass rounded-xl p-5 text-center"
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="w-10 h-10 rounded-xl bg-cyan/10 flex items-center justify-center mx-auto mb-3">
                  <pt.icon size={18} className="text-cyan" />
                </div>
                <h4 className="font-display font-semibold text-sm text-foreground mb-2">{pt.label}</h4>
                <p className="font-body text-xs text-text-secondary">{pt.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="max-w-2xl mx-auto">
            <motion.div
              className="glass rounded-2xl p-8 md:p-10 border-glow"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-cyan/10 flex items-center justify-center">
                  <Handshake size={18} className="text-cyan" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground">Partner With Us</h3>
              </div>
              <PartnerForm />
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EcosystemPage;
