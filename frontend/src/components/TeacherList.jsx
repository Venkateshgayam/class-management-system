import { validateUser } from "../utils/validation";

function TeacherList({ teachers, editId, editData, setEditData, onEdit, onUpdate, onDelete, onCancel, onView }) {
  const handleUpdate = () => {
    const errors = validateUser(editData, true);
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join("\n"));
      return;
    }
    onUpdate();
  };

  return (
    <div className="list-card">
      <div className="list-card-header">
        <span className="col-id">ID</span>
        <span className="col-name">Name</span>
        <span className="col-actions">Actions</span>
      </div>
      {teachers.length === 0 && <p className="empty">No teachers found</p>}
      {teachers.map((teacher) => (
        <div className="list-item" key={teacher._id}>
          {editId === teacher._id ? (
            <div className="edit-form">
              <div className="edit-fields">
                <label>Name</label>
                <input value={editData?.name || ""} onChange={(e) => setEditData({ ...editData, name: e.target.value })} placeholder="Name" />
                <label>Email</label>
                <input value={editData?.email || ""} onChange={(e) => setEditData({ ...editData, email: e.target.value })} placeholder="Email" />
                <label>Phone</label>
                <input value={editData?.phone || ""} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} placeholder="Phone" />
                <label>Employee ID</label>
                <input value={editData?.teacherId || ""} onChange={(e) => setEditData({ ...editData, teacherId: e.target.value })} placeholder="Employee ID" />
                <label>Subject</label>
                <input value={editData?.subject || ""} onChange={(e) => setEditData({ ...editData, subject: e.target.value })} placeholder="Subject" />
              </div>
              <div className="edit-actions">
                <button className="primary-btn" onClick={handleUpdate}>Save</button>
                <button className="cancel-btn" onClick={onCancel}>Discard</button>
              </div>
            </div>
          ) : (
            <>
              <span className="user-id">{teacher.teacherId || (teacher._id ? teacher._id.toString().slice(-6).toUpperCase() : "")}</span>
              <div className="item-info">
                <strong>{teacher.name}</strong>
              </div>
              <div className="item-actions">
                <button className="view-btn" onClick={() => onView && onView(teacher)}>View</button>
                <button className="edit-btn" onClick={() => onEdit(teacher)}>Edit</button>
                <button className="delete-btn" onClick={() => onDelete(teacher._id)}>Delete</button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default TeacherList;
