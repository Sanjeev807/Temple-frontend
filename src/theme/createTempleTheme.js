import { createTheme } from '@mui/material/styles';

const getPalette = (mode) => {
  if (mode === 'light') {
    return {
      mode: 'light',
      primary: { main: '#7b1e1e' },
      secondary: { main: '#d4af37' },
      background: { default: '#fff9f1', paper: '#ffffff' },
      text: { primary: '#231815', secondary: '#6b5a4d' },
      success: { main: '#2f855a' },
      warning: { main: '#dd6b20' },
      info: { main: '#2563eb' },
    };
  }

  return {
    mode: 'dark',
    primary: { main: '#d4af37' },
    secondary: { main: '#f59e0b' },
    background: { default: '#130707', paper: '#1b1111' },
    text: { primary: '#fff9ee', secondary: '#decfb4' },
    success: { main: '#34d399' },
    warning: { main: '#f59e0b' },
    info: { main: '#38bdf8' },
  };
};

export const createTempleTheme = (mode = 'dark') =>
  createTheme({
    palette: getPalette(mode),
    shape: { borderRadius: 18 },
    typography: {
      fontFamily: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'].join(','),
      h1: { fontWeight: 800, letterSpacing: '-0.05em' },
      h2: { fontWeight: 800, letterSpacing: '-0.04em' },
      h3: { fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            background:
              mode === 'dark'
                ? 'radial-gradient(circle at top left, rgba(212,175,55,0.14), transparent 24%), radial-gradient(circle at top right, rgba(123,30,30,0.25), transparent 32%), linear-gradient(180deg, #120606 0%, #1d1111 100%)'
                : 'radial-gradient(circle at top left, rgba(212,175,55,0.18), transparent 24%), radial-gradient(circle at top right, rgba(123,30,30,0.08), transparent 32%), linear-gradient(180deg, #fff8ee 0%, #fffaf4 100%)',
          },
          a: { textDecoration: 'none' },
        },
      },
    },
  });
