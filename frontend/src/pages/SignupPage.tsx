import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Check, User, TrendingUp, Globe, MoreHorizontal } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AuthShell from "@/components/auth/AuthShell";
import AuthField, { FieldError } from "@/components/auth/AuthField";
import SEO from "@/components/SEO";
import { flags } from "@/lib/flags";
import { useT } from "@/i18n";

const roles = [
  { id: "founder", icon: User },
  { id: "investor", icon: TrendingUp },
  { id: "ecosystem_partner", icon: Globe },
  { id: "other", icon: MoreHorizontal },
];

/** The backend only enforces a minimum length (RegisterSerializer: min_length=6). */
const MIN_PASSWORD = 6;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Advisory strength meter. It does not block sign-up; only the length rule above does.
const getStrength = (pw: string) =>
  [pw.length >= 8, /[A-Z]/.test(pw), /[0-9]/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length;
const strengthKeys = ["", "weak", "fair", "good", "strong"];

type Errors = { fullName?: string; email?: string; password?: string; terms?: string };

const SignupPage = () => {
  const navigate = useNavigate();
  const t = useT();
  const termsId = useId();
  const { signUpWithEmail, updateRole } = useAuth();
  const [step, setStep] = useState<"form" | "role">("form");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const roleHeading = useRef<HTMLHeadingElement>(null);

  const strength = getStrength(password);

  // Move focus to the step heading when the role step opens.
  useEffect(() => { if (step === "role") roleHeading.current?.focus(); }, [step]);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");
    const next: Errors = {};
    if (!fullName.trim()) next.fullName = t("auth.errName");
    if (!email.trim()) next.email = t("auth.errEmail");
    else if (!EMAIL_RE.test(email.trim())) next.email = t("auth.errEmailInvalid");
    if (!password) next.password = t("auth.errPasswordRequired");
    else if (password.length < MIN_PASSWORD) next.password = t("auth.errPassword");
    if (!agreed) next.terms = t("auth.errTerms");
    setErrors(next);
    const first = (["fullName", "email", "password", "terms"] as const).find((k) => next[k]);
    if (first) {
      const name = first === "terms" ? "terms" : first;
      (e.currentTarget.elements.namedItem(name) as HTMLElement | null)?.focus();
      return;
    }
    setStep("role");
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    setServerError("");
    const { error: err } = await signUpWithEmail(email, password, fullName);
    if (err) { setServerError(err.message); setLoading(false); return; }
    if (selectedRole) await updateRole(selectedRole);
    setSuccess(true);
    setTimeout(() => navigate("/dashboard"), 1200);
  };

  const handleGoogle = () => {
    // Backend allauth route. Only reachable when flags.googleAuth is on.
    window.location.href = `${(import.meta.env.VITE_API_URL ?? "").replace(/\/api\/v1\/?$/, "")}/accounts/google/login/`;
  };

  const linkClass = "inline-block py-1 text-primary underline underline-offset-2 hover:decoration-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const alertBox = serverError && (
    <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 font-body text-sm text-destructive">
      {serverError}
    </div>
  );

  return (
    <AuthShell>
      <SEO title={t("auth.signup.title")} description={t("auth.signup.sub")} path="/signup" noindex />
      {step === "form" ? (
        <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
          <div>
            <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{t("auth.signup.title")}</h1>
            <p className="font-body text-sm text-text-secondary">{t("auth.signup.sub")}</p>
          </div>

          <AuthField name="fullName" label={t("auth.fullName")} value={fullName} onChange={setFullName} autoComplete="name" error={errors.fullName} />
          <AuthField name="email" type="email" label={t("auth.email")} value={email} onChange={setEmail} autoComplete="email" error={errors.email} ltr />
          <div>
            <AuthField
              name="password"
              type="password"
              label={t("auth.password")}
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              error={errors.password}
              hint={t("auth.passwordHint", { min: MIN_PASSWORD })}
            />
            {password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((level) => (
                    <div key={level} className={`h-1 flex-1 rounded-full ${strength >= level ? (strength === 1 ? "bg-destructive" : "bg-primary") : "bg-border"}`} />
                  ))}
                </div>
                <span role="status" className="font-body text-xs text-text-secondary">
                  {strength ? `${t("auth.strengthLabel")}: ${t(`auth.strength.${strengthKeys[strength]}`)}` : ""}
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-start gap-3">
              <input
                id={termsId}
                name="terms"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? `${termsId}-err` : undefined}
                className="mt-0.5 h-6 w-6 shrink-0 rounded border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="font-body text-sm leading-relaxed text-text-secondary">
                <label htmlFor={termsId} className="cursor-pointer">{t("auth.agree1")}</label>{" "}
                <Link to="/terms" className={linkClass}>{t("footer.terms")}</Link>{" "}
                {t("auth.agree2")}{" "}
                <Link to="/privacy" className={linkClass}>{t("footer.privacy")}</Link>
              </span>
            </div>
            <FieldError id={`${termsId}-err`} error={errors.terms} />
          </div>

          <button type="submit" className="btn-press w-full rounded-xl bg-primary py-3 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            {t("auth.continue")}
          </button>

          {flags.googleAuth && (
            <>
              <div className="flex items-center gap-3" aria-hidden="true">
                <div className="h-px flex-1 bg-border" />
                <span className="font-body text-xs text-text-secondary">{t("auth.orContinue")}</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <button type="button" onClick={handleGoogle} className="btn-press flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface py-3 font-body text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {t("auth.google")}
              </button>
            </>
          )}

          <p className="text-center font-body text-sm text-text-secondary">
            {t("auth.signup.haveAccount")} <Link to="/login" className={linkClass}>{t("auth.login.submit")}</Link>
          </p>
        </form>
      ) : (
        <div className="space-y-6">
          <div>
            <h1 ref={roleHeading} tabIndex={-1} id="signup-role-title" className="mb-2 font-display text-2xl font-bold text-foreground focus:outline-none">{t("auth.role.title")}</h1>
            <p className="font-body text-sm text-text-secondary">{t("auth.role.sub")}</p>
          </div>

          {alertBox}

          <div className="grid grid-cols-2 gap-3" role="group" aria-labelledby="signup-role-title">
            {roles.map(({ id, icon: Icon }) => {
              const active = selectedRole === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedRole(id)}
                  className={`btn-press rounded-2xl border bg-surface p-5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "border-primary" : "border-border hover:border-primary/40"}`}
                >
                  <Icon size={20} aria-hidden="true" className={active ? "text-primary" : "text-text-secondary"} />
                  <span className={`mt-2 block font-body text-sm ${active ? "text-foreground" : "text-text-secondary"}`}>{t(`auth.role.${id}`)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => { setStep("form"); setServerError(""); }}
              disabled={loading || success}
              className="btn-press flex-1 rounded-xl border border-border bg-surface py-3 font-body text-sm text-text-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70"
            >
              {t("apply.s.back")}
            </button>
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={loading || success}
              aria-busy={loading || undefined}
              className="btn-press flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-70"
            >
              {success ? <Check size={18} aria-hidden="true" /> : loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
              <span>{success ? t("auth.created") : loading ? t("auth.creating") : t("auth.signup.submit")}</span>
            </button>
          </div>
        </div>
      )}
    </AuthShell>
  );
};

export default SignupPage;
