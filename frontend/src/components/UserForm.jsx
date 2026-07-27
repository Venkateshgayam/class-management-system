import { validateUser } from "../utils/validation";

function UserForm({ formData, setFormData, editId, onSubmit }) {
  const handleSubmit = () => {
    const errors = validateUser(formData, !!editId);
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join("\n"));
      return;
    }
    onSubmit();
  };

  const roleLabel = formData.role === "teacher" ? "Teacher" : "Student";

  return (
    <div className={`form-card form-role-${formData.role}`}>
      <h2>{editId ? `Edit ${roleLabel}` : `Create ${roleLabel}`}</h2>

      <input
        placeholder="Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      <input
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />
      <input
        type="password"
        placeholder="Password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
      />
      <input
        placeholder="Phone"
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
      />

      {formData.role === "teacher" && (
        <>
          <input
            placeholder="Employee ID (required)"
            value={formData.teacherId || ""}
            onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
            required
          />
          <input
            placeholder="Subject"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          />
        </>
      )}

      {formData.role === "student" && (
        <>
          <input
            placeholder="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <input
           placeholder="Roll Number"
           value={formData.rollNumber || ""}
           onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
/>
          {editId && (
            <input
              placeholder="Marks"
              type="number"
              value={formData.marks || ""}
              onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
            />
          )}
          <input
            placeholder="Class"
            value={formData.className || ""}
            onChange={(e) => setFormData({ ...formData, className: e.target.value })}
          />
        </>
      )}

      <button className="primary-btn" onClick={handleSubmit}>
        {editId ? "Update" : "Create"}
      </button>
    </div>
  );
}

export default UserForm;