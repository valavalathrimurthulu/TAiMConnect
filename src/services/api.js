
import axios from 'axios';

// Backend API Base URL
const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Automatically attach JWT token
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle API responses and errors
API.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error(
            'API Error:',
            error.response?.data?.message || error.message
        );

        return Promise.reject(error);
    }
);

// Assignment APIs
export const assignmentAPI = {
    // Admin: Create assignment
    create: (data) => API.post('/assignments', data),

    // Student: Get own assignments
    getMyAssignments: () => API.get('/assignments/my'),

    // Student: Submit assignment
    submit: (assignmentId, data) =>
        API.put(`/assignments/${assignmentId}/submit`, data),

    // Admin: Get all assignments
    getAll: () => API.get('/assignments'),

    // Admin: Approve or reject assignment
    review: (assignmentId, data) =>
        API.put(`/assignments/${assignmentId}/review`, data),
};

export default API;
