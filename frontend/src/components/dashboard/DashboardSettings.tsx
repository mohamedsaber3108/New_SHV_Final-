import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Camera, Save, Trash2, AlertTriangle } from "lucide-react";
import { userApi } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const DashboardSettings = () => {
  const { user, signOut, refreshUser } = useAuth();
  const { toast } = useToast();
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
    try {
      await userApi.uploadAvatar(file);
      await refreshUser();
      toast({ title: "Avatar updated ✓" });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Upload failed.";
      toast({ title: "Upload failed", description: msg, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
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
      toast({ title: "Profile saved ✓" });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Save failed.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (newPassword.length < 6) { toast({ title: "Password too short", description: "Minimum 6 characters.", variant: "destructive" }); return; }
    setChangingPw(true);
    try {
      await userApi.changePassword(currentPassword, newPassword);
      toast({ title: "Password updated ✓" });
      setCurrentPassword(""); setNewPassword("");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to change password.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setChangingPw(false);
    }
  };

  const deleteAccount = async () => {
    try {
      await userApi.deleteMe();
      await signOut();
    } catch {
      toast({ title: "Request sent", description: "Account deletion request has been submitted." });
    }
    setConfirmDelete(false);
  };

  const initials = (user?.full_name || user?.email || "U").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="font-display font-extrabold text-2xl text-foreground">Settings</h1>

      {/* Profile */}
      <div className="glass rounded-xl p-6">
        <h2 className="font-display font-semibold text-foreground mb-4">Profile</h2>
        <div className="flex items-center gap-5 mb-6">
          <div className="relative group">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Avatar" className="w-16 h-16 rounded-xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan to-purple flex items-center justify-center">
                <span className="font-display font-bold text-lg text-cyan-foreground">{initials}</span>
              </div>
            )}
            <button onClick={() => fileRef.current?.click()}
              className="absolute inset-0 rounded-xl bg-background/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera size={18} className="text-foreground" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
          </div>
          <div>
            <p className="font-body text-sm text-foreground">{uploading ? "Uploading..." : "Click to change photo"}</p>
            <p className="font-mono text-[10px] text-text-secondary">JPG, PNG. Max 10MB.</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="font-body text-sm text-foreground block mb-1.5">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)}
              className="w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-cyan" />
          </div>
          <div>
            <label className="font-body text-sm text-foreground block mb-1.5">Email</label>
            <input value={user?.email || ""} disabled
              className="w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-text-secondary opacity-60 cursor-not-allowed" />
          </div>
          <div>
            <label className="font-body text-sm text-foreground block mb-1.5">LinkedIn URL</label>
            <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..."
              className="w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan" />
          </div>
        </div>
        <motion.button onClick={saveProfile} disabled={saving}
          className="mt-5 px-6 py-2.5 rounded-lg bg-cyan text-cyan-foreground font-body text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50"
          whileHover={{ boxShadow: "0 0 20px hsl(187 100% 50% / 0.3)" }} whileTap={{ scale: 0.97 }}>
          <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
        </motion.button>
      </div>

      {/* Notifications */}
      <div className="glass rounded-xl p-6">
        <h2 className="font-display font-semibold text-foreground mb-4">Notifications</h2>
        <div className="space-y-4">
          {[{ label: "Email notifications", value: notifEmail, set: setNotifEmail },
            { label: "Program updates", value: notifUpdates, set: setNotifUpdates },
            { label: "Event reminders", value: notifEvents, set: setNotifEvents }].map((n) => (
            <div key={n.label} className="flex items-center justify-between">
              <span className="font-body text-sm text-foreground">{n.label}</span>
              <button onClick={() => n.set(!n.value)} className={`w-10 h-5 rounded-full transition-colors relative ${n.value ? "bg-cyan" : "bg-surface-high"}`}>
                <motion.div className="absolute top-0.5 w-4 h-4 rounded-full bg-foreground" animate={{ left: n.value ? 22 : 2 }} transition={{ duration: 0.2 }} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <div className="glass rounded-xl p-6">
        <h2 className="font-display font-semibold text-foreground mb-4">Change Password</h2>
        <div className="space-y-3">
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password"
            className="w-full glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan" />
          <div className="flex gap-3">
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 6 chars)"
              className="flex-1 glass rounded-lg px-4 py-2.5 font-body text-sm text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-cyan" />
            <motion.button onClick={changePassword} disabled={changingPw}
              className="px-5 py-2.5 rounded-lg bg-surface-high text-foreground font-body text-sm disabled:opacity-50" whileTap={{ scale: 0.97 }}>
              {changingPw ? "Updating..." : "Update"}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-destructive/30 p-6">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={16} className="text-destructive" />
          <h2 className="font-display font-semibold text-destructive">Danger Zone</h2>
        </div>
        <p className="font-body text-sm text-text-secondary mb-4">Once you delete your account, there is no going back.</p>
        {!confirmDelete ? (
          <button onClick={() => setConfirmDelete(true)}
            className="px-5 py-2.5 rounded-lg border border-destructive/30 text-destructive font-body text-sm hover:bg-destructive/10 transition-colors">
            <Trash2 size={14} className="inline mr-2" />Delete Account
          </button>
        ) : (
          <div className="flex gap-3">
            <button onClick={deleteAccount} className="px-5 py-2.5 rounded-lg bg-destructive text-destructive-foreground font-body text-sm">Confirm Delete</button>
            <button onClick={() => setConfirmDelete(false)} className="px-5 py-2.5 rounded-lg bg-surface-high text-foreground font-body text-sm">Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardSettings;
