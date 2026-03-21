import { motion } from "framer-motion";

const PageShell = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="min-h-screen flex items-center justify-center">
    <motion.div
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-5xl md:text-7xl font-display font-bold text-gradient mb-4">{title}</h1>
      <p className="text-text-secondary font-body text-lg">{subtitle}</p>
    </motion.div>
  </div>
);

export default PageShell;
