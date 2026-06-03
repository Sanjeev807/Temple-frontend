import React from 'react';
import { Paper, Stack, Typography } from '@mui/material';

const EmptyState = ({ title, description, action }) => (
  <Paper elevation={0} sx={{ p: 3, border: '1px dashed', borderColor: 'divider', textAlign: 'center' }}>
    <Stack spacing={1.5} alignItems="center">
      <Typography variant="h6">{title}</Typography>
      <Typography color="text.secondary">{description}</Typography>
      {action ? action : null}
    </Stack>
  </Paper>
);

export default EmptyState;
