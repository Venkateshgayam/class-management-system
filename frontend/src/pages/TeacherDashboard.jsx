import { useState, useEffect } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import StudentList from "../components/StudentList";
import "../styles/Dashboard.css";

function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleEdit = (student) => {
    setEditId(student._id);
    setEditData(student);
  };

  const handleUpdate = async () => {
    try {
      await API.put(`/update/${editId}`, editData);
      setMessage("Updated successfully");
      setEditId(null);
      setEditData({});
      fetchStudents();
    } catch (err) {
      setMessage("Error updating");
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/delete/${id}`);
      setMessage("Deleted successfully");
      fetchStudents();
    } catch (err) {
      setMessage("Error deleting");
    }
  };

  return (
    <div className="dashboard">
      <Navbar title="Teacher Dashboard" />
      {message && <p className="message">{message}</p>}
      <StudentList
        students={students}
        editId={editId}
        editData={editData}
        setEditData={setEditData}
        onEdit={handleEdit}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onCancel={() => setEditId(null)}
        showDelete={true}
      />
    </div>
  );
}

export default TeacherDashboard;