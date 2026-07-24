import { validateStudent } from "../utils/validation";

function StudentList({ students, editId, editData, setEditData, onEdit, onUpdate, onDelete, onCancel, showDelete = true }) {
  const handleUpdate = () => {
    const errors = validateStudent(editData);
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join("\n"));
      return;
    }
    onUpdate();
  };

  return (
    <div className="list-card">
      <h2>All Students</h2>
      {students.length === 0 && <p className="empty">No students found</p>}
      {students.map((s) => (
        <div className="list-item" key={s._id}>
          {editId === s._id ? (
            <div className="edit-form">
              <input value={editData.name || ""} onChange={(e) => setEditData({ ...editData, name: e.target.value })} placeholder="Name" />
              <input value={editData.email || ""} onChange={(e) => setEditData({ ...editData, email: e.target.value })} placeholder="Email" />
              <input value={editData.phone || ""} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} placeholder="Phone" />
              <input value={editData.address || ""} onChange={(e) => setEditData({ ...editData, address: e.target.value })} placeholder="Address" />
              <input value={editData.grade || ""} onChange={(e) => setEditData({ ...editData, grade: e.target.value })} placeholder="Grade" />
              <button className="primary-btn" onClick={handleUpdate}>Save</button>
              <button className="cancel-btn" onClick={onCancel}>Cancel</button>
            </div>
          ) : (
            <>
              <div className="item-info">
                <p><strong>{s.name}</strong> — {s.email}</p>
                <p>Phone: {s.phone} | Address: {s.address} | Grade: {s.grade}</p>
              </div>
              <div className="item-actions">
                <button className="edit-btn" onClick={() => onEdit(s)}>Edit</button>
                {showDelete && (
                  <button className="delete-btn" onClick={() => onDelete(s._id)}>Delete</button>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default StudentList;