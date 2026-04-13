const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    localStorage.setItem('kazi_token', token);
  } else {
    localStorage.removeItem('kazi_token');
  }
};

export const getStoredToken = () => {
  return localStorage.getItem('kazi_token');
};

const getHeaders = (includeContentType = true) => {
  const headers = {};
  if (includeContentType) headers['Content-Type'] = 'application/json';
  const token = authToken || getStoredToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

const handleResponse = async (res) => {
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { throw new Error('Réponse invalide du serveur'); }
  if (!res.ok) throw new Error(data.detail || data.error || `Erreur ${res.status}`);
  return data;
};

// Auth
export const register = (data) =>
  fetch(`${API_BASE}/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse);

export const login = (email, password) =>
  fetch(`${API_BASE}/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ email, password }) }).then(handleResponse);

export const getMe = () =>
  fetch(`${API_BASE}/auth/me`, { headers: getHeaders() }).then(handleResponse);

export const updateProfile = (data) =>
  fetch(`${API_BASE}/auth/profile`, { method: 'PATCH', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse);

export const changePassword = (currentPassword, newPassword) =>
  fetch(`${API_BASE}/auth/change-password`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ currentPassword, newPassword }) }).then(handleResponse);

// Categories
export const getCategories = () =>
  fetch(`${API_BASE}/categories`, { headers: getHeaders() }).then(handleResponse);

export const createCategory = (data) =>
  fetch(`${API_BASE}/categories`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse);

// Listings
export const getListings = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') query.append(k, v); });
  return fetch(`${API_BASE}/listings?${query}`, { headers: getHeaders() }).then(handleResponse);
};

export const getListing = (id) =>
  fetch(`${API_BASE}/listings/${id}`, { headers: getHeaders() }).then(handleResponse);

export const createListing = (data) =>
  fetch(`${API_BASE}/listings`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse);

export const updateListing = (id, data) =>
  fetch(`${API_BASE}/listings/${id}`, { method: 'PATCH', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse);

export const deleteListing = (id) =>
  fetch(`${API_BASE}/listings/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse);

export const getMyListings = () =>
  fetch(`${API_BASE}/listings/user/my-listings`, { headers: getHeaders() }).then(handleResponse);

export const getUserListings = (userId) =>
  fetch(`${API_BASE}/listings/user/${userId}`, { headers: getHeaders() }).then(handleResponse);

// Messages
export const getConversations = () =>
  fetch(`${API_BASE}/messages/conversations`, { headers: getHeaders() }).then(handleResponse);

export const createConversation = (otherUserId, listingId) =>
  fetch(`${API_BASE}/messages/conversations`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ otherUserId, listingId }) }).then(handleResponse);

export const getMessages = (convId) =>
  fetch(`${API_BASE}/messages/conversations/${convId}/messages`, { headers: getHeaders() }).then(handleResponse);

export const sendMessage = (convId, content) =>
  fetch(`${API_BASE}/messages/conversations/${convId}/messages`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ content }) }).then(handleResponse);

export const markRead = (convId) =>
  fetch(`${API_BASE}/messages/conversations/${convId}/read`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const deleteMessage = (msgId, forEveryone = false) =>
  fetch(`${API_BASE}/messages/${msgId}?for_everyone=${forEveryone}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse);

export const getUnreadCount = () =>
  fetch(`${API_BASE}/messages/unread-count`, { headers: getHeaders() }).then(handleResponse);

export const updateLastSeen = () =>
  fetch(`${API_BASE}/users/last-seen`, { method: 'POST', headers: getHeaders() }).then(handleResponse);

// Users
export const getUser = (id) =>
  fetch(`${API_BASE}/users/${id}`, { headers: getHeaders() }).then(handleResponse);

export const getAllUsers = () =>
  fetch(`${API_BASE}/users`, { headers: getHeaders() }).then(handleResponse);

export const verifyUser = (id) =>
  fetch(`${API_BASE}/users/${id}/verify`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const banUser = (id) =>
  fetch(`${API_BASE}/users/${id}/ban`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const unbanUser = (id) =>
  fetch(`${API_BASE}/users/${id}/unban`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const certifyUser = (id) =>
  fetch(`${API_BASE}/users/${id}/certify`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const deleteUser = (id) =>
  fetch(`${API_BASE}/users/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse);

// Uploads
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  const token = authToken || getStoredToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/uploads/image`, { method: 'POST', headers, body: formData });
  return handleResponse(res);
};

// Reports
export const createReport = (data) =>
  fetch(`${API_BASE}/reports`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse);

// Admin
export const getAdminStats = () =>
  fetch(`${API_BASE}/admin/stats`, { headers: getHeaders() }).then(handleResponse);

export const getAdminListings = () =>
  fetch(`${API_BASE}/admin/listings`, { headers: getHeaders() }).then(handleResponse);

export const adminUpdateListingStatus = (id, status) =>
  fetch(`${API_BASE}/admin/listings/${id}/status?status=${status}`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const featureListing = (id, featured = true) =>
  fetch(`${API_BASE}/admin/listings/${id}/feature?featured=${featured}`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const resolveReport = (id) =>
  fetch(`${API_BASE}/admin/reports/${id}/resolve`, { method: 'PATCH', headers: getHeaders() }).then(handleResponse);

export const seedCategories = () =>
  fetch(`${API_BASE}/admin/seed-categories`, { method: 'POST', headers: getHeaders() }).then(handleResponse);

export const seedAdmin = () =>
  fetch(`${API_BASE}/admin/seed-admin`, { method: 'POST', headers: getHeaders() }).then(handleResponse);
