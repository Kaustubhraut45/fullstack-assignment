import axios from 'axios';
const API = axios.create({ baseURL: 'http://localhost:4000/api' });

API.interceptors.request.use((config) => {
  const t = localStorage.getItem('token');
  // Skip adding token header for signup or login API calls
  if (t && !config.url.includes('/signup') && !config.url.includes('/login')) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});


export default API;
