import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Check } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AuthShell from "@/components/auth/AuthShell";
import AuthField from "@/components/auth/AuthField";
import SEO from "@/components/SEO";
import { flags } from "@/lib/flags";
import { useT } from "@/i18n";

type Errors = { email?: string; password?: string };

const LoginPage = () => {
  const navigate = useNavigate();
  const t = useT();
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");
    const next: Errors = {};
    if (!email.trim()) next.email = t("auth.errEmail");
    if (!password) next.password = t("auth.errPasswordRequired");
    setErrors(next);
    const first = (["email", "password"] as const).find((k) => next[k]);
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setLoading(true);
    const { error: err } = await signInWithEmail(email, password);
    if (err) { setServerError(err.message); setLoading(false); return; }
    setSuccess(true);
    setTimeout(() => navigate("/dashboard"), 800);
  };

  const handleGoogle = () => {
    // Backend allauth route. Only reachable when flags.googleAuth is on.
    window.location.href = `${(import.meta.env.VITE_API_URL ?? "").replace(/\/api\/v1\/?$/, "")}/accounts/google/login/`;
  };

  const busy = loading || success;

  return (
    <AuthShell>
      <SEO title={t("auth.login.title")} description={t("auth.login.sub")} path="/login" noindex />
      <form onSubmit={handleSubmit} noValidate aria-busy={loading || undefined} className="space-y-5">
        <div>
          <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{t("auth.login.title")}</h1>
          <p className="font-body text-sm text-text-secondary">{t("auth.login.sub")}</p>
        </div>

        {serverError && (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 font-body text-sm text-destructive">
            {serverError}
          </div>
        )}

        <AuthField name="email" type="email" label={t("auth.email")} value={email} onChange={setEmail} autoComplete="email" error={errors.email} ltr />
        <AuthField name="password" type="password" label={t("auth.password")} value={password} onChange={setPassword} autoComplete="current-password" error={errors.password} />
        {flags.passwordReset && (
          <p className="-mt-2 text-end font-body text-sm">
            <Link to="/reset-password" className="inline-block rounded py-1 text-primary underline underline-offset-2 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("auth.forgot")}</Link>
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          aria-busy={loading || undefined}
          className="btn-press flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-70"
        >
          {success ? <Check size={18} aria-hidden="true" /> : loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
          <span>{success ? t("auth.signedIn") : loading ? t("auth.signingIn") : t("auth.login.submit")}</span>
        </button>

        {flags.googleAuth && (
          <>
            <div className="flex items-center gap-3" aria-hidden="true">
              <div className="h-px flex-1 bg-border" />
              <span className="font-body text-xs text-text-secondary">{t("auth.orContinue")}</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <button
              type="button"
              onClick={handleGoogle}
              className="btn-press flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface py-3 font-body text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t("auth.google")}
            </button>
          </>
        )}

        <p className="text-center font-body text-sm text-text-secondary">
          {t("auth.login.noAccount")}{" "}
          <Link to="/signup" className="inline-block py-1 text-primary underline underline-offset-2 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">{t("auth.signup.link")}</Link>
        </p>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
