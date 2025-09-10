import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./store/auth";

export default function App() {
  const navigate = useNavigate();
  const { user, fetchMe } = useAuth();
  useEffect(() => {
    if (!user)
      fetchMe()
        .then(() => {})
        .catch(() => {});
  }, []);
  useEffect(() => {
    if (user?.role === "admin") navigate("/admin");
    if (user?.role === "student") navigate("/student");
  }, [user]);
  return <div style={{ padding: 16 }}>Loading...</div>;
}
