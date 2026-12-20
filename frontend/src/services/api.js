import axios from 'axios';

export const TOKEN_KEY = 'orbit_token';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired or invalid token while logged in sends the user back to login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('orbit:unauthorized'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => e.response?.data?.message || (e.request ? 'Cannot reach the server. Check your connection and try again.' : e.message);

const get = (url, params) => api.get(url, { params }).then((r) => r.data);

export const authApi = {
  signup: (body) => api.post('/auth/signup', body).then((r) => r.data),
  login: (body) => api.post('/auth/login', body).then((r) => r.data),
  me: () => get('/auth/me'),
};

export const postsApi = {
  list: (page) => get('/posts', { page }),
  one: (id) => get(`/posts/${id}`),
  create: (form) => api.post('/posts', form).then((r) => r.data),
  like: (id) => api.put(`/posts/${id}/like`).then((r) => r.data),
  comment: (id, text) => api.post(`/posts/${id}/comment`, { text }).then((r) => r.data),
  remove: (id) => api.delete(`/posts/${id}`).then((r) => r.data),
};

export const discoverApi = {
  posts: (q, page) => get('/discover/posts', { q, page }),
  users: (q) => get('/discover/users', { q }),
};

export const communityApi = {
  overview: (page) => get('/community', { page }),
  ranked: (kind) => get(kind === 'liked' ? '/community/most-liked' : '/community/most-commented'),
};

export const usersApi = {
  get: (id, page) => get(`/users/${id}`, { page }),
  update: (form) => api.put('/users/profile', form).then((r) => r.data),
};
