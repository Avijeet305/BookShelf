import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  register:        (userData)    => api.post('/auth/register', userData),
  login:           (credentials) => api.post('/auth/login', credentials),
  forgotPassword:  (email)       => api.post('/auth/forgot-password', { email }),
  verifyOTP:       (data)        => api.post('/auth/verify-otp', data),
  // Note: otp is no longer sent here — backend uses otpVerified flag
  resetPassword:   (data)        => api.post('/auth/reset-password', data),
};

export const books = {
  getAll:  ()              => api.get('/books'),
  create:  (bookData)      => api.post('/books', bookData),
  update:  (id, bookData)  => api.put(`/books/${id}`, bookData),
  delete:  (id)            => api.delete(`/books/${id}`),
};

export const admin = {
  getUsers:   () => api.get('/admin/users'),
  getAllBooks: () => api.get('/admin/books'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getHistory: () => api.get('/admin/history'),
};

export default api;
