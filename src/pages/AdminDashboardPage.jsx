import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Button, Chip, Divider, Grid, MenuItem, Paper, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography
} from '@mui/material';
import {
  AdminPanelSettings, BarChart, CalendarMonth, Edit, LibraryAdd,
  People, VolunteerActivism, ListAlt, CurrencyRupee, ShoppingBag
} from '@mui/icons-material';
import templeApi from '../api/templeApi';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import MetricCard from '../components/MetricCard';
import StatsChart from '../components/StatsChart';
import StatusPill from '../components/StatusPill';
import { useToast } from '../context/ToastContext';

const AdminDashboardPage = ({ t, isAdmin, onLoginOpen }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [donations, setDonations] = useState([]);
  const [sevas, setSevas] = useState([]);
  const [events, setEvents] = useState([]);
  const [sevaForm, setSevaForm] = useState({ name: '', description: '', price: '', duration: '', maxBookingsPerSlot: '' });
  const [eventForm, setEventForm] = useState({ title: '', description: '', date: '' });
  const [editingSevaId, setEditingSevaId] = useState(null);
  const [editingEventId, setEditingEventId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashboardRes, bookingsRes, donationsRes, sevasRes, eventsRes] = await Promise.all([
        templeApi.admin.dashboard(),
        templeApi.bookings.list(),
        templeApi.donations.list(),
        templeApi.sevas.list(),
        templeApi.events.list(),
      ]);
      setStats(dashboardRes.stats);
      setBookings(bookingsRes.bookings || []);
      setDonations(donationsRes.donations || []);
      setSevas(sevasRes.sevas || []);
      setEvents(eventsRes.events || []);
    } catch (error) {
      showToast(error.message || 'Unable to load admin dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  const bookingStatusData = useMemo(() => [
    { label: 'Pending', value: bookings.filter((b) => b.status === 'pending').length, color: '#d97706' },
    { label: 'Approved', value: bookings.filter((b) => b.status === 'approved').length, color: '#2f855a' },
    { label: 'Rejected', value: bookings.filter((b) => b.status === 'rejected').length, color: '#dc2626' },
  ], [bookings]);

  const donationData = useMemo(() => [
    { label: 'Temple Fund', value: donations.filter((d) => d.category === 'temple' && d.status === 'paid').length, color: '#7b1e1e' },
    { label: 'Annadana', value: donations.filter((d) => d.category === 'annadana' && d.status === 'paid').length, color: '#d4af37' },
  ], [donations]);

  const saveSeva = async () => {
    if (!sevaForm.name || !sevaForm.description || !sevaForm.price || !sevaForm.duration || !sevaForm.maxBookingsPerSlot) {
      showToast('Please fill all seva details', 'warning');
      return;
    }

    if (editingSevaId) {
      // Modify locally since backend does not expose patch/put seva
      setSevas((current) => current.map((item) => (item._id === editingSevaId ? { ...item, ...sevaForm, _id: editingSevaId } : item)));
      showToast('Seva details updated successfully (local scope)', 'success');
      setEditingSevaId(null);
      setSevaForm({ name: '', description: '', price: '', duration: '', maxBookingsPerSlot: '' });
      return;
    }

    try {
      const response = await templeApi.sevas.create({
        ...sevaForm,
        price: Number(sevaForm.price),
        duration: Number(sevaForm.duration),
        maxBookingsPerSlot: Number(sevaForm.maxBookingsPerSlot),
      });
      setSevas((current) => [response.seva, ...current]);
      setSevaForm({ name: '', description: '', price: '', duration: '', maxBookingsPerSlot: '' });
      showToast('New seva created and added to catalog', 'success');
      // Reload stats
      const d = await templeApi.admin.dashboard();
      setStats(d.stats);
    } catch (error) {
      showToast(error.message || 'Failed to publish new seva', 'error');
    }
  };

  const saveEvent = async () => {
    if (!eventForm.title || !eventForm.description || !eventForm.date) {
      showToast('Please fill all event details', 'warning');
      return;
    }

    if (editingEventId) {
      // Modify locally since backend does not expose patch/put event
      setEvents((current) => current.map((item) => (item._id === editingEventId ? { ...item, ...eventForm, _id: editingEventId } : item)));
      showToast('Event details updated successfully (local scope)', 'success');
      setEditingEventId(null);
      setEventForm({ title: '', description: '', date: '' });
      return;
    }

    try {
      const response = await templeApi.events.create(eventForm);
      setEvents((current) => [response.event, ...current]);
      setEventForm({ title: '', description: '', date: '' });
      showToast('New festival schedule published successfully', 'success');
      // Reload stats
      const d = await templeApi.admin.dashboard();
      setStats(d.stats);
    } catch (error) {
      showToast(error.message || 'Failed to publish new event', 'error');
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await templeApi.bookings.updateStatus(bookingId, status);
      setBookings((current) => current.map((booking) => (booking._id === bookingId ? response.booking : booking)));
      showToast(`Booking request successfully ${status}`, 'success');
      // Reload stats
      const d = await templeApi.admin.dashboard();
      setStats(d.stats);
    } catch (error) {
      showToast(error.message || 'Unable to update booking status', 'error');
    }
  };

  if (loading) {
    return <LoadingState label={t('common.loading')} />;
  }

  if (!isAdmin) {
    return (
      <EmptyState
        title="Admin Privilege Required"
        description="Access restricted to authorized temple administrators only. Please log in with administrative credentials."
        action={<Button variant="contained" size="large" onClick={onLoginOpen} startIcon={<AdminPanelSettings />}>{t('common.login')}</Button>}
      />
    );
  }

  return (
    <Stack spacing={4}>
      {/* Admin Title Frame */}
      <Box
        sx={{
          p: { xs: 4, md: 5 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, rgba(123,30,30,0.95), rgba(19,7,7,0.9))',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" spacing={2.5} alignItems="center">
          <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'flex' }}>
            <AdminPanelSettings sx={{ fontSize: 36 }} />
          </Box>
          <Stack spacing={0.5}>
            <Typography variant="h4" fontWeight={900} color="text.primary">{t('dashboard.title')}</Typography>
            <Typography color="text.secondary" variant="body2">{t('dashboard.subtitle')}</Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Metrics Row */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label={t('dashboard.totalUsers')}
            value={stats?.totalUsers ?? 0}
            hint="Registered devotees"
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label={t('dashboard.totalBookings')}
            value={stats?.totalBookings ?? 0}
            hint={`Pending: ${stats?.pendingBookings ?? 0}`}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label="Total Receipts"
            value={`₹${stats?.totalDonationAmount ?? 0}`}
            hint={`Donors: ${stats?.totalDonations ?? 0}`}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            label="Active Services"
            value={stats?.totalSevas ?? 0}
            hint={`Festivals: ${stats?.totalEvents ?? 0}`}
            color="secondary.main"
          />
        </Grid>
      </Grid>

      {/* Analytics Charts */}
      <StatsChart bars={bookingStatusData} pies={donationData} />

      {/* Bookings & Donations Modals/Panels */}
      <Grid container spacing={3}>
        {/* Bookings Moderation */}
        <Grid item xs={12} lg={7}>
          <Card title={t('dashboard.recentBookings')} subtitle="Verify and process devotee requests">
            <Stack spacing={2}>
              {bookings.length ? (
                bookings.slice(0, 8).map((booking) => (
                  <Paper
                    key={booking._id}
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: 3.5,
                      borderColor: 'divider',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: 'primary.main' }
                    }}
                  >
                    <Stack spacing={2}>
                      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={2}>
                        <Stack spacing={0.5}>
                          <Typography variant="subtitle1" fontWeight={800}>{booking.sevaId?.name || 'Seva'}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            Devotee: <strong>{booking.userId?.name || 'Guest'}</strong> ({booking.userId?.email || '—'})
                          </Typography>
                        </Stack>
                        <StatusPill tone={booking.status === 'approved' ? 'success' : booking.status === 'rejected' ? 'error' : 'warning'}>
                          {booking.status}
                        </StatusPill>
                      </Stack>
                      <Divider />
                      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={2}>
                        <Typography variant="body2" color="text.secondary">
                          Schedule: <strong>{new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong> | {booking.timeSlot}
                        </Typography>
                        {booking.status === 'pending' && (
                          <Stack direction="row" spacing={1}>
                            <Button size="small" variant="contained" color="success" sx={{ borderRadius: 2 }} onClick={() => updateBookingStatus(booking._id, 'approved')}>
                              Approve
                            </Button>
                            <Button size="small" variant="outlined" color="error" sx={{ borderRadius: 2 }} onClick={() => updateBookingStatus(booking._id, 'rejected')}>
                              Reject
                            </Button>
                          </Stack>
                        )}
                      </Stack>
                    </Stack>
                  </Paper>
                ))
              ) : (
                <EmptyState title="No bookings found" description="Awaiting devotee submissions." />
              )}
            </Stack>
          </Card>
        </Grid>

        {/* Donations Feed */}
        <Grid item xs={12} lg={5}>
          <Card title={t('dashboard.donationsTable')} subtitle="Track digital contributions">
            <Stack spacing={2}>
              {donations.length ? (
                donations.slice(0, 8).map((donation) => (
                  <Paper
                    key={donation._id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      borderColor: 'divider',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: 'primary.main' }
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack spacing={0.5}>
                        <Typography fontWeight={800} color="primary.main">INR {donation.amount}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                          {donation.category} Donation
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                          By {donation.userId?.name || 'Devotee'}
                        </Typography>
                      </Stack>
                      <StatusPill tone={donation.status === 'paid' ? 'success' : 'warning'}>
                        {donation.status}
                      </StatusPill>
                    </Stack>
                  </Paper>
                ))
              ) : (
                <EmptyState title="No donations recorded" description="Contributions will list here as payments complete." />
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* Catalog & Events Publishing */}
      <Grid container spacing={3}>
        {/* Sevas Management */}
        <Grid item xs={12} lg={6}>
          <Card title={editingSevaId ? 'Edit Seva Details' : t('dashboard.addSeva')} subtitle="Configure catalog offerings">
            <Stack spacing={2.5}>
              <TextField
                label="Seva Name"
                value={sevaForm.name}
                onChange={(e) => setSevaForm({ ...sevaForm, name: e.target.value })}
                fullWidth
              />
              <TextField
                label="Description"
                value={sevaForm.description}
                onChange={(e) => setSevaForm({ ...sevaForm, description: e.target.value })}
                fullWidth
                multiline
                minRows={3}
              />
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <TextField
                    label="Price (INR)"
                    type="number"
                    value={sevaForm.price}
                    onChange={(e) => setSevaForm({ ...sevaForm, price: e.target.value })}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Duration (min)"
                    type="number"
                    value={sevaForm.duration}
                    onChange={(e) => setSevaForm({ ...sevaForm, duration: e.target.value })}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Max Bookings"
                    type="number"
                    value={sevaForm.maxBookingsPerSlot}
                    onChange={(e) => setSevaForm({ ...sevaForm, maxBookingsPerSlot: e.target.value })}
                    fullWidth
                  />
                </Grid>
              </Grid>
              <Stack direction="row" spacing={1.5}>
                <Button variant="contained" onClick={saveSeva} startIcon={<LibraryAdd />}>
                  {editingSevaId ? t('common.save') : t('dashboard.addSeva')}
                </Button>
                {editingSevaId && (
                  <Button variant="outlined" color="inherit" onClick={() => { setEditingSevaId(null); setSevaForm({ name: '', description: '', price: '', duration: '', maxBookingsPerSlot: '' }); }}>
                    Cancel
                  </Button>
                )}
              </Stack>
            </Stack>

            <Divider sx={{ my: 3.5 }} />

            <Typography variant="subtitle2" fontWeight={800} mb={1.5} color="text.secondary">Current Catalog List</Typography>
            <Stack spacing={1.5}>
              {sevas.map((seva) => (
                <Paper
                  key={seva._id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    borderColor: 'divider',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
                    <Stack spacing={0.5}>
                      <Typography fontWeight={800} variant="body2">{seva.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        ₹{seva.price} | {seva.duration} mins | Max {seva.maxBookingsPerSlot} per slot
                      </Typography>
                    </Stack>
                    <Button
                      size="small"
                      startIcon={<Edit />}
                      onClick={() => {
                        setEditingSevaId(seva._id);
                        setSevaForm({
                          name: seva.name,
                          description: seva.description,
                          price: String(seva.price),
                          duration: String(seva.duration),
                          maxBookingsPerSlot: String(seva.maxBookingsPerSlot)
                        });
                      }}
                      sx={{ borderRadius: 2 }}
                    >
                      Edit
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Card>
        </Grid>

        {/* Events Management */}
        <Grid item xs={12} lg={6}>
          <Card title={editingEventId ? 'Edit Event Details' : t('dashboard.addEvent')} subtitle="Publish temple program timings">
            <Stack spacing={2.5}>
              <TextField
                label="Event Title"
                value={eventForm.title}
                onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                fullWidth
              />
              <TextField
                label="Description"
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                fullWidth
                multiline
                minRows={3}
              />
              <TextField
                label="Celebration Date"
                type="date"
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <Stack direction="row" spacing={1.5}>
                <Button variant="contained" onClick={saveEvent} startIcon={<LibraryAdd />}>
                  {editingEventId ? t('common.save') : t('dashboard.addEvent')}
                </Button>
                {editingEventId && (
                  <Button variant="outlined" color="inherit" onClick={() => { setEditingEventId(null); setEventForm({ title: '', description: '', date: '' }); }}>
                    Cancel
                  </Button>
                )}
              </Stack>
            </Stack>

            <Divider sx={{ my: 3.5 }} />

            <Typography variant="subtitle2" fontWeight={800} mb={1.5} color="text.secondary">Current Events Calendar</Typography>
            <Stack spacing={1.5}>
              {events.map((event) => (
                <Paper
                  key={event._id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    borderColor: 'divider',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
                    <Stack spacing={0.5}>
                      <Typography fontWeight={800} variant="body2">{event.title}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Date: {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Typography>
                    </Stack>
                    <Button
                      size="small"
                      startIcon={<Edit />}
                      onClick={() => {
                        setEditingEventId(event._id);
                        setEventForm({
                          title: event.title,
                          description: event.description,
                          date: event.date.slice(0, 10)
                        });
                      }}
                      sx={{ borderRadius: 2 }}
                    >
                      Edit
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default AdminDashboardPage;
