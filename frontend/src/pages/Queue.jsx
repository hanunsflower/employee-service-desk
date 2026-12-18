import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Inbox, ArrowUpRight, RefreshCw } from "lucide-react";
import { api } from "../api";
import styles from "./Queue.module.css";

export default function Queue() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const navigate = useNavigate();

  const fetchQueue = async () => {
    setLoading(true); setError("");
    const res = await api("GET", "/api/requests/queue");
    if (res.ok) setTickets(res.data);
    else setError(res.data?.error || "Failed to load queue");
    setLoading(false);
  };
  useEffect(() => { fetchQueue(); }, []);

  const filtered = useMemo(() => tickets.filter((ticket) => {
    const query = search.trim().toLowerCase();
    return (priority === "all" || ticket.priority === priority) &&
      (!query || [ticket.title, ticket.category, ticket.requester, String(ticket.id)].some((value) => String(value || "").toLowerCase().includes(query)));
  }), [tickets, search, priority]);

  const handleClaim = async (e, id) => {
    e.stopPropagation(); setError("");
    const res = await api("POST", `/api/requests/${id}/claim`);
    if (res.ok) fetchQueue();
    else setError(res.data?.error || "Could not claim request");
  };

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}><div><span className={styles.eyebrow}>AGENT WORKSPACE</span><h1>Department queue</h1><p>Prioritize incoming requests and take ownership of the work your team can solve.</p></div><button className={styles.refresh} onClick={fetchQueue} disabled={loading}><RefreshCw size={16}/> Refresh</button></div>
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.toolbar}>
        <label className={styles.search}><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tickets, requesters or categories"/></label>
        <select className={styles.filter} value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="all">All priorities</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select><span className={styles.resultCount}>{filtered.length} waiting to be claimed</span>
      </div>
      {loading ? <div className={styles.empty}>Loading department requests…</div> : filtered.length === 0 ? <div className={styles.empty}><div className={styles.emptyIcon}><Inbox size={24}/></div><h3>{tickets.length ? "No matching requests" : "Your queue is clear"}</h3><p>{tickets.length ? "Try changing your search or priority filter." : "New requests from your department will appear here automatically."}</p></div>
      : <div className={styles.grid}>{filtered.map((ticket) => <article key={ticket.id} className={`${styles.card} ${ticket.breached ? styles.breached : ""}`}>
        <button className={styles.cardOpen} onClick={() => navigate(`/requests/${ticket.id}`)} aria-label={`Open request ${ticket.id}`}><ArrowUpRight size={17}/></button>
        <div className={styles.cardTop}><span className={styles.ticketId}>REQ-{String(ticket.id).padStart(4,"0")}</span><span className={styles.priority}><i data-priority={ticket.priority}/>{ticket.priority}</span></div>
        <h3>{ticket.title}</h3><p className={styles.meta}>Submitted by <strong>{ticket.requester}</strong> · {ticket.category}</p>
        <p className={styles.desc}>{ticket.description}</p>
        <div className={styles.cardBottom}><span className={ticket.breached ? styles.breachLabel : styles.due}>Due {new Date(ticket.due_at).toLocaleString()}</span><button onClick={(e) => handleClaim(e,ticket.id)} className={styles.claimBtn}>Claim request</button></div>
      </article>)}</div>}
    </div>
  );
}
