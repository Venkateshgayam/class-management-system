import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { validateUser } from "../utils/validation";
import "../styles/Auth.css";

const Register = () => {
  const navigate = useNavigate();
  const [readOnly, setReadOnly] = useState(true);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    grade: "",
  });

  useEffect(() => {
    setTimeout(() => setReadOnly(false), 500);
  }, []);

  const handleRegister = async () => {
    const errors = validateUser({ ...formData, role: "student" });
    if (Object.keys(errors).length > 0) {
      setMessage(Object.values(errors).join(". "));
      return;
    }

    try {
      const response = await API.post("/register", formData);
      setMessage(response.data.message);
      setFormData({ name: "", email: "", password: "", phone: "", address: "", grade: "" });
      navigate("/login", { replace: true });
    } catch (err) {
      setMessage(err.response?.data?.message || "Error registering");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Account</h2>
        <p className="auth-subtitle">Register as a student</p>
        {message && <p className="auth-error">{message}</p>}
        <form autoComplete="off">
          <input
            type="text"
            placeholder="Full Name"
            value={formData.name}
            readOnly={readOnly}
            onFocus={() => setReadOnly(false)}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            autoComplete="off"
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            readOnly={readOnly}
            onFocus={() => setReadOnly(false)}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            autoComplete="off"
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            readOnly={readOnly}
            onFocus={() => setReadOnly(false)}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            autoComplete="new-password"
          />
          <input
            type="text"
            placeholder="Phone"
            value={formData.phone}
            readOnly={readOnly}
            onFocus={() => setReadOnly(false)}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            autoComplete="off"
          />
          <input
            type="text"
            placeholder="Address"
            value={formData.address}
            readOnly={readOnly}
            onFocus={() => setReadOnly(false)}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            autoComplete="off"
          />
          <input
            type="text"
            placeholder="Grade"
            value={formData.grade}
            readOnly={readOnly}
            onFocus={() => setReadOnly(false)}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
            autoComplete="off"
          />
          <button type="button" className="auth-btn" onClick={handleRegister}>
            Register
          </button>
          <p className="auth-link">
            Already a user? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;