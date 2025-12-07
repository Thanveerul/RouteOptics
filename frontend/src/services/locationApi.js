import axios from 'axios';

const API_BASE_URL = '/api/locations';

// Location API
export const locationAPI = {
    // Update driver location (for driver app)
    updateLocation: (data) => axios.post(`${API_BASE_URL}/driver/location`, data),

    // Get latest location for a specific driver
    getDriverLocation: (driverId) => axios.get(`${API_BASE_URL}/driver/${driverId}/location`),

    // Get location history for a driver
    getDriverHistory: (driverId, startTime, endTime) => {
        const params = {};
        if (startTime) params.start_time = startTime;
        if (endTime) params.end_time = endTime;
        return axios.get(`${API_BASE_URL}/driver/${driverId}/history`, { params });
    },

    // Get all active driver locations
    getActiveLocations: () => axios.get(`${API_BASE_URL}/active`)
};
