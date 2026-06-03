import React, { useEffect, useState } from 'react';
import {
  Box, Button, Chip, Divider, Grid, Paper, Stack, TextField, Typography
} from '@mui/material';
import {
  CalendarMonth, Add, AccessTime, LocationOn, Celebration, PhotoLibrary
} from '@mui/icons-material';
import templeApi from '../api/templeApi';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import { useToast } from '../context/ToastContext';

const GALLERY_ITEMS = [
  { title: 'Morning Darshan & Aarti', desc: 'Devotees offering prayers during dawn.', image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80' },
  { title: 'Ratha Yatra Procession', desc: 'Annual temple chariot celebration.', image: 'https://images.unsplash.com/photo-1561693532-9ff59b9ab302?w=600&q=80' },
  { title: 'Karthika Deepam Lights', desc: 'Illumination of the temple courtyard.', image: 'https://images.unsplash.com/photo-1504198458649-3128b932f49e?w=600&q=80' },
  { title: 'Annadana Community Kitchen', desc: 'Volunteers serving sacred meals to hundreds.', image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&q=80' },
];

const EventsPage = ({ t, user, isAuthenticated, onLoginOpen }) => {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', description: '', date: '' });

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    templeApi.events.list()
      .then((data) => setEvents(data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const addEvent = async () => {
    if (!form.title || !form.description || !form.date) {
      showToast('All event fields are required', 'warning');
      return;
    }

    try {
      const response = await templeApi.events.create(form);
      setEvents((current) => [response.event, ...current]);
      setForm({ title: '', description: '', date: '' });
      showToast('Event added successfully to the public calendar', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to add event', 'error');
    }
  };

  if (loading) {
    return <LoadingState label={t('common.loading')} />;
  }

  return (
    <Stack spacing={4}>
      {/* Header Banner */}
      <Box
        sx={{
          p: { xs: 4, md: 6 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, rgba(123,30,30,0.9), rgba(212,175,55,0.7))',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(/temple_hero.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.12,
          },
        }}
      >
        <Stack spacing={2} sx={{ position: 'relative' }}>
          <Chip label="Spiritual Calendar" sx={{ bgcolor: 'rgba(212,175,55,0.2)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.4)', width: 'fit-content', fontWeight: 700 }} />
          <Typography variant="h3" fontWeight={900} sx={{ color: 'white' }}>{t('events.title')}</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.85)', maxWidth: 600 }}>{t('events.subtitle')}</Typography>
        </Stack>
      </Box>

      {/* Main Grid */}
      <Grid container spacing={4}>
        {/* Events List */}
        <Grid item xs={12} lg={7}>
          <Card title="Upcoming Celebrations" subtitle="Festivals and programs">
            {events.length ? (
              <Stack spacing={2.5}>
                {events.map((event) => (
                  <Paper
                    key={event._id}
                    variant="outlined"
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      borderColor: 'divider',
                      transition: 'all 0.25s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 24px rgba(123,30,30,0.06)'
                      }
                    }}
                  >
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1.5}>
                        <Typography variant="h6" fontWeight={800}>{event.title}</Typography>
                        <Chip
                          icon={<CalendarMonth sx={{ fontSize: '14px !important', color: 'primary.main !important' }} />}
                          label={new Date(event.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(212,175,55,0.1)',
                            color: 'primary.main',
                            fontWeight: 700,
                            border: '1px solid rgba(212,175,55,0.2)'
                          }}
                        />
                      </Stack>
                      <Typography color="text.secondary" variant="body2" sx={{ lineHeight: 1.7 }}>
                        {event.description}
                      </Typography>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            ) : (
              <EmptyState title="No Scheduled Events" description="Currently there are no special festivals or programs announced. Please check back later." />
            )}
          </Card>
        </Grid>

        {/* Publish/Admin Column */}
        <Grid item xs={12} lg={5}>
          {isAdmin && isAuthenticated ? (
            <Card title={t('events.addEvent')} subtitle="Publish a new festival or observance">
              <Stack spacing={2.5}>
                <TextField
                  label="Festival Title"
                  placeholder="e.g. Maha Shivaratri Seva"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  fullWidth
                />
                <TextField
                  label="Description"
                  placeholder="Describe the festival, timings, and custom guidelines for devotees..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  fullWidth
                  multiline
                  minRows={4}
                />
                <TextField
                  label="Celebration Date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <Button
                  variant="contained"
                  size="large"
                  onClick={addEvent}
                  startIcon={<Add />}
                  sx={{ py: 1.5, fontWeight: 800, borderRadius: 3 }}
                >
                  {t('events.addEvent')}
                </Button>
              </Stack>
            </Card>
          ) : (
            <Paper sx={{ p: 4, borderRadius: 3, border: '1px dashed', borderColor: 'divider', bgcolor: 'rgba(123,30,30,0.01)', textAlign: 'center' }}>
              <Celebration sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
              <Typography variant="subtitle1" fontWeight={700} mb={0.5}>Publishing Services</Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Authorized temple priests and admin accounts can list upcoming festivals, daily rituals, and community announcements on this board.
              </Typography>
              {!isAuthenticated && (
                <Button variant="outlined" onClick={onLoginOpen} sx={{ borderRadius: 2.5 }}>
                  {t('common.login')}
                </Button>
              )}
            </Paper>
          )}
        </Grid>
      </Grid>

      {/* Gallery Section */}
      <Card title={t('events.gallery')} subtitle="Glimpses of auspicious gatherings and ceremonies">
        <Grid container spacing={3}>
          {GALLERY_ITEMS.map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item.title}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 3.5,
                  overflow: 'hidden',
                  border: '1px solid',
                  borderColor: 'divider',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.1)',
                    borderColor: 'primary.main'
                  }
                }}
              >
                <Box sx={{ height: 160, overflow: 'hidden', relative: true }}>
                  <Box
                    component="img"
                    src={item.image}
                    alt={item.title}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s', '&:hover': { transform: 'scale(1.05)' } }}
                  />
                </Box>
                <Stack spacing={1} sx={{ p: 2, flex: 1 }}>
                  <Typography variant="body2" fontWeight={800}>{item.title}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                    {item.desc}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Card>
    </Stack>
  );
};

export default EventsPage;
