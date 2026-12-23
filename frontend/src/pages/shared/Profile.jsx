import { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import { CalendarDays, ClipboardList, KeyRound, Mail, Save, ShieldCheck } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/common/PageHeader";
import { errorText, formatDate, formatDateTime, initials } from "../../utils/format";

export default function Profile() {
  const { user, updateUser, refreshUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone || "", city: user.city || "" });
  const [pw, setPw] = useState({ currentPassword: "", password: "", confirm: "" });
  const [busy, setBusy] = useState("");

  useEffect(() => { refreshUser().catch(() => {}); }, [refreshUser]);

  const saveProfile = async e => {
    e.preventDefault();
    setBusy("profile");
    try {
      const { data } = await api.put("/auth/profile", profile);
      updateUser(data.user);
      toast("Profile updated successfully.");
    } catch (err) { toast(errorText(err), "danger"); }
    finally { setBusy(""); }
  };

  const savePassword = async e => {
    e.preventDefault();
    if (pw.password !== pw.confirm) return toast("New passwords do not match.", "warning");
    setBusy("password");
    try {
      await api.put("/auth/password", { currentPassword: pw.currentPassword, password: pw.password });
      setPw({ currentPassword: "", password: "", confirm: "" });
      toast("Password changed successfully.");
    } catch (err) { toast(errorText(err), "danger"); }
    finally { setBusy(""); }
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="My profile" subtitle="Manage your personal information and account security." />
      <div className="row g-4">
        <div className="col-xl-4">
          <div className="cy-card p-4 text-center">
            <span className="cy-avatar xl mx-auto">{initials(user.name)}</span>
            <h5 className="mt-3 mb-0">{user.name}</h5>
            <small className="cy-muted">{user.email}</small>
            <div className="mt-2"><span className="cy-role">{user.role === "admin" ? "Administrator" : "Registered user"}</span></div>
            <hr className="cy-border" />
            <ul className="list-unstyled text-start small mb-0 d-flex flex-column gap-3">
              <li className="d-flex gap-2"><CalendarDays size={16} className="cy-muted" /> Member since <strong className="ms-auto">{formatDate(user.createdAt)}</strong></li>
              <li className="d-flex gap-2"><ShieldCheck size={16} className="cy-muted" /> Last sign-in <strong className="ms-auto">{formatDateTime(user.lastLogin)}</strong></li>
              {user.role !== "admin" && <li className="d-flex gap-2"><ClipboardList size={16} className="cy-muted" /> Reports submitted <strong className="ms-auto">{user.reportCount ?? "-"}</strong></li>}
            </ul>
          </div>
        </div>
        <div className="col-xl-8 d-flex flex-column gap-4">
          <form className="cy-card" onSubmit={saveProfile}>
            <div className="cy-card-head"><h5 className="mb-0">Personal information</h5></div>
            <div className="px-3 px-md-4 pb-4">
              <div className="row g-3">
                <div className="col-md-6">
                  <Form.Label>Full name</Form.Label>
                  <Form.Control required minLength={2} maxLength={80} value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <Form.Label>Email address</Form.Label>
                  <div className="position-relative">
                    <Form.Control value={user.email} disabled />
                    <Mail size={15} className="cy-input-icon" />
                  </div>
                </div>
                <div className="col-md-6">
                  <Form.Label>Phone number</Form.Label>
                  <Form.Control maxLength={25} value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} placeholder="Optional" />
                </div>
                <div className="col-md-6">
                  <Form.Label>City</Form.Label>
                  <Form.Control maxLength={60} value={profile.city} onChange={e => setProfile({ ...profile, city: e.target.value })} placeholder="Optional" />
                </div>
              </div>
              <div className="text-end mt-4">
                <button className="btn btn-primary cy-btn" disabled={busy === "profile"}><Save size={16} /> {busy === "profile" ? "Saving..." : "Save changes"}</button>
              </div>
            </div>
          </form>

          <form className="cy-card" onSubmit={savePassword}>
            <div className="cy-card-head"><div><h5 className="mb-0">Change password</h5><small className="cy-muted">Use at least 8 characters with letters and numbers.</small></div></div>
            <div className="px-3 px-md-4 pb-4">
              <div className="row g-3">
                <div className="col-md-4">
                  <Form.Label>Current password</Form.Label>
                  <Form.Control type="password" required value={pw.currentPassword} onChange={e => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" />
                </div>
                <div className="col-md-4">
                  <Form.Label>New password</Form.Label>
                  <Form.Control type="password" required minLength={8} value={pw.password} onChange={e => setPw({ ...pw, password: e.target.value })} autoComplete="new-password" />
                </div>
                <div className="col-md-4">
                  <Form.Label>Confirm new password</Form.Label>
                  <Form.Control type="password" required minLength={8} value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" />
                </div>
              </div>
              <div className="text-end mt-4">
                <button className="btn btn-primary cy-btn" disabled={busy === "password"}><KeyRound size={16} /> {busy === "password" ? "Updating..." : "Update password"}</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
