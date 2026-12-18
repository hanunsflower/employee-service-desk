
import { useCallback, useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Clock3, RefreshCw, Ticket, Users } from "lucide-react";
import { api } from "../api";
import styles from "./AdminDashboard.module.css";

const labels = { open: "Open", assigned: "Assigned", in_progress: "In progress", resolved: "Resolved", closed: "Closed", cancelled: "Cancelled" };
const colors = { open: "#8b83ec", assigned: "#4e9bce", in_progress: "#d89a42", resolved: "#36a783", closed: "#8792a5", cancelled: "#d87582" };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const res = await api("GET", "/api/requests/dashboard");
    if (res.ok) { setStats(res.data); setUpdatedAt(new Date()); }
    else setError(res.data?.error || "Unable to load workspace analytics.");
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const statusCounts = Object.fromEntries((stats?.statuses || []).map((item) => [item.status, Number(item.count)]));
  const total = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
  const active = (statusCounts.open || 0) + (statusCounts.assigned || 0) + (statusCounts.in_progress || 0);
  const resolved = (statusCounts.resolved || 0) + (statusCounts.closed || 0);
  const maxWorkload = Math.max(1, ...(stats?.agentWorkload || []).map((agent) => Number(agent.open_requests)));

  return (
    <div className={styles.container}>
      <div className={styles.heading}>
        <div><span className={styles.eyebrow}>WORKSPACE OVERVIEW</span><h1>Good work starts with visibility.</h1><p>Monitor service health, team capacity and requests that need attention.</p></div>
        <button className={styles.refresh} onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? styles.spin : ""}/>{loading ? "Refreshing" : "Refresh data"}</button>
      </div>
      {error && <div className={styles.error}><AlertTriangle size={17}/>{error}</div>}
      {loading && !stats ? <div className={styles.loading}>Preparing your workspace overview…</div> : stats && <>
        <div className={styles.metrics}>
          <article className={styles.metricCard}><span className={styles.metricIcon}><Ticket size={19}/></span><span className={styles.metricLabel}>Total requests</span><strong>{total}</strong><small>Across all departments</small></article>
          <article className={styles.metricCard}><span className={styles.metricIcon} data-tone="blue"><Activity size={19}/></span><span className={styles.metricLabel}>Active workload</span><strong>{active}</strong><small>Awaiting action or in progress</small></article>
          <article className={styles.metricCard}><span className={styles.metricIcon} data-tone="green"><CheckCircle2 size={19}/></span><span className={styles.metricLabel}>Resolved & closed</span><strong>{resolved}</strong><small>Requests marked as complete</small></article>
          <article className={styles.metricCard}><span className={styles.metricIcon} data-tone="red"><AlertTriangle size={19}/></span><span className={styles.metricLabel}>SLA breached</span><strong>{stats.breachedCount}</strong><small>Require immediate attention</small></article>
        </div>
        <div className={styles.contentGrid}>
          <section className={styles.panel}>
            <div className={styles.panelHeading}><div><h2>Request lifecycle</h2><p>How work is moving through the service desk</p></div><span className={styles.totalPill}>{total} total</span></div>
            <div className={styles.statusList}>
              {Object.keys(labels).map((key) => {
                const count = statusCounts[key] || 0;
                const percent = total ? (count / total) * 100 : 0;
                return <div className={styles.statusRow} key={key}><div className={styles.statusTop}><span><i style={{background:colors[key]}}/>{labels[key]}</span><strong>{count}</strong></div><div className={styles.track}><span style={{width: percent + "%", background: colors[key]}}/></div></div>;
              })}
            </div>
          </section>
          <section className={styles.panel}>
            <div className={styles.panelHeading}><div><h2>Team capacity</h2><p>Open requests assigned to each agent</p></div><span className={styles.totalPill}><Users size={13}/> {stats.agentWorkload.length} agents</span></div>
            {stats.agentWorkload.length === 0 ? <div className={styles.empty}>No approved agents yet.</div> : <div className={styles.workloadList}>{stats.agentWorkload.map((agent, index) => <div className={styles.agentRow} key={agent.full_name + agent.department}><div className={styles.agentAvatar}>{agent.full_name.split(" ").map((part) => part[0]).slice(0,2).join("").toUpperCase()}</div><div className={styles.agentInfo}><strong>{agent.full_name}</strong><small>{agent.department}</small><div className={styles.track}><span style={{width: (Number(agent.open_requests) / maxWorkload * 100) + "%"}}/></div></div><b>{agent.open_requests}</b></div>)}</div>}
          </section>
        </div>
        <div className={styles.footerNote}><span><Clock3 size={14}/> Snapshot refreshed {updatedAt?.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span><span>Live data from your service desk database</span></div>
      </>}
    </div>
  );
}
