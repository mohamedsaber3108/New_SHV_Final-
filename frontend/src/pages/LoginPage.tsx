import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Check } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AuthVisualPanel from "@/components/auth/AuthVisualPanel";
import SEO from "@/components/SEO";
import { useT } from "@/i18n";

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const LoginPage = () => {
  const navigate = useNavigate();
  const t = useT();
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError(t("auth.errFields")); return; }
    setLoading(true);
    const { error: err } = await signInWithEmail(email, password);
    if (err) { setError(err.message); setLoading(false); return; }
    setSuccess(true);
    setTimeout(() => navigate("/dashboard"), 800);
  };

  const handleGoogle = async () => {
    // Google OAuth: set GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET in backend .env
    // then redirect to: window.location.href = `${import.meta.env.VITE_API_URL?.replace('/api/v1','')}/accounts/google/login/`;
    alert("Google OAuth requires GOOGLE_CLIENT_ID configured in the backend .env file.");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <SEO title={t("auth.login.title")} description={t("auth.login.sub")} path="/login" />
      <div className="flex flex-col bg-surface px-6 md:px-16 py-10">
        <Link to="/" dir="ltr" className="flex items-center gap-2 mb-auto">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 1L19 10L10 19L1 10L10 1Z" stroke="hsl(27 87% 54%)" strokeWidth="1.5" />
            <path d="M10 5L15 10L10 15L5 10L10 5Z" fill="hsl(27 87% 54%)" opacity="0.4" />
          </svg>
          <span className="font-display font-bold text-foreground">SHV</span>
        </Link>

        <motion.form
          className="max-w-sm w-full mx-auto my-auto space-y-6"
          variants={stagger}
          initial="hidden"
          animate="visible"
          onSubmit={handleSubmit}
        >
          <motion.div variants={fadeUp}>
            <h1 className="font-display font-bold text-3xl text-foreground mb-2">{t("auth.login.title")}</h1>
            <p className="font-body text-sm text-text-secondary">{t("auth.login.sub")}</p>
          </motion.div>

          {error && (
            <motion.div
              className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-body"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: [0, -5, 5, -3, 3, 0] }}
              transition={{ duration: 0.4 }}
            >
              {error}
            </motion.div>
          )}

          <motion.div variants={fadeUp} className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("auth.email")}
              aria-label={t("auth.email")}
              dir="ltr"
              autoComplete="email"
              className="w-full px-4 py-3 rounded-lg bg-background border border-cyan/10 text-foreground font-body text-sm placeholder:text-text-secondary focus:outline-none focus:border-cyan/40 focus:ring-1 focus:ring-cyan/20 transition-all"
            />
          </motion.div>

          <motion.div variants={fadeUp} className="relative">
            <input
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("auth.password")}
              aria-label={t("auth.password")}
              autoComplete="current-password"
              className="w-full px-4 py-3 pe-12 rounded-lg bg-background border border-cyan/10 text-foreground font-body text-sm placeholder:text-text-secondary focus:outline-none focus:border-cyan/40 focus:ring-1 focus:ring-cyan/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? t("auth.hidePassword") : t("auth.showPassword")}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-foreground transition-colors"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </motion.div>

          <motion.div variants={fadeUp} className="text-end">
            <a href="#" className="font-body text-xs text-cyan hover:underline">{t("auth.forgot")}</a>
          </motion.div>

          <motion.div variants={fadeUp}>
            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-3 rounded-lg bg-cyan text-cyan-foreground font-body font-medium text-sm flex items-center justify-center gap-2 hover:shadow-[0_0_25px_rgba(232,146,42,0.3)] transition-all disabled:opacity-70"
            >
              {success ? <Check size={18} /> : loading ? <Loader2 size={18} className="animate-spin" /> : t("auth.login.submit")}
            </button>
          </motion.div>

          {/* Google OAuth hidden until configured
          <motion.div variants={fadeUp} className="flex items-center gap-3">
            <div className="flex-1 h-px bg-cyan/10" />
            <span className="font-body text-xs text-text-secondary">or continue with</span>
            <div className="flex-1 h-px bg-cyan/10" />
          </motion.div>

          <motion.div variants={fadeUp}>
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full py-3 rounded-lg glass border border-cyan/10 font-body text-sm text-foreground flex items-center justify-center gap-3 hover:border-cyan/25 transition-all"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </motion.div>
          */}

          <motion.p variants={fadeUp} className="text-center font-body text-sm text-text-secondary">
            {t("auth.login.noAccount")}{" "}
            <Link to="/signup" className="text-cyan hover:underline">{t("auth.signup.link")}</Link>
          </motion.p>
        </motion.form>
      </div>

      <AuthVisualPanel />
    </div>
  );
};

export default LoginPage;
