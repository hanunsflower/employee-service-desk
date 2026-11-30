import { Link } from "react-router-dom";
import {
  ClipboardCheck,
  MessageSquare,
  CheckCircle,
  Clock,
  ShieldCheck,
  History,
  LayoutDashboard,
  Users,
  Briefcase,
} from "lucide-react";
import styles from "./Landing.module.css";

const steps = [
  {
    icon: ClipboardCheck,
    title: "Submit a request",
    text: "Employees log in and submit a request for IT, HR, or Facilities.",
  },
  {
    icon: MessageSquare,
    title: "Agent review",
    text: "Your request is routed to the correct department queue for an agent to claim.",
  },
  {
    icon: CheckCircle,
    title: "Resolve and close",
    text: "Track progress with SLA timers. Once resolved, you can confirm and close the ticket.",
  },
];

const features = [
  {
    icon: Clock,
    title: "SLA tracking",
    text: "Every priority (urgent, high, medium, low) has a strict due date. Breached tickets are flagged.",
  },
  {
    icon: Briefcase,
    title: "Department routing",
    text: "Requests are automatically grouped by department so agents only see what they can fix.",
  },
  {
    icon: ShieldCheck,
    title: "Strict access control",
    text: "Admin approval is required for all accounts. Employees only see their own tickets.",
  },
  {
    icon: LayoutDashboard,
    title: "Live dashboards",
    text: "Admins can view overall workload, breached requests, and agent performance.",
  },
  {
    icon: History,
    title: "Full audit log",
    text: "Every status change, claim, and comment is permanently recorded.",
  },
  {
    icon: Users,
    title: "Role-based views",
    text: "Separate portals for Employees, Agents, and Admins.",
  },
];

export default function Landing() {
  return (
    <div className={styles.wrap}>
      <header className={styles.bar}>
        <span className={styles.brand}>Service Desk</span>
        <nav className={styles.actions}>
          <a href="#how" className={styles.anchor}>
            How it works
          </a>
          <a href="#features" className={styles.anchor}>
            Features
          </a>
          <Link to="/login" className={styles.signin}>
            Sign in
          </Link>
          <Link to="/register" className={styles.create}>
            Create account
          </Link>
        </nav>
      </header>

      <section className={styles.hero}>
        <p className={styles.tag}>Internal Support Portal</p>
        <h1 className={styles.title}>
          Fast, tracked support for <span>every department</span>
        </h1>
        <p className={styles.lead}>
          Submit IT, HR, and Facilities requests. Our agents claim and resolve
          tickets with strict SLA timers to keep the company running.
        </p>
        <div className={styles.cta}>
          <Link to="/register" className={styles.create}>
            Create account
          </Link>
          <Link to="/login" className={styles.ghost}>
            Sign in
          </Link>
        </div>

        {/* Modern App Mockup */}
        <div className={styles.mockup}>
          <div className={styles.mockupHeader}>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
          </div>
          <div className={styles.mockupBody}>
            <div className={styles.mockupRow} style={{ width: "80%" }}>
              <Clock
                size={16}
                style={{ marginRight: "10px", color: "#4f46e5" }}
              />
              Ticket #1042 - WiFi is down on Floor 3
            </div>
            <div
              className={styles.mockupRow}
              style={{
                width: "60%",
                marginLeft: "10%",
                background: "#e0e7ff",
                borderColor: "#c7d2fe",
                color: "#4f46e5",
              }}
            >
              <CheckCircle size={16} style={{ marginRight: "10px" }} />
              Assigned to IT Agent
            </div>
            <div className={styles.mockupRow} style={{ width: "70%" }}>
              <ShieldCheck
                size={16}
                style={{ marginRight: "10px", color: "#10b981" }}
              />
              SLA Timer: 3 hours remaining
            </div>
          </div>
        </div>
      </section>

      <section id="how" className={styles.section}>
        <h2>How it works</h2>
        <div className={styles.steps}>
          {steps.map((s) => (
            <div key={s.title} className={styles.step}>
              <div className={styles.icon}>
                <s.icon size={26} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className={`${styles.section} ${styles.alt}`}>
        <h2>Built for internal support</h2>
        <div className={styles.features}>
          {features.map((f) => (
            <div key={f.title} className={styles.feature}>
              <div className={styles.icon}>
                <f.icon size={26} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.final}>
        <h2>Need help from a team?</h2>
        <p>
          Log in to submit a new request or check the status of an existing one.
        </p>
        <Link
          to="/login"
          className={styles.create}
          style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}
        >
          Sign in to Portal
        </Link>
      </section>

      <footer className={styles.footer}>
        © 2026 Service Desk · Demo project for the Arrowstack internship
      </footer>
    </div>
  );
}
