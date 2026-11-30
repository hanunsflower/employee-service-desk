import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import styles from "./NewRequest.module.css";

export default function NewRequest() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    categoryId: "",
    priority: "medium",
    title: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api("GET", "/api/requests/categories").then((res) => {
      if (res.ok) {
        setCategories(res.data);
        if (res.data.length > 0)
          setForm((prev) => ({ ...prev, categoryId: res.data[0].id }));
      }
    });
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = { ...form, categoryId: Number(form.categoryId) };
    const res = await api("POST", "/api/requests", payload);

    setLoading(false);
    if (res.ok) {
      navigate("/requests");
    } else {
      setError(res.data?.error || "Failed to create request");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2>Submit a New Request</h2>
        {error && <div className={styles.error}>{error}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Category</label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.department})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Priority</label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
            >
              <option value="low">Low (72h SLA)</option>
              <option value="medium">Medium (24h SLA)</option>
              <option value="high">High (8h SLA)</option>
              <option value="urgent">Urgent (4h SLA)</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={200}
              placeholder="Brief summary of the issue"
            />
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              minLength={5}
              rows={5}
              placeholder="Provide details about what you need..."
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
