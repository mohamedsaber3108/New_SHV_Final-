import { useState, useEffect, useRef } from "react";
import { Camera, Save, Trash2, AlertTriangle } from "lucide-react";
import { userApi } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useT } from "@/i18n";
import { btnPrimary, btnOutline } from "./DashboardStates";

type Msg = { kind: "ok" | "error"; text: string } | null;

/** Result line for a form. Shown only after the real API call settles. */
const Feedback = ({ id, msg }: { id: string; msg: Msg }) => (
  <p id={id} role={msg?.kind === "error" ? "alert" : "status"} className={`mt-3 min-h-[1.25rem] font-body text-sm ${msg?.kind === "error" ? "text-destructive" : "text-primary"}`}>
    {msg?.text}
  </p>
);

const apiMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;

const inputCls =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive";
const card = "rounded-2xl border border-border bg-card p-6";

const DashboardSettings = () => {
  const { user, signOut, refreshUser } = useAuth();
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [notifEmail, setNotifEmail] = useState(true);
  const [notifUpdates, setNotifUpdates] = useState(true);
  const [notifEvents, setNotifEvents] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [profileMsg, setProfileMsg] = useState<Msg>(null);
  const [avatarMsg, setAvatarMsg] = useState<Msg>(null);
  const [pwMsg, setPwMsg] = useState<Msg>(null);
  const [pwFieldError, setPwFieldError] = useState("");
  const [deleteMsg, setDeleteMsg] = useState<Msg>(null);
  const newPwRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || "");
    setLinkedinUrl(user.linkedin_url || "");
    setNotifEmail(user.notif_email ?? true);
    setNotifUpdates(user.notif_updates ?? true);
    setNotifEvents(user.notif_events ?? false);
  }, [user]);

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setAvatarMsg(null);
    try {
      await userApi.uploadAvatar(file);
      await refreshUser();
      setAvatarMsg({ kind: "ok", text: t("dash.s.avatarOk") });
    } catch (err: unknown) {
      setAvatarMsg({ kind: "error", text: `${t("dash.s.uploadFail")}. ${apiMessage(err, "")}`.trim() });
    } finally {
      e.target.value = "";
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    setProfileMsg(null);
    try {
      const [first, ...rest] = fullName.trim().split(" ");
      await userApi.updateMe({
        first_name: first || "",
        last_name: rest.join(" ") || "",
        linkedin_url: linkedinUrl,
        notif_email: notifEmail,
        notif_updates: notifUpdates,
        notif_events: notifEvents,
      } as never);
      await refreshUser();
      setProfileMsg({ kind: "ok", text: t("dash.s.profileOk") });
    } catch (err: unknown) {
      setProfileMsg({ kind: "error", text: apiMessage(err, t("dash.s.saveFail")) });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    setPwMsg(null);
    if (newPassword.length < 6) {
      setPwFieldError(`${t("dash.s.pwShort")}. ${t("auth.errPassword")}`);
      newPwRef.current?.focus();
      return;
    }
    setPwFieldError("");
    setChangingPw(true);
    try {
      await userApi.changePassword(currentPassword, newPassword);
      setPwMsg({ kind: "ok", text: t("dash.s.pwOk") });
      setCurrentPassword(""); setNewPassword("");
    } catch (err: unknown) {
      setPwMsg({ kind: "error", text: apiMessage(err, t("dash.s.pwFail")) });
    } finally {
      setChangingPw(false);
    }
  };

  const deleteAccount = async () => {
    setDeleteMsg(null);
    try {
      await userApi.deleteMe();
      await signOut();
    } catch (err: unknown) {
      // A failed request is a failure: never tell the user the request was sent.
      setDeleteMsg({ kind: "error", text: apiMessage(err, t("dash.s.deleteFail")) });
    }
    setConfirmDelete(false);
  };

  const initials = (user?.full_name || user?.email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="font-display text-2xl font-extrabold text-foreground">{t("dash.nav.settings")}</h1>

      {/* Profile */}
      <section aria-labelledby="set-profile" className={card}>
        <h2 id="set-profile" className="mb-4 font-display font-semibold text-foreground">{t("dash.s.profile")}</h2>
        <div className="mb-6 flex items-center gap-5">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt={t("dash.s.avatar")} className="h-16 w-16 rounded-xl object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary" aria-hidden="true">
              <span className="font-display text-lg font-bold text-primary-foreground">{initials}</span>
            </div>
          )}
          <div>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} aria-busy={uploading} className={btnOutline}>
              <Camera size={14} aria-hidden="true" /> {uploading ? t("dash.s.uploading") : t("dash.s.changePhoto")}
            </button>
            <p id="set-photo-hint" className="mt-1 font-mono text-[10px] text-text-secondary">{t("dash.s.photoHint")}</p>
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={uploadAvatar} />
          </div>
        </div>
        <Feedback id="set-avatar-msg" msg={avatarMsg} />
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block font-body text-sm text-foreground" htmlFor="settings-name">{t("auth.fullName")}</label>
            <input id="settings-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block font-body text-sm text-foreground" htmlFor="settings-email">{t("auth.email")}</label>
            <input id="settings-email" dir="ltr" value={user?.email || ""} disabled className={`${inputCls} cursor-not-allowed opacity-60`} />
          </div>
          <div>
            <label className="mb-1.5 block font-body text-sm text-foreground" htmlFor="settings-linkedin">{t("dash.s.linkedin")}</label>
            <input id="settings-linkedin" dir="ltr" type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." className={inputCls} />
          </div>
        </div>

        <h3 className="mb-3 mt-6 font-display text-sm font-semibold text-foreground">{t("dash.s.notifications")}</h3>
        <div className="space-y-2">
          {[{ label: t("dash.s.notifEmail"), value: notifEmail, set: setNotifEmail },
            { label: t("dash.s.notifUpdates"), value: notifUpdates, set: setNotifUpdates },
            { label: t("dash.s.notifEvents"), value: notifEvents, set: setNotifEvents }].map((n) => (
            <div key={n.label} className="flex min-h-[44px] items-center justify-between gap-3">
              <span className="font-body text-sm text-foreground">{n.label}</span>
              <button type="button" onClick={() => n.set(!n.value)} role="switch" aria-checked={n.value} aria-label={n.label}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${n.value ? "bg-primary" : "bg-surface-high"}`}>
                <span aria-hidden="true" className={`absolute top-1 h-4 w-4 rounded-full bg-background transition-[inset-inline-start] motion-reduce:transition-none ${n.value ? "start-6" : "start-1"}`} />
              </button>
            </div>
          ))}
        </div>

        <button type="button" onClick={saveProfile} disabled={saving} aria-busy={saving} aria-describedby="set-profile-msg" className={`${btnPrimary} mt-5 disabled:opacity-50`}>
          <Save size={14} aria-hidden="true" /> {saving ? t("dash.s.saving") : t("dash.s.save")}
        </button>
        <Feedback id="set-profile-msg" msg={profileMsg} />
      </section>

      {/* Change Password */}
      <section aria-labelledby="set-pw" className={card}>
        <h2 id="set-pw" className="mb-4 font-display font-semibold text-foreground">{t("dash.s.changePw")}</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block font-body text-sm text-foreground" htmlFor="settings-current-pw">{t("dash.s.currentPw")}</label>
            <input id="settings-current-pw" dir="ltr" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block font-body text-sm text-foreground" htmlFor="settings-new-pw">{t("dash.s.newPw")}</label>
            <input id="settings-new-pw" ref={newPwRef} dir="ltr" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password"
              aria-invalid={pwFieldError ? true : undefined} aria-describedby={pwFieldError ? "settings-new-pw-err" : undefined} className={inputCls} />
            {pwFieldError && <p id="settings-new-pw-err" role="alert" className="mt-1.5 font-body text-sm text-destructive">{pwFieldError}</p>}
          </div>
        </div>
        <button type="button" onClick={changePassword} disabled={changingPw} aria-busy={changingPw} aria-describedby="set-pw-msg" className={`${btnOutline} mt-5 disabled:opacity-50`}>
          {changingPw ? t("dash.s.updating") : t("dash.s.update")}
        </button>
        <Feedback id="set-pw-msg" msg={pwMsg} />
      </section>

      {/* Danger Zone */}
      <section aria-labelledby="set-danger" className="rounded-2xl border border-destructive/30 p-6">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle size={16} aria-hidden="true" className="text-destructive" />
          <h2 id="set-danger" className="font-display font-semibold text-destructive">{t("dash.s.danger")}</h2>
        </div>
        <p className="mb-4 font-body text-sm text-text-secondary">{t("dash.s.dangerBody")}</p>
        {!confirmDelete ? (
          <button type="button" onClick={() => setConfirmDelete(true)}
            className="btn-press inline-flex min-h-[44px] items-center rounded-lg border border-destructive/30 px-5 py-2.5 font-body text-sm text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Trash2 size={14} className="me-2" aria-hidden="true" />{t("dash.s.delete")}
          </button>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={deleteAccount} className="btn-press min-h-[44px] rounded-lg bg-destructive px-5 py-2.5 font-body text-sm text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("dash.s.confirmDelete")}</button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="btn-press min-h-[44px] rounded-lg bg-surface-high px-5 py-2.5 font-body text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("dash.s.cancel")}</button>
          </div>
        )}
        <Feedback id="set-delete-msg" msg={deleteMsg} />
      </section>
    </div>
  );
};

export default DashboardSettings;
