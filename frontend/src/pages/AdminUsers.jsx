import { useEffect, useMemo, useState } from "react";
import { Check, RefreshCw, Search, ShieldCheck, UserRound, X } from "lucide-react";
import { api } from "../api";
import styles from "./AdminUsers.module.css";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchPendingUsers = async () => {
    setLoading(true); setError("");
    const res = await api("GET", "/api/admin/users?status=pending");
    if (res.ok) setUsers(res.data);
    else setError(res.data?.error || "Failed to load users");
    setLoading(false);
  };
  useEffect(() => { fetchPendingUsers(); }, []);

  const filtered = useMemo(() => users.filter((user) => [user.full_name,user.email,user.department].some((value) => String(value || "").toLowerCase().includes(search.trim().toLowerCase()))), [users,search]);

  const handleAction = async (id, newStatus) => {
    setError(""); setActingId(id);
    const res = await api("PATCH", `/api/admin/users/${id}`, { status: newStatus });
    if (res.ok) setUsers((previous) => previous.filter((user) => user.id !== id));
    else setError(res.data?.error || "Action failed");
    setActingId(null);
  };

  return <div className={styles.container}>
    <div className={styles.heading}><div><span className={styles.eyebrow}>PEOPLE & ACCESS</span><h1>Registration approvals</h1><p>Review new employee accounts before they can access the workspace.</p></div><button className={styles.refresh} onClick={fetchPendingUsers} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    <div className={styles.summary}><div className={styles.summaryIcon}><ShieldCheck size={20}/></div><div><strong>{users.length}</strong><span>Pending approvals</span></div><p>Only approved accounts can sign in and submit service requests.</p></div>
    {error && <div className={styles.error}>{error}</div>}
    <label className={styles.search}><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, email or department"/></label>
    {loading ? <div className={styles.empty}>Loading pending registrations…</div> : filtered.length === 0 ? <div className={styles.empty}><div className={styles.emptyIcon}><UserRound size={22}/></div><h3>{users.length ? "No matching registrations" : "You're all caught up"}</h3><p>{users.length ? "Try a different search term." : "There are no employee registrations waiting for review."}</p></div> : <div className={styles.grid}>{filtered.map((user) => <article key={user.id} className={styles.card}><div className={styles.cardTop}><div className={styles.avatar}>{user.full_name.split(" ").map((part) => part[0]).slice(0,2).join("").toUpperCase()}</div><span className={styles.pending}>Pending review</span></div><h2>{user.full_name}</h2><p className={styles.email}>{user.email}</p><div className={styles.department}><span>Department</span><strong>{user.department || "Not assigned"}</strong></div><div className={styles.actions}><button disabled={actingId === user.id} onClick={() => handleAction(user.id,"approved")} className={styles.approveBtn}><Check size={15}/>{actingId === user.id ? "Saving…" : "Approve"}</button><button disabled={actingId === user.id} onClick={() => handleAction(user.id,"rejected")} className={styles.rejectBtn}><X size={15}/>Reject</button></div></article>)}</div>}
  </div>;
}
