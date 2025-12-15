import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppBar, Toolbar, Tabs, Tab, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import TablePage from './TablePage';
import theme from './theme';
import ErrorBoundary from './components/ErrorBoundary';

function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const getTabValue = () => {
    if (location.pathname === '/table') return 1;
    return 0;
  };

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    if (newValue === 0) {
      navigate('/');
    } else {
      navigate('/table');
    }
  };

  return (
    <AppBar position="sticky" sx={{ borderRadius: '0 0 16px 16px', mb: 2 }}>
      <Toolbar>
        <Tabs
          value={getTabValue()}
          onChange={handleChange}
          textColor="inherit"
          indicatorColor="secondary"
          sx={{ width: '100%', justifyContent: 'center' }}
        >
          <Tab label="Home" />
          <Tab label="Expenses/Revenue" />
        </Tabs>
      </Toolbar>
    </AppBar>
  );
}

function AppWithProviders() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Box
          sx={{
            minHeight: '100vh',
            backgroundImage: 'linear-gradient(180deg, rgb(6, 27, 44) 0%, rgb(24, 9, 36) 100%)',
            backgroundAttachment: 'fixed',
          }}
        >
          <Navigation />
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/table" element={<TablePage />} />
            </Routes>
          </ErrorBoundary>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppWithProviders />
  </StrictMode>
);
