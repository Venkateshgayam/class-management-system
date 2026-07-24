import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { validateLogin } from "../utils/validation";
import "../styles/Auth.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (token && role === "admin") navigate("/admin", { replace: true });
    else if (token && role === "teacher") navigate("/teacher", { replace: true });
    else if (token && role === "student") navigate("/student", { replace: true });
  }, [navigate]);

  const handleLogin = async () => {
    const errors = validateLogin(email, password);
    if (Object.keys(errors).length > 0) {
      setMessage(Object.values(errors).join(". "));
      return;
    }

    try {
      const response = await API.post("/login", { email, password });
      const { token, role, user } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("user", JSON.stringify(user));
      if (role === "admin") navigate("/admin", { replace: true });
      else if (role === "teacher") navigate("/teacher", { replace: true });
      else if (role === "student") navigate("/student", { replace: true });
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Login to your account</p>
        {message && <p className="auth-error">{message}</p>}
        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="off"
        />
        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        <button className="auth-btn" onClick={handleLogin}>Login</button>
      </div>
    </div>
  );
};

export default Login;