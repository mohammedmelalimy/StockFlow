import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 35000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message;

      if (typeof message === 'string') {
        error.message = message;
      } else if (error.code === 'ECONNABORTED') {
        error.message = 'Request timed out';
      } else if (!error.response && !axios.isCancel(error)) {
        error.message = 'Unable to connect to the server';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
