import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';

const ConfirmDialog = ({ open, title, description, details = [], confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onClose, severity = 'primary' }) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography color="text.secondary">{description}</Typography>
          {details.map((item) => (
            <Stack key={item.label} direction="row" justifyContent="space-between" spacing={2}>
              <Typography variant="body2" color="text.secondary">{item.label}</Typography>
              <Typography variant="body2" fontWeight={700}>{item.value}</Typography>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{cancelLabel}</Button>
        <Button onClick={onConfirm} variant="contained" color={severity}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
