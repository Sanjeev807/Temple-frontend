import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { ArrowForward, TempleBuddhist } from '@mui/icons-material';

const TempleBanner = ({ title, body, primaryAction, secondaryAction, onPrimary, onSecondary }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: { xs: 3, md: 5 },
        minHeight: { xs: 360, md: 460 },
        color: 'common.white',
        background:
          'linear-gradient(135deg, rgba(123,30,30,0.94), rgba(212,175,55,0.88)), radial-gradient(circle at top right, rgba(255,255,255,0.3), transparent 30%)',
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, opacity: 0.2, backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.55), transparent 20%), radial-gradient(circle at 80% 10%, rgba(255,255,255,0.5), transparent 20%), radial-gradient(circle at 50% 80%, rgba(255,255,255,0.25), transparent 25%)' }} />
      <Stack spacing={3} sx={{ position: 'relative', maxWidth: 780 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <TempleBuddhist />
          <Typography variant="overline" sx={{ letterSpacing: 3 }}>Sacred Temple Portal</Typography>
        </Stack>
        <Typography variant="h2">{title}</Typography>
        <Typography variant="h6" sx={{ maxWidth: 720, fontWeight: 500, opacity: 0.95 }}>{body}</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button variant="contained" color="secondary" size="large" endIcon={<ArrowForward />} onClick={onPrimary} sx={{ bgcolor: 'common.white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}>
            {primaryAction}
          </Button>
          <Button variant="outlined" size="large" onClick={onSecondary} sx={{ borderColor: 'rgba(255,255,255,0.7)', color: 'common.white' }}>
            {secondaryAction}
          </Button>
        </Stack>
      </Stack>
      <Box
        sx={{
          position: 'absolute',
          right: { xs: -40, md: 0 },
          bottom: 0,
          width: { xs: 220, md: 360 },
          height: { xs: 220, md: 360 },
          opacity: 0.3,
          background:
            'radial-gradient(circle at center, rgba(255,255,255,0.8), transparent 35%), linear-gradient(180deg, rgba(255,255,255,0.55), transparent 60%)',
          clipPath: 'polygon(50% 0, 66% 12%, 76% 28%, 86% 40%, 100% 48%, 100% 100%, 0 100%, 0 48%, 14% 40%, 24% 28%, 34% 12%)',
        }}
      />
    </Paper>
  );
};

export default TempleBanner;
