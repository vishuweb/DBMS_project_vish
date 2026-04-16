// lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // Crucial for Laravel Sanctum/Auth
});

export const sendForgotPasswordOtp = (email: string) => {
  return api.post('/auth/forgot-password/send-otp', { email });
};

export default api;