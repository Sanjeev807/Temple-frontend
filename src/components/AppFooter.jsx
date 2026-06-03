import React from 'react';
import { Box, Container, Grid, Link, Stack, Typography } from '@mui/material';
import { Facebook, Instagram, YouTube, X } from '@mui/icons-material';

const AppFooter = ({ t }) => {
  return (
    <Box component="footer" sx={{ mt: 6, py: 4, borderTop: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
      <Container maxWidth="xl">
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" fontWeight={800} mb={1}>{t('appName')}</Typography>
            <Typography color="text.secondary">Sacred temple services, online bookings, donations, and event updates in one responsive portal.</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle1" fontWeight={800} mb={1}>{t('footer.contact')}</Typography>
            <Stack spacing={0.75}>
              <Typography color="text.secondary">Temple Office: +91 98765 43210</Typography>
              <Typography color="text.secondary">Email: info@temple.org</Typography>
              <Typography color="text.secondary">Address: Temple Road, Sacred Town</Typography>
            </Stack>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle1" fontWeight={800} mb={1}>{t('footer.social')}</Typography>
            <Stack direction="row" spacing={1}>
              <Link href="https://facebook.com" target="_blank" rel="noreferrer"><Facebook /></Link>
              <Link href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram /></Link>
              <Link href="https://youtube.com" target="_blank" rel="noreferrer"><YouTube /></Link>
              <Link href="https://x.com" target="_blank" rel="noreferrer"><X /></Link>
            </Stack>
          </Grid>
        </Grid>
        <Typography variant="body2" color="text.secondary" mt={3}>
          © {new Date().getFullYear()} {t('appName')}. {t('footer.copyright')}
        </Typography>
      </Container>
    </Box>
  );
};

export default AppFooter;
