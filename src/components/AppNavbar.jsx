import React, { useState } from 'react';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import { AccountBalance, Brightness4, Brightness7, Language, Menu as MenuIcon, Person, Logout } from '@mui/icons-material';

const navItems = [
  { key: 'home', label: 'nav.home' },
  { key: 'sevas', label: 'nav.sevas' },
  { key: 'bookings', label: 'nav.bookings' },
  { key: 'donations', label: 'nav.donations' },
  { key: 'events', label: 'nav.events' },
];

const AppNavbar = ({ t, page, onNavigate, isAdmin, user, mode, onToggleMode, language, onToggleLanguage, onLoginOpen, onLogout }) => {
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openProfile = Boolean(profileAnchor);

  const visibleItems = isAdmin ? [...navItems, { key: 'dashboard', label: 'nav.dashboard' }] : navItems;

  const handleNavigate = (key) => {
    onNavigate(key);
    setDrawerOpen(false);
  };

  return (
    <AppBar position="sticky" elevation={0} color="transparent" sx={{ backdropFilter: 'blur(18px)', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Toolbar sx={{ justifyContent: 'space-between', gap: 2, py: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
          <AccountBalance color="secondary" />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={800} noWrap>{t('appName')}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>Temples, sevas, bookings, and donations</Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', lg: 'flex' } }}>
          {visibleItems.map((item) => (
            <Button key={item.key} onClick={() => handleNavigate(item.key)} color={page === item.key ? 'secondary' : 'inherit'} variant={page === item.key ? 'contained' : 'text'} size="small">
              {t(item.label)}
            </Button>
          ))}
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <IconButton onClick={onToggleLanguage} color="secondary" title={t('common.language')}>
            <Badge badgeContent={language.toUpperCase()} color="secondary">
              <Language />
            </Badge>
          </IconButton>
          <IconButton onClick={onToggleMode} color="secondary" title={t('common.theme')}>
            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          <IconButton onClick={() => setDrawerOpen(true)} sx={{ display: { xs: 'inline-flex', lg: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Button
            onClick={(event) => user ? setProfileAnchor(event.currentTarget) : onLoginOpen()}
            startIcon={<Avatar sx={{ width: 28, height: 28 }}>{user?.name?.[0] || <Person fontSize="small" />}</Avatar>}
            variant="outlined"
            size="small"
          >
            {user ? user.name.split(' ')[0] : t('common.login')}
          </Button>
        </Stack>
      </Toolbar>

      <Menu anchorEl={profileAnchor} open={openProfile} onClose={() => setProfileAnchor(null)}>
        {user ? (
          [
            <MenuItem key="profile" disabled>
              <Stack spacing={0.2}>
                <Typography variant="body2" fontWeight={700}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Stack>
            </MenuItem>,
            <Divider key="divider" />, 
            <MenuItem key="logout" onClick={() => { setProfileAnchor(null); onLogout(); }}>
              <Logout fontSize="small" sx={{ mr: 1 }} /> {t('common.logout')}
            </MenuItem>,
          ]
        ) : (
          <MenuItem onClick={() => { setProfileAnchor(null); onLoginOpen(); }}>
            <Person fontSize="small" sx={{ mr: 1 }} /> {t('common.login')}
          </MenuItem>
        )}
      </Menu>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>
          <Typography variant="h6" fontWeight={800} mb={1}>{t('appName')}</Typography>
          <Divider sx={{ mb: 1 }} />
          <List>
            {visibleItems.map((item) => (
              <ListItemButton key={item.key} selected={page === item.key} onClick={() => handleNavigate(item.key)}>
                <ListItemText primary={t(item.label)} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default AppNavbar;
