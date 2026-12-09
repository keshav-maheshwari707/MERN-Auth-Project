import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/auth";

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

export default function App() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("authToken"));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verificationToken = params.get("token");
    if (window.location.pathname === "/verify-email" && verificationToken) {
      setBusy(true);
      apiRequest(`/verify-email?token=${encodeURIComponent(verificationToken)}`)
        .then((data) => { setMessage(data.message); setMode("login"); })
        .catch((err) => setError(err.message))
        .finally(() => {
          setBusy(false);
          window.history.replaceState({}, "", "/");
        });
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    apiRequest("/me", { token })
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("authToken");
        setToken(null);
        setUser(null);
      });
  }, [token]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      if (mode === "register") {
        const data = await apiRequest("/register", {
          method: "POST",
          body: JSON.stringify(form)
        });
        setMessage(data.message);
        setMode("login");
        setForm({ name: "", email: form.email, password: "" });
      } else {
        const data = await apiRequest("/login", {
          method: "POST",
          body: JSON.stringify({ email: form.email, password: form.password })
        });
        localStorage.setItem("authToken", data.token);
        setToken(data.token);
        setUser(data.user);
        setMessage(data.message);
        setForm({ name: "", email: "", password: "" });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("authToken");
    setToken(null);
    setUser(null);
    setMessage("You have been logged out.");
    setError("");
    setMode("login");
  }

  return (
    <main className="page">
      <section className="auth-card">
        <div className="brand-mark">A</div>
        {user ? (
          <div className="profile">
            <p className="eyebrow">ACCOUNT DASHBOARD</p>
            <h1>Welcome, {user.name}!</h1>
            <p className="muted">You are successfully logged in.</p>
            <div className="profile-row"><span>Name</span><strong>{user.name}</strong></div>
            <div className="profile-row"><span>Email</span><strong>{user.email}</strong></div>
            <div className="verified"><span className="dot" /> Email verified</div>
            <button className="primary" onClick={logout}>Logout</button>
          </div>
        ) : (
          <>
            <p className="eyebrow">FULL STACK DEVELOPMENT MINI PROJECT</p>
            <h1>{mode === "register" ? "Create your account" : "Welcome back"}</h1>
            <p className="muted">
              {mode === "register" ? "Register to get started with your account." : "Log in to continue to your account."}
            </p>

            <div className="tabs">
              <button className={mode === "login" ? "tab active" : "tab"} onClick={() => { setMode("login"); setError(""); setMessage(""); }}>Login</button>
              <button className={mode === "register" ? "tab active" : "tab"} onClick={() => { setMode("register"); setError(""); setMessage(""); }}>Register</button>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === "register" && (
                <label>
                  Full name
                  <input name="name" value={form.name} onChange={updateField} placeholder="Enter your full name" minLength="2" maxLength="60" required />
                </label>
              )}
              <label>
                Email address
                <input name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" autoComplete="email" required />
              </label>
              <label>
                Password
                <input name="password" type="password" value={form.password} onChange={updateField} placeholder="At least 8 characters" minLength="8" autoComplete={mode === "register" ? "new-password" : "current-password"} required />
              </label>
              {mode === "register" && <p className="hint">Use at least 8 characters. A verification link will be sent to your email.</p>}
              <button className="primary" type="submit" disabled={busy}>
                {busy ? "Please wait..." : mode === "register" ? "Create account" : "Login"}
              </button>
            </form>
            {message && <div className="notice success">{message}</div>}
            {error && <div className="notice error">{error}</div>}
            <p className="footer-note">Secure authentication · MongoDB · NodeMailer</p>
          </>
        )}
      </section>
      <p className="page-footer">Built with React, Express, Node.js and MongoDB</p>
    </main>
  );
}
