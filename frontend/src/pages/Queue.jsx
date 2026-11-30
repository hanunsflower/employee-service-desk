import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import styles from "./Queue.module.css";

export default function Queue() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchQueue = async () => {
    setLoading(true);
    const res = await api("GET", "/api/requests/queue");
    if (res.ok) {
      setTickets(res.data);
    } else {
      setError(res.data?.error || "Failed to load queue");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleClaim = async (e, id) => {
    e.stopPropagation();
    setError("");
    const res = await api("POST", `/api/requests/${id}/claim`);

    if (res.ok) {
      fetchQueue();
    } else {
      setError(res.data?.error || "Could not claim request");
    }
  };

  if (loading) return <p>Loading queue...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Department Queue</h2>
        <p>Open requests waiting to be claimed.</p>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {tickets.length === 0 ? (
        <p className={styles.empty}>
          No unassigned requests in your department right now. Good job!
        </p>
      ) : (
        <div className={styles.grid}>
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className={`${styles.card} ${ticket.breached ? styles.breached : ""}`}
              onClick={() => navigate(`/requests/${ticket.id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className={styles.cardHeader}>
                <h3>{ticket.title}</h3>
                <span className={styles.badge}>
                  {ticket.priority.toUpperCase()}
                </span>
              </div>

              <p className={styles.meta}>
                <strong>Requester:</strong> {ticket.requester.full_name}
              </p>
              <p className={styles.meta}>
                <strong>Category:</strong> {ticket.category}
              </p>
              <p className={styles.meta}>
                <strong>Due:</strong> {new Date(ticket.due_at).toLocaleString()}
                {ticket.breached && (
                  <span className={styles.breachLabel}> (BREACHED)</span>
                )}
              </p>

              <p className={styles.desc}>{ticket.description}</p>

              <button
                onClick={(e) => handleClaim(e, ticket.id)}
                className={styles.claimBtn}
              >
                Claim Request
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
