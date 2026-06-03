import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';

const StatsChart = ({ bars = [], pies = [] }) => {
  const barMax = Math.max(...bars.map((item) => item.value), 1);
  const pieTotal = Math.max(pies.reduce((sum, item) => sum + item.value, 0), 1);
  const pieGradient = pies.length
    ? `conic-gradient(${pies
        .map((item, index) => {
          const start = pies.slice(0, index).reduce((sum, prev) => sum + (prev.value / pieTotal) * 360, 0);
          const end = start + (item.value / pieTotal) * 360;
          return `${item.color || '#d4af37'} ${start}deg ${end}deg`;
        })
        .join(',')})`
    : 'conic-gradient(#d4af37 0deg 360deg)';

  return (
    <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
      <Paper elevation={0} sx={{ p: 2.5, flex: 1, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>Bookings Overview</Typography>
        <Stack spacing={1.5}>
          {bars.map((item) => (
            <Box key={item.label}>
              <Stack direction="row" justifyContent="space-between" mb={0.5}>
                <Typography variant="body2">{item.label}</Typography>
                <Typography variant="body2" color="text.secondary">{item.value}</Typography>
              </Stack>
              <Box sx={{ height: 12, borderRadius: 999, bgcolor: 'action.hover', overflow: 'hidden' }}>
                <Box sx={{ width: `${(item.value / barMax) * 100}%`, height: '100%', bgcolor: item.color || 'primary.main' }} />
              </Box>
            </Box>
          ))}
        </Stack>
      </Paper>
      <Paper elevation={0} sx={{ p: 2.5, width: { xs: '100%', md: 320 }, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>Donations Mix</Typography>
        <Stack spacing={2} alignItems="center">
          <Box sx={{ position: 'relative', width: 180, height: 180, borderRadius: '50%', background: pieGradient, boxShadow: 'inset 0 0 0 20px rgba(255,255,255,0.06)' }}>
            <Box sx={{ position: 'absolute', inset: 40, borderRadius: '50%', bgcolor: 'background.paper', display: 'grid', placeItems: 'center' }}>
              <Typography variant="h6">{pieTotal}</Typography>
            </Box>
          </Box>
          <Stack spacing={1} width="100%">
            {pies.map((item) => (
              <Stack key={item.label} direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: item.color || 'primary.main' }} />
                  <Typography variant="body2">{item.label}</Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary">{item.value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default StatsChart;
