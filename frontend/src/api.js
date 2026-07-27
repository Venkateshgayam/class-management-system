import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/auth`
  : "http://localhost:5000/api/auth";

const API = axios.create({ baseURL });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
/*
Without Axios instance:
We have to write the complete URL every time.

axios.post("http://localhost:5000/api/auth/login", data);


Using Axios instance:
The base URL is already configured in api.js.

API.post("/login", data);
API.get("/students");
API.post("/create-teacher", teacherData);

This avoids repeating the backend URL.
*/