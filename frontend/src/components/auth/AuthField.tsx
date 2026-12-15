import { useId, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useT } from "@/i18n";

/** Shared field pattern (same as the apply form): linked label, aria-invalid, aria-describedby, role=alert error. */
export const inputClass =
  "w-full rounded-xl border bg-background px-4 py-3 font-body text-sm text-foreground placeholder:text-text-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const FieldError = ({ id, error }: { id: string; error?: string }) =>
  error ? <p id={id} role="alert" className="mt-1.5 font-body text-xs text-destructive">{error}</p> : null;

interface AuthFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "email" | "password";
  autoComplete: string;
  error?: string;
  hint?: ReactNode;
  /** Email and password are always left-to-right, even on the Arabic page. */
  ltr?: boolean;
}

const AuthField = ({ name, label, value, onChange, type = "text", autoComplete, error, hint, ltr }: AuthFieldProps) => {
  const t = useT();
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-body text-sm font-medium text-foreground">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && shown ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          dir={ltr || isPassword ? "ltr" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${inputClass} ${error ? "border-destructive" : "border-border"} ${isPassword ? "pe-12" : ""} ${ltr || isPassword ? "text-start" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={shown ? t("auth.hidePassword") : t("auth.showPassword")}
            className="absolute end-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 font-body text-xs text-text-secondary">{hint}</p>}
      <FieldError id={`${id}-err`} error={error} />
    </div>
  );
};

export default AuthField;
