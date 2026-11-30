import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("GET", "/api/requests").then((res) => {
      if (res.ok) setRequests(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <p style={{ padding: "2rem" }}>Loading...</p>;

  return (
    <div style={{ padding: "2rem", maxWidth: "900px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>My Requests</h2>
        <Link
          to="/requests/new"
          style={{
            padding: "0.5rem 1rem",
            background: "#be123c",
            color: "white",
            textDecoration: "none",
            borderRadius: "4px",
          }}
        >
          + New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          {requests.map((req) => (
            <div
              key={req.id}
              style={{
                border: "1px solid #ccc",
                padding: "1rem",
                borderRadius: "8px",
                borderLeft: req.breached ? "5px solid red" : "1px solid #ccc",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h3>{req.title}</h3>
                <div>
                  <span
                    style={{
                      padding: "0.2rem 0.5rem",
                      background: "#eee",
                      borderRadius: "4px",
                      fontSize: "0.8rem",
                    }}
                  >
                    {req.status.toUpperCase()}
                  </span>
                  {req.breached && (
                    <span
                      style={{
                        marginLeft: "0.5rem",
                        padding: "0.2rem 0.5rem",
                        background: "red",
                        color: "white",
                        borderRadius: "4px",
                        fontSize: "0.8rem",
                      }}
                    >
                      BREACHED
                    </span>
                  )}
                </div>
              </div>
              <p
                style={{
                  color: "#666",
                  fontSize: "0.9rem",
                  margin: "0.5rem 0",
                }}
              >
                <strong>Priority:</strong> {req.priority} |{" "}
                <strong>Dept:</strong> {req.department} | <strong>Due:</strong>{" "}
                {new Date(req.due_at).toLocaleString()}
              </p>
              <p style={{ fontSize: "0.9rem" }}>{req.description}</p>
              <p style={{ fontSize: "0.85rem", color: "#888" }}>
                Assignee: {req.assignee ? req.assignee.full_name : "Unassigned"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
