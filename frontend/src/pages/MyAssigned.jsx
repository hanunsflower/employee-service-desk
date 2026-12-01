import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import styles from "./Queue.module.css";

export default function MyAssigned() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api("GET", "/api/requests/assigned").then((res) => {
      if (res.ok) setTickets(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>My Assigned Work</h2>
        <p>Tickets you have claimed and are working on.</p>
      </div>

      {tickets.length === 0 ? (
        <p className={styles.empty}>You have no assigned tickets right now.</p>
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
                  {ticket.status.toUpperCase()}
                </span>
              </div>

              <p className={styles.meta}>
                <strong>Requester:</strong> {ticket.requester_name}
              </p>
              <p className={styles.meta}>
                <strong>Due:</strong> {new Date(ticket.due_at).toLocaleString()}
                {ticket.breached && (
                  <span className={styles.breachLabel}> (BREACHED)</span>
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
