import React, { useEffect, useState } from 'react';
import {
  Box, Button, Chip, Divider, Grid, IconButton, InputAdornment, Paper,
  Stack, TextField, Typography
} from '@mui/material';
import {
  Favorite, LocalFlorist, FileDownload, Star, CheckCircle, Info,
  VolunteerActivism, ReceiptLong, LocalDining, AccountBalanceWallet
} from '@mui/icons-material';
import templeApi from '../api/templeApi';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import StatusPill from '../components/StatusPill';
import { useToast } from '../context/ToastContext';

const PRESET_AMOUNTS = [101, 251, 501, 1001, 2501, 5001];

const loadRazorpayScript = () => new Promise((resolve) => {
  if (window.Razorpay) {
    resolve(true);
    return;
  }
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_default_key';

const DonationsPage = ({ t, user, isAuthenticated, onLoginOpen }) => {
  const { showToast } = useToast();
  const [amount, setAmount] = useState('501');
  const [category, setCategory] = useState('temple');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [loading, setLoading] = useState(true);
  const [donations, setDonations] = useState([]);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    templeApi.donations.list()
      .then((data) => setDonations(data.donations || []))
      .catch(() => setDonations([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const downloadReceipt = async (donationId) => {
    try {
      const receiptData = await templeApi.donations.receipt(donationId);
      const blob = new Blob([JSON.stringify(receiptData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt-${donationId.slice(-6).toUpperCase()}.json`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('Receipt download started', 'success');
    } catch {
      showToast('Failed to download receipt', 'error');
    }
  };

  const startRazorpayCheckout = async () => {
    if (!amount || Number(amount) <= 0) {
      showToast('Please enter a valid donation amount', 'warning');
      return;
    }

    const ready = await loadRazorpayScript();
    if (!ready) {
      showToast('Unable to load payment gateway', 'error');
      return;
    }

    try {
      const createResponse = await templeApi.donations.create({
        amount: Number(amount),
        category,
        emailNotifications
      });
      const { donation, razorpayOrder } = createResponse;

      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Temple Sacred Services',
        description: `${category === 'temple' ? 'Temple Development' : 'Annadana Feeding Seva'} Donation`,
        order_id: razorpayOrder.id,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#7b1e1e' },
        handler: async (response) => {
          try {
            const verifyResponse = await templeApi.donations.verify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            setReceipt(verifyResponse.donation);
            setDonations((current) => [verifyResponse.donation, ...current]);
            showToast('Thank you! Donation payment successful.', 'success');
          } catch (err) {
            showToast(err.message || 'Payment verification failed', 'error');
          }
        },
        modal: {
          ondismiss: () => {
            showToast('Donation payment cancelled', 'info');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      showToast(error.message || 'Donation creation failed', 'error');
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
          <Chip label="Divine Giving" sx={{ bgcolor: 'rgba(212,175,55,0.2)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.4)', width: 'fit-content', fontWeight: 700 }} />
          <Typography variant="h3" fontWeight={900} sx={{ color: 'white' }}>{t('donations.title')}</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.85)', maxWidth: 600 }}>{t('donations.subtitle')}</Typography>
        </Stack>
      </Box>

      {!isAuthenticated ? (
        <EmptyState
          title="Sign In to Donate"
          description="Contribute safely to temple activities or feed devotees. Download official receipts under Section 80G tax exemptions instantly."
          action={<Button variant="contained" size="large" onClick={onLoginOpen} sx={{ px: 4, py: 1.25 }}>{t('common.login')}</Button>}
        />
      ) : (
        <Grid container spacing={4}>
          {/* Donation Form */}
          <Grid item xs={12} lg={6}>
            <Card title="Make a Donation" subtitle="Support our temple initiatives">
              <Stack spacing={3.5}>
                {/* Category Selection Cards */}
                <Stack spacing={1.5}>
                  <Typography variant="body2" fontWeight={700} color="text.secondary">Select Donation Scheme</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Paper
                        onClick={() => setCategory('temple')}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          border: '2px solid',
                          borderColor: category === 'temple' ? 'primary.main' : 'divider',
                          bgcolor: category === 'temple' ? 'rgba(123,30,30,0.03)' : 'background.paper',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.2s',
                          '&:hover': { borderColor: 'primary.light' }
                        }}
                      >
                        <VolunteerActivism color={category === 'temple' ? 'primary' : 'disabled'} sx={{ fontSize: 32, mb: 1 }} />
                        <Typography fontWeight={800}>{t('donations.temple')}</Typography>
                        <Typography variant="caption" color="text.secondary">Development & Puja</Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6}>
                      <Paper
                        onClick={() => setCategory('annadana')}
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          border: '2px solid',
                          borderColor: category === 'annadana' ? 'primary.main' : 'divider',
                          bgcolor: category === 'annadana' ? 'rgba(123,30,30,0.03)' : 'background.paper',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.2s',
                          '&:hover': { borderColor: 'primary.light' }
                        }}
                      >
                        <LocalDining color={category === 'annadana' ? 'primary' : 'disabled'} sx={{ fontSize: 32, mb: 1 }} />
                        <Typography fontWeight={800}>{t('donations.annadana')}</Typography>
                        <Typography variant="caption" color="text.secondary">Feed Devotees Daily</Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                </Stack>

                {/* Preset Amount Chips */}
                <Stack spacing={1.5}>
                  <Typography variant="body2" fontWeight={700} color="text.secondary">Choose Preset Contribution</Typography>
                  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                    {PRESET_AMOUNTS.map((amt) => (
                      <Chip
                        key={amt}
                        label={`₹${amt}`}
                        onClick={() => setAmount(String(amt))}
                        variant={amount === String(amt) ? 'filled' : 'outlined'}
                        color={amount === String(amt) ? 'primary' : 'default'}
                        sx={{
                          fontWeight: 800,
                          px: 1.5,
                          py: 2.25,
                          borderRadius: 2.5,
                          cursor: 'pointer',
                          fontSize: '0.95rem'
                        }}
                      />
                    ))}
                  </Box>
                </Stack>

                {/* Custom Amount Input */}
                <TextField
                  label="Or Enter Custom Amount (INR)"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                  fullWidth
                />

                {/* Notifications & Submit */}
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <input
                      type="checkbox"
                      id="notify-donation-email"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      style={{ width: 18, height: 18, cursor: 'pointer' }}
                    />
                    <Typography component="label" htmlFor="notify-donation-email" variant="body2" color="text.secondary" sx={{ cursor: 'pointer' }}>
                      Email me the tax-deductible donation receipt immediately.
                    </Typography>
                  </Stack>

                  <Button
                    variant="contained"
                    size="large"
                    onClick={startRazorpayCheckout}
                    sx={{ py: 1.5, fontWeight: 800, borderRadius: 3 }}
                  >
                    {t('donations.payNow')}
                  </Button>
                </Stack>
              </Stack>
            </Card>
          </Grid>

          {/* Receipt Panel */}
          <Grid item xs={12} lg={6}>
            <Stack spacing={4}>
              {/* Receipt Summary Card */}
              <Card title="Latest Contribution Receipt" subtitle="Successful transaction details">
                {receipt ? (
                  <Stack spacing={2.5}>
                    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, borderStyle: 'dashed', bgcolor: 'rgba(212,175,55,0.02)' }}>
                      <Stack spacing={1.5}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Receipt ID</Typography>
                          <Typography variant="body2" fontWeight={800} sx={{ fontFamily: 'monospace' }}>
                            RCPT-{receipt._id.slice(-8).toUpperCase()}
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Amount Paid</Typography>
                          <Typography variant="body2" fontWeight={800} color="primary">₹{receipt.amount}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Giving Scheme</Typography>
                          <Typography variant="body2" fontWeight={800} sx={{ textTransform: 'capitalize' }}>{receipt.category}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Payment Order</Typography>
                          <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{receipt.paymentId}</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">Verification</Typography>
                          <StatusPill tone="success">{receipt.status}</StatusPill>
                        </Stack>
                      </Stack>
                    </Paper>
                    <Button
                      variant="outlined"
                      size="large"
                      startIcon={<FileDownload />}
                      onClick={() => downloadReceipt(receipt._id)}
                      sx={{ borderRadius: 3 }}
                    >
                      {t('donations.receipt')}
                    </Button>
                  </Stack>
                ) : (
                  <EmptyState
                    title="No Receipts Available"
                    description="When a donation completes successfully, your receipt metadata will appear here for instant download."
                  />
                )}
              </Card>

              {/* Tax Details Note */}
              <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Stack direction="row" spacing={2} alignItems="flex-start">
                  <Info color="primary" sx={{ mt: 0.25 }} />
                  <Stack spacing={0.5}>
                    <Typography fontWeight={700} variant="body2">Section 80G Tax Deductions</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                      All online contributions to the Temple Development Fund qualify for tax relief under Section 80G of the Income Tax Act. Receipts are generated automatically upon successful payment.
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      )}

      {/* History Grid */}
      {isAuthenticated && (
        <Card title="Donation History" subtitle="Your past digital contributions and secure receipts">
          {donations.length ? (
            <Stack spacing={2}>
              {donations.map((donation) => (
                <Paper
                  key={donation._id}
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
                    <Grid item xs={12} sm={4}>
                      <Typography variant="subtitle1" fontWeight={800} color="primary.main">
                        ₹{donation.amount}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {donation.category} Donation
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Date Received</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {new Date(donation.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={4} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                      <Stack direction="row" spacing={1.5} alignItems="center" justifyContent={{ xs: 'flex-start', sm: 'flex-end' }}>
                        <StatusPill tone={donation.status === 'paid' ? 'success' : 'warning'}>
                          {donation.status}
                        </StatusPill>
                        {donation.status === 'paid' && (
                          <IconButton
                            color="primary"
                            onClick={() => downloadReceipt(donation._id)}
                            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
                          >
                            <ReceiptLong fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                    </Grid>
                  </Grid>
                </Paper>
              ))}
            </Stack>
          ) : (
            <EmptyState title="No Past Contributions" description="You have not made any donations through this account yet." />
          )}
        </Card>
      )}
    </Stack>
  );
};

export default DonationsPage;
