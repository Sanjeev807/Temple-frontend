import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Button, Chip, Grid, InputAdornment, Paper, Stack, TextField, Typography
} from '@mui/material';
import {
  AccessTime, ArrowForward, CheckCircle, Groups, Search
} from '@mui/icons-material';
import templeApi from '../api/templeApi';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const SEVA_IMAGES = {
  'Archana': '/seva_archana.png',
  'Abhisheka': '/seva_abhisheka.png',
  'Sahasranama': 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80',
  'Deepa Aradhana': 'https://images.unsplash.com/photo-1504198458649-3128b932f49e?w=600&q=80',
  'Annadana Seva': '/seva_annadana.png',
  'Ganapathi Homa': '/seva_homa.png',
};

const SEVA_BENEFITS = {
  'Archana': ['Personal blessings & prayers', 'Sacred flower offerings', 'Prasadam distribution'],
  'Abhisheka': ['Divine purification ritual', 'Sacred substances used', 'Mantra chanting throughout'],
  'Sahasranama': ['1000 names recitation', 'Deep spiritual vibrations', 'Blessings for peace'],
  'Deepa Aradhana': ['Divine light worship', 'Evening lamp ceremony', 'Devotional songs'],
  'Annadana Seva': ['Community meal service', 'Sacred food blessing', 'Merit for charity'],
  'Ganapathi Homa': ['Obstacle removal ritual', 'Sacred fire ceremony', 'Prosperity blessings'],
};

const SevasPage = ({ t, onBookNow }) => {
  const [sevas, setSevas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    templeApi.sevas.list()
      .then(d => setSevas(d.sevas || []))
      .catch(() => setSevas([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...sevas];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'duration') list.sort((a, b) => a.duration - b.duration);
    return list;
  }, [sevas, search, sortBy]);

  if (loading) return <LoadingState label={t('common.loading')} />;

  return (
    <Stack spacing={4}>
      {/* Header */}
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
            backgroundImage: 'url(/seva_archana.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.15,
          },
        }}
      >
        <Stack spacing={2} sx={{ position: 'relative' }}>
          <Chip label="Sacred Services" sx={{ bgcolor: 'rgba(212,175,55,0.2)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.4)', width: 'fit-content', fontWeight: 700 }} />
          <Typography variant="h3" fontWeight={900} sx={{ color: 'white' }}>{t('sevas.title')}</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.85)', maxWidth: 600 }}>{t('sevas.subtitle')}</Typography>
        </Stack>
      </Box>

      {/* Filters */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
        <TextField
          placeholder="Search sevas..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          size="small"
          InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
          sx={{ minWidth: 240 }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {[['default','All Sevas'],['price-asc','Price: Low'],['price-desc','Price: High'],['duration','Shortest']].map(([val,lbl])=>(
            <Chip
              key={val}
              label={lbl}
              onClick={() => setSortBy(val)}
              variant={sortBy === val ? 'filled' : 'outlined'}
              color={sortBy === val ? 'primary' : 'default'}
              sx={{ cursor: 'pointer', fontWeight: 600 }}
            />
          ))}
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
          {filtered.length} seva{filtered.length !== 1 ? 's' : ''} found
        </Typography>
      </Stack>

      {/* Seva Grid */}
      {filtered.length === 0 ? (
        <EmptyState title="No sevas found" description="Try adjusting your search or filter." />
      ) : (
        <Grid container spacing={3}>
          {filtered.map(seva => (
            <Grid item xs={12} sm={6} lg={4} key={seva._id}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: '1px solid',
                  borderColor: 'divider',
                  overflow: 'hidden',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 20px 56px rgba(0,0,0,0.15)', borderColor: 'primary.main' },
                }}
              >
                {/* Image */}
                <Box sx={{ position: 'relative', height: 220, overflow: 'hidden', flexShrink: 0 }}>
                  <Box
                    component="img"
                    src={SEVA_IMAGES[seva.name] || 'https://images.unsplash.com/photo-1561693532-9ff59b9ab302?w=600&q=80'}
                    alt={seva.name}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1561693532-9ff59b9ab302?w=600&q=80'; }}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease', '&:hover': { transform: 'scale(1.06)' } }}
                  />
                  <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
                    <Chip
                      label={`₹${seva.price}`}
                      sx={{ bgcolor: '#d4af37', color: '#1a0a0a', fontWeight: 900, fontSize: '0.95rem', height: 32 }}
                    />
                  </Box>
                  <Box
                    sx={{
                      position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)',
                    }}
                  />
                </Box>

                {/* Content */}
                <Stack spacing={2} sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Box>
                    <Typography variant="h6" fontWeight={800} mb={0.5}>{seva.name}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{seva.description}</Typography>
                  </Box>

                  {/* Stats row */}
                  <Stack direction="row" spacing={2}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">{seva.duration} min</Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Groups sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">{seva.maxBookingsPerSlot}/slot</Typography>
                    </Stack>
                  </Stack>

                  {/* Benefits */}
                  {(SEVA_BENEFITS[seva.name] || []).length > 0 && (
                    <Stack spacing={0.75}>
                      {(SEVA_BENEFITS[seva.name] || []).map(b => (
                        <Stack key={b} direction="row" spacing={1} alignItems="center">
                          <CheckCircle sx={{ fontSize: 14, color: 'success.main' }} />
                          <Typography variant="caption" color="text.secondary">{b}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}

                  <Box sx={{ flex: 1 }} />

                  <Button
                    variant="contained"
                    fullWidth
                    endIcon={<ArrowForward />}
                    onClick={() => onBookNow(seva)}
                    sx={{
                      fontWeight: 800,
                      py: 1.25,
                      borderRadius: 2.5,
                      background: 'linear-gradient(135deg, #7b1e1e, #d4af37)',
                      '&:hover': { background: 'linear-gradient(135deg, #9b2828, #e8c84a)', transform: 'translateY(-1px)' },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {t('sevas.bookNow')}
                  </Button>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
};

export default SevasPage;
