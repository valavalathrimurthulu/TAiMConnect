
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

        // FormData requests: remove JSON Content-Type.
        // Browser will automatically set multipart/form-data
        // with the required boundary.
        if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
            if (typeof config.headers.delete === 'function') {
                config.headers.delete('Content-Type');
            } else {
                delete config.headers['Content-Type'];
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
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
    create: (data) => API.post('/assignments', data),

    getMyAssignments: () => API.get('/assignments/my'),

    submit: (assignmentId, data) =>
        API.put(`/assignments/${assignmentId}/submit`, data),

    getAll: () => API.get('/assignments'),

    review: (assignmentId, data) =>
        API.put(`/assignments/${assignmentId}/review`, data),
};

export default API;
