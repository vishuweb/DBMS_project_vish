import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Enable sending cookies for Sanctum SPA authentication
  withCredentials: true,
});

// Automatically attach auth token from localStorage (if present)
api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  } catch { /* ignore */ }
  return config;
});

// Redirect to login on 401 only for authenticated requests — not for failed POST /auth/login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const url = String(error.config?.url ?? '');
      const isLoginAttempt = url.includes('/auth/login');
      const isAuthCheck = url.includes('/auth/user');
      if (!isLoginAttempt && !isAuthCheck) {
        localStorage.removeItem('user');
        // Clear the auth indicator cookie
        document.cookie = 'auth_indicator=; path=/; max-age=0; SameSite=Lax';
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;