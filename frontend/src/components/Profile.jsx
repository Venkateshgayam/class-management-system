function Profile({ student }) {
  if (!student) return <p>Loading...</p>;

  return (
    <div className="profile-card">
      <h2>My Profile</h2>
      <p><strong>Name:</strong> {student.name}</p>
      <p><strong>Email:</strong> {student.email}</p>
      <p><strong>Phone:</strong> {student.phone}</p>
      <p><strong>Address:</strong> {student.address}</p>
      <p><strong>Grade:</strong> {student.grade}</p>
    </div>
  );
}

export default Profile;