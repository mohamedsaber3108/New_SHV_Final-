import { motion } from "framer-motion";

const cards = [
  { value: "24", label: "Portfolio Companies", top: "8%", right: "5%", delay: 0 },
  { value: "12", label: "Countries", bottom: "25%", right: "0%", delay: 0.4 },
  { value: "4", label: "Ecosystems", bottom: "10%", left: "5%", delay: 0.8 },
  { value: "$50M+", label: "in Value", top: "20%", left: "0%", delay: 1.2 },
];

const FloatingCards = () => (
  <>
    {cards.map((card, i) => (
      <motion.div
        key={i}
        className="absolute glass border-glow rounded-xl px-4 py-3 z-20"
        style={{
          top: card.top,
          right: (card as any).right,
          bottom: (card as any).bottom,
          left: (card as any).left,
          animationDelay: `${card.delay}s`,
        }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: [0, -8, 0],
        }}
        transition={{
          opacity: { delay: 1.8 + card.delay * 0.3, duration: 0.5 },
          scale: { delay: 1.8 + card.delay * 0.3, duration: 0.5 },
          y: {
            delay: 2.5 + card.delay * 0.3,
            duration: 3 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        <div className="font-display font-bold text-lg text-gradient">{card.value}</div>
        <div className="font-body text-[11px] text-text-secondary whitespace-nowrap">{card.label}</div>
      </motion.div>
    ))}
  </>
);

export default FloatingCards;
