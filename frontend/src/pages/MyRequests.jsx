import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import styles from "./MyRequests.module.css";

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api("GET", "/api/requests").then((res) => {
      if (res.ok) setRequests(res.data);
      setLoading(false);
    });
  }, []);

  if (loading)
    return (
      <div className={styles.container}>
        <p>Loading...</p>
      </div>
    );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>My Requests</h2>
        <Link to="/requests/new" className={styles.btnPrimary}>
          + New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className={styles.empty}>
          <p>You haven't submitted any requests yet.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {requests.map((req) => (
            <div
              key={req.id}
              className={`${styles.card} ${req.breached ? styles.cardBreached : ""}`}
              onClick={() => navigate(`/requests/${req.id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className={styles.cardHeader}>
                <h3>{req.title}</h3>
                <div className={styles.badges}>
                  <span className={`${styles.badge} ${styles.statusBadge}`}>
                    {req.status.replace("_", " ")}
                  </span>
                  {req.breached && (
                    <span className={`${styles.badge} ${styles.breachBadge}`}>
                      Breached
                    </span>
                  )}
                </div>
              </div>

              <p className={styles.meta}>
                <strong>Priority:</strong> {req.priority} |{" "}
                <strong>Dept:</strong> {req.department} | <strong>Due:</strong>{" "}
                {new Date(req.due_at).toLocaleString()}
              </p>

              <p className={styles.meta}>
                <strong>Assignee:</strong>{" "}
                {req.assignee ? req.assignee.full_name : "Unassigned"}
              </p>

              <p className={styles.desc}>{req.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
