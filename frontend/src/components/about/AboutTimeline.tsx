import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const milestones = [
  { year: "2021", title: "The Spark", desc: "Founded with a vision to create a new venture model — customized, ecosystem-first, global." },
  { year: "2022", title: "First Portfolio", desc: "Launched the Studio and backed our first 6 companies across 3 countries." },
  { year: "2023", title: "Ecosystem Growth", desc: "Partnered with USAM and RAISE Summit. Expanded to 10 countries." },
  { year: "2024", title: "Scale Phase", desc: "24 portfolio companies, $50M+ in value created. Launched Flowly AI partnership." },
  { year: "2025", title: "What's Next", desc: "Cohort programs, new ecosystems, and our first fund vehicle. The future is being built." },
];

const AboutTimeline = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <section className="relative z-10 py-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.span className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            Our Journey
          </motion.span>
          <motion.h2 className="font-display font-bold text-3xl md:text-5xl text-gradient"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            The Story So Far
          </motion.h2>
        </div>

        {/* Desktop: horizontal scroll */}
        <div ref={ref} className="hidden md:block">
          <div className="relative">
            {/* Line */}
            <motion.div
              className="absolute top-8 left-0 right-0 h-px bg-cyan/20"
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: 1 }}
              style={{ transformOrigin: "left" }}
            />

            <div className="flex justify-between">
              {milestones.map((m, i) => {
                const isLast = i === milestones.length - 1;
                return (
                  <motion.div
                    key={i}
                    className="flex flex-col items-center text-center w-1/5 px-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: i * 0.15, duration: 0.5 }}
                  >
                    {/* Dot */}
                    <div className={`relative w-4 h-4 rounded-full mb-6 ${isLast ? "bg-cyan glow-cyan" : "bg-surface-high border border-cyan/30"}`}>
                      {isLast && (
                        <div className="absolute inset-0 rounded-full bg-cyan animate-glow-pulse" />
                      )}
                    </div>
                    <span className={`font-display font-bold text-2xl mb-2 ${isLast ? "text-cyan" : "text-foreground"}`}>
                      {m.year}
                    </span>
                    <h4 className="font-display font-semibold text-sm text-foreground mb-1">{m.title}</h4>
                    <p className="font-body text-xs text-text-secondary leading-relaxed">{m.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile: vertical */}
        <div className="md:hidden space-y-8">
          {milestones.map((m, i) => {
            const isLast = i === milestones.length - 1;
            return (
              <motion.div
                key={i}
                className="flex gap-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
              >
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full shrink-0 ${isLast ? "bg-cyan glow-cyan" : "bg-surface-high border border-cyan/30"}`} />
                  {i < milestones.length - 1 && <div className="w-px flex-1 bg-cyan/15 mt-1" />}
                </div>
                <div className="pb-6">
                  <span className={`font-display font-bold text-lg ${isLast ? "text-cyan" : "text-foreground"}`}>{m.year}</span>
                  <h4 className="font-display font-semibold text-sm text-foreground">{m.title}</h4>
                  <p className="font-body text-xs text-text-secondary mt-1 leading-relaxed">{m.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AboutTimeline;
