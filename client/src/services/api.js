import axios from 'axios';

// Create a pre-configured axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // Crucial for receiving/sending HTTP-Only cookies
});

// Response interceptor to format errors and handle authorization expirations
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Standardize error formats
    let message = 'An unexpected error occurred. Please try again.';
    
    if (error.response) {
      // Server responded with a code out of 2xx range
      message = error.response.data?.message || message;
    } else if (error.request) {
      // Request was made but no response was received
      message = 'Could not connect to the server. Please check your internet connection.';
    }

    const customError = new Error(message);
    customError.status = error.response?.status || 500;
    customError.data = error.response?.data || null;

    return Promise.reject(customError);
  }
);

export default api;
