import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { api } from "../api";
import styles from "./Queue.module.css";

export default function MyAssigned() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const navigate = useNavigate();

  useEffect(() => { api("GET", "/api/requests/assigned").then((res) => { if (res.ok) setTickets(res.data); setLoading(false); }); }, []);
  const filtered = useMemo(() => tickets.filter((ticket) => (status === "all" || ticket.status === status) && (!search.trim() || [ticket.title,ticket.requester_name,ticket.category,String(ticket.id)].some((value) => String(value || "").toLowerCase().includes(search.trim().toLowerCase())))), [tickets,status,search]);

  return <div className={styles.container}>
    <div className={styles.pageHeader}><div><span className={styles.eyebrow}>AGENT WORKSPACE</span><h1>My assigned work</h1><p>Keep track of the requests you've taken ownership of.</p></div></div>
    <div className={styles.toolbar}><label className={styles.search}><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your assigned requests"/></label><select className={styles.filter} value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All active statuses</option><option value="assigned">Assigned</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select><span className={styles.resultCount}>{filtered.length} requests</span></div>
    {loading ? <div className={styles.empty}>Loading your assigned work…</div> : filtered.length === 0 ? <div className={styles.empty}><h3>{tickets.length ? "No matching requests" : "Nothing assigned yet"}</h3><p>{tickets.length ? "Try changing your search or status filter." : "Claim a request from your department queue to see it here."}</p></div> : <div className={styles.grid}>{filtered.map((ticket) => <button type="button" key={ticket.id} className={styles.card} onClick={() => navigate(`/requests/${ticket.id}`)}><div className={styles.cardTop}><span className={styles.ticketId}>REQ-{String(ticket.id).padStart(4,"0")}</span><span className={styles.statusBadge}>{ticket.status.replace("_"," ")}</span></div><div className={styles.assignedTitle}><h3>{ticket.title}</h3><ArrowUpRight size={16}/></div><p className={styles.meta}>Requester: <strong>{ticket.requester_name}</strong> · {ticket.category}</p><div className={styles.cardBottom}><span className={ticket.breached ? styles.breachLabel : styles.due}>{ticket.breached ? "SLA breached" : "Due"} · {new Date(ticket.due_at).toLocaleString()}</span><span>Open details</span></div></button>)}</div>}
  </div>;
}
