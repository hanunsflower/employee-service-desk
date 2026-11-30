import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import { Command } from "lucide-react"; // Using an icon for the logo
import styles from "./Login.module.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(loginEmail, loginPassword) {
    setError("");
    setLoading(true);

    const { ok, data } = await api("POST", "/api/auth/login", {
      email: loginEmail,
      password: loginPassword,
    });

    if (!ok) {
      setError(data?.error || "Something went wrong");
      setLoading(false);
      return;
    }

    localStorage.setItem("token", data.token);
    navigate("/home");
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await handleLogin(email, password);
  }

  async function handleDemo(type) {
    await handleLogin(`${type}@demo.com`, "demo1234");
  }

  return (
    <div className={styles.container}>
      {/* Left Side - Form */}
      <div className={styles.formSide}>
        <div className={styles.card}>
          <div className={styles.logo}>
            <Command size={28} color="#6366f1" /> Service Desk
          </div>

          <h2>Welcome back</h2>
          <p className={styles.subtitle}>Sign in to your account.</p>

          {error && <div className={styles.error}>{error}</div>}

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@company.com"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className={styles.footer}>
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>

          <div className={styles.demoSection}>
            <p className={styles.demoText}>Try the demo</p>
            <div className={styles.demoBtns}>
              <button
                type="button"
                onClick={() => handleDemo("employee")}
                disabled={loading}
              >
                Employee
              </button>
              <button
                type="button"
                onClick={() => handleDemo("agent")}
                disabled={loading}
              >
                Agent
              </button>
              <button
                type="button"
                onClick={() => handleDemo("admin")}
                disabled={loading}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Graphic */}
      <div className={styles.brandSide}>
        <div className={styles.glassCard}>
          <h1>Resolve tickets 10x faster.</h1>
          <p>
            The modern service desk for IT, HR, and Facilities. Built with
            strict SLAs and real-time tracking.
          </p>
        </div>
      </div>
    </div>
  );
}
