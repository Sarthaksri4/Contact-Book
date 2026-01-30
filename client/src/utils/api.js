import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8800/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies
});

// Add request interceptor to include access token
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          }, { withCredentials: true });

          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);

          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (email, password) =>
    apiClient.post('/auth/register', { email, password }),
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
  logout: () =>
    apiClient.post('/auth/logout'),
  refresh: (refreshToken) =>
    apiClient.post('/auth/refresh', { refreshToken }),
};

// Task APIs
export const taskAPI = {
  getTasks: (page = 1, limit = 10, status = null, search = null) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (status) params.append('status', status);
    if (search) params.append('search', search);
    return apiClient.get(`/tasks?${params.toString()}`);
  },
  getTask: (id) => apiClient.get(`/tasks/${id}`),
  createTask: (title, description, status = 'PENDING') =>
    apiClient.post('/tasks', { title, description, status }),
  updateTask: (id, data) =>
    apiClient.patch(`/tasks/${id}`, data),
  deleteTask: (id) =>
    apiClient.delete(`/tasks/${id}`),
  toggleTask: (id) =>
    apiClient.patch(`/tasks/${id}/toggle`),
};

export default apiClient;
