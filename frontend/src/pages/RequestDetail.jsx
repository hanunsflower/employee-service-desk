import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../api";
import { getUser } from "../auth";
import styles from "./RequestDetail.module.css";

export default function RequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = getUser();

  const [request, setRequest] = useState(null);
  const [comments, setComments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [reqRes, commentRes, activityRes] = await Promise.all([
      api("GET", `/api/requests/${id}`),
      api("GET", `/api/requests/${id}/comments`),
      api("GET", `/api/requests/${id}/activity`),
    ]);

    if (reqRes.ok) {
      setRequest(reqRes.data);
      if (commentRes.ok) setComments(commentRes.data);
      if (activityRes.ok) setActivity(activityRes.data);
    } else {
      setError(reqRes.data?.error || "Could not load request");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setError("");
    const res = await api("PATCH", `/api/requests/${id}/status`, {
      status: newStatus,
    });
    if (res.ok) {
      fetchData();
    } else {
      setError(res.data?.error || "Action failed");
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const res = await api("POST", `/api/requests/${id}/comments`, {
      body: newComment,
    });
    if (res.ok) {
      setNewComment("");
      fetchData();
    }
  };

  if (loading)
    return (
      <div className={styles.container}>
        <p>Loading...</p>
      </div>
    );
  if (error && !request)
    return (
      <div className={styles.container}>
        <p>{error}</p>
        <Link to="/home">Go Home</Link>
      </div>
    );

  const isEmployee = currentUser?.role === "employee";
  const isAgent = currentUser?.role === "agent";
  const backPath = isEmployee ? "/requests" : isAgent ? "/queue" : "/admin/all";

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link
          to={backPath}
          className={styles.backLink}
        >
          &larr; Back to list
        </Link>
        <h2>{request.title}</h2>
        <div className={styles.badges}>
          <span className={styles.statusBadge}>
            {request.status.replace("_", " ")}
          </span>
          {request.breached && (
            <span className={styles.breachBadge}>Breached</span>
          )}
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.grid}>
        {/* Left Column: Request Info */}
        <div className={styles.detailsColumn}>
          <div className={styles.card}>
            <h3>Description</h3>
            <p>{request.description}</p>

            <h3>Details</h3>
            <ul className={styles.metaList}>
              <li>
                <strong>Priority:</strong> {request.priority}
              </li>
              <li>
                <strong>Category:</strong> {request.category}
              </li>
              <li>
                <strong>Department:</strong> {request.department}
              </li>
              <li>
                <strong>Due:</strong>{" "}
                {new Date(request.due_at).toLocaleString()}
              </li>
              <li>
                <strong>Assignee:</strong>{" "}
                {request.assignee_name || "Unassigned"}
              </li>
            </ul>
          </div>

          <div className={styles.card}>
            <h3>Activity history</h3>
            {activity.length === 0 ? <p className={styles.emptyText}>No activity recorded yet.</p> : (
              <div className={styles.timeline}>
                {activity.map((item) => (
                  <div className={styles.timelineItem} key={item.id}>
                    <span className={styles.timelineDot}/>
                    <div className={styles.timelineContent}>
                      <strong>{item.action.replaceAll("_", " ")}</strong>
                      <p>{item.actor_name || "System"}{item.actor_role ? ` · ${item.actor_role}` : ""}</p>
                      <time>{new Date(item.created_at).toLocaleString()}</time>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className={styles.card}>
            <h3>Actions</h3>
            <div className={styles.actions}>
              {/* AGENT ACTIONS */}
              {isAgent && request.status === "assigned" && (
                <button
                  onClick={() => handleStatusChange("in_progress")}
                  className={styles.btnPrimary}
                >
                  Start Work
                </button>
              )}
              {isAgent && request.status === "in_progress" && (
                <button
                  onClick={() => handleStatusChange("resolved")}
                  className={styles.btnSuccess}
                >
                  Mark Resolved
                </button>
              )}

              {/* EMPLOYEE ACTIONS */}
              {isEmployee && request.status === "open" && (
                <button
                  onClick={() => handleStatusChange("cancelled")}
                  className={styles.btnDanger}
                >
                  Cancel Request
                </button>
              )}
              {isEmployee && request.status === "resolved" && (
                <>
                  <button
                    onClick={() => handleStatusChange("closed")}
                    className={styles.btnSuccess}
                  >
                    Confirm & Close
                  </button>
                  <button
                    onClick={() => handleStatusChange("in_progress")}
                    className={styles.btnWarning}
                  >
                    Reopen
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Comments */}
        <div className={styles.commentsColumn}>
          <div className={styles.card}>
            <h3>Comments</h3>
            <div className={styles.commentList}>
              {comments.length === 0 ? (
                <p className={styles.emptyText}>No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className={styles.comment}>
                    <strong>{c.author_name}</strong>
                    <span className={styles.commentDate}>
                      {new Date(c.created_at).toLocaleString()}
                    </span>
                    <p>{c.body}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handlePostComment} className={styles.commentForm}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
              />
              <button type="submit" className={styles.btnPrimary}>
                Post Comment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
