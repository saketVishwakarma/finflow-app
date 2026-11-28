export const appConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:5000/api`,
  authStorageKey: 'finflow_jwt_token',
  userStorageKey: 'finflow_user_data'
};
