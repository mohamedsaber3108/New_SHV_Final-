import { motion } from "framer-motion";
import { useT } from "@/i18n";
import { Mail } from "lucide-react";

const DashboardMessages = () => {
  const t = useT();
  return (
  <div className="space-y-6">
    <h1 className="font-display font-extrabold text-2xl text-foreground">{t("dash.nav.messages")}</h1>
    <motion.div
      className="flex flex-col items-center justify-center py-20 glass rounded-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Mail size={40} className="text-text-secondary mb-4" />
      <h2 className="font-display font-bold text-lg text-foreground mb-2">{t("dash.noMessagesTitle")}</h2>
      <p className="font-body text-sm text-text-secondary">{t("dash.noMessages")}</p>
    </motion.div>
  </div>
);
};

export default DashboardMessages;
