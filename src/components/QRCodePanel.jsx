import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';

const QRCodePanel = ({ title, subtitle, qrCodeUrl, onDownload }) => {
  return (
    <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2} alignItems="center">
        <Stack spacing={0.5} textAlign="center">
          <Typography variant="h6">{title}</Typography>
          <Typography color="text.secondary">{subtitle}</Typography>
        </Stack>
        {qrCodeUrl ? (
          <Box component="img" src={qrCodeUrl} alt="Booking QR code" sx={{ width: 240, height: 240, objectFit: 'contain', borderRadius: 3, bgcolor: 'common.white', p: 1 }} />
        ) : (
          <Paper sx={{ width: 240, height: 240, display: 'grid', placeItems: 'center', border: '1px dashed', borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary">QR preview appears here</Typography>
          </Paper>
        )}
        {onDownload ? (
          <Button variant="outlined" onClick={onDownload}>Download</Button>
        ) : null}
      </Stack>
    </Paper>
  );
};

export default QRCodePanel;
