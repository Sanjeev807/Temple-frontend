import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Button, Chip, Divider, Grid, InputAdornment, MenuItem, Paper,
  Stack, TextField, Typography
} from '@mui/material';
import {
  AccessTime, CalendarMonth, CheckCircle, Email, Info, KeyboardArrowRight,
  QrCode, Star, VolunteerActivism
} from '@mui/icons-material';
import templeApi from '../api/templeApi';
import Card from '../components/Card';
import CalendarPicker from '../components/CalendarPicker';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import QRCodePanel from '../components/QRCodePanel';
import StatusPill from '../components/StatusPill';
import { useToast } from '../context/ToastContext';

const TIME_SLOTS = [
  '07:00 AM - 08:00 AM',
  '08:00 AM - 09:00 AM',
  '09:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '05:00 PM - 06:00 PM',
  '06:00 PM - 07:00 PM',
];

const BookingsPage = ({ t, user, isAuthenticated, onLoginOpen, initialSevaId, onBookingHandled }) => {
  const { showToast } = useToast();
  const [sevas, setSevas] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
  const [selectedSeva, setSelectedSeva] = useState(initialSevaId || '');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [latestBooking, setLatestBooking] = useState(null);

  useEffect(() => {
    Promise.all([
      templeApi.sevas.list(),
      isAuthenticated ? templeApi.bookings.list() : Promise.resolve({ bookings: [] })
    ])
      .then(([sevaRes, bookingRes]) => {
        setSevas(sevaRes.sevas || []);
        setBookings(bookingRes.bookings || []);
      })
      .catch(() => {
        setSevas([]);
        setBookings([]);
      })
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  useEffect(() => {
    if (initialSevaId) {
      setSelectedSeva(initialSevaId);
    }
  }, [initialSevaId]);

  const selectedSevaDetails = useMemo(() => sevas.find((item) => item._id === selectedSeva), [sevas, selectedSeva]);

  const submitBooking = async () => {
    try {
      const result = await templeApi.bookings.create({
        sevaId: selectedSeva,
        date: selectedDate,
        timeSlot,
        emailNotifications
      });
      const booking = result.booking;
      setLatestBooking(booking);
      setBookings((current) => [booking, ...current]);
      setConfirmOpen(false);
      showToast('Booking request submitted successfully', 'success');
      if (onBookingHandled) onBookingHandled();
    } catch (error) {
      showToast(error.message || 'Booking failed', 'error');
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
          <Chip label="Devotee Bookings" sx={{ bgcolor: 'rgba(212,175,55,0.2)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.4)', width: 'fit-content', fontWeight: 700 }} />
          <Typography variant="h3" fontWeight={900} sx={{ color: 'white' }}>{t('bookings.title')}</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.85)', maxWidth: 600 }}>{t('bookings.subtitle')}</Typography>
        </Stack>
      </Box>

      {!isAuthenticated ? (
        <EmptyState
          title="Sign In to Book a Seva"
          description="Access the secure online reservation portal. Book slots, generate gate entry QR codes, and receive email confirmations."
          action={<Button variant="contained" size="large" onClick={onLoginOpen} sx={{ px: 4, py: 1.25 }}>{t('common.login')}</Button>}
        />
      ) : (
        <Grid container spacing={4}>
          {/* Reservation Panel */}
          <Grid item xs={12} lg={7}>
            <Stack spacing={4}>
              {/* Date selection */}
              <Stack spacing={1.5}>
                <Typography variant="h6" fontWeight={800}>1. Select Booking Date</Typography>
                <CalendarPicker value={selectedDate} onChange={setSelectedDate} />
              </Stack>

              {/* Seva selection */}
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight={800}>2. Select Sacred Seva</Typography>
                <Grid container spacing={2}>
                  {sevas.map((seva) => {
                    const active = selectedSeva === seva._id;
                    return (
                      <Grid item xs={12} sm={6} key={seva._id}>
                        <Paper
                          onClick={() => setSelectedSeva(seva._id)}
                          sx={{
                            p: 2.5,
                            borderRadius: 3,
                            border: '2px solid',
                            borderColor: active ? 'primary.main' : 'divider',
                            bgcolor: active ? 'rgba(212,175,55,0.06)' : 'background.paper',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': { borderColor: 'primary.light', bgcolor: 'rgba(212,175,55,0.03)' },
                          }}
                        >
                          <Stack spacing={1}>
                            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                              <Typography fontWeight={800} sx={{ color: active ? 'primary.main' : 'text.primary' }}>{seva.name}</Typography>
                              <Chip label={`₹${seva.price}`} size="small" color={active ? 'primary' : 'default'} sx={{ fontWeight: 800 }} />
                            </Stack>
                            <Typography variant="caption" color="text.secondary" sx={{ lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {seva.description}
                            </Typography>
                          </Stack>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Stack>

              {/* Time slot selection */}
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight={800}>3. Select Auspicious Time Slot</Typography>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                  {TIME_SLOTS.map((slot) => {
                    const active = timeSlot === slot;
                    return (
                      <Chip
                        key={slot}
                        label={slot}
                        onClick={() => setTimeSlot(slot)}
                        icon={<AccessTime sx={{ fontSize: '16px !important' }} />}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          bgcolor: active ? 'primary.main' : 'background.paper',
                          color: active ? 'primary.contrastText' : 'text.secondary',
                          border: '1px solid',
                          borderColor: active ? 'primary.main' : 'divider',
                          '&:hover': { bgcolor: active ? 'primary.main' : 'action.hover' },
                        }}
                      />
                    );
                  })}
                </Box>
              </Stack>

              {/* Submission panel */}
              <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <input
                      type="checkbox"
                      id="notify-email"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      style={{ width: 18, height: 18, cursor: 'pointer' }}
                    />
                    <Typography component="label" htmlFor="notify-email" variant="body2" color="text.secondary" sx={{ cursor: 'pointer' }}>
                      Send instant confirmation and gate entry pass to my registered email: <strong>{user?.email}</strong>
                    </Typography>
                  </Stack>
                  <Button
                    variant="contained"
                    size="large"
                    disabled={!selectedSeva || !selectedDate}
                    onClick={() => setConfirmOpen(true)}
                    sx={{ py: 1.5, fontWeight: 800, borderRadius: 3 }}
                  >
                    Confirm Booking Request
                  </Button>
                </Stack>
              </Paper>
            </Stack>
          </Grid>

          {/* Booking Summary & QR Code */}
          <Grid item xs={12} lg={5}>
            <Stack spacing={4} sx={{ position: 'sticky', top: 24 }}>
              {/* Dynamic Live Summary */}
              <Card title="Selected Schedule" subtitle="Real-time summary">
                <Stack spacing={2} divider={<Divider />}>
                  <SummaryRow label="Devotee Name" value={user?.name || 'Guest'} />
                  <SummaryRow label="Selected Date" value={new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
                  <SummaryRow label="Time Slot" value={timeSlot} />
                  <SummaryRow label="Sacred Seva" value={selectedSevaDetails?.name || 'No seva selected'} />
                  <SummaryRow label="Seva Charges" value={selectedSevaDetails ? `₹${selectedSevaDetails.price}` : '—'} highlight={Boolean(selectedSevaDetails)} />
                </Stack>
              </Card>

              {/* Latest active booking card (QR Code) */}
              {latestBooking ? (
                <QRCodePanel
                  title="Auspicious Ticket QR"
                  subtitle="Verify entry pass at the temple reception desk."
                  qrCodeUrl={latestBooking.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${latestBooking.confirmationCode}`}
                  onDownload={() => window.open(latestBooking.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${latestBooking.confirmationCode}`, '_blank')}
                />
              ) : (
                <Paper sx={{ p: 4, borderRadius: 3, border: '1px dashed', borderColor: 'divider', textAlign: 'center', bgcolor: 'rgba(212,175,55,0.02)' }}>
                  <QrCode sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="subtitle1" fontWeight={700} mb={0.5}>Access Gate QR Code</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Your QR ticket will appear here once booking is confirmed. Scan it at the temple entrance for quick entry.
                  </Typography>
                </Paper>
              )}
            </Stack>
          </Grid>
        </Grid>
      )}

      {/* Booking History Table */}
      {isAuthenticated && (
        <Card title={t('bookings.recentBookings')} subtitle="View your reservation calendar and approval status">
          {bookings.length ? (
            <Stack spacing={2}>
              {bookings.map((booking) => (
                <Paper
                  key={booking._id}
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    borderColor: 'divider',
                    transition: 'border-color 0.2s',
                    '&:hover': { borderColor: 'primary.light' },
                  }}
                >
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                      <Stack spacing={0.5}>
                        <Typography variant="subtitle1" fontWeight={800}>{booking.sevaId?.name || 'Seva'}</Typography>
                        <Stack direction="row" spacing={1.5} alignItems="center" color="text.secondary">
                          <CalendarMonth sx={{ fontSize: 16 }} />
                          <Typography variant="body2">{new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Typography>
                          <AccessTime sx={{ fontSize: 16 }} />
                          <Typography variant="body2">{booking.timeSlot}</Typography>
                        </Stack>
                      </Stack>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="body2" color="text.secondary">Confirmation</Typography>
                      <Typography fontWeight={700} sx={{ fontFamily: 'monospace', letterSpacing: 0.5 }}>{booking.confirmationCode}</Typography>
                    </Grid>
                    <Grid item xs={6} sm={3} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                      <StatusPill tone={booking.status === 'approved' ? 'success' : booking.status === 'rejected' ? 'error' : 'warning'}>
                        {booking.status}
                      </StatusPill>
                    </Grid>
                  </Grid>
                </Paper>
              ))}
            </Stack>
          ) : (
            <EmptyState title="No Bookings Yet" description="Your reservation list is empty. Choose a date and seva above to make your first booking." />
          )}
        </Card>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={t('bookings.confirmation')}
        description="Please review your reservation schedule details below. Once submitted, your slot will be locked and sent to priests for processing."
        details={[
          { label: 'Selected Date', value: new Date(selectedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
          { label: 'Time Slot', value: timeSlot },
          { label: 'Sacred Seva', value: selectedSevaDetails?.name || '' },
          { label: 'Seva Cost', value: selectedSevaDetails ? `₹${selectedSevaDetails.price}` : '' },
        ]}
        confirmLabel={t('bookings.confirmBooking')}
        onClose={() => setConfirmOpen(false)}
        onConfirm={submitBooking}
      />
    </Stack>
  );
};

const SummaryRow = ({ label, value, highlight }) => (
  <Stack direction="row" justifyContent="space-between" spacing={2} py={0.5}>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography variant="body2" fontWeight={700} sx={{ color: highlight ? 'primary.main' : 'text.primary' }}>{value}</Typography>
  </Stack>
);

export default BookingsPage;
