// src/api/api.js
import axios from 'axios';

// All API calls go to our backend running on port 5000
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Before every request, attach the JWT token if the user is logged in
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('lms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
