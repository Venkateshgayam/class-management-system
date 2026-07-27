import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function StudentDashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [feedbackSubject, setFeedbackSubject] = useState("");
  const [feedbackTeacher, setFeedbackTeacher] = useState("");
  const [feedbackSection, setFeedbackSection] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [showAttendance, setShowAttendance] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }
    setStudent(user);
    fetchAttendance(user._id);
    fetchFeedback(user._id);
  }, [navigate]);

  const fetchAttendance = async (id) => {
    try {
      const res = await API.get(`/attendance/${id}`);
      setAttendance(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchFeedback = async (id) => {
    try {
      const res = await API.get(`/feedback/${id}`);
      setFeedbackMsg(res.data.length > 0 ? "Your feedback has been received." : "");
    } catch (err) {
      console.log(err);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!feedback.trim()) return;
    try {
      await API.post("/feedback", {
        message: feedback,
        subject: feedbackSubject,
        teacherName: feedbackTeacher,
        section: feedbackSection,
      });
      setFeedback("");
      setFeedbackSubject("");
      setFeedbackTeacher("");
      setFeedbackSection("");
      setFeedbackMsg("Feedback submitted successfully!");
      fetchFeedback(student._id);
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || "Error submitting feedback");
    }
  };

  if (!student) return null;

  const presentCount = attendance.filter((a) => a.status === "present").length;
  const totalCount = attendance.length;
  const attendancePercent = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="dashboard">
      <Navbar title="Student Dashboard" />
      <div className="dashboard-body">

        <section className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {student.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="profile-title">
              <h1>{student.name}</h1>
              <span className="profile-badge">{student.rollNumber || "No ID"}</span>
            </div>
          </div>

          <div className="profile-grid">
            <div className="profile-field">
              <span className="field-label">Email</span>
              <span className="field-value">{student.email}</span>
            </div>
            <div className="profile-field">
              <span className="field-label">Phone</span>
              <span className="field-value">{student.phone || "—"}</span>
            </div>
            <div className="profile-field">
              <span className="field-label">Address</span>
              <span className="field-value">{student.address || "—"}</span>
            </div>
            <div className="profile-field">
              <span className="field-label">Class</span>
              <span className="field-value">{student.className || "—"}</span>
            </div>
            <div className="profile-field">
              <span className="field-label">Roll Number</span>
              <span className="field-value highlight">{student.rollNumber || "—"}</span>
            </div>
            <div className="profile-field">
              <span className="field-label">Attendance</span>
              <span className="field-value highlight">
                {totalCount > 0 ? `${attendancePercent}%` : "N/A"}
              </span>
              <button
                className="attendance-toggle-btn"
                onClick={() => setShowAttendance(!showAttendance)}
              >
                {showAttendance ? "Hide Records" : "View Records"}
              </button>
            </div>
          </div>
        </section>

        {showAttendance && (
          <section className="panel">
            <h2>Attendance Records</h2>
            {attendance.length === 0 ? (
              <p className="empty">No attendance records found.</p>
            ) : (
              <div className="attendance-scroll-box">
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Subject</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((record) => (
                      <tr key={record._id}>
                        <td>{new Date(record.date).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge status-${record.status}`}>
                            {record.status}
                          </span>
                        </td>
                        <td>{record.subject || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <section className="panel marks-panel">
          <h2>Marks</h2>
          {student.marks !== undefined ? (
            <div className="marks-display">
              <div className="marks-circle">
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                  <circle
                    cx="60" cy="60" r="52"
                    fill="none"
                    stroke="url(#marksGradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(student.marks / 100) * 327} 327`}
                    transform="rotate(-90 60 60)"
                  />
                  <defs>
                    <linearGradient id="marksGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="marks-value">
                  <span className="marks-number">{student.marks}</span>
                  <span className="marks-label">out of 100</span>
                </div>
              </div>
              <div className="marks-info">
                <p className={`marks-status ${student.marks >= 60 ? "pass" : "fail"}`}>
                  {student.marks >= 60 ? "PASSED" : "FAILED"}
                </p>
                <p className="marks-detail">Scored {student.marks} out of 100 marks</p>
                <div className="marks-bar">
                  <div className="marks-bar-fill" style={{ width: `${student.marks}%` }} />
                </div>
              </div>
            </div>
          ) : (
            <p className="empty">No marks available yet.</p>
          )}
        </section>

        <section className="panel">
          <h2>Submit Feedback</h2>
          {feedbackMsg && <p className="message">{feedbackMsg}</p>}
          <div className="feedback-form-grid">
            <input
              className="feedback-field"
              placeholder="Subject (e.g. Mathematics)"
              value={feedbackSubject}
              onChange={(e) => setFeedbackSubject(e.target.value)}
            />
            <input
              className="feedback-field"
              placeholder="Teacher Name"
              value={feedbackTeacher}
              onChange={(e) => setFeedbackTeacher(e.target.value)}
            />
            <input
              className="feedback-field"
              placeholder="Section / Class"
              value={feedbackSection}
              onChange={(e) => setFeedbackSection(e.target.value)}
            />
          </div>
          <textarea
            className="feedback-input"
            placeholder="Write your feedback here..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={4}
          />
          <button className="submit-feedback-btn" onClick={handleFeedbackSubmit}>
            Submit Feedback
          </button>
        </section>

      </div>
    </div>
  );
}

export default StudentDashboard;
