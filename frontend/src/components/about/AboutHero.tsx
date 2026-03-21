import { motion } from "framer-motion";
import { useMemo } from "react";

const NetworkGraph = () => {
  const nodes = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 25; i++) {
      pts.push({ x: 30 + Math.random() * 740, y: 20 + Math.random() * 260 });
    }
    return pts;
  }, []);

  const edges = useMemo(() => {
    const e: { from: number; to: number }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        if (Math.sqrt(dx * dx + dy * dy) < 180) e.push({ from: i, to: j });
      }
    }
    return e;
  }, [nodes]);

  return (
    <svg viewBox="0 0 800 300" className="absolute inset-0 w-full h-full opacity-20" preserveAspectRatio="xMidYMid slice">
      {edges.map((edge, i) => (
        <line
          key={i}
          x1={nodes[edge.from].x} y1={nodes[edge.from].y}
          x2={nodes[edge.to].x} y2={nodes[edge.to].y}
          stroke="hsl(27 87% 54%)" strokeWidth="0.5" opacity="0.3"
        />
      ))}
      {nodes.map((n, i) => (
        <motion.circle
          key={i}
          cx={n.x} cy={n.y} r="3"
          fill="hsl(27 87% 54%)" opacity="0.5"
          animate={{ opacity: [0.2, 0.6, 0.2], r: [2.5, 3.5, 2.5] }}
          transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
        />
      ))}
    </svg>
  );
};

const AboutHero = () => (
  <section className="relative min-h-[50vh] flex items-center overflow-hidden">
    <NetworkGraph />
    <div className="container mx-auto px-6 relative z-10 py-24">
      <motion.h1
        className="font-display font-extrabold text-4xl md:text-6xl lg:text-7xl text-gradient mb-6 max-w-3xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        We Build, We Back, We Bridge
      </motion.h1>
      <motion.p
        className="font-body text-lg md:text-xl text-text-secondary max-w-2xl leading-relaxed"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        Start Hub Ventures is a venture studio and lab operating at the intersection
        of ecosystems, capital, and innovation.
      </motion.p>
    </div>
  </section>
);

export default AboutHero;
