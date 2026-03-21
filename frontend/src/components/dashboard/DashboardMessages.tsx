import { motion } from "framer-motion";
import { Mail } from "lucide-react";

const DashboardMessages = () => (
  <div className="space-y-6">
    <h1 className="font-display font-extrabold text-2xl text-foreground">Messages</h1>
    <motion.div
      className="flex flex-col items-center justify-center py-20 glass rounded-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Mail size={40} className="text-text-secondary mb-4" />
      <h2 className="font-display font-bold text-lg text-foreground mb-2">No Messages Yet</h2>
      <p className="font-body text-sm text-text-secondary">Messages from the SHV team will appear here.</p>
    </motion.div>
  </div>
);

export default DashboardMessages;
