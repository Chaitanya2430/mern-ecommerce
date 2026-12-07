import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setFields({});
    if (mode === "signup" && !form.name.trim()) return setFields({ name: "Name is required" });
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setFields({ email: "Enter a valid email address" });
    if (form.password.length < 6) return setFields({ password: "Password must be at least 6 characters" });

    try {
      setBusy(true);
      const user = mode === "login"
        ? await login(form.email, form.password)
        : await register(form.name, form.email, form.password);
      // Identify the profile: admins land on the dashboard, shoppers on the catalogue
      navigate(user.role === "admin" ? "/admin" : location.state?.from || "/catalogue", { replace: true });
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="auth__hero" aria-hidden="true">
        <h2>Everyday things, delivered.</h2>
        <p>Log in to save your cart and check out faster.</p>
      </div>
      <form className="auth__form" onSubmit={submit} noValidate>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        {error && <p className="error" role="alert">{error}</p>}
        {mode === "signup" && (
          <label>Full name
            <input name="name" value={form.name} onChange={change} autoComplete="name" aria-invalid={!!fields.name} />
            {fields.name && <span className="error">{fields.name}</span>}
          </label>
        )}
        <label>Email
          <input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" autoComplete="email" aria-invalid={!!fields.email} />
          {fields.email && <span className="error">{fields.email}</span>}
        </label>
        <label>Password
          <span className="pw">
            <input name="password" type={show ? "text" : "password"} value={form.password} onChange={change}
              autoComplete={mode === "login" ? "current-password" : "new-password"} aria-invalid={!!fields.password} />
            <button type="button" className="linklike" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </span>
          {fields.password && <span className="error">{fields.password}</span>}
        </label>
        <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>
        <p className="muted center">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <button type="button" className="linklike" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setFields({}); }}>
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>
      </form>
    </section>
  );
}
