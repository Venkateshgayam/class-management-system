export function validateUser(data, isEdit = false) {
  const errors = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  if (!data.email || !data.email.includes("@")) {
    errors.email = "Email must contain @";
  }

  if (!isEdit || (data.password && data.password.trim() !== "")) {
    if (!data.password || data.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    } else if (!/[A-Za-z]/.test(data.password) || !/[0-9]/.test(data.password) || !/[^A-Za-z0-9]/.test(data.password)) {
      errors.password = "Password must contain letters, numbers, and a symbol";
    }
  }

  if (!data.phone || !/^\d{10}$/.test(data.phone)) {
    errors.phone = "Phone must be exactly 10 digits";
  }

  if (data.role === "teacher" && (!data.subject || !data.subject.trim())) {
    errors.subject = "Subject is required";
  }

  if (data.role === "teacher" && (!data.teacherId || !data.teacherId.trim())) {
    errors.teacherId = "Employee ID is required";
  }

  if (data.role === "student") {
    if (!data.address || !data.address.trim()) {
      errors.address = "Address is required";
    }
    if (!data.rollNumber || !data.rollNumber.trim()) {
      errors.rollNumber = "Roll Number is required";
    }
  }

  return errors;
}

export function validateStudent(data) {
  const errors = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  if (!data.email || !data.email.includes("@")) {
    errors.email = "Email must contain @";
  }

  if (!data.phone || !/^\d{10}$/.test(data.phone)) {
    errors.phone = "Phone must be exactly 10 digits";
  }

  if (!data.address || !data.address.trim()) {
    errors.address = "Address is required";
  }

  if (!data.rollNumber || !data.rollNumber.trim()) {
    errors.rollNumber = "Roll Number is required";
  }

  return errors;
}

export function validateLogin(email, password) {
  const errors = {};
  if (!email || !email.includes("@")) {
    errors.email = "Email must contain @";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}