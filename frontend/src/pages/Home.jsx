import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUser } from "../auth";

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const user = getUser();

    if (!user) {
      navigate("/login");
      return;
    }

    // Route based on role
    if (user.role === "employee") navigate("/requests");
    else if (user.role === "agent") navigate("/queue");
    else if (user.role === "admin") navigate("/admin/dashboard");
    else navigate("/login"); // Fallback
  }, [navigate]);

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      Loading dashboard...
    </div>
  );
}
