import { useState } from "react";
import {
  Search, Mail, Lock, Eye, EyeOff, UserRound,
  IdCard, Building2, AlertCircle, ArrowRight
} from "lucide-react";

export default function Login({ submit, busy, error, clearError }) {
  const [mode, setMode] = useState("login");
  const [show, setShow] = useState(false);
  const [f, setF] = useState({
    name: "",
    rollNo: "",
    department: "",
    email: "",
    password: ""
  });

  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const signup = mode === "signup";

  const switchMode = () => {
    clearError?.();
    setMode(signup ? "login" : "signup");
  };

  const onSubmit = e => {
    e.preventDefault();
    // login only needs email + password
    const data = signup
      ? f
      : { email: f.email.trim(), password: f.password };
    submit(data, mode);
  };

  return (
    <div className="lg-page">
      <div className="lg-side">
        <div className="lg-brand">
          <b><Search size={20} /></b>
          campus<span>find</span>
        </div>
        <h1>Lost something?<br /><em>Let’s find it.</em></h1>
        <p>
          The campus lost &amp; found hub. Report a missing item or help a
          fellow student get their belongings back.
        </p>
        <div className="lg-art">🎧 🎒 ✓</div>
      </div>

      <div className="lg-panel">
        <form className="lg-card" onSubmit={onSubmit}>
          <small className="lg-eyebrow">CAMPUSFIND</small>
          <h2>{signup ? "Create student account" : "Welcome to CampusFind"}</h2>
          <p className="lg-sub">
            {signup
              ? "Sign up with your college details."
              : "Sign in to report, search and claim items."}
          </p>

          {error && (
            <div className="lg-error">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {signup && (
            <>
              <label className="lg-field">
                <UserRound size={16} />
                <input
                  required
                  placeholder="Full name"
                  value={f.name}
                  onChange={e => set("name", e.target.value)}
                />
              </label>

              <label className="lg-field">
                <IdCard size={16} />
                <input
                  required
                  placeholder="Roll number"
                  value={f.rollNo}
                  onChange={e => set("rollNo", e.target.value)}
                />
              </label>

              <label className="lg-field">
                <Building2 size={16} />
                <input
                  required
                  placeholder="Department"
                  value={f.department}
                  onChange={e => set("department", e.target.value)}
                />
              </label>
            </>
          )}

          <label className="lg-field">
            <Mail size={16} />
            <input
              required
              type="email"
              autoComplete="email"
              placeholder="College email"
              value={f.email}
              onChange={e => set("email", e.target.value)}
            />
          </label>

          <label className="lg-field">
            <Lock size={16} />
            <input
              required
              type={show ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 8 : 1}
              placeholder={signup ? "Password (min 8 characters)" : "Password"}
              value={f.password}
              onChange={e => set("password", e.target.value)}
            />
            <button
              type="button"
              className="lg-eye"
              onClick={() => setShow(s => !s)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </label>

          <button className="lg-submit" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Sign up" : "Sign in"}
            {!busy && <ArrowRight size={16} />}
          </button>

          <p className="lg-switch">
            {signup ? "Already registered?" : "New to CampusFind?"}{" "}
            <button type="button" onClick={switchMode}>
              {signup ? "Sign in" : "Create account"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}