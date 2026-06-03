import React from 'react';
import { Paper, Stack, Typography } from '@mui/material';

const MetricCard = ({ label, value, hint, color = 'primary.main' }) => {
  return (
    <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={1}>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="h4" sx={{ color, fontWeight: 800 }}>{value}</Typography>
        {hint ? <Typography variant="body2" color="text.secondary">{hint}</Typography> : null}
      </Stack>
    </Paper>
  );
};

export default MetricCard;
