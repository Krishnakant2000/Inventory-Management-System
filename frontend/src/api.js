import axios from 'axios';

// This will automatically switch between localhost (development) 
// and your live URL (production) later on.
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;