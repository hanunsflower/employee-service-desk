import { useState, useEffect } from "react";
import { api } from "../api";
import styles from "./AdminDashboard.module.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api("GET", "/api/requests/dashboard").then((res) => {
      if (res.ok) setStats(res.data);
    });
  }, []);

  if (!stats) return <p>Loading dashboard...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Admin Dashboard</h2>
      </div>

      <div className={styles.topRow}>
        <div className={styles.statCard}>
          <h3>Breached Tickets</h3>
          <p className={styles.statNumber}>{stats.breachedCount}</p>
        </div>
        {stats.statuses.map((s) => (
          <div key={s.status} className={styles.statCard}>
            <h3>{s.status.replace("_", " ")}</h3>
            <p className={styles.statNumber}>{s.count}</p>
          </div>
        ))}
      </div>

      <div className={styles.workloadSection}>
        <h3>Agent Workload</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Agent</th>
              <th>Department</th>
              <th>Open Requests</th>
            </tr>
          </thead>
          <tbody>
            {stats.agentWorkload.map((a, i) => (
              <tr key={i}>
                <td>{a.full_name}</td>
                <td>{a.department}</td>
                <td>{a.open_requests}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
