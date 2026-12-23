import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Form, InputGroup } from "react-bootstrap";
import { ArrowRight, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import AuthLayout from "../../components/auth/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import { errorText } from "../../utils/format";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const user = await login(form.email, form.password);
      toast(`Welcome back, ${user.name.split(" ")[0]}!`);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(errorText(err));
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Sign in to your account" subtitle="Enter your email and password to continue.">
      {error && <div className="alert alert-danger cy-alert py-2 small">{error}</div>}
      <Form onSubmit={submit} noValidate={false}>
        <Form.Group className="mb-3">
          <Form.Label>Email address</Form.Label>
          <InputGroup className="cy-input-group">
            <InputGroup.Text><Mail size={16} /></InputGroup.Text>
            <Form.Control type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" autoComplete="email" />
          </InputGroup>
        </Form.Group>
        <Form.Group className="mb-4">
          <Form.Label>Password</Form.Label>
          <PasswordInput value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        </Form.Group>
        <button className="btn btn-primary cy-btn w-100 py-2" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" /> : <>Sign in <ArrowRight size={17} /></>}
        </button>
      </Form>
      <p className="text-center small cy-muted mt-4 mb-0">New to CyberReport? <Link to="/register" className="cy-link fw-semibold">Create an account</Link></p>
    </AuthLayout>
  );
}
