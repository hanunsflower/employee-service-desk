import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send, ShieldCheck } from "lucide-react";
import { api } from "../api";
import styles from "./NewRequest.module.css";

export default function NewRequest() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryId: "", priority: "medium", title: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api("GET", "/api/requests/categories").then((res) => {
      if (res.ok) {
        setCategories(res.data);
        if (res.data.length) setForm((previous) => ({ ...previous, categoryId: String(res.data[0].id) }));
      } else setError(res.data?.error || "Could not load request categories.");
    });
  }, []);

  const handleChange = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault(); setError(""); setLoading(true);
    const res = await api("POST", "/api/requests", { ...form, categoryId: Number(form.categoryId) });
    setLoading(false);
    if (res.ok) navigate("/requests");
    else setError(res.data?.error || "Failed to create request");
  };

  return <div className={styles.container}>
    <button type="button" className={styles.back} onClick={() => navigate("/requests")}><ArrowLeft size={15}/> Back to my requests</button>
    <div className={styles.intro}><span className={styles.eyebrow}>EMPLOYEE SUPPORT</span><h1>How can we help?</h1><p>Tell us what's happening. Your request will be routed to the right team automatically.</p></div>
    <div className={styles.layout}>
      <section className={styles.card}>
        <div className={styles.cardHeading}><div><h2>Request information</h2><p>Fields marked with an asterisk are required.</p></div><span className={styles.step}>01 / 01</span></div>
        {error && <div className={styles.error}>{error}</div>}
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGroup}><label htmlFor="categoryId">What do you need help with? *</label><select id="categoryId" name="categoryId" value={form.categoryId} onChange={handleChange} required disabled={!categories.length}><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name} · {category.department}</option>)}</select><small>We'll automatically send this to the relevant department.</small></div>
          <div className={styles.formGroup}><label htmlFor="priority">How urgent is it? *</label><select id="priority" name="priority" value={form.priority} onChange={handleChange}><option value="low">Low · response target 72 hours</option><option value="medium">Medium · response target 24 hours</option><option value="high">High · response target 8 hours</option><option value="urgent">Urgent · response target 4 hours</option></select><small>Choose the priority that best reflects the impact of the issue.</small></div>
          <div className={styles.formGroup}><label htmlFor="title">Request title *</label><input id="title" name="title" value={form.title} onChange={handleChange} required minLength={3} maxLength={200} placeholder="e.g. Unable to connect to office Wi-Fi"/></div>
          <div className={styles.formGroup}><label htmlFor="description">Describe the issue *</label><textarea id="description" name="description" value={form.description} onChange={handleChange} required minLength={5} maxLength={5000} rows={6} placeholder="Include what happened, when it started, and any steps you've already tried…"/><small>{form.description.length}/5000 characters</small></div>
          <div className={styles.formFooter}><span><ShieldCheck size={15}/> Visible only to you and the assigned support team.</span><button type="submit" className={styles.submitBtn} disabled={loading || !categories.length}>{loading ? "Submitting…" : "Submit request"}<Send size={15}/></button></div>
        </form>
      </section>
      <aside className={styles.sideNote}><div className={styles.noteIcon}><ShieldCheck size={21}/></div><h3>What happens next?</h3><ol><li><span>1</span><div><strong>Automatic routing</strong><p>Your request goes to the team responsible for that category.</p></div></li><li><span>2</span><div><strong>Agent assignment</strong><p>A support agent claims the request and begins working on it.</p></div></li><li><span>3</span><div><strong>Track progress</strong><p>Follow updates, ask questions and confirm when the issue is fixed.</p></div></li></ol></aside>
    </div>
  </div>;
}
