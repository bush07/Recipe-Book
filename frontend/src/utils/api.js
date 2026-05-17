import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Restore session on page reload
const sessionId = localStorage.getItem('sessionId');
if (sessionId) {
  api.defaults.headers.common['x-session-id'] = sessionId;
}

export default api;
