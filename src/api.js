
import axios from "axios";
import { getToken } from "./auth";

const API = axios.create({
  baseURL: "https://taimconnect-backend.onrender.com/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;
