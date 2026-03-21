import { motion } from "framer-motion";

const values = [
  { emoji: "🌍", title: "Global Mindset", color: "from-cyan/12 to-blue/8" },
  { emoji: "🔗", title: "Ecosystem First", color: "from-blue/12 to-purple/8" },
  { emoji: "⚡", title: "Speed to Value", color: "from-cyan/10 to-blue/8" },
  { emoji: "🎯", title: "Sector Agnostic", color: "from-cyan/12 to-purple/5" },
  { emoji: "🤝", title: "Partnership Driven", color: "from-blue/12 to-cyan/5" },
  { emoji: "💡", title: "Innovation Lab", color: "from-purple/10 to-cyan/8" },
];

const HexagonCard = ({ emoji, title, color, index }: { emoji: string; title: string; color: string; index: number }) => (
  <motion.div
    className="group relative"
    initial={{ opacity: 0, scale: 0.8 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1, duration: 0.4 }}
  >
    <div
      className="relative w-full aspect-[1.15] flex flex-col items-center justify-center glass border border-cyan/10 transition-all duration-300 hover:border-cyan/25 overflow-hidden cursor-default"
      style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      <div className="relative z-10 flex flex-col items-center gap-2">
        <span className="text-3xl">{emoji}</span>
        <span className="font-display font-semibold text-sm text-foreground text-center px-4">{title}</span>
      </div>
    </div>
  </motion.div>
);

const AboutValues = () => (
  <section className="relative z-10 py-24">
    <div className="container mx-auto px-6">
      <div className="text-center mb-16">
        <motion.span className="font-mono text-xs tracking-[0.3em] uppercase text-cyan block mb-4"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          Our Values
        </motion.span>
        <motion.h2 className="font-display font-bold text-3xl md:text-5xl text-gradient"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          What Drives Us
        </motion.h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
        {values.map((v, i) => (
          <HexagonCard key={i} {...v} index={i} />
        ))}
      </div>
    </div>
  </section>
);

export default AboutValues;
