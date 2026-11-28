export const appConfig = {
  // Uses VITE_API_BASE_URL if available, otherwise falls back dynamically to current hostname on port 5000
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:5000/api`,
  authStorageKey: 'finflow_jwt_token',
  userStorageKey: 'finflow_user_data'
};
