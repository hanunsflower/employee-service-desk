import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Plus, ArrowUpRight, Clock3 } from "lucide-react";
import { api } from "../api";
import styles from "./MyRequests.module.css";

const statuses = ["all", "open", "assigned", "in_progress", "resolved", "closed", "cancelled"];

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    api("GET", "/api/requests").then((res) => {
      if (res.ok) setRequests(res.data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => requests.filter((req) => {
    const matchesStatus = status === "all" || req.status === status;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [req.title, req.category, req.department, String(req.id)].some((value) => String(value || "").toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  }), [requests, search, status]);

  if (loading) return <div className={styles.loading}>Loading your requests…</div>;

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <div><span className={styles.eyebrow}>EMPLOYEE WORKSPACE</span><h1>Your requests, all in one place.</h1><p>Follow every issue from the moment you submit it to the moment it is resolved.</p></div>
        <Link to="/requests/new" className={styles.btnPrimary}><Plus size={17}/> New request</Link>
      </div>
      <div className={styles.toolbar}>
        <label className={styles.search}><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, category or ticket ID"/></label>
        <select className={styles.filter} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          {statuses.map((item) => <option key={item} value={item}>{item === "all" ? "All statuses" : item.replace("_", " ")}</option>)}
        </select>
        <span className={styles.resultCount}>{filtered.length} of {requests.length} requests</span>
      </div>
      {requests.length === 0 ? <div className={styles.empty}><div className={styles.emptyIcon}><Clock3 size={23}/></div><h3>No requests yet</h3><p>When you submit a support request, its progress will appear here.</p><Link to="/requests/new" className={styles.btnPrimary}>Create your first request</Link></div>
      : filtered.length === 0 ? <div className={styles.empty}><h3>No matching requests</h3><p>Try another search term or status filter.</p></div>
      : <div className={styles.grid}>{filtered.map((req) => <button type="button" key={req.id} className={styles.card} onClick={() => navigate(`/requests/${req.id}`)}>
        <div className={styles.cardTop}><span className={styles.ticketId}>REQ-{String(req.id).padStart(4,"0")}</span><span className={`${styles.badge} ${styles["status_" + req.status] || ""}`}>{req.status.replace("_"," ")}</span></div>
        <div className={styles.cardTitle}><h3>{req.title}</h3><ArrowUpRight size={17}/></div>
        <p className={styles.desc}>{req.description}</p>
        <div className={styles.cardMeta}><span>{req.category} · {req.department}</span><span className={req.breached ? styles.breached : ""}>{req.breached ? "SLA breached" : "Due"} · {new Date(req.due_at).toLocaleDateString()}</span></div>
        <div className={styles.cardBottom}><span className={styles.priority}><i data-priority={req.priority}/>{req.priority} priority</span><span>Assigned to {req.assignee || "support team"}</span></div>
      </button>)}</div>}
    </div>
  );
}
