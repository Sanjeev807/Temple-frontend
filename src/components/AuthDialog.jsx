import React, { useState } from 'react';
import { Button, Dialog, DialogContent, DialogTitle, Divider, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';

const emptyForm = { name: '', email: '', password: '', role: 'devotee' };

const AuthDialog = ({ open, onClose, onLogin, onSignup, t }) => {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (tab === 0) {
        await onLogin({ email: form.email, password: form.password });
      } else {
        await onSignup(form);
      }
      setForm(emptyForm);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('auth.title')}</DialogTitle>
      <DialogContent dividers>
        <Typography color="text.secondary" mb={2}>{t('auth.subtitle')}</Typography>
        <Tabs value={tab} onChange={(_, next) => setTab(next)} sx={{ mb: 2 }}>
          <Tab label={t('common.signIn')} />
          <Tab label={t('common.signUp')} />
        </Tabs>
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          {tab === 1 ? <TextField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} fullWidth /> : null}
          <TextField label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} fullWidth />
          <TextField label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} fullWidth />
          {tab === 1 ? (
            <TextField select SelectProps={{ native: true }} label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} fullWidth>
              <option value="devotee">Devotee</option>
              <option value="admin">Admin</option>
            </TextField>
          ) : null}
          {error ? <Typography color="error">{error}</Typography> : null}
          <Divider />
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={busy}>{busy ? t('common.loading') : tab === 0 ? t('common.signIn') : t('common.signUp')}</Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default AuthDialog;
