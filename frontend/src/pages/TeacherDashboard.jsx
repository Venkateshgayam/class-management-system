import { useState, useEffect } from "react";
import API from "../api";
import Navbar from "../components/Navbar";
import UserForm from "../components/UserForm";
import "../styles/Dashboard.css";

function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [attendanceMap, setAttendanceMap] = useState({});
  const [attendancePct, setAttendancePct] = useState({});
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentAttendance, setStudentAttendance] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [attSearchQuery, setAttSearchQuery] = useState("");
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", phone: "",
    address: "", rollNumber: "", marks: "", className: "",
    role: "student",
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (students.length > 0) {
      fetchDateAttendance(students);
      checkSubmissionStatus();
    }
  }, [selectedDate]);

  const fetchStudents = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
      fetchDateAttendance(res.data);
      fetchAllAttendanceStats(res.data);
      checkSubmissionStatus();
    } catch (err) {
      console.log(err);
    }
  };

  const fetchDateAttendance = async (studentList) => {
    const map = {};
    for (const s of studentList) {
      try {
        const res = await API.get(`/attendance/${s._id}`);
        const dateRecord = res.data.find(
          (r) => new Date(r.date).toISOString().split("T")[0] === selectedDate
        );
        map[s._id] = dateRecord ? dateRecord.status : null;
      } catch (err) {
        map[s._id] = null;
      }
    }
    setAttendanceMap(map);
  };

  const fetchAllAttendanceStats = async (studentList) => {
    const pct = {};
    for (const s of studentList) {
      try {
        const res = await API.get(`/attendance/${s._id}`);
        const total = res.data.length;
        const present = res.data.filter((r) => r.status === "present").length;
        pct[s._id] = total > 0 ? Math.round((present / total) * 100) : 0;
      } catch (err) {
        pct[s._id] = 0;
      }
    }
    setAttendancePct(pct);
  };

  const checkSubmissionStatus = async () => {
    try {
      const res = await API.get(`/attendance/check-submitted/${selectedDate}`);
      setIsSubmitted(res.data.submitted);
    } catch (err) {
      setIsSubmitted(false);
    }
  };

  const handleSubmitAttendance = async () => {
    const unmarked = students.filter((s) => !attendanceMap[s._id]);
    if (unmarked.length > 0) {
      setMessage(`Cannot submit: ${unmarked.length} student(s) not marked yet. Please mark all students as Present or Absent.`);
      setTimeout(() => setMessage(""), 4000);
      return;
    }
    if (!window.confirm("Submit attendance for this date? Once submitted you cannot edit it.")) return;
    try {
      await API.post("/attendance/submit", { date: selectedDate });
      setIsSubmitted(true);
      setMessage("Attendance submitted successfully. No further edits allowed.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error submitting attendance");
    }
  };

  const markAttendance = async (studentId, status) => {
    try {
      await API.post("/attendance", {
        student: studentId,
        date: selectedDate,
        status,
      });
      setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
      fetchAllAttendanceStats(students);
      setMessage(`Marked ${status}`);
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error marking attendance");
    }
  };

  const handleViewStudent = async (student) => {
    setSelectedStudent(student);
    try {
      const res = await API.get(`/attendance/${student._id}`);
      setStudentAttendance(res.data);
    } catch (err) {
      setStudentAttendance([]);
    }
  };

  const handleSubmit = async () => {
    try {
      if (editId) {
        const payload = { ...formData };
        if (!payload.password || payload.password.trim() === "") {
          delete payload.password;
        }
        await API.put(`/update/${editId}`, payload);
        setMessage("Student updated successfully");
        setEditId(null);
      } else {
        await API.post("/register", formData);
        setMessage("Student created successfully");
      }
      setFormData({
        name: "", email: "", password: "", phone: "",
        address: "", rollNumber: "", marks: "", className: "",
        role: "student",
      });
      setShowCreateForm(false);
      fetchStudents();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error saving student");
    }
  };

  const handleEdit = (student) => {
    setShowCreateForm(false);
    setEditId(student._id);
    setFormData({
      name: student.name || "",
      email: student.email || "",
      password: "",
      phone: student.phone || "",
      address: student.address || "",
      rollNumber: student.rollNumber || "",
      marks: student.marks || "",
      className: student.className || "",
      role: "student",
    });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setShowCreateForm(false);
    setFormData({
      name: "", email: "", password: "", phone: "",
      address: "", rollNumber: "", marks: "", className: "",
      role: "student",
    });
  };

  const presentCount = Object.values(attendanceMap).filter((s) => s === "present").length;
  const absentCount = Object.values(attendanceMap).filter((s) => s === "absent").length;

  const filteredStudents = students.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (s.rollNumber && s.rollNumber.toLowerCase().includes(q)) ||
      (s.name && s.name.toLowerCase().includes(q))
    );
  });

  const attFilteredStudents = students.filter((s) => {
    if (!attSearchQuery.trim()) return true;
    const q = attSearchQuery.toLowerCase();
    return (
      (s.rollNumber && s.rollNumber.toLowerCase().includes(q)) ||
      (s.name && s.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="dashboard">
      <Navbar title="Teacher Dashboard" />
      <div className="dashboard-body">
        {message && <p className="message">{message}</p>}

        {selectedStudent && (
          <section className="panel detail-panel">
            <div className="detail-header">
              <div>
                <h2>{selectedStudent.name}</h2>
                <p className="detail-id">{selectedStudent.rollNumber}</p>
              </div>
              <button className="close-btn" onClick={() => setSelectedStudent(null)}>&times;</button>
            </div>
            <div className="detail-grid">
              <div className="detail-item"><span>Email</span><strong>{selectedStudent.email}</strong></div>
              <div className="detail-item"><span>Phone</span><strong>{selectedStudent.phone || "—"}</strong></div>
              <div className="detail-item"><span>Address</span><strong>{selectedStudent.address || "—"}</strong></div>
              <div className="detail-item"><span>Class</span><strong>{selectedStudent.className || "—"}</strong></div>
              <div className="detail-item"><span>Roll Number</span><strong>{selectedStudent.rollNumber || "—"}</strong></div>
              {selectedStudent.marks !== undefined && (
                <div className="detail-item"><span>Marks</span><strong>{selectedStudent.marks}</strong></div>
              )}
              <div className="detail-item">
                <span>Attendance (P/A)</span>
                <strong>
                  {studentAttendance.filter((r) => r.status === "present").length} / {studentAttendance.length} — {attendancePct[selectedStudent._id] || 0}%
                </strong>
              </div>
            </div>
            {studentAttendance.length > 0 && (
              <div className="att-detail-table">
                <h4>Attendance History</h4>
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Subject</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentAttendance.map((r) => (
                      <tr key={r._id}>
                        <td>{new Date(r.date).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge status-${r.status}`}>{r.status}</span>
                        </td>
                        <td>{r.subject || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <section className="panel">
          <h2>Mark Attendance</h2>
          <div className="date-picker-row">
            <label htmlFor="attendance-date" className="date-label">Date:</label>
            <input
              id="attendance-date"
              type="date"
              className="date-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            {isSubmitted && (
              <span className="submitted-badge">Submitted</span>
            )}
          </div>
          <div className="attendance-stats">
            <div className="att-stat present">
              <span className="att-count">{presentCount}</span>
              <span className="att-label">Present</span>
            </div>
            <div className="att-stat absent">
              <span className="att-count">{absentCount}</span>
              <span className="att-label">Absent</span>
            </div>
            <div className="att-stat total">
              <span className="att-count">{students.length}</span>
              <span className="att-label">Total</span>
            </div>
            <div className="att-stat percent">
              <span className="att-count">
                {students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0}%
              </span>
              <span className="att-label">% Present</span>
            </div>
          </div>

          <div className="search-bar">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              className="search-input"
              placeholder="Search by Roll Number or Name..."
              value={attSearchQuery}
              onChange={(e) => setAttSearchQuery(e.target.value)}
            />
          </div>

          <div className="attendance-list">
            <div className="attendance-header-row">
              <span className="att-col-id">Roll No</span>
              <span className="att-col-name">Name</span>
              <span className="att-col-class">Class</span>
              <span className="att-col-pct">Att %</span>
              <span className="att-col-status">Today</span>
              <span className="att-col-action-head">Mark</span>
            </div>
            {attFilteredStudents.map((s) => {
              const status = attendanceMap[s._id];
              return (
                <div className="attendance-row" key={s._id}>
                  <span className="att-col-id user-id">{s.rollNumber || "—"}</span>
                  <span className="att-col-name">{s.name}</span>
                  <span className="att-col-class">{s.className || "—"}</span>
                  <span className="att-col-pct">{attendancePct[s._id] || 0}%</span>
                  <span className="att-col-status">
                    {status ? (
                      <span className={`status-badge status-${status}`}>{status}</span>
                    ) : (
                      <span className="status-none">—</span>
                    )}
                  </span>
                  <span className="att-col-action">
                    <button
                      className={`att-btn att-present ${status === "present" ? "active" : ""}`}
                      onClick={() => markAttendance(s._id, "present")}
                      disabled={isSubmitted}
                    >P</button>
                    <button
                      className={`att-btn att-absent ${status === "absent" ? "active" : ""}`}
                      onClick={() => markAttendance(s._id, "absent")}
                      disabled={isSubmitted}
                    >A</button>
                  </span>
                </div>
              );
            })}
          </div>

          <button
            className={`submit-attendance-btn ${isSubmitted ? "submitted" : ""}`}
            onClick={isSubmitted ? undefined : handleSubmitAttendance}
            disabled={isSubmitted}
          >
            {isSubmitted ? "Already Submitted" : "Submit Attendance"}
          </button>
        </section>

        <section className="panel">
          <h2>Students</h2>
          <div className="search-bar">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              className="search-input"
              placeholder="Search by Roll Number or Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="attendance-list">
            <div className="attendance-header-row">
              <span className="att-col-id">Roll No</span>
              <span className="att-col-name">Name</span>
              <span className="att-col-class">Class</span>
              <span className="att-col-pct">Att %</span>
              <span className="att-col-view-head">View</span>
              <span className="att-col-edit-head">Edit</span>
            </div>
            {filteredStudents.map((s) => (
              <div key={s._id}>
                <div className="attendance-row">
                  <span className="att-col-id user-id">{s.rollNumber || "—"}</span>
                  <span className="att-col-name">{s.name}</span>
                  <span className="att-col-class">{s.className || "—"}</span>
                  <span className="att-col-pct">{attendancePct[s._id] || 0}%</span>
                  <span className="att-col-view">
                    <button className="att-btn att-view" onClick={() => handleViewStudent(s)} title="View Details">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                  </span>
                  <span className="att-col-edit">
                    <button className="att-btn att-edit-btn" onClick={() => handleEdit(s)} title="Edit Student">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                  </span>
                </div>
                {editId === s._id && (
                  <div className="inline-edit-panel">
                    <h3 className="create-panel-title">Edit Student</h3>
                    <UserForm
                      formData={formData}
                      setFormData={setFormData}
                      editId={editId}
                      onSubmit={handleSubmit}
                    />
                    <button className="cancel-btn" onClick={handleCancelEdit} style={{ marginTop: "0.5rem", width: "100%" }}>
                      Cancel Edit
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="panel create-panel" style={{ textAlign: "center" }}>
          {!showCreateForm ? (
            <button className="primary-btn" onClick={() => { setShowCreateForm(true); setEditId(null); setFormData({ name: "", email: "", password: "", phone: "", address: "", rollNumber: "", marks: "", className: "", role: "student" }); }}>
              Create Student
            </button>
          ) : (
            <>
              <h3 className="create-panel-title">Add New Student</h3>
              <UserForm
                formData={formData}
                setFormData={setFormData}
                editId={null}
                onSubmit={handleSubmit}
              />
              <button className="cancel-btn" onClick={handleCancelEdit} style={{ marginTop: "0.5rem", width: "100%" }}>
                Cancel
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default TeacherDashboard;
