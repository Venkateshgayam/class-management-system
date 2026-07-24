function TeacherList({ teachers, onEdit, onDelete }) {
  return (
    <div className="list-card">
      <h2>All Teachers</h2>
      {teachers.length === 0 && <p className="empty">No teachers found</p>}
      {teachers.map((teacher) => (
        <div className="list-item" key={teacher._id}>
          <div className="item-info">
            <p><strong>{teacher.name}</strong> — {teacher.email}</p>
            <p>Phone: {teacher.phone} | Subject: {teacher.subject}</p>
          </div>
          <div className="item-actions">
            <button className="edit-btn" onClick={() => onEdit(teacher)}>Edit</button>
            <button className="delete-btn" onClick={() => onDelete(teacher._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TeacherList;