import React, { useEffect, useRef, useState } from 'react';
import {
  Accordion, AccordionDetails, AccordionSummary, Box, Button,
  Chip, Container, Divider, Grid, IconButton, Paper, Stack, Typography
} from '@mui/material';
import {
  ArrowForward, AutoAwesome, CalendarMonth, CheckCircle, ExpandMore,
  Favorite, LocalFlorist, Phone, Email, LocationOn, Star,
  VolunteerActivism
} from '@mui/icons-material';
import templeApi from '../api/templeApi';

const SEVA_IMAGES = {
  'Archana': '/seva_archana.png',
  'Abhisheka': '/seva_abhisheka.png',
  'Sahasranama': 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80',
  'Deepa Aradhana': 'https://images.unsplash.com/photo-1504198458649-3128b932f49e?w=600&q=80',
  'Annadana Seva': '/seva_annadana.png',
  'Ganapathi Homa': '/seva_homa.png',
};

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Regular Devotee', text: 'The online booking system has made it so convenient to schedule our family sevas. The QR code check-in is seamless and the priests are wonderful.', rating: 5 },
  { name: 'Rajesh Kumar', role: 'Devotee', text: 'I have been donating through this portal for 2 years now. The transparency and instant receipts give me great confidence. Truly blessed temple service.', rating: 5 },
  { name: 'Lakshmi Devi', role: 'Regular Visitor', text: 'The Abhisheka seva experience here is unmatched. Booking online saved us hours of waiting. The platform is simple, beautiful and very reliable.', rating: 5 },
  { name: 'Suresh Patel', role: 'Devotee', text: 'Excellent management of events and festivals. I always get timely notifications about upcoming celebrations. The temple app is a divine blessing in digital form.', rating: 5 },
];

const FAQS = [
  { q: 'How do I book a seva online?', a: 'Register or log in to your account, go to the Bookings section, select your preferred seva, choose a date and time slot, and confirm. You will receive an email confirmation and a QR code instantly.' },
  { q: 'What payment methods are accepted for donations?', a: 'We use Razorpay secure payment gateway which accepts UPI, credit/debit cards, net banking, and wallets. All transactions are encrypted and secure.' },
  { q: 'Can I cancel or reschedule a booking?', a: 'Please contact the temple office at least 24 hours before your scheduled time. Our team will assist with rescheduling based on availability.' },
  { q: 'How do I get a donation receipt for tax purposes?', a: 'After a successful donation, you can download your official receipt from the Donations section in your account. The receipt is valid for 80G tax exemption claims.' },
  { q: 'Are the sevas performed by qualified priests?', a: 'Yes, all sevas are performed by highly qualified and experienced priests who follow traditional Agama Shastra procedures with complete devotion and accuracy.' },
  { q: 'What are the temple timings?', a: 'Morning: 6:00 AM – 12:00 PM, Evening: 4:00 PM – 8:30 PM. Special timings apply during festivals and auspicious days.' },
];

const useIntersectionAnimation = (threshold = 0.1) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
};

const AnimatedSection = ({ children, delay = 0 }) => {
  const [ref, visible] = useIntersectionAnimation();
  return (
    <Box
      ref={ref}
      sx={{
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(40px)',
      }}
    >
      {children}
    </Box>
  );
};

const StarRating = ({ rating }) => (
  <Stack direction="row" spacing={0.25}>
    {[...Array(rating)].map((_, i) => (
      <Star key={i} sx={{ fontSize: 16, color: '#d4af37' }} />
    ))}
  </Stack>
);

const HomePage = ({ t, onNavigate, onLoginOpen }) => {
  const [events, setEvents] = useState([]);
  const [sevas, setSevas] = useState([]);
  const [expandedFaq, setExpandedFaq] = useState(false);

  useEffect(() => {
    templeApi.events.list().then(d => setEvents(d.events || [])).catch(() => {});
    templeApi.sevas.list().then(d => setSevas(d.sevas || [])).catch(() => {});
  }, []);

  return (
    <Box sx={{ mx: -4, mt: -4 }}>
      {/* HERO SECTION */}
      <Box
        sx={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(/temple_hero.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            filter: 'brightness(0.45)',
            zIndex: 0,
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(19,7,7,0.75) 0%, rgba(123,30,30,0.5) 50%, rgba(212,175,55,0.2) 100%)',
            zIndex: 1,
          },
        }}
      >
        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2, py: { xs: 12, md: 16 } }}>
          <Stack spacing={4} maxWidth={820}>
            <Chip
              icon={<AutoAwesome sx={{ fontSize: '14px !important', color: '#d4af37 !important' }} />}
              label="Sacred Temple Portal — Est. 1952"
              sx={{
                bgcolor: 'rgba(212,175,55,0.15)',
                color: '#d4af37',
                border: '1px solid rgba(212,175,55,0.4)',
                backdropFilter: 'blur(8px)',
                width: 'fit-content',
                fontWeight: 600,
                letterSpacing: 1,
              }}
            />
            <Typography
              variant="h1"
              sx={{
                color: 'white',
                fontSize: { xs: '2.5rem', md: '4.5rem', lg: '5.5rem' },
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                textShadow: '0 4px 32px rgba(0,0,0,0.5)',
              }}
            >
              Where Devotion
              <Box component="span" sx={{ color: '#d4af37', display: 'block' }}>
                Meets Divinity
              </Box>
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: 'rgba(255,255,255,0.88)',
                fontWeight: 400,
                lineHeight: 1.6,
                maxWidth: 680,
                textShadow: '0 2px 8px rgba(0,0,0,0.4)',
              }}
            >
              Book sacred sevas, make divine donations, and participate in holy festivals — all from the comfort of your home.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap">
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForward />}
                onClick={() => onNavigate('bookings')}
                sx={{
                  bgcolor: '#d4af37',
                  color: '#1a0a0a',
                  fontWeight: 800,
                  fontSize: '1rem',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(212,175,55,0.4)',
                  '&:hover': { bgcolor: '#e8c84a', transform: 'translateY(-2px)', boxShadow: '0 12px 40px rgba(212,175,55,0.5)' },
                  transition: 'all 0.3s ease',
                }}
              >
                Book a Seva
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => onNavigate('sevas')}
                sx={{
                  borderColor: 'rgba(255,255,255,0.6)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '1rem',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  backdropFilter: 'blur(8px)',
                  '&:hover': { borderColor: '#d4af37', color: '#d4af37', bgcolor: 'rgba(212,175,55,0.1)' },
                  transition: 'all 0.3s ease',
                }}
              >
                Explore Sevas
              </Button>
              <Button
                variant="text"
                size="large"
                startIcon={<VolunteerActivism />}
                onClick={() => onNavigate('donations')}
                sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600, '&:hover': { color: '#d4af37' } }}
              >
                Donate Now
              </Button>
            </Stack>
            <Stack direction="row" spacing={4} flexWrap="wrap" sx={{ pt: 2 }}>
              {[{v:'10,000+',l:'Devotees Served'},{v:'50+',l:'Sevas Available'},{v:'₹25 Lakhs+',l:'Donations Collected'},{v:'100+',l:'Events Annually'}].map(s=>(
                <Box key={s.l}>
                  <Typography variant="h5" fontWeight={900} sx={{ color: '#d4af37' }}>{s.v}</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{s.l}</Typography>
                </Box>
              ))}
            </Stack>
          </Stack>
        </Container>
        {/* Scroll indicator */}
        <Box sx={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', zIndex: 2, animation: 'bounce 2s infinite' }}>
          <Box sx={{ width: 2, height: 60, background: 'linear-gradient(to bottom, transparent, #d4af37)', mx: 'auto', borderRadius: 99 }} />
        </Box>
      </Box>

      {/* ABOUT TEMPLE SECTION */}
      <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
        <Container maxWidth="xl">
          <AnimatedSection>
            <Grid container spacing={6} alignItems="center">
              <Grid item xs={12} md={6}>
                <Stack spacing={3}>
                  <Chip label="About Our Temple" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', width: 'fit-content', fontWeight: 700 }} />
                  <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 900, lineHeight: 1.2 }}>
                    A Sacred Sanctuary of
                    <Box component="span" sx={{ color: 'primary.main', display: 'block' }}>Peace & Devotion</Box>
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8, fontSize: '1.05rem' }}>
                    Founded in 1952, our temple is a beacon of spiritual heritage and cultural preservation. Nestled in the heart of the city, we welcome devotees of all backgrounds to experience the divine grace of our presiding deity.
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    Our temple follows the ancient Agama Shastra traditions, with daily rituals performed by learned priests. We offer a comprehensive range of sevas, from simple Archana to elaborate Homas, ensuring every devotee can connect with the divine.
                  </Typography>
                  <Stack spacing={2}>
                    {['Authentic Agama Shastra rituals performed daily','Expert priests with decades of tradition','Modern online booking for convenience','Community service through Annadana Seva'].map(f=>(
                      <Stack key={f} direction="row" spacing={1.5} alignItems="center">
                        <CheckCircle sx={{ color: 'primary.main', fontSize: 20 }} />
                        <Typography variant="body2" fontWeight={500}>{f}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                  <Stack direction="row" spacing={2}>
                    <Button variant="contained" onClick={() => onNavigate('sevas')} endIcon={<ArrowForward />}>Explore Sevas</Button>
                    <Button variant="outlined" onClick={() => onNavigate('events')}>View Events</Button>
                  </Stack>
                </Stack>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box sx={{ position: 'relative' }}>
                  <Box
                    component="img"
                    src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=700&q=80"
                    alt="Temple Interior"
                    sx={{ width: '100%', borderRadius: 4, objectFit: 'cover', height: 480, boxShadow: '0 24px 64px rgba(0,0,0,0.25)' }}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&q=80'; }}
                  />
                  <Paper sx={{ position: 'absolute', bottom: 24, left: 24, p: 2.5, borderRadius: 3, bgcolor: 'background.paper', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: 'rgba(212,175,55,0.15)', display: 'grid', placeItems: 'center' }}>
                        <Star sx={{ color: '#d4af37' }} />
                      </Box>
                      <Box>
                        <Typography fontWeight={800} variant="h6">4.9 / 5</Typography>
                        <Typography variant="body2" color="text.secondary">From 2,400+ devotees</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Box>
              </Grid>
            </Grid>
          </AnimatedSection>
        </Container>
      </Box>

      {/* FEATURED SEVAS SECTION */}
      <Box sx={{ py: { xs: 8, md: 12 }, background: 'linear-gradient(135deg, rgba(123,30,30,0.06), rgba(212,175,55,0.08))' }}>
        <Container maxWidth="xl">
          <AnimatedSection>
            <Stack spacing={6}>
              <Box textAlign="center">
                <Chip label="Sacred Services" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', mb: 2, fontWeight: 700 }} />
                <Typography variant="h2" fontWeight={900} mb={1.5}>Featured Sevas</Typography>
                <Typography color="text.secondary" maxWidth={600} mx="auto">Choose from our sacred service catalog and reserve your spiritual experience with qualified priests</Typography>
              </Box>
              <Grid container spacing={3}>
                {sevas.slice(0, 6).map((seva, i) => (
                  <Grid item xs={12} sm={6} lg={4} key={seva._id}>
                    <AnimatedSection delay={i * 100}>
                      <Paper
                        elevation={0}
                        sx={{
                          overflow: 'hidden',
                          borderRadius: 4,
                          border: '1px solid',
                          borderColor: 'divider',
                          height: '100%',
                          transition: 'all 0.3s ease',
                          '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 24px 64px rgba(0,0,0,0.15)', borderColor: 'primary.main' },
                          cursor: 'pointer',
                        }}
                        onClick={() => onNavigate('sevas')}
                      >
                        <Box sx={{ position: 'relative', height: 200, overflow: 'hidden' }}>
                          <Box
                            component="img"
                            src={SEVA_IMAGES[seva.name] || `https://images.unsplash.com/photo-1598549280220-4e7c05e7e0e0?w=600&q=80`}
                            alt={seva.name}
                            sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease', '&:hover': { transform: 'scale(1.05)' } }}
                            onError={e => { e.target.src = `https://images.unsplash.com/photo-1561693532-9ff59b9ab302?w=600&q=80`; }}
                          />
                          <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
                            <Chip label={`₹${seva.price}`} size="small" sx={{ bgcolor: '#d4af37', color: '#1a0a0a', fontWeight: 800 }} />
                          </Box>
                        </Box>
                        <Stack spacing={1.5} sx={{ p: 2.5 }}>
                          <Typography variant="h6" fontWeight={800}>{seva.name}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{seva.description}</Typography>
                          <Stack direction="row" spacing={1} flexWrap="wrap">
                            <Chip label={`${seva.duration} min`} size="small" variant="outlined" />
                            <Chip label={`${seva.maxBookingsPerSlot} per slot`} size="small" variant="outlined" />
                          </Stack>
                          <Button variant="contained" fullWidth endIcon={<ArrowForward />} size="small" sx={{ mt: 1 }}>
                            Book Now
                          </Button>
                        </Stack>
                      </Paper>
                    </AnimatedSection>
                  </Grid>
                ))}
              </Grid>
              <Box textAlign="center">
                <Button variant="outlined" size="large" onClick={() => onNavigate('sevas')} endIcon={<ArrowForward />}>
                  View All Sevas
                </Button>
              </Box>
            </Stack>
          </AnimatedSection>
        </Container>
      </Box>

      {/* UPCOMING EVENTS SECTION */}
      {events.length > 0 && (
        <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
          <Container maxWidth="xl">
            <AnimatedSection>
              <Stack spacing={6}>
                <Box textAlign="center">
                  <Chip label="Temple Calendar" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', mb: 2, fontWeight: 700 }} />
                  <Typography variant="h2" fontWeight={900} mb={1.5}>Upcoming Festivals & Events</Typography>
                  <Typography color="text.secondary" maxWidth={600} mx="auto">Stay connected with the divine calendar of festivals, poojas, and community celebrations</Typography>
                </Box>
                <Grid container spacing={3}>
                  {events.slice(0, 3).map((event, i) => (
                    <Grid item xs={12} md={4} key={event._id}>
                      <AnimatedSection delay={i * 120}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            borderRadius: 4,
                            border: '1px solid',
                            borderColor: 'divider',
                            height: '100%',
                            transition: 'all 0.3s ease',
                            '&:hover': { borderColor: 'primary.main', transform: 'translateY(-4px)', boxShadow: '0 16px 48px rgba(0,0,0,0.12)' },
                          }}
                        >
                          <Stack spacing={2}>
                            <Box
                              sx={{
                                width: 56, height: 56, borderRadius: 2,
                                bgcolor: 'rgba(212,175,55,0.15)',
                                display: 'grid', placeItems: 'center',
                              }}
                            >
                              <CalendarMonth sx={{ color: '#d4af37', fontSize: 28 }} />
                            </Box>
                            <Box>
                              <Typography variant="body2" color="primary.main" fontWeight={700} sx={{ letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.7rem' }}>
                                {new Date(event.date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                              </Typography>
                              <Typography variant="h6" fontWeight={800} mt={0.5}>{event.title}</Typography>
                            </Box>
                            <Typography color="text.secondary" variant="body2" sx={{ lineHeight: 1.7 }}>{event.description}</Typography>
                            <Chip
                              label={new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                              size="small"
                              icon={<CalendarMonth sx={{ fontSize: '14px !important' }} />}
                              sx={{ bgcolor: 'rgba(212,175,55,0.1)', color: 'text.primary', width: 'fit-content' }}
                            />
                          </Stack>
                        </Paper>
                      </AnimatedSection>
                    </Grid>
                  ))}
                </Grid>
                <Box textAlign="center">
                  <Button variant="outlined" size="large" onClick={() => onNavigate('events')} endIcon={<ArrowForward />}>View All Events</Button>
                </Box>
              </Stack>
            </AnimatedSection>
          </Container>
        </Box>
      )}

      {/* DONATION SECTION */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: 'linear-gradient(135deg, #7b1e1e 0%, #2d0a0a 40%, #1a0505 100%)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(212,175,55,0.15), transparent 50%)',
          },
        }}
      >
        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
          <AnimatedSection>
            <Grid container spacing={6} alignItems="center">
              <Grid item xs={12} md={6}>
                <Stack spacing={3}>
                  <Chip label="Make a Difference" sx={{ bgcolor: 'rgba(212,175,55,0.2)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.3)', width: 'fit-content', fontWeight: 700 }} />
                  <Typography variant="h2" sx={{ color: 'white', fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 900, lineHeight: 1.2 }}>
                    Your Donation
                    <Box component="span" sx={{ color: '#d4af37', display: 'block' }}>Feeds the Divine</Box>
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8 }}>
                    Support the temple's sacred activities and our beloved Annadana Seva which feeds thousands of devotees daily. Every contribution, big or small, is a step toward divine grace.
                  </Typography>
                  <Stack spacing={2}>
                    {['All donations qualify for 80G tax exemption','Instant digital receipt via email','Transparent fund utilization reports','Razorpay secure payment gateway'].map(f=>(
                      <Stack key={f} direction="row" spacing={1.5} alignItems="center">
                        <CheckCircle sx={{ color: '#d4af37', fontSize: 18 }} />
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>{f}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Grid>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 4, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <Typography variant="h6" fontWeight={800} sx={{ color: 'white', mb: 3 }}>Choose a Donation Amount</Typography>
                  <Grid container spacing={2} mb={3}>
                    {[101, 251, 501, 1001, 2501, 5001].map(amt => (
                      <Grid item xs={4} key={amt}>
                        <Paper
                          onClick={() => onNavigate('donations')}
                          sx={{
                            p: 1.5, textAlign: 'center', cursor: 'pointer', borderRadius: 2,
                            bgcolor: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)',
                            transition: 'all 0.2s',
                            '&:hover': { bgcolor: 'rgba(212,175,55,0.25)', transform: 'scale(1.05)' },
                          }}
                        >
                          <Typography fontWeight={800} sx={{ color: '#d4af37' }}>₹{amt}</Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    startIcon={<Favorite />}
                    onClick={() => onNavigate('donations')}
                    sx={{ bgcolor: '#d4af37', color: '#1a0a0a', fontWeight: 800, py: 1.5, borderRadius: 3, '&:hover': { bgcolor: '#e8c84a' } }}
                  >
                    Donate with Razorpay
                  </Button>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'block', textAlign: 'center', mt: 1.5 }}>
                    🔒 Secured by Razorpay Payment Gateway
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </AnimatedSection>
        </Container>
      </Box>

      {/* GALLERY SECTION */}
      <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
        <Container maxWidth="xl">
          <AnimatedSection>
            <Stack spacing={6}>
              <Box textAlign="center">
                <Chip label="Temple Gallery" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', mb: 2, fontWeight: 700 }} />
                <Typography variant="h2" fontWeight={900} mb={1.5}>Sacred Moments</Typography>
                <Typography color="text.secondary" maxWidth={600} mx="auto">A glimpse into the divine atmosphere of our temple</Typography>
              </Box>
              <Grid container spacing={2}>
                {[
                  { src: '/seva_abhisheka.png', label: 'Abhisheka Seva', fallback: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&q=80' },
                  { src: '/seva_homa.png', label: 'Sacred Homa', fallback: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=600&q=80' },
                  { src: '/seva_lakshmi.png', label: 'Lakshmi Pooja', fallback: 'https://images.unsplash.com/photo-1598549280220-4e7c05e7e0e0?w=600&q=80' },
                  { src: '/seva_archana.png', label: 'Archana Ritual', fallback: 'https://images.unsplash.com/photo-1561693532-9ff59b9ab302?w=600&q=80' },
                  { src: '/seva_annadana.png', label: 'Annadana Seva', fallback: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80' },
                  { src: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80', label: 'Evening Aarti', fallback: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&q=80' },
                ].map((item, i) => (
                  <Grid item xs={6} md={4} key={i}>
                    <Box
                      sx={{
                        position: 'relative',
                        borderRadius: 3,
                        overflow: 'hidden',
                        height: i === 0 || i === 3 ? 320 : 220,
                        cursor: 'pointer',
                        '&:hover .gallery-overlay': { opacity: 1 },
                        '&:hover img': { transform: 'scale(1.08)' },
                      }}
                    >
                      <Box
                        component="img"
                        src={item.src}
                        alt={item.label}
                        onError={e => { e.target.src = item.fallback; }}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                      />
                      <Box
                        className="gallery-overlay"
                        sx={{
                          position: 'absolute', inset: 0,
                          background: 'linear-gradient(to top, rgba(19,7,7,0.9) 0%, transparent 50%)',
                          opacity: 0, transition: 'opacity 0.3s ease',
                          display: 'flex', alignItems: 'flex-end', p: 2,
                        }}
                      >
                        <Typography fontWeight={700} sx={{ color: 'white' }}>{item.label}</Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </AnimatedSection>
        </Container>
      </Box>

      {/* TESTIMONIALS */}
      <Box sx={{ py: { xs: 8, md: 12 }, background: 'linear-gradient(135deg, rgba(212,175,55,0.06), rgba(123,30,30,0.06))' }}>
        <Container maxWidth="xl">
          <AnimatedSection>
            <Stack spacing={6}>
              <Box textAlign="center">
                <Chip label="Devotee Experiences" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', mb: 2, fontWeight: 700 }} />
                <Typography variant="h2" fontWeight={900} mb={1.5}>What Devotees Say</Typography>
              </Box>
              <Grid container spacing={3}>
                {TESTIMONIALS.map((t, i) => (
                  <Grid item xs={12} sm={6} lg={3} key={i}>
                    <AnimatedSection delay={i * 80}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3, borderRadius: 4,
                          border: '1px solid', borderColor: 'divider', height: '100%',
                          transition: 'all 0.3s ease',
                          '&:hover': { borderColor: 'primary.main', transform: 'translateY(-4px)', boxShadow: '0 16px 48px rgba(0,0,0,0.12)' },
                        }}
                      >
                        <Stack spacing={2}>
                          <StarRating rating={t.rating} />
                          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, fontStyle: 'italic' }}>“{t.text}”</Typography>
                          <Divider />
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: 'rgba(212,175,55,0.2)', display: 'grid', placeItems: 'center', fontWeight: 800, color: 'primary.main' }}>
                              {t.name[0]}
                            </Box>
                            <Box>
                              <Typography variant="body2" fontWeight={800}>{t.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{t.role}</Typography>
                            </Box>
                          </Stack>
                        </Stack>
                      </Paper>
                    </AnimatedSection>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </AnimatedSection>
        </Container>
      </Box>

      {/* FAQ SECTION */}
      <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
        <Container maxWidth="md">
          <AnimatedSection>
            <Stack spacing={6}>
              <Box textAlign="center">
                <Chip label="Help Center" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', mb: 2, fontWeight: 700 }} />
                <Typography variant="h2" fontWeight={900} mb={1.5}>Frequently Asked Questions</Typography>
                <Typography color="text.secondary">Everything you need to know about our temple services</Typography>
              </Box>
              <Stack spacing={1.5}>
                {FAQS.map((faq, i) => (
                  <Accordion
                    key={i}
                    expanded={expandedFaq === i}
                    onChange={(_, exp) => setExpandedFaq(exp ? i : false)}
                    elevation={0}
                    sx={{
                      border: '1px solid',
                      borderColor: expandedFaq === i ? 'primary.main' : 'divider',
                      borderRadius: '12px !important',
                      overflow: 'hidden',
                      transition: 'border-color 0.3s ease',
                      '&:before': { display: 'none' },
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMore />} sx={{ py: 1 }}>
                      <Typography fontWeight={700}>{faq.q}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>{faq.a}</Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Stack>
            </Stack>
          </AnimatedSection>
        </Container>
      </Box>

      {/* CONTACT SECTION */}
      <Box sx={{ py: { xs: 8, md: 12 }, background: 'linear-gradient(135deg, rgba(123,30,30,0.06), rgba(212,175,55,0.08))' }}>
        <Container maxWidth="xl">
          <AnimatedSection>
            <Grid container spacing={6}>
              <Grid item xs={12} md={5}>
                <Stack spacing={3}>
                  <Chip label="Reach Out" sx={{ bgcolor: 'rgba(212,175,55,0.15)', color: 'primary.main', width: 'fit-content', fontWeight: 700 }} />
                  <Typography variant="h2" fontWeight={900} sx={{ fontSize: { xs: '2rem', md: '2.8rem' } }}>Visit Us or Get in Touch</Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>We are here to assist you with bookings, donations, and any questions about our sacred services and upcoming events.</Typography>
                  {[
                    { icon: <LocationOn />, label: 'Temple Road, Sacred Town, Karnataka - 560001' },
                    { icon: <Phone />, label: '+91 98765 43210' },
                    { icon: <Email />, label: 'info@temple.org' },
                  ].map((c, i) => (
                    <Stack key={i} direction="row" spacing={2} alignItems="flex-start">
                      <Box sx={{ width: 44, height: 44, minWidth: 44, borderRadius: 2, bgcolor: 'rgba(212,175,55,0.15)', display: 'grid', placeItems: 'center', color: 'primary.main' }}>
                        {c.icon}
                      </Box>
                      <Typography color="text.secondary" sx={{ pt: 1 }}>{c.label}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Grid>
              <Grid item xs={12} md={7}>
                <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
                  <Stack spacing={3}>
                    <Typography variant="h6" fontWeight={800}>Temple Hours</Typography>
                    <Grid container spacing={2}>
                      {[
                        { day: 'Monday – Friday', time: '6:00 AM – 12:00 PM, 4:00 PM – 8:30 PM' },
                        { day: 'Saturday – Sunday', time: '5:30 AM – 12:30 PM, 3:30 PM – 9:00 PM' },
                        { day: 'Festival Days', time: 'Open all day — special timings apply' },
                        { day: 'Ekadashi / Pradosham', time: 'Extended hours — 5:00 AM – 9:30 PM' },
                      ].map(h => (
                        <Grid item xs={12} sm={6} key={h.day}>
                          <Paper sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(212,175,55,0.06)', border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="body2" fontWeight={800} color="primary.main" mb={0.5}>{h.day}</Typography>
                            <Typography variant="body2" color="text.secondary">{h.time}</Typography>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                    <Divider />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Button variant="contained" fullWidth onClick={() => onNavigate('bookings')} endIcon={<ArrowForward />}>Book a Seva</Button>
                      <Button variant="outlined" fullWidth onClick={() => onNavigate('donations')}>Donate Now</Button>
                    </Stack>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </AnimatedSection>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
