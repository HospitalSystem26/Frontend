import axios from 'axios';

/**
 * Shared axios instance for the Doctor, Laboratory, and Pharmacy services.
 * Each service has its own base URL (see apiRoutes.ts), so `baseURL` is
 * left empty here and every request uses a fully-qualified URL.
 */
const axiosInstance = axios.create({
  baseURL: '',
  timeout: 10000,
});

// Attach the bearer token (written by the auth flow to localStorage) to every request.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// A 401 means the token is missing/expired/invalid — clear session and bounce to login.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
