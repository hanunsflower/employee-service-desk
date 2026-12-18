import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarClock, CheckCircle2, Clock3, MessageCircle, Send, ShieldAlert, UserRound } from "lucide-react";
import { api } from "../api";
import { getUser } from "../auth";
import styles from "./RequestDetail.module.css";

const stages = ["open", "assigned", "in_progress", "resolved", "closed"];
const stageLabels = ["Submitted", "Assigned", "In progress", "Resolved", "Closed"];

export default function RequestDetail() {
  const { id } = useParams();
  const currentUser = getUser();
  const [request, setRequest] = useState(null);
  const [comments, setComments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const fetchData = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const [reqRes, commentRes, activityRes] = await Promise.all([
      api("GET", `/api/requests/${id}`),
      api("GET", `/api/requests/${id}/comments`),
      api("GET", `/api/requests/${id}/activity`),
    ]);
    if (reqRes.ok) {
      setRequest(reqRes.data);
      setError("");
      if (commentRes.ok) setComments(commentRes.data);
      if (activityRes.ok) setActivity(activityRes.data);
    } else {
      setError(reqRes.data?.error || "Could not load this request.");
    }
    if (showLoader) setLoading(false);
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleStatusChange = async (newStatus) => {
    setError(""); setSaving(true);
    const res = await api("PATCH", `/api/requests/${id}/status`, { status: newStatus });
    if (res.ok) await fetchData(false);
    else setError(res.data?.error || "That action could not be completed.");
    setSaving(false);
  };

  const handlePostComment = async (event) => {
    event.preventDefault();
    if (!newComment.trim() || posting) return;
    setCommentError(""); setPosting(true);
    const res = await api("POST", `/api/requests/${id}/comments`, { body: newComment.trim() });
    if (res.ok) {
      setNewComment("");
      await fetchData(false);
    } else {
      setCommentError(res.data?.error || "Your comment could not be posted.");
    }
    setPosting(false);
  };

  if (loading) return <div className={styles.loading}><span className={styles.loader}/><p>Loading request details…</p></div>;
  if (!request) return <div className={styles.errorState}><ShieldAlert size={26}/><h2>Request unavailable</h2><p>{error || "This request may have been removed or you may not have permission to view it."}</p><Link to="/home" className={styles.backLink}><ArrowLeft size={15}/> Return to workspace</Link></div>;

  const isEmployee = currentUser?.role === "employee";
  const isAgent = currentUser?.role === "agent";
  const backPath = isEmployee ? "/requests" : isAgent ? "/queue" : "/admin/all";
  const activeStage = stages.indexOf(request.status);
  const isCancelled = request.status === "cancelled";
  const isSlaActive = !["resolved", "closed", "cancelled"].includes(request.status);
  const remainingMs = new Date(request.due_at).getTime() - clock;
  const isOverdue = isSlaActive && remainingMs < 0;
  const absoluteMinutes = Math.floor(Math.abs(remainingMs) / 60_000);
  const daysLeft = Math.floor(absoluteMinutes / 1440);
  const hoursLeft = Math.floor((absoluteMinutes % 1440) / 60);
  const minutesLeft = absoluteMinutes % 60;
  const countdown = daysLeft > 0 ? `${daysLeft}d ${hoursLeft}h` : hoursLeft > 0 ? `${hoursLeft}h ${minutesLeft}m` : `${minutesLeft}m`;

  return (
    <div className={styles.container}>
      <Link to={backPath} className={styles.backLink}><ArrowLeft size={16}/> Back to requests</Link>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <span className={styles.ticketRef}>REQUEST · REQ-{String(request.id).padStart(4, "0")}</span>
          <h1>{request.title}</h1>
          <div className={styles.badges}>
            <span className={`${styles.statusBadge} ${styles["status_" + request.status] || ""}`}>{request.status.replace("_", " ")}</span>
            <span className={`${styles.priorityBadge} ${styles["priority_" + request.priority] || ""}`}>{request.priority} priority</span>
            {(request.breached || isOverdue) && <span className={styles.breachBadge}><ShieldAlert size={13}/> SLA breached</span>}
          </div>
        </div>
        <div className={`${styles.dueCard} ${isOverdue ? styles.dueOverdue : ""}`}>
          <span><CalendarClock size={15}/> {isSlaActive ? isOverdue ? "OVERDUE BY" : "TIME REMAINING" : "TARGET DEADLINE"}</span>
          <strong>{isSlaActive ? countdown : new Date(request.due_at).toLocaleDateString([], {month:"short",day:"numeric",year:"numeric"})}</strong>
          <small>{isSlaActive ? isOverdue ? "Past the target deadline" : "Until target deadline" : "SLA clock stopped"}</small>
        </div>
      </header>

      {error && <div className={styles.inlineError}><ShieldAlert size={16}/>{error}</div>}

      <section className={styles.progressCard}>
        <div className={styles.progressHeading}><div><span className={styles.sectionEyebrow}>REQUEST JOURNEY</span><h2>{isCancelled ? "This request was cancelled" : "Progress so far"}</h2></div><span className={styles.progressCaption}>{isCancelled ? "Cancelled" : `Step ${Math.max(activeStage + 1, 1)} of 5`}</span></div>
        <div className={`${styles.progressTrack} ${isCancelled ? styles.cancelledTrack : ""}`}>
          {stages.map((stage, index) => <div className={`${styles.progressStep} ${index <= activeStage && !isCancelled ? styles.stepDone : ""} ${index === activeStage && !isCancelled ? styles.stepCurrent : ""}`} key={stage}><span className={styles.stepDot}>{index < activeStage && !isCancelled ? <CheckCircle2 size={15}/> : index + 1}</span><small>{stageLabels[index]}</small></div>)}
        </div>
      </section>

      <div className={styles.layout}>
        <main className={styles.mainColumn}>
          <section className={styles.card}>
            <div className={styles.cardHeading}><div><span className={styles.sectionEyebrow}>OVERVIEW</span><h2>Request details</h2></div><span className={styles.createdAt}>Created {new Date(request.created_at).toLocaleDateString()}</span></div>
            <p className={styles.description}>{request.description}</p>
            <div className={styles.detailGrid}>
              <div className={styles.detailItem}><span>Category</span><strong>{request.category}</strong></div>
              <div className={styles.detailItem}><span>Department</span><strong>{request.department}</strong></div>
              <div className={styles.detailItem}><span>Requested by</span><strong><UserRound size={14}/>{request.requester_name}</strong></div>
              <div className={styles.detailItem}><span>Assigned agent</span><strong><UserRound size={14}/>{request.assignee_name || "Awaiting assignment"}</strong></div>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeading}><div><span className={styles.sectionEyebrow}>AUDIT TRAIL</span><h2>Activity history</h2></div><span className={styles.countPill}>{activity.length} events</span></div>
            {activity.length === 0 ? <p className={styles.emptyText}>No activity recorded yet.</p> : <div className={styles.timeline}>{activity.map((item) => <div className={styles.timelineItem} key={item.id}><span className={styles.timelineDot}/><div className={styles.timelineContent}><strong>{item.action.replaceAll("_", " ")}</strong><p>{item.actor_name || "System"}{item.actor_role ? ` · ${item.actor_role}` : ""}</p><time>{new Date(item.created_at).toLocaleString()}</time></div></div>)}</div>}
          </section>

          {(isAgent || isEmployee) && <section className={styles.actionCard}>
            <div><span className={styles.sectionEyebrow}>NEXT STEP</span><h2>Available actions</h2><p>Actions depend on your role and the current request status.</p></div>
            <div className={styles.actions}>
              {isAgent && request.status === "assigned" && <button disabled={saving} onClick={() => handleStatusChange("in_progress")} className={styles.btnPrimary}>{saving ? "Updating…" : "Start work"}<ArrowUpRight size={15}/></button>}
              {isAgent && request.status === "in_progress" && <button disabled={saving} onClick={() => handleStatusChange("resolved")} className={styles.btnSuccess}>{saving ? "Updating…" : "Mark as resolved"}<CheckCircle2 size={15}/></button>}
              {isEmployee && request.status === "open" && <button disabled={saving} onClick={() => handleStatusChange("cancelled")} className={styles.btnDanger}>Cancel request</button>}
              {isEmployee && request.status === "resolved" && <><button disabled={saving} onClick={() => handleStatusChange("closed")} className={styles.btnSuccess}>Confirm resolution<CheckCircle2 size={15}/></button><button disabled={saving} onClick={() => handleStatusChange("in_progress")} className={styles.btnSecondary}>Reopen request</button></>}
              {!(isAgent && ["assigned","in_progress"].includes(request.status)) && !(isEmployee && ["open","resolved"].includes(request.status)) && <span className={styles.noAction}>No action is currently required.</span>}
            </div>
          </section>}
        </main>

        <aside className={styles.sideColumn}>
          <section className={styles.card}>
            <div className={styles.cardHeading}><div><span className={styles.sectionEyebrow}>CONVERSATION</span><h2>Comments</h2></div><span className={styles.countPill}>{comments.length}</span></div>
            <div className={styles.commentList}>
              {comments.length === 0 ? <div className={styles.emptyComments}><MessageCircle size={22}/><p>No comments yet</p><small>Start the conversation with your support team.</small></div> : comments.map((comment) => <article className={styles.comment} key={comment.id}><div className={styles.commentTop}><div className={styles.commentAvatar}>{comment.author_name?.slice(0,1).toUpperCase() || "?"}</div><div><strong>{comment.author_name}</strong><small>{comment.author_role}</small></div></div><p>{comment.body}</p><time>{new Date(comment.created_at).toLocaleString()}</time></article>)}
            </div>
            <form onSubmit={handlePostComment} className={styles.commentForm}>
              {commentError && <p className={styles.commentError}>{commentError}</p>}
              <textarea value={newComment} onChange={(event) => setNewComment(event.target.value)} placeholder="Write a message to the team…" rows={3} maxLength={2000}/>
              <div className={styles.formFooter}><small>{newComment.length}/2000</small><button type="submit" disabled={posting || !newComment.trim()} className={styles.sendBtn}>{posting ? "Sending…" : "Send message"}<Send size={14}/></button></div>
            </form>
          </section>
          <div className={styles.helpNote}><Clock3 size={16}/><p><strong>Need an update?</strong><br/>Add a comment and the assigned support team will see it in this request.</p></div>
        </aside>
      </div>
    </div>
  );
}
