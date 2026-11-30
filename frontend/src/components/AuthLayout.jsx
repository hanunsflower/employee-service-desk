import { Link } from "react-router-dom";
import { Sparkles, Headphones, ShieldCheck, HelpCircle } from "lucide-react";
import styles from "./AuthLayout.module.css";

export default function AuthLayout({ children }) {
  return (
    <div className={styles.wrap}>
      <aside className={styles.panel}>
        <Link to="/" className={styles.brand}>
          Service Desk
        </Link>
        <div>
          <h2 className={styles.headline}>Internal support, made simple.</h2>
          <ul className={styles.points}>
            <li>
              <HelpCircle size={20} /> Submit and track requests
            </li>
            <li>
              <Headphones size={20} /> Fast resolution for your department
            </li>
            <li>
              <ShieldCheck size={20} /> Approved staff only
            </li>
          </ul>
        </div>
        <p className={styles.foot}>
          <Sparkles size={16} /> Demo project for the Arrowstack internship
        </p>
      </aside>
      <main className={styles.formSide}>{children}</main>
    </div>
  );
}
