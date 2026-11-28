import axios from 'axios';
import { appConfig } from '../config/app.config';

const api = axios.create({
  baseURL: appConfig.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(appConfig.authStorageKey);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem(appConfig.authStorageKey);
      localStorage.removeItem(appConfig.userStorageKey);
    }
    return Promise.reject(error);
  }
);

export default api;
