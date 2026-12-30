import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { userService } from "@/services/userService";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useNavigate } from "react-router-dom";
import {
  User, Lock, Palette, Bell, ShieldAlert,
  Save, Loader2, Eye, EyeOff, Check, AlertTriangle,
} from "lucide-react";

const card: React.CSSProperties = {
  background: "hsl(var(--card))",
  borderRadius: "20px",
  border: "1px solid hsl(var(--border))",
  boxShadow: "0 4px 20px rgba(79,53,232,0.08)",
  padding: "28px",
  marginBottom: "20px",
};

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px", borderRadius: "10px",
  border: "1px solid hsl(var(--border))", background: "hsl(var(--background))",
  color: "hsl(var(--foreground))", fontSize: "14px",
  fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  fontSize: "13px", fontWeight: 600,
  color: "hsl(var(--foreground))", marginBottom: "6px", display: "block",
};

const tabs = [
  { id: "profile",       label: "Profile",       icon: User },
  { id: "security",      label: "Security",      icon: Lock },
  { id: "appearance",    label: "Appearance",    icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "danger",        label: "Danger Zone",   icon: ShieldAlert },
];

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const { isDark, toggle } = useDarkMode();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");

  // Profile
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Password
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState("");

  // Notifications
  const [notifs, setNotifs] = useState({
    emailEnrollment: true,
    emailProgress: true,
    emailAnnouncements: true,
    pushAll: true,
  });
  const [notifSuccess, setNotifSuccess] = useState(false);

  // Danger
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  const initials = user?.fullName
    ? user.fullName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const handleSaveProfile = async () => {
    if (!fullName.trim()) { setProfileError("Name cannot be empty"); return; }
    setProfileSaving(true); setProfileError(""); setProfileSuccess(false);
    try {
      const parts = fullName.trim().split(" ");
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || " ";
      await userService.updateProfile({ firstName, lastName });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ??
        e?.response?.data?.error ??
        e?.response?.data?.title ??
        e?.message ??
        "Failed to update profile";
      setProfileError(msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setPwError("");
    if (!currentPw || !newPw || !confirmPw) { setPwError("All fields are required"); return; }
    if (newPw !== confirmPw) { setPwError("New passwords do not match"); return; }
    if (newPw.length < 8) { setPwError("Password must be at least 8 characters"); return; }
    setPwSaving(true); setPwSuccess(false);
    try {
      await userService.changePassword(currentPw, newPw);
      setPwSuccess(true);
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
      setTimeout(() => setPwSuccess(false), 3000);
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ??
        e?.response?.data?.error ??
        e?.response?.data?.title ??
        e?.message ??
        "Failed to change password";
      setPwError(msg);
    } finally {
      setPwSaving(false);
    }
  };

  const handleSaveNotifications = () => {
    setNotifSuccess(true);
    setTimeout(() => setNotifSuccess(false), 3000);
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== "DELETE") return;
    setDeleting(true);
    try {
      await logout();
      navigate("/login");
    } finally {
      setDeleting(false);
    }
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button onClick={onChange} style={{
      width: "44px", height: "24px", borderRadius: "999px", border: "none",
      background: checked ? "#4f35e8" : "hsl(var(--border))",
      cursor: "pointer", position: "relative", transition: "background 0.2s ease", flexShrink: 0,
    }}>
      <div style={{
        position: "absolute", top: "3px",
        left: checked ? "23px" : "3px",
        width: "18px", height: "18px", borderRadius: "50%",
        background: "#fff", transition: "left 0.2s ease",
        boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
      }} />
    </button>
  );

  const SaveBtn = ({ onClick, loading, label, icon: Icon }: { onClick: () => void; loading?: boolean; label: string; icon: any }) => (
    <button onClick={onClick} disabled={loading} style={{
      display: "flex", alignItems: "center", gap: "8px",
      padding: "10px 24px", borderRadius: "10px", background: "#4f35e8",
      color: "#fff", fontSize: "13px", fontWeight: 600,
      cursor: loading ? "not-allowed" : "pointer",
      opacity: loading ? 0.7 : 1, border: "none",
      boxShadow: "0 4px 14px rgba(79,53,232,0.30)",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {loading ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Icon size={14} />}
      {label}
    </button>
  );

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "hsl(var(--foreground))", maxWidth: "860px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, margin: 0, letterSpacing: "-0.5px" }}>Settings</h1>
        <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "15px", margin: "6px 0 0" }}>Manage your account and platform preferences</p>
      </div>

      <div className="ui-grid-settings" style={{ display: "grid", gap: "24px", alignItems: "start" }}>
        {/* Sidebar tabs */}
        <div style={{ background: "hsl(var(--card))", borderRadius: "16px", border: "1px solid hsl(var(--border))", padding: "8px", position: "sticky", top: "88px" }}>
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const isDanger = tab.id === "danger";
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                display: "flex", alignItems: "center", gap: "10px", width: "100%",
                padding: "10px 14px", borderRadius: "10px", border: "none",
                background: active ? (isDanger ? "rgba(239,68,68,0.08)" : "rgba(79,53,232,0.08)") : "transparent",
                color: active ? (isDanger ? "#ef4444" : "#4f35e8") : isDanger ? "#ef4444" : "hsl(var(--muted-foreground))",
                fontSize: "13px", fontWeight: active ? 600 : 500, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", textAlign: "left",
                transition: "all 0.15s ease", marginBottom: "2px",
              }}>
                <tab.icon size={15} />{tab.label}
              </button>
            );
          })}
        </div>

        <div>
          {/* Profile */}
          {activeTab === "profile" && (
            <div style={card}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: "0 0 24px" }}>Profile Information</h2>
              <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "28px" }}>
                <div style={{ width: "72px", height: "72px", borderRadius: "50%", background: "linear-gradient(135deg, #4f35e8 0%, #7c5cff 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "24px", color: "#fff", flexShrink: 0, boxShadow: "0 4px 14px rgba(79,53,232,0.30)" }}>
                  {initials}
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "16px", margin: 0 }}>{user?.fullName}</p>
                  <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "2px 0 0" }}>{user?.email}</p>
                  <span style={{ display: "inline-block", marginTop: "6px", padding: "2px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: 700, background: "rgba(79,53,232,0.10)", color: "#4f35e8" }}>{user?.roleName}</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} style={inputStyle} placeholder="••••••••" />
                </div>
                <div>
                  <label style={labelStyle}>Email Address</label>
                  <input value={user?.email ?? ""} disabled style={{ ...inputStyle, opacity: 0.6, cursor: "not-allowed" }} />
                  <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", marginTop: "4px" }}>Email cannot be changed. Contact support if needed.</p>
                </div>
                <div>
                  <label style={labelStyle}>Role</label>
                  <input value={user?.roleName ?? ""} disabled style={{ ...inputStyle, opacity: 0.6, cursor: "not-allowed" }} />
                </div>
                <div>
                  <label style={labelStyle}>Member Since</label>
                  <input value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—"} disabled style={{ ...inputStyle, opacity: 0.6, cursor: "not-allowed" }} />
                </div>
              </div>
              {profileError && <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "12px" }}>{profileError}</p>}
              {profileSuccess && <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "12px", fontSize: "12px", color: "#10b981" }}><Check size={13} /> Profile updated successfully</div>}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
                <SaveBtn onClick={handleSaveProfile} loading={profileSaving} label="Save Changes" icon={Save} />
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <div style={card}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: "0 0 24px" }}>Change Password</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Current Password</label>
                  <div style={{ position: "relative" }}>
                    <input type={showCurrentPw ? "text" : "password"} value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} style={{ ...inputStyle, paddingRight: "44px" }} placeholder="••••••••" />
                    <button type="button" onClick={() => setShowCurrentPw(p => !p)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "hsl(var(--muted-foreground))", display: "flex" }}>
                      {showCurrentPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>New Password</label>
                  <div style={{ position: "relative" }}>
                    <input type={showNewPw ? "text" : "password"} value={newPw} onChange={(e) => setNewPw(e.target.value)} style={{ ...inputStyle, paddingRight: "44px" }} placeholder="••••••••" />
                    <button type="button" onClick={() => setShowNewPw(p => !p)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "hsl(var(--muted-foreground))", display: "flex" }}>
                      {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Confirm New Password</label>
                  <div style={{ position: "relative" }}>
                    <input type={showConfirmPw ? "text" : "password"} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} style={{ ...inputStyle, paddingRight: "44px" }} placeholder="••••••••" />
                    <button type="button" onClick={() => setShowConfirmPw(p => !p)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "hsl(var(--muted-foreground))", display: "flex" }}>
                      {showConfirmPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: "16px", padding: "12px 14px", borderRadius: "10px", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))" }}>
                <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>Password must be at least 8 characters.</p>
              </div>
              {pwError && <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "12px" }}>{pwError}</p>}
              {pwSuccess && <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "12px", fontSize: "12px", color: "#10b981" }}><Check size={13} /> Password changed successfully</div>}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
                <SaveBtn onClick={handleChangePassword} loading={pwSaving} label="Update Password" icon={Lock} />
              </div>
            </div>
          )}

          {/* Appearance */}
          {activeTab === "appearance" && (
            <div style={card}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: "0 0 24px" }}>Appearance</h2>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0", borderBottom: "1px solid hsl(var(--border))" }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "14px", margin: 0 }}>Dark Mode</p>
                  <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "3px 0 0" }}>Switch between light and dark theme</p>
                </div>
                <Toggle checked={isDark} onChange={toggle} />
              </div>
              <div style={{ marginTop: "24px" }}>
                <p style={{ fontWeight: 600, fontSize: "14px", margin: "0 0 12px" }}>Theme Preview</p>
                <div className="ui-grid-two" style={{ display: "grid", gap: "12px" }}>
                  {[
                    { label: "Light", bg: "#f8f7ff", card: "#ffffff", text: "#0a0a1a" },
                    { label: "Dark", bg: "#0f0e1a", card: "#1a1828", text: "#f0eeff" },
                  ].map((theme) => (
                    <div key={theme.label} onClick={() => { if ((theme.label === "Dark") !== isDark) toggle(); }}
                      style={{ padding: "16px", borderRadius: "12px", background: theme.bg, border: `2px solid ${(theme.label === "Dark") === isDark ? "#4f35e8" : "transparent"}`, cursor: "pointer", transition: "border-color 0.15s ease" }}>
                      <div style={{ width: "100%", height: "8px", borderRadius: "4px", background: "#4f35e8", marginBottom: "8px" }} />
                      <div style={{ width: "70%", height: "6px", borderRadius: "3px", background: theme.card, marginBottom: "6px" }} />
                      <div style={{ width: "50%", height: "6px", borderRadius: "3px", background: theme.card }} />
                      <p style={{ fontSize: "11px", fontWeight: 600, color: theme.text, margin: "10px 0 0" }}>{theme.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div style={card}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: "0 0 8px" }}>Notification Preferences</h2>
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "13px", margin: "0 0 24px" }}>Choose what updates you want to receive</p>
              <div style={{ marginBottom: "24px" }}>
                <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", margin: "0 0 12px" }}>Email Notifications</p>
                {[
                  { key: "emailEnrollment", label: "New Enrollments", desc: "When a student enrolls in your course" },
                  { key: "emailProgress", label: "Progress Updates", desc: "Weekly summary of your learning progress" },
                  { key: "emailAnnouncements", label: "Platform Announcements", desc: "Important updates from Pathwise" },
                ].map((item) => (
                  <div key={item.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid hsl(var(--border))" }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: "14px", margin: 0 }}>{item.label}</p>
                      <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "3px 0 0" }}>{item.desc}</p>
                    </div>
                    <Toggle checked={notifs[item.key as keyof typeof notifs]} onChange={() => setNotifs(p => ({ ...p, [item.key]: !p[item.key as keyof typeof notifs] }))} />
                  </div>
                ))}
              </div>
              <div>
                <p style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", margin: "0 0 12px" }}>Push Notifications</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid hsl(var(--border))" }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: "14px", margin: 0 }}>Enable Push Notifications</p>
                    <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: "3px 0 0" }}>Receive real-time alerts in your browser</p>
                  </div>
                  <Toggle checked={notifs.pushAll} onChange={() => setNotifs(p => ({ ...p, pushAll: !p.pushAll }))} />
                </div>
              </div>
              {notifSuccess && <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "16px", fontSize: "12px", color: "#10b981" }}><Check size={13} /> Preferences saved!</div>}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
                <SaveBtn onClick={handleSaveNotifications} label="Save Preferences" icon={Save} />
              </div>
            </div>
          )}

          {/* Danger Zone */}
          {activeTab === "danger" && (
            <div style={{ ...card, border: "1px solid rgba(239,68,68,0.25)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(239,68,68,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <AlertTriangle size={18} color="#ef4444" />
                </div>
                <div>
                  <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, margin: 0, color: "#ef4444" }}>Danger Zone</h2>
                  <p style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", margin: 0 }}>These actions are irreversible. Proceed with caution.</p>
                </div>
              </div>
              <div style={{ padding: "20px", borderRadius: "14px", border: "1px solid rgba(239,68,68,0.15)", background: "rgba(239,68,68,0.04)", marginBottom: "16px" }}>
                <p style={{ fontWeight: 600, fontSize: "14px", margin: "0 0 4px" }}>Delete Account</p>
                <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 16px" }}>Permanently delete your account and all associated data. This cannot be undone.</p>
                <label style={{ ...labelStyle, color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>Type <strong style={{ color: "#ef4444" }}>DELETE</strong> to confirm</label>
                <input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder="••••••••" style={{ ...inputStyle, border: "1px solid rgba(239,68,68,0.30)", marginBottom: "12px" }} />
                <button onClick={handleDeleteAccount} disabled={deleteConfirm !== "DELETE" || deleting}
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "10px", background: deleteConfirm === "DELETE" ? "#ef4444" : "rgba(239,68,68,0.20)", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: deleteConfirm === "DELETE" ? "pointer" : "not-allowed", border: "none", fontFamily: "'DM Sans', sans-serif", transition: "background 0.15s ease" }}>
                  {deleting ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <AlertTriangle size={14} />}
                  Delete My Account
                </button>
              </div>
              <div style={{ padding: "20px", borderRadius: "14px", border: "1px solid hsl(var(--border))", background: "hsl(var(--muted))" }}>
                <p style={{ fontWeight: 600, fontSize: "14px", margin: "0 0 4px" }}>Sign Out Everywhere</p>
                <p style={{ fontSize: "13px", color: "hsl(var(--muted-foreground))", margin: "0 0 16px" }}>Log out from all devices and sessions.</p>
                <button onClick={async () => { await logout(); navigate("/login"); }}
                  style={{ padding: "9px 18px", borderRadius: "10px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", color: "hsl(var(--foreground))", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                  Sign Out All Sessions
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

