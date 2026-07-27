import { validateStudent } from "../utils/validation";

function StudentList({ students, editId, editData, setEditData, onEdit, onUpdate, onDelete, onCancel, onView, showDelete = true }) {
  const handleUpdate = () => {
    const errors = validateStudent(editData);
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join("\n"));
      return;
    }
    onUpdate();
  };

  const handleDiscard = () => {
    onCancel();
  };

  return (
    <div className="list-card">
      <div className="list-card-header">
        <span className="col-id">Roll No</span>
        <span className="col-name">Name</span>
        <span className="col-actions">Actions</span>
      </div>
      {students.length === 0 && <p className="empty">No students found</p>}
      {students.map((s) => (
        <div className="list-item" key={s._id}>
          {editId === s._id ? (
            <div className="edit-form">
              <div className="edit-fields">
                <label>Name</label>
                <input value={editData.name || ""} onChange={(e) => setEditData({ ...editData, name: e.target.value })} placeholder="Name" />
                <label>Email</label>
                <input value={editData.email || ""} onChange={(e) => setEditData({ ...editData, email: e.target.value })} placeholder="Email" />
                <label>Phone</label>
                <input value={editData.phone || ""} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} placeholder="Phone" />
                <label>Address</label>
                <input value={editData.address || ""} onChange={(e) => setEditData({ ...editData, address: e.target.value })} placeholder="Address" />
                <label>Roll Number</label>
                <input value={editData.rollNumber || ""} onChange={(e) => setEditData({ ...editData, rollNumber: e.target.value })} placeholder="Roll Number" />
                <label>Marks</label>
                <input value={editData.marks || ""} onChange={(e) => setEditData({ ...editData, marks: e.target.value })} placeholder="Marks" type="number" />
                <label>Class</label>
                <input value={editData.className || ""} onChange={(e) => setEditData({ ...editData, className: e.target.value })} placeholder="Class" />
              </div>
              <div className="edit-actions">
                <button className="primary-btn" onClick={handleUpdate}>Save</button>
                <button className="cancel-btn" onClick={handleDiscard}>Discard</button>
              </div>
            </div>
          ) : (
            <>
              <span className="user-id">{s.rollNumber}</span>
              <div className="item-info">
                <strong>{s.name}</strong>
              </div>
              <div className="item-actions">
                <button className="view-btn" onClick={() => onView && onView(s)}>View</button>
                <button className="edit-btn" onClick={() => onEdit(s)}>Edit</button>
                {showDelete && onDelete && (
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