import { motion } from "framer-motion";
import { FolderOpen } from "lucide-react";

const DashboardPortfolio = () => (
  <div className="space-y-6">
    <h1 className="font-display font-extrabold text-2xl text-foreground">Portfolio Tracker</h1>
    <motion.div
      className="flex flex-col items-center justify-center py-20 glass rounded-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <FolderOpen size={40} className="text-text-secondary mb-4" />
      <h2 className="font-display font-bold text-lg text-foreground mb-2">Coming Soon</h2>
      <p className="font-body text-sm text-text-secondary">Track your portfolio companies and key metrics here.</p>
    </motion.div>
  </div>
);

export default DashboardPortfolio;
