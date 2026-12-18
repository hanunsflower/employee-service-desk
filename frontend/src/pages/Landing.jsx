import { Link } from "react-router-dom";
import {
  ArrowUpRight, CheckCircle2, Clock3, ShieldCheck, Layers3,
  MessageSquareText, Users2, Activity, Zap, Building2
} from "lucide-react";
import styles from "./Landing.module.css";

const capabilities = [
  { icon: MessageSquareText, title: "One clear request queue", text: "Bring IT, HR and Facilities support into one organized place." },
  { icon: Clock3, title: "SLA-aware workflows", text: "Priorities and due dates make urgent work visible before it slips." },
  { icon: ShieldCheck, title: "Role-based access", text: "Employee, agent and administrator workspaces keep responsibilities clear." },
  { icon: Activity, title: "Traceable progress", text: "Follow status changes, comments and ownership through the request timeline." },
];

const roles = [
  { name: "Employee", detail: "Create requests and follow your own work.", icon: Users2 },
  { name: "Support agent", detail: "Review your department queue and manage assigned work.", icon: Zap },
  { name: "Administrator", detail: "Review service activity and manage workspace access.", icon: Building2 },
];

export default function Landing() {
  return (
    <main className={styles.page}>
      <header className={styles.nav}>
        <Link to="/" className={styles.brand}><span className={styles.brandMark}>R</span> relaydesk<span className={styles.brandDot}>.</span></Link>
        <nav className={styles.navLinks}>
          <a href="#platform">Platform</a>
          <a href="#roles">Workspaces</a>
          <Link to="/login">Sign in</Link>
          <Link to="/register" className={styles.navCta}>Get started <ArrowUpRight size={16}/></Link>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span/> INTERNAL SERVICE MANAGEMENT, REIMAGINED</p>
          <h1>Good support keeps <em>everything</em> moving.</h1>
          <p className={styles.heroText}>RelayDesk gives every team a clearer way to request help, manage service work and see what happens next.</p>
          <div className={styles.heroActions}>
            <Link to="/register" className={styles.primary}>Create your account <ArrowUpRight size={17}/></Link>
            <Link to="/login" className={styles.secondary}>Sign in <span>→</span></Link>
          </div>
          <div className={styles.proof}><span className={styles.proofIcon}><CheckCircle2 size={17}/></span><span>One workspace for IT, HR and Facilities</span></div>
        </div>

        <div className={styles.visual}>
          <div className={styles.visualTop}><span>WORKSPACE OVERVIEW</span><span className={styles.live}><i/> LIVE WORKFLOW</span></div>
          <div className={styles.visualTitle}>Service at a glance <span>↗</span></div>
          <div className={styles.metricGrid}>
            <div className={styles.metric}><small>OPEN REQUESTS</small><strong>24</strong><span>Across all teams</span></div>
            <div className={styles.metric}><small>IN PROGRESS</small><strong>08</strong><span>Being handled now</span></div>
          </div>
          <div className={styles.taskHead}><span>RECENT ACTIVITY</span><span>VIEW QUEUE ↗</span></div>
          <div className={styles.task}><span className={styles.taskIcon}><Layers3 size={17}/></span><div><b>Access to shared drive</b><small>IT Support · Request #1042</small></div><span className={styles.status}>IN PROGRESS</span></div>
          <div className={styles.task}><span className={styles.taskIcon}><Clock3 size={17}/></span><div><b>Update employee details</b><small>Human Resources · Request #1041</small></div><span className={styles.statusMuted}>OPEN</span></div>
          <div className={styles.task}><span className={styles.taskIcon}><CheckCircle2 size={17}/></span><div><b>Meeting room display issue</b><small>Facilities · Request #1039</small></div><span className={styles.statusDone}>RESOLVED</span></div>
          <p className={styles.visualNote}>Illustrative workspace preview · sample figures</p>
        </div>
        <div className={styles.heroFoot}><span>01 / A BETTER SUPPORT EXPERIENCE</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className={styles.intro} id="platform">
        <div><p className={styles.sectionLabel}>THE PLATFORM</p><h2>Less chasing.<br/><em>More clarity.</em></h2></div>
        <p className={styles.introText}>From the first request to the final resolution, RelayDesk brings the process into view. Teams know what needs attention, who owns it and where things stand.</p>
      </section>

      <section className={styles.features}>
        {capabilities.map((item, index) => <article className={styles.feature} key={item.title}>
          <div className={styles.featureTop}><span>0{index + 1}</span><item.icon size={22}/></div>
          <h3>{item.title}</h3><p>{item.text}</p><span className={styles.featureLine}/>
        </article>)}
      </section>

      <section className={styles.roles} id="roles">
        <div className={styles.rolesHead}><div><p className={styles.sectionLabel}>BUILT AROUND YOUR ROLE</p><h2>One service desk.<br/><em>Three perspectives.</em></h2></div><p>Each workspace is designed around the work that person needs to do.</p></div>
        <div className={styles.roleGrid}>{roles.map((role, i) => <article className={styles.role} key={role.name}><span className={styles.roleNumber}>0{i+1}</span><role.icon size={25}/><h3>{role.name}</h3><p>{role.detail}</p></article>)}</div>
      </section>

      <section className={styles.demo}>
        <div><p className={styles.sectionLabel}>TAKE A LOOK AROUND</p><h2>See RelayDesk<br/><em>in action.</em></h2><p>Explore the different workspaces using the public demo accounts on the sign-in page.</p></div>
        <Link to="/login" className={styles.demoCta}>Explore the demo <ArrowUpRight size={18}/></Link>
      </section>

      <footer className={styles.footer}><Link to="/" className={styles.brand}><span className={styles.brandMark}>R</span> relaydesk<span className={styles.brandDot}>.</span></Link><span>© 2026 RelayDesk · Service desk management</span><Link to="/login">Sign in ↗</Link></footer>
    </main>
  );
}
