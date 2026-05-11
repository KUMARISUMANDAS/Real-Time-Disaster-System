import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Stats
export const fetchStats = () => api.get('/stats/overview').then(res => res.data);

// Disasters
export const fetchDisasters = (params = {}) => api.get('/disasters', { params }).then(res => res.data);
export const fetchDisaster = (id) => api.get(`/disasters/${id}`).then(res => res.data);

// Alerts
export const fetchAlerts = (params = {}) => api.get('/alerts', { params }).then(res => res.data);
export const fetchUnreadCount = () => api.get('/alerts/unread-count').then(res => res.data);
export const markAlertRead = (id) => api.patch(`/alerts/${id}/read`).then(res => res.data);
export const markAllAlertsRead = () => api.patch('/alerts/mark-all-read').then(res => res.data);

export default api;
