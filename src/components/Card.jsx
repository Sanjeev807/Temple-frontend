import React from 'react';
import { Paper, Stack, Typography } from '@mui/material';

const Card = ({ title, subtitle, children, actions }) => {
  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, border: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2} mb={2}>
        <Stack spacing={0.5}>
          {subtitle ? <Typography variant="caption" color="secondary">{subtitle}</Typography> : null}
          <Typography variant="h6" component="h2">{title}</Typography>
        </Stack>
        {actions ? <div>{actions}</div> : null}
      </Stack>
      {children}
    </Paper>
  );
};

export default Card;
