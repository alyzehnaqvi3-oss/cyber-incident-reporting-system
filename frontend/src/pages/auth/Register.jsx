import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Form, InputGroup } from "react-bootstrap";
import { ArrowRight, Mail, Phone, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import AuthLayout from "../../components/auth/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import { errorText } from "../../utils/format";

// simple score from 0 to 4 for the strength bar
const strength = pw => {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return s;
};
const STRENGTH = [["Too weak", "#f87171"], ["Weak", "#f87171"], ["Fair", "#fbbf24"], ["Good", "#22d3ee"], ["Strong", "#34d399"]];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const score = strength(form.password);
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) return setError("Password must contain at least one letter and one number.");
    if (!agree) return setError("Please confirm that the information you provide will be accurate.");
    setBusy(true);
    try {
      const { confirm: _confirm, ...payload } = form;
      const user = await register(payload);
      toast(`Account created. Welcome, ${user.name.split(" ")[0]}!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(errorText(err));
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Register to report incidents and track their progress.">
      {error && <div className="alert alert-danger cy-alert py-2 small">{error}</div>}
      <Form onSubmit={submit}>
        <Form.Group className="mb-3">
          <Form.Label>Full name</Form.Label>
          <InputGroup className="cy-input-group">
            <InputGroup.Text><User size={16} /></InputGroup.Text>
            <Form.Control required minLength={2} maxLength={80} value={form.name} onChange={set("name")} placeholder="Your full name" autoComplete="name" />
          </InputGroup>
        </Form.Group>
        <div className="row g-3 mb-3">
          <div className="col-sm-7">
            <Form.Label>Email address</Form.Label>
            <InputGroup className="cy-input-group">
              <InputGroup.Text><Mail size={16} /></InputGroup.Text>
              <Form.Control type="email" required value={form.email} onChange={set("email")} placeholder="name@example.com" autoComplete="email" />
            </InputGroup>
          </div>
          <div className="col-sm-5">
            <Form.Label>Phone <span className="cy-muted">(optional)</span></Form.Label>
            <InputGroup className="cy-input-group">
              <InputGroup.Text><Phone size={16} /></InputGroup.Text>
              <Form.Control maxLength={25} value={form.phone} onChange={set("phone")} placeholder="03xx xxxxxxx" autoComplete="tel" />
            </InputGroup>
          </div>
        </div>
        <Form.Group className="mb-2">
          <Form.Label>Password</Form.Label>
          <PasswordInput value={form.password} onChange={set("password")} placeholder="At least 8 characters" autoComplete="new-password" />
        </Form.Group>
        {form.password && (
          <div className="mb-3">
            <div className="cy-strength">{[0, 1, 2, 3].map(i => <span key={i} style={{ background: i < score ? STRENGTH[score][1] : undefined }} />)}</div>
            <small style={{ color: STRENGTH[score][1] }}>{STRENGTH[score][0]}</small>
          </div>
        )}
        <Form.Group className="mb-3">
          <Form.Label>Confirm password</Form.Label>
          <PasswordInput value={form.confirm} onChange={set("confirm")} placeholder="Repeat your password" autoComplete="new-password" />
        </Form.Group>
        <Form.Check className="mb-4 small cy-text-soft" id="agree" checked={agree} onChange={e => setAgree(e.target.checked)}
          label="I confirm that the information I report will be true and accurate to the best of my knowledge." />
        <button className="btn btn-primary cy-btn w-100 py-2" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" /> : <>Create account <ArrowRight size={17} /></>}
        </button>
      </Form>
      <p className="text-center small cy-muted mt-4 mb-0">Already have an account? <Link to="/login" className="cy-link fw-semibold">Sign in</Link></p>
    </AuthLayout>
  );
}
