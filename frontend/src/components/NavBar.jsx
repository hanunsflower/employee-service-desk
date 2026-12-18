import { NavLink, Link, useNavigate } from "react-router-dom";
import { getUser, logout } from "../auth";
import { Headset, LayoutDashboard, ClipboardList, Plus, Users, Inbox, LogOut } from "lucide-react";
import styles from "./NavBar.module.css";

export default function NavBar() {
  const navigate = useNavigate();
  const user = getUser();
  if (!user) return null;

  const handleLogout = () => { logout(); navigate("/login"); };
  const links = user.role === "employee"
    ? [{ to: "/requests", label: "My requests", icon: ClipboardList }, { to: "/requests/new", label: "New request", icon: Plus }]
    : user.role === "agent"
      ? [{ to: "/queue", label: "Department queue", icon: Inbox }, { to: "/assigned", label: "My assigned", icon: ClipboardList }]
      : [{ to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard }, { to: "/admin/users", label: "People", icon: Users }, { to: "/admin/all", label: "All requests", icon: ClipboardList }];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/home" className={styles.brand}>
          <span className={styles.brandMark}><Headset size={20} strokeWidth={2.4} /></span>
          <span>Relay<span className={styles.brandAccent}>Desk</span><small>WORKPLACE SUPPORT</small></span>
        </Link>
        <nav className={styles.links} aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className={({ isActive }) => isActive ? styles.active : styles.link}>
              <Icon size={16} strokeWidth={2} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className={styles.userSection}>
          <div className={styles.avatar}>{user.role.slice(0, 1).toUpperCase()}</div>
          <div className={styles.userMeta}><span>{user.role === "admin" ? "Workspace admin" : user.role === "agent" ? "Support agent" : "Employee"}</span><small>{user.role}</small></div>
          <button onClick={handleLogout} className={styles.logoutBtn} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
        </div>
      </div>
    </header>
  );
}
