import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { Command } from "lucide-react";
import styles from "./Login.module.css";

export default function Register() {
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    const res = await api("POST", "/api/auth/register", form);
    setLoading(false);

    if (res.ok) {
      setSuccess(true);
    } else {
      setError(res.data?.error || "Registration failed");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formSide}>
        <div className={styles.card}>
          <div className={styles.logo}>
            <Command size={28} color="#6366f1" /> RelayDesk
          </div>

          {success ? (
            <>
              <h2>Your account is awaiting approval</h2>
              <p className={styles.subtitle}>
                Your account is pending approval by an administrator. You can sign in as soon as an administrator approves your account.
              </p>
              <Link to="/login">
                <button
                  style={{
                    width: "100%",
                    padding: "0.8rem",
                    background: "var(--primary)",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "600",
                    cursor: "pointer",
                    marginTop: "1rem",
                  }}
                >
                  Back to Login
                </button>
              </Link>
            </>
          ) : (
            <>
              <h2>Create an account</h2>
              <p className={styles.subtitle}>
                Join the internal support portal.
              </p>

              {error && <div className={styles.error}>{error}</div>}

              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Jane Doe"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="name@company.com"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    placeholder="Min. 8 characters"
                  />
                </div>

                <button type="submit" disabled={loading}>
                  {loading ? "Creating account..." : "Create account"}
                </button>
              </form>

              <p className={styles.footer}>
                Already have an account? <Link to="/login">Log in</Link>
              </p>
            </>
          )}
        </div>
      </div>

      <div className={styles.brandSide}>
        <div className={styles.glassCard}>
          <h1>Join the team.</h1>
          <p>
            Get access to the tools you need to keep the company running
            smoothly.
          </p>
        </div>
      </div>
    </div>
  );
}
