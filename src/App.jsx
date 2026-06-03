import React, { useEffect, useMemo, useState } from 'react';
import { Box, Container, CssBaseline, ThemeProvider } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UiProvider, useUi } from './context/UiContext';
import { ToastProvider } from './context/ToastContext';
import { createTempleTheme } from './theme/createTempleTheme';
import AppNavbar from './components/AppNavbar';
import AppFooter from './components/AppFooter';
import AuthDialog from './components/AuthDialog';
import LoadingState from './components/LoadingState';
import HomePage from './pages/HomePage';
import SevasPage from './pages/SevasPage';
import BookingsPage from './pages/BookingsPage';
import DonationsPage from './pages/DonationsPage';
import EventsPage from './pages/EventsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const pageFromHash = () => {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '');
  return hash || 'home';
};

const AppFrame = () => {
  const { mode, t, toggleMode, language, toggleLanguage } = useUi();
  const auth = useAuth();
  const theme = useMemo(() => createTempleTheme(mode), [mode]);
  const [page, setPage] = useState(pageFromHash);
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedSevaId, setSelectedSevaId] = useState('');

  useEffect(() => {
    const handler = () => setPage(pageFromHash());
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  useEffect(() => {
    if (window.location.hash.replace('#', '') !== page) {
      window.location.hash = page;
    }
  }, [page]);

  const navigate = (nextPage) => setPage(nextPage);
  const openAuth = () => setAuthOpen(true);
  const closeAuth = () => setAuthOpen(false);

  const renderPage = () => {
    switch (page) {
      case 'sevas':
        return <SevasPage t={t} onBookNow={(seva) => { setSelectedSevaId(seva._id); setPage('bookings'); }} />;
      case 'bookings':
        return <BookingsPage t={t} user={auth.user} isAuthenticated={auth.isAuthenticated} onLoginOpen={openAuth} initialSevaId={selectedSevaId} onBookingHandled={() => setSelectedSevaId('')} />;
      case 'donations':
        return <DonationsPage t={t} user={auth.user} isAuthenticated={auth.isAuthenticated} onLoginOpen={openAuth} />;
      case 'events':
        return <EventsPage t={t} user={auth.user} isAuthenticated={auth.isAuthenticated} onLoginOpen={openAuth} />;
      case 'dashboard':
        return <AdminDashboardPage t={t} isAdmin={auth.user?.role === 'admin'} onLoginOpen={openAuth} />;
      case 'home':
      default:
        return <HomePage t={t} onNavigate={navigate} onLoginOpen={openAuth} />;
    }
  };

  if (!auth.ready) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoadingState label="Restoring your temple session" />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AppNavbar
          t={t}
          page={page}
          onNavigate={navigate}
          isAdmin={auth.user?.role === 'admin'}
          user={auth.user}
          mode={mode}
          onToggleMode={toggleMode}
          language={language}
          onToggleLanguage={toggleLanguage}
          onLoginOpen={openAuth}
          onLogout={auth.logout}
        />
        <Container maxWidth="xl" sx={{ py: 4, flex: 1 }}>
          {renderPage()}
        </Container>
        <AppFooter t={t} />
        <AuthDialog open={authOpen} onClose={closeAuth} onLogin={auth.login} onSignup={auth.signup} t={t} />
      </Box>
    </ThemeProvider>
  );
};

const App = () => (
  <UiProvider>
    <AuthProvider>
      <ToastProvider>
        <AppFrame />
      </ToastProvider>
    </AuthProvider>
  </UiProvider>
);

export default App;