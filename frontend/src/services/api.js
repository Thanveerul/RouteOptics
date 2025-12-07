import axios from 'axios';

const API_BASE_URL = '/api';

// Vehicle API
export const vehicleAPI = {
    getAll: () => axios.get(`${API_BASE_URL}/vehicles`),
    getById: (id) => axios.get(`${API_BASE_URL}/vehicles/${id}`),
    create: (data) => axios.post(`${API_BASE_URL}/vehicles`, data),
    update: (id, data) => axios.put(`${API_BASE_URL}/vehicles/${id}`, data),
    delete: (id) => axios.delete(`${API_BASE_URL}/vehicles/${id}`)
};

// Driver API
export const driverAPI = {
    getAll: () => axios.get(`${API_BASE_URL}/drivers`),
    getById: (id) => axios.get(`${API_BASE_URL}/drivers/${id}`),
    create: (data) => axios.post(`${API_BASE_URL}/drivers`, data),
    update: (id, data) => axios.put(`${API_BASE_URL}/drivers/${id}`, data),
    delete: (id) => axios.delete(`${API_BASE_URL}/drivers/${id}`)
};
