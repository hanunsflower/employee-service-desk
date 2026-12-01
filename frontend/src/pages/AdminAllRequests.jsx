import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import styles from "./MyRequests.module.css";

export default function AdminAllRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api("GET", "/api/requests/all").then((res) => {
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
        <h2>All Requests</h2>
      </div>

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
              <strong>Requester:</strong> {req.requester_name} |{" "}
              <strong>Dept:</strong> {req.department}
            </p>
            <p className={styles.meta}>
              <strong>Assignee:</strong> {req.assignee_name || "Unassigned"} |{" "}
              <strong>Due:</strong> {new Date(req.due_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
