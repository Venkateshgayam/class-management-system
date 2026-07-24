import { useState, useEffect } from "react";
import API from "../api/axios";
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
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    subject: "",
    address: "",
    grade: "",
    role: "teacher",
  });

  useEffect(() => {
    fetchTeachers();
    fetchStudents();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await API.get("/teachers");
      setTeachers(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async () => {
    try {
      if (editId) {
        await API.put(`/update/${editId}`, editData);
        setMessage("Updated successfully");
        setEditId(null);
        setEditData({});
      } else {
        if (formData.role === "teacher") {
          await API.post("/create-teacher", formData);
          setMessage("Teacher created");
        } else {
          await API.post("/register", formData);
          setMessage("Student created");
        }
        setFormData({
          name: "",
          email: "",
          password: "",
          phone: "",
          subject: "",
          address: "",
          grade: "",
          role: formData.role,
        });
      }
      fetchTeachers();
      fetchStudents();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error");
    }
  };

  const handleEdit = (user) => {
    setEditId(user._id);
    setEditData(user);
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/delete/${id}`);
      setMessage("Deleted successfully");
      fetchTeachers();
      fetchStudents();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="dashboard">
      <Navbar title="Admin Dashboard" />

      <div className="dashboard-body">
        <div className="tabs">
          <button
            className={activeTab === "teachers" ? "tab active" : "tab"}
            onClick={() => setActiveTab("teachers")}
          >
            Teachers
          </button>
          <button
            className={activeTab === "students" ? "tab active" : "tab"}
            onClick={() => setActiveTab("students")}
          >
            Students
          </button>
        </div>

        {message && <p className="message">{message}</p>}

        <section className="panel">
          {activeTab === "teachers" && (
            <TeacherList
              teachers={teachers}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}

          {activeTab === "students" && (
            <StudentList
              students={students}
              editId={editId}
              editData={editData}
              setEditData={setEditData}
              onEdit={handleEdit}
              onUpdate={handleSubmit}
              onDelete={handleDelete}
              onCancel={() => setEditId(null)}
              showDelete={true}
            />
          )}
        </section>

        <section className="panel create-panel">
          <h3 className="create-panel-title">Create user</h3>
          <UserForm
            formData={formData}
            setFormData={setFormData}
            editId={editId}
            onSubmit={handleSubmit}
          />
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
