import { Link, useNavigate } from "react-router-dom";
import { getUser, logout } from "../auth";
import styles from "./NavBar.module.css";

export default function NavBar() {
  const navigate = useNavigate();
  const user = getUser();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.brand}>
        <Link to="/home">Service Desk</Link>
      </div>

      <div className={styles.links}>
        {user.role === "employee" && (
          <>
            <Link to="/requests">My Requests</Link>
            <Link to="/requests/new">New Request</Link>
          </>
        )}
        {user.role === "agent" && <Link to="/queue">Department Queue</Link>}
        {user.role === "admin" && <Link to="/admin/users">Manage Users</Link>}
      </div>

      <div className={styles.userSection}>
        <span className={styles.roleBadge}>{user.role.toUpperCase()}</span>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Logout
        </button>
      </div>
    </nav>
  );
}
