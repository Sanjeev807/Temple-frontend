import React from 'react';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';

const LoadingState = ({ label = 'Loading...' }) => (
  <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '40vh', py: 6 }}>
    <Stack alignItems="center" spacing={2}>
      <CircularProgress color="secondary" />
      <Typography color="text.secondary">{label}</Typography>
    </Stack>
  </Box>
);

export default LoadingState;
