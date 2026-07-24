import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Profile from "../components/Profile";
import "../styles/Dashboard.css";

function StudentDashboard() {
  const [student, setStudent] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    setStudent(user);
  }, []);

  return (
    <div className="dashboard">
      <Navbar title="Student Dashboard" />
      <Profile student={student} />
    </div>
  );
}

export default StudentDashboard;