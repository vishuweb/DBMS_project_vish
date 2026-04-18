'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#7d0000', // Deep maroon (IIT ISM primary)
      light: '#a63333',
      dark: '#580000',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#E5B869', // Premium gold accent
      light: '#f5d491',
      dark: '#b38a42',
      contrastText: '#ffffff',
    },
    background: {
      default: '#Fcfcfc', // Very clean off-white
      paper: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#4b5563',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontFamily: '"Georgia", "Playfair Display", serif', fontWeight: 700 },
    h2: { fontFamily: '"Georgia", "Playfair Display", serif', fontWeight: 700 },
    h3: { fontFamily: '"Georgia", "Playfair Display", serif', fontWeight: 700 },
    h4: { fontFamily: '"Georgia", "Playfair Display", serif', fontWeight: 600 },
    h5: { fontFamily: '"Georgia", "Playfair Display", serif', fontWeight: 600 },
    h6: { fontFamily: '"Georgia", "Playfair Display", serif', fontWeight: 600 },
    subtitle1: { fontWeight: 600, letterSpacing: '0.015em' },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
  },
  shape: {
    borderRadius: 12, // More modern squircle radius for cards and inputs
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '24px', // Pill buttons by default
          padding: '8px 24px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(125, 0, 0, 0.15)', // Premium soft maroon shadow
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #8A0303 0%, #580000 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #7d0000 0%, #4a0000 100%)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
        },
        elevation2: {
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '10px',
            backgroundColor: '#ffffff',
            transition: 'all 0.2s ease-in-out',
            '&:hover fieldset': {
              borderColor: '#a42525ff',
            },
            '&.Mui-focused fieldset': {
              borderWidth: '2px',
              boxShadow: '0 0 0 4px rgba(125, 0, 0, 0.1)',
            },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '16px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
          border: '1px solid rgba(0,0,0,0.04)',
        },
      },
    },
  },
});

export default theme;