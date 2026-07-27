import { useState, useEffect } from "react";
import API from "../api";
import Navbar from "../components/Navbar";
import UserForm from "../components/UserForm";
import TeacherList from "../components/TeacherList";
import StudentList from "../components/StudentList";
import "../styles/Dashboard.css";

function AdminDashboard() {

  const [activeTab, setActiveTab] = useState("teachers");
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [attReportDate, setAttReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceReport, setAttendanceReport] = useState([]);

  const [formData, setFormData] = useState({
    name: "", email: "", password: "", phone: "",
    subject: "", teacherId: "", address: "", rollNumber: "",
    marks: "", className: "", role: "teacher",
  });

  useEffect(() => {
    fetchTeachers();
    fetchStudents();
    fetchAllFeedback();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await API.get("/teachers");
      setTeachers(res.data);
    } catch (error) { console.log(error); }
  };

  const fetchStudents = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch (error) { console.log(error); }
  };

  const fetchAllFeedback = async () => {
    try {
      const res = await API.get("/feedback");
      setFeedbacks(res.data);
    } catch (err) { console.log(err); }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setEditId(null);
    setEditData({});
    setShowCreateForm(false);
    setSelectedUser(null);
    setFormData({
      name: "", email: "", password: "", phone: "",
      subject: "", teacherId: "", address: "", rollNumber: "",
      marks: "", className: "", role: tab === "teachers" ? "teacher" : "student",
    });
    if (tab === "attendance") {
      fetchAttendanceByDate();
    }
  };

  const handleSubmit = async () => {
    try {
      if (formData.role === "teacher") {
        await API.post("/create-teacher", formData);
        setMessage("Teacher created successfully");
      } else {
        await API.post("/register", formData);
        setMessage("Student created successfully");
      }

      setFormData({
        name: "", email: "", password: "", phone: "",
        subject: "", teacherId: "", address: "", rollNumber: "",
        marks: "", className: "", role: formData.role,
      });
      setShowCreateForm(false);

      fetchTeachers();
      fetchStudents();
    } catch (error) {
      setMessage(error.response?.data?.message || "Server error");
    }
  };

  const handleEdit = (user) => {
    setShowCreateForm(false);
    setEditId(user._id);
    setEditData({
      name: user.name || "", email: user.email || "", phone: user.phone || "",
      subject: user.subject || "", teacherId: user.teacherId || "",
      address: user.address || "", rollNumber: user.rollNumber || "",
      marks: user.marks || "", className: user.className || "", role: user.role || "teacher",
    });
  };

  const handleUpdate = async () => {
    try {
      const payload = { ...editData };
      if (payload.password && payload.password.trim() === "") {
        delete payload.password;
      }
      await API.put(`/update/${editId}`, payload);
      setMessage("Updated successfully");
      setEditId(null);
      setEditData({});
      fetchTeachers();
      fetchStudents();
    } catch (error) {
      setMessage(error.response?.data?.message || "Server error");
    }
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setEditData({});
  };

  const handleDelete = async (id) => {
    setSelectedUser(null);
    setEditId(null);
    setEditData({});
    if (!window.confirm("Delete user?")) return;
    try {
      await API.delete(`/delete/${id}`);
      setMessage("Deleted successfully");
      fetchTeachers();
      fetchStudents();
    } catch (error) { console.log(error); }
  };

  const handleView = (user) => setSelectedUser(user);
  const handleCloseView = () => { setSelectedUser(null); setShowPassword(false); };

  const handleViewFeedback = (fb) => setSelectedFeedback(fb);
  const handleCloseFeedback = () => setSelectedFeedback(null);

  const fetchAttendanceByDate = async (date) => {
    const d = date || attReportDate;
    try {
      const res = await API.get(`/attendance/date/${d}`);
      setAttendanceReport(res.data);
    } catch (err) {
      setAttendanceReport([]);
      console.log(err);
    }
  };

  const handleReportDateChange = (e) => {
    setAttReportDate(e.target.value);
    fetchAttendanceByDate(e.target.value);
  };

  return (
    <div className="dashboard">
      <Navbar title="Admin Dashboard" />
      <div className="dashboard-body">

        <div className="tabs">
          <button className={activeTab === "teachers" ? "tab active" : "tab"} onClick={() => handleTabChange("teachers")}>Teachers</button>
          <button className={activeTab === "students" ? "tab active" : "tab"} onClick={() => handleTabChange("students")}>Students</button>
          <button className={activeTab === "attendance" ? "tab active" : "tab"} onClick={() => handleTabChange("attendance")}>Attendance Report</button>
        </div>

        {message && <p className="message">{message}</p>}

        {selectedFeedback && (
          <section className="panel detail-panel">
            <div className="detail-header">
              <div>
                <h2>Feedback Detail</h2>
                <p className="detail-id">{selectedFeedback.student?.name || "Unknown"}</p>
              </div>
              <button className="close-btn" onClick={handleCloseFeedback}>&times;</button>
            </div>
            <div className="detail-grid">
              <div className="detail-item"><span>Student</span><strong>{selectedFeedback.student?.name || "Unknown"}</strong></div>
              <div className="detail-item"><span>Roll Number</span><strong>{selectedFeedback.student?.rollNumber || "—"}</strong></div>
              <div className="detail-item"><span>Class</span><strong>{selectedFeedback.student?.className || "—"}</strong></div>
              {selectedFeedback.subject && <div className="detail-item"><span>Subject</span><strong>{selectedFeedback.subject}</strong></div>}
              {selectedFeedback.teacherName && <div className="detail-item"><span>Teacher</span><strong>{selectedFeedback.teacherName}</strong></div>}
              {selectedFeedback.section && <div className="detail-item"><span>Section</span><strong>{selectedFeedback.section}</strong></div>}
              <div className="detail-item"><span>Date</span><strong>{new Date(selectedFeedback.createdAt).toLocaleDateString()}</strong></div>
              <div className="detail-item full-width"><span>Message</span><strong>{selectedFeedback.message}</strong></div>
            </div>
          </section>
        )}

        {selectedUser && (
          <section className="panel detail-panel">
            <div className="detail-header">
              <div>
                <h2>{selectedUser.name}</h2>
                <p className="detail-id">{selectedUser.teacherId || selectedUser.rollNumber}</p>
              </div>
              <button className="close-btn" onClick={handleCloseView}>&times;</button>
            </div>
            <div className="detail-grid">
              <div className="detail-item"><span>Email</span><strong>{selectedUser.email}</strong></div>
              <div className="detail-item"><span>Phone</span><strong>{selectedUser.phone || "—"}</strong></div>
              <div className="detail-item"><span>Role</span><strong className="badge badge-ok">{selectedUser.role}</strong></div>
              {selectedUser.teacherId && <div className="detail-item"><span>Teacher ID</span><strong>{selectedUser.teacherId}</strong></div>}
              {selectedUser.rollNumber && <div className="detail-item"><span>Roll Number</span><strong>{selectedUser.rollNumber}</strong></div>}
              {selectedUser.subject && <div className="detail-item"><span>Subject</span><strong>{selectedUser.subject}</strong></div>}
              {selectedUser.address && <div className="detail-item"><span>Address</span><strong>{selectedUser.address}</strong></div>}
              {selectedUser.role === "student" && selectedUser.marks !== undefined && <div className="detail-item"><span>Marks</span><strong>{selectedUser.marks}</strong></div>}
              {selectedUser.className && <div className="detail-item"><span>Class</span><strong>{selectedUser.className}</strong></div>}
              {selectedUser.password && (
                <div className="detail-item">
                  <span>Password</span>
                  <strong className="password-field">
                    {showPassword ? selectedUser.password : "••••••••"}
                    <button className="toggle-pw" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
                  </strong>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="panel">
          {activeTab === "teachers" && <TeacherList teachers={teachers} editId={editId} editData={editData} setEditData={setEditData} onEdit={handleEdit} onUpdate={handleUpdate} onDelete={handleDelete} onCancel={handleCancelEdit} onView={handleView} />}
          {activeTab === "students" && <StudentList students={students} editId={editId} editData={editData} setEditData={setEditData} onEdit={handleEdit} onUpdate={handleUpdate} onDelete={handleDelete} onCancel={handleCancelEdit} onView={handleView} />}
          {activeTab === "attendance" && (
            <>
              <h2>Attendance Report</h2>
              <div className="date-picker-row">
                <label htmlFor="report-date" className="date-label">Select Date:</label>
                <input
                  id="report-date"
                  type="date"
                  className="date-input"
                  value={attReportDate}
                  onChange={handleReportDateChange}
                />
              </div>

              {attendanceReport.length === 0 ? (
                <p className="empty">No attendance records found for this date.</p>
              ) : (
                <>
                  {attendanceReport[0]?.submitted && (
                    <div className="report-submitted-info">
                      <p>
                        Submitted by: <strong>{attendanceReport[0].submittedBy?.name || "Unknown"}</strong>
                        {" "}on {new Date(attendanceReport[0].submittedAt).toLocaleString()}
                      </p>
                    </div>
                  )}
                  <div className="attendance-stats">
                    <div className="att-stat present">
                      <span className="att-count">{attendanceReport.filter((r) => r.status === "present").length}</span>
                      <span className="att-label">Present</span>
                    </div>
                    <div className="att-stat absent">
                      <span className="att-count">{attendanceReport.filter((r) => r.status === "absent").length}</span>
                      <span className="att-label">Absent</span>
                    </div>
                    <div className="att-stat total">
                      <span className="att-count">{attendanceReport.length}</span>
                      <span className="att-label">Total</span>
                    </div>
                    <div className="att-stat percent">
                      <span className="att-count">
                        {attendanceReport.length > 0
                          ? Math.round((attendanceReport.filter((r) => r.status === "present").length / attendanceReport.length) * 100)
                          : 0}%
                      </span>
                      <span className="att-label">% Present</span>
                    </div>
                  </div>
                  <table className="student-table">
                    <thead>
                      <tr>
                        <th>Roll No</th>
                        <th>Name</th>
                        <th>Class</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendanceReport.map((r) => (
                        <tr key={r._id}>
                          <td>{r.student?.rollNumber || "—"}</td>
                          <td>{r.student?.name || "—"}</td>
                          <td>{r.student?.className || "—"}</td>
                          <td>
                            <span className={`status-badge status-${r.status}`}>{r.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </>
          )}
        </section>

        {activeTab === "students" && (
          <section className="panel">
            <h2>Student Feedback Submissions</h2>
            {feedbacks.length === 0 ? (
              <p className="empty">No feedback submissions yet.</p>
            ) : (
              <div className="feedback-list">
                {feedbacks.map((fb) => (
                  <div className="feedback-card" key={fb._id}>
                    <div className="feedback-meta">
                      <div className="feedback-student">
                        <strong>{fb.student?.name || "Unknown"}</strong>
                        <span className="feedback-roll">{fb.student?.rollNumber || ""}</span>
                        <span className="feedback-class">{fb.student?.className || ""}</span>
                      </div>
                      <div className="feedback-tags">
                        {fb.subject && <span className="fb-tag">{fb.subject}</span>}
                        {fb.teacherName && <span className="fb-tag">{fb.teacherName}</span>}
                        {fb.section && <span className="fb-tag">{fb.section}</span>}
                      </div>
                      <span className="feedback-date">{new Date(fb.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="feedback-text">{fb.message}</p>
                    <button className="view-btn" onClick={() => handleViewFeedback(fb)}>View</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="panel create-panel" style={{ textAlign: "center" }}>
          {!showCreateForm ? (
            <button className="primary-btn" onClick={() => { setShowCreateForm(true); setEditId(null); setEditData({}); }}>
              Create {activeTab === "teachers" ? "Teacher" : "Student"}
            </button>
          ) : (
            <>
              <h3 className="create-panel-title">{`Create ${formData.role === "teacher" ? "Teacher" : "Student"}`}</h3>
              <UserForm formData={formData} setFormData={setFormData} editId={null} onSubmit={handleSubmit} />
              <button className="cancel-btn" onClick={() => { setShowCreateForm(false); }} style={{ marginTop: "0.5rem", width: "100%" }}>
                Cancel
              </button>
            </>
          )}
        </section>

      </div>
    </div>
  );
}

export default AdminDashboard;