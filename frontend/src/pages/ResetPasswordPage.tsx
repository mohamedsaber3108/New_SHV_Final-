import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import AuthField from "@/components/auth/AuthField";
import SEO from "@/components/SEO";
import { authApi } from "@/services/api";
import { useT } from "@/i18n";

const serverMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

const submitClass =
  "btn-press flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-body text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-70";

const linkClass =
  "inline-block rounded py-1 text-primary underline underline-offset-2 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * /reset-password
 *  - without ?uid&token: ask for the email (POST auth/password/reset/). The backend always answers the
 *    same way, whether the email exists or not, so the page does too.
 *  - with ?uid=...&token=... (the link in the email): choose a new password (POST auth/password/reset/confirm/).
 */
const ResetPasswordPage = () => {
  const t = useT();
  const [params] = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  const confirming = Boolean(uid && token);

  const [value, setValue] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const doneRef = useRef<HTMLDivElement>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");
    const form = e.currentTarget;
    let err = "";
    if (confirming) {
      if (value.length < 6) err = t("auth.errPassword");
    } else if (!/^\S+@\S+\.\S+$/.test(value.trim())) {
      err = t("auth.errEmailInvalid");
    }
    setFieldError(err);
    if (err) {
      (form.elements.namedItem("field") as HTMLElement | null)?.focus();
      return;
    }
    setLoading(true);
    try {
      if (confirming) await authApi.resetPasswordConfirm(uid, token, value);
      else await authApi.resetPasswordRequest(value.trim());
      setDone(true);
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch (error) {
      setServerError(serverMessage(error, t("auth.reset.fail")));
    } finally {
      setLoading(false);
    }
  };

  const title = confirming ? t("auth.reset.newTitle") : t("auth.reset.title");

  return (
    <AuthShell>
      <SEO title={title} description={t("auth.reset.sub")} path="/reset-password" noindex />
      {done ? (
        <div ref={doneRef} tabIndex={-1} role="status" className="space-y-4 focus:outline-none">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
            <Check size={22} />
          </span>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {confirming ? t("auth.reset.doneNewTitle") : t("auth.reset.sentTitle")}
          </h1>
          <p className="font-body text-sm text-text-secondary">
            {confirming ? t("auth.reset.doneNewBody") : t("auth.reset.sentBody")}
          </p>
          <Link to="/login" className={submitClass}>{t("auth.login.submit")}</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate aria-busy={loading || undefined} className="space-y-5">
          <div>
            <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{title}</h1>
            <p className="font-body text-sm text-text-secondary">
              {confirming ? t("auth.reset.newSub") : t("auth.reset.sub")}
            </p>
          </div>
          {serverError && (
            <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 font-body text-sm text-destructive">
              {serverError}
              {confirming && (
                <>
                  {" "}
                  <Link to="/reset-password" className={linkClass}>{t("auth.reset.again")}</Link>
                </>
              )}
            </div>
          )}
          {confirming ? (
            <AuthField name="field" type="password" label={t("auth.reset.newPassword")} value={value} onChange={setValue}
              autoComplete="new-password" error={fieldError} hint={t("auth.passwordHint", { min: 6 })} />
          ) : (
            <AuthField name="field" type="email" label={t("auth.email")} value={value} onChange={setValue}
              autoComplete="email" error={fieldError} ltr />
          )}
          <button type="submit" disabled={loading} aria-busy={loading || undefined} className={submitClass}>
            {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
            <span>{confirming ? t("auth.reset.save") : t("auth.reset.send")}</span>
          </button>
          <p className="text-center font-body text-sm text-text-secondary">
            <Link to="/login" className={linkClass}>{t("auth.reset.back")}</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
};

export default ResetPasswordPage;
