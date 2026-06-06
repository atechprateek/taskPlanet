import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('tp_token');
      localStorage.removeItem('tp_user');
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

// Auth
export const signup = (data) => api.post('/auth/signup', data);
export const login  = (data) => api.post('/auth/login', data);
export const getMe  = ()     => api.get('/auth/me');

// Posts
export const getFeed       = (sort = 'newest', page = 1) => api.get(`/posts?sort=${sort}&page=${page}`);
export const createPost    = (data) => api.post('/posts', data);
export const toggleLike    = (id)   => api.post(`/posts/${id}/like`);
export const addComment    = (id, text) => api.post(`/posts/${id}/comments`, { text });
export const deleteComment = (postId, commentId) => api.delete(`/posts/${postId}/comments/${commentId}`);

export default api;
