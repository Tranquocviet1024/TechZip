// Color palette for the app
export const colors = {
    primary: '#5956E9', // Primary brand color
    secondary: '#F77A55', // Secondary accent color
    background: '#FFFFFF',
    card: '#F5F5F8',
    text: '#2B2B2B',
    textSecondary: '#7B7B7B',
    border: '#E3E3E3',
    notification: '#FF4B4B',
    success: '#4CAF50',
    white: '#FFFFFF',
    black: '#000000',
    gray: {
      100: '#F5F5F8',
      200: '#E3E3E3',
      300: '#C4C4C4',
      400: '#9A9A9A',
      500: '#7B7B7B',
      600: '#5A5A5A',
      700: '#3D3D3D',
      800: '#2B2B2B',
      900: '#1A1A1A',
    },
  };
  
  // Theme configuration
  export const theme = {
    light: {
      text: colors.text,
      textSecondary: colors.textSecondary,
      background: colors.background,
      card: colors.card,
      primary: colors.primary,
      secondary: colors.secondary,
      border: colors.border,
      notification: colors.notification,
    },
  };
  
  export default theme.light;