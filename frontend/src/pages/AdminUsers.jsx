import { useState, useEffect } from "react";
import { api } from "../api";
import styles from "./AdminUsers.module.css";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPendingUsers = async () => {
    setLoading(true);
    const res = await api("GET", "/api/admin/users?status=pending");
    if (res.ok) {
      setUsers(res.data);
    } else {
      setError(res.data?.error || "Failed to load users");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleAction = async (id, newStatus) => {
    setError("");
    const res = await api("PATCH", `/api/admin/users/${id}`, {
      status: newStatus,
    });

    if (res.ok) {
      // Remove the user from the pending list by filtering them out
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } else {
      setError(res.data?.error || "Action failed");
    }
  };

  if (loading) return <p>Loading users...</p>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Pending Users</h2>
        <p>Approve or reject new staff registrations.</p>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {users.length === 0 ? (
        <p className={styles.empty}>No pending users right now.</p>
      ) : (
        <div className={styles.grid}>
          {users.map((u) => (
            <div key={u.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <h3>{u.full_name}</h3>
                <span className={styles.badge}>{u.role.toUpperCase()}</span>
              </div>
              <p className={styles.meta}>{u.email}</p>
              <p className={styles.meta}>Dept: {u.department || "N/A"}</p>

              <div className={styles.actions}>
                <button
                  onClick={() => handleAction(u.id, "approved")}
                  className={styles.approveBtn}
                >
                  Approve
                </button>
                <button
                  onClick={() => handleAction(u.id, "rejected")}
                  className={styles.rejectBtn}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
