import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Search, ArrowUpRight } from "lucide-react";
import { api } from "../api";
import styles from "./MyRequests.module.css";

export default function AdminAllRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const navigate = useNavigate();

  useEffect(() => { api("GET", "/api/requests/all").then((res) => { if (res.ok) setRequests(res.data); setLoading(false); }); }, []);
  const filtered = useMemo(() => requests.filter((req) => {
    const query = search.trim().toLowerCase();
    return (status === "all" || req.status === status) && (!query || [req.title, req.requester_name, req.department, req.assignee_name, String(req.id)].some((v) => String(v || "").toLowerCase().includes(query)));
  }), [requests, search, status]);

  const exportCsv = () => {
    const rows = [
      ["Ticket ID", "Title", "Requester", "Department", "Status", "Priority", "Assignee", "Due date", "SLA breached"],
      ...filtered.map((req) => [`REQ-${String(req.id).padStart(4, "0")}`, req.title, req.requester_name, req.department, req.status, req.priority, req.assignee_name || "Unassigned", new Date(req.due_at).toISOString(), req.breached ? "Yes" : "No"]),
    ];
    const csv = rows.map((row) => row.map((value) => {
      const raw = String(value ?? "");
      const startsWithFormula = ["=", "+", "-", "@"].includes(raw[0]);
      const safe = startsWithFormula ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    }).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relaydesk-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className={styles.loading}>Loading service requests…</div>;
  return <div className={styles.container}>
    <div className={styles.pageHeader}><div><span className={styles.eyebrow}>ADMINISTRATION</span><h1>All service requests</h1><p>Search, review and monitor requests across every department.</p></div><button type="button" className={styles.exportBtn} onClick={exportCsv} disabled={filtered.length === 0}><Download size={15}/> Export CSV</button></div>
    <div className={styles.toolbar}><label className={styles.search}><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, requester, department or ID"/></label><select className={styles.filter} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{["open","assigned","in_progress","resolved","closed","cancelled"].map((s) => <option key={s} value={s}>{s.replace("_"," ")}</option>)}</select><span className={styles.resultCount}>{filtered.length} requests</span></div>
    {filtered.length === 0 ? <div className={styles.empty}><h3>No requests found</h3><p>Try adjusting your filters.</p></div> : <div className={styles.grid}>{filtered.map((req) => <button type="button" key={req.id} className={styles.card} onClick={() => navigate(`/requests/${req.id}`)}><div className={styles.cardTop}><span className={styles.ticketId}>REQ-{String(req.id).padStart(4,"0")}</span><span className={`${styles.badge} ${styles["status_" + req.status] || ""}`}>{req.status.replace("_"," ")}</span></div><div className={styles.cardTitle}><h3>{req.title}</h3><ArrowUpRight size={17}/></div><p className={styles.meta}>Requester: <strong>{req.requester_name}</strong> · {req.department}</p><div className={styles.cardMeta}><span>Assigned to {req.assignee_name || "Unassigned"}</span><span className={req.breached ? styles.breached : ""}>{req.breached ? "SLA breached" : "Due"} · {new Date(req.due_at).toLocaleDateString()}</span></div></button>)}</div>}
  </div>;
}
