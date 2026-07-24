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

  return (
    <div className="form-card">
      <h2>{editId ? "Edit User" : "Create User"}</h2>

      <select
        value={formData.role}
        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
      >
        <option value="teacher">Teacher</option>
        <option value="student">Student</option>
      </select>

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
        <input
          placeholder="Subject"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
        />
      )}

      {formData.role === "student" && (
        <>
          <input
            placeholder="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <input
            placeholder="Grade"
            value={formData.grade}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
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