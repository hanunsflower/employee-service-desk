import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import { Command, Users, Headset, ShieldCheck } from "lucide-react";
import styles from "./Login.module.css";

const demoRoles = [
  { role: "employee", label: "Employee", email: "employee@demo.local", icon: Users, description: "Submit and track support requests." },
  { role: "agent", label: "Support agent", email: "agent@demo.local", icon: Headset, description: "Explore the department support queue." },
  { role: "admin", label: "Administrator", email: "admin@demo.local", icon: ShieldCheck, description: "Explore workspace administration." },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();


  async function handleLogin(loginEmail, loginPassword) {
    setError("");
    setLoading(true);
    try {
      const { ok, data } = await api("POST", "/api/auth/login", { email: loginEmail, password: loginPassword });
      if (!ok) {
        setError(data?.error || "Something went wrong");
        setLoading(false);
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.removeItem("isDemoSession");
      navigate("/home");
    } catch {
      setError("Unable to reach RelayDesk. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo(role) {
    setError("");
    setLoading(true);
    try {
      const { ok, data } = await api("POST", "/api/auth/demo", { role });
      if (!ok) { setError(data?.error || "Demo workspace is unavailable."); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("isDemoSession", "true");
      navigate("/home");
    } catch {
      setError("Unable to open the demo workspace. Please try again.");
    } finally { setLoading(false); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await handleLogin(email, password);
  }

  return (
    <div className={styles.container}>
      <div className={styles.formSide}>
        <div className={styles.card}>
          <Link to="/" className={styles.logo}><Command size={27} color="#d17b51" /> RelayDesk</Link>
          <h2>Welcome back</h2>
          <p className={styles.subtitle}>Sign in to your service desk workspace.</p>
          {error && <div className={styles.error}>{error}</div>}
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="name@company.com"/></div>
            <div className={styles.formGroup}><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Your password"/></div>
            <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
          </form>
          <p className={styles.footer}>Don't have an account? <Link to="/register">Create an account</Link></p>

          <section className={styles.demoSection}>
            <div className={styles.demoHeading}><span>EXPLORE THE DEMO</span><span>3 ROLE VIEWS</span></div>
            <p className={styles.demoIntro}>Choose a role to explore a working demo powered by isolated sample data.</p>
            <div className={styles.demoCards}>
              {demoRoles.map(({role,label,icon:Icon,description}) => (
                <button className={styles.demoCard} key={role} type="button" disabled={loading} onClick={() => handleDemo(role)}>
                  <span className={styles.demoIcon}><Icon size={18}/></span>
                  <span className={styles.demoCopy}><b>{label}</b><small>{description}</small></span>
                  <span className={styles.demoArrow}>↗</span>
                </button>
              ))}
            </div>
            
            <p className={styles.demoNote}>Demo activity is shared with other visitors. Your demo workspace is separate from live company data.</p>
          </section>
        </div>
      </div>
      <aside className={styles.brandSide}>
        <div className={styles.brandContent}>
          <span className={styles.brandEyebrow}>SUPPORT, IN SYNC.</span>
          <h1>Every request<br/>has a <em>next step.</em></h1>
          <p>One dependable place for teams to ask for help, take ownership and move work forward.</p>
          <div className={styles.brandRule}><span/> IT · PEOPLE · OPERATIONS</div>
        </div>
      </aside>
    </div>
  );
}
