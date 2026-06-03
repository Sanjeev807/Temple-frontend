export const API_ENDPOINTS = {
  health: '/health',
  auth: {
    signup: '/api/auth/signup',
    login: '/api/auth/login',
  },
  sevas: {
    list: '/api/sevas',
    create: '/api/sevas',
  },
  bookings: {
    list: '/api/bookings',
    create: '/api/bookings',
    updateStatus: (bookingId) => `/api/bookings/${bookingId}/status`,
  },
  donations: {
    list: '/api/donations',
    create: '/api/donations',
    verify: '/api/donations/verify',
    receipt: (donationId) => `/api/donations/${donationId}/receipt`,
  },
  events: {
    list: '/api/events',
    create: '/api/events',
  },
  admin: {
    dashboard: '/api/admin/dashboard',
  },
};