import { motion } from "framer-motion";

const AuthVisualPanel = () => (
  <div className="hidden lg:flex relative flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-background via-primary/5 to-secondary/5">
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: "radial-gradient(circle, hsl(var(--primary) / 0.04) 1px, transparent 1px)",
        backgroundSize: "30px 30px",
      }}
    />

    <svg viewBox="0 0 400 200" className="w-[80%] opacity-30 mb-8" fill="none">
      {[
        [120,60],[130,55],[140,58],[150,52],[155,60],[160,55],[165,60],[170,65],[175,58],
        [180,50],[185,55],[190,60],[195,55],[200,50],[205,55],[210,52],[215,58],[220,55],
        [225,60],[230,55],[235,52],[240,58],[245,55],[250,60],[255,65],[260,55],[265,58],
        [270,52],[275,55],[280,60],[285,55],[290,58],
        [160,80],[165,85],[170,80],[175,90],[180,85],[185,80],[190,95],[195,90],[200,85],
        [220,75],[225,80],[230,75],[235,82],[240,78],[245,82],
        [130,90],[135,95],[140,90],[145,100],[150,95],
        [270,80],[275,85],[280,80],[285,85],[290,90],[295,85],
        [100,75],[105,80],[110,85],[115,75],
        [300,55],[305,60],[310,55],[315,58],
      ].map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r="1.5"
          fill="hsl(27 87% 54%)"
          initial={{ opacity: 0.2 }}
          animate={{ opacity: [0.2, 0.7, 0.2] }}
          transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
        />
      ))}
    </svg>

    <motion.div
      className="relative z-10 text-center px-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <p className="font-display text-2xl text-foreground leading-relaxed mb-6">
        "Join the ecosystem that builds the future"
      </p>
      <div className="glass rounded-lg px-4 py-2 inline-flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan animate-glow-pulse" />
        <span className="font-mono text-xs text-text-secondary">24 Portfolio Companies Active</span>
      </div>
    </motion.div>
  </div>
);

export default AuthVisualPanel;
