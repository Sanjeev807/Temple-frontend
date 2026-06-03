import { API_ENDPOINTS } from './endpoints';

const getApiBaseUrl = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  return 'http://localhost:5000';
};

const API_BASE_URL = getApiBaseUrl();

const storage = {
  getToken() {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem('temple_auth_token');
  },
  setToken(token) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('temple_auth_token', token);
  },
  clearToken() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem('temple_auth_token');
  },
};

const request = async (path, options = {}) => {
  const { headers: customHeaders, ...restOptions } = options;
  const headers = {
    'Content-Type': 'application/json',
    ...(customHeaders || {}),
  };

  const token = storage.getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...restOptions,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = payload && payload.message ? payload.message : 'Request failed';
    throw new Error(message);
  }

  return payload;
};

const templeApi = {
  baseUrl: API_BASE_URL,
  authHeader() {
    const token = storage.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
  auth: {
    signup(data) {
      return request(API_ENDPOINTS.auth.signup, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    login(data) {
      return request(API_ENDPOINTS.auth.login, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    setToken: storage.setToken,
    getToken: storage.getToken,
    clearToken: storage.clearToken,
  },
  sevas: {
    list() {
      return request(API_ENDPOINTS.sevas.list);
    },
    create(data) {
      return request(API_ENDPOINTS.sevas.create, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  },
  bookings: {
    create(data) {
      return request(API_ENDPOINTS.bookings.create, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    list() {
      return request(API_ENDPOINTS.bookings.list);
    },
    updateStatus(bookingId, status) {
      return request(API_ENDPOINTS.bookings.updateStatus(bookingId), {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
  },
  donations: {
    create(data) {
      return request(API_ENDPOINTS.donations.create, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    list() {
      return request(API_ENDPOINTS.donations.list);
    },
    verify(data) {
      return request(API_ENDPOINTS.donations.verify, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    receipt(donationId) {
      return request(API_ENDPOINTS.donations.receipt(donationId));
    },
  },
  events: {
    list() {
      return request(API_ENDPOINTS.events.list);
    },
    create(data) {
      return request(API_ENDPOINTS.events.create, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  },
  admin: {
    dashboard() {
      return request(API_ENDPOINTS.admin.dashboard);
    },
  },
  health() {
    return request('/health');
  },
};

export default templeApi;
export { API_BASE_URL };