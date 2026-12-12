import React from "react";
import { motion } from "framer-motion";
import { RefreshCw, AlertTriangle } from "lucide-react";
import { translate, type Lang } from "@/i18n";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Visitors see a friendly message; the details stay in the browser console for debugging.
    console.error("Page error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      // This boundary can sit outside the i18n provider, so read the language from <html lang>.
      const lang: Lang = document.documentElement.lang === "ar" ? "ar" : "en";
      const t = (key: string) => translate(lang, key);
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <motion.div
            className="text-center max-w-md px-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={28} className="text-destructive" />
            </div>
            <h1 className="font-display font-bold text-2xl text-foreground mb-3">{t("error.title")}</h1>
            <p className="font-body text-sm text-text-secondary mb-6">
              {t("error.body")}
            </p>
            <button
              onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
              className="px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2"
            >
              <RefreshCw size={14} aria-hidden="true" /> {t("error.retry")}
            </button>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
