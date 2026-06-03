import React from 'react';
import { Chip } from '@mui/material';

const StatusPill = ({ tone = 'default', children }) => {
  const colorMap = {
    default: 'default',
    success: 'success',
    warning: 'warning',
    error: 'error',
    info: 'info',
    gold: 'warning',
  };

  return <Chip size="small" label={children} color={colorMap[tone] || 'default'} variant={tone === 'default' ? 'outlined' : 'filled'} />;
};

export default StatusPill;
