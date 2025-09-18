import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2196F3',
    accent: '#03A9F4',
    background: '#f5f5f5',
    surface: '#ffffff',
    text: '#212121',
    error: '#f44336',
    success: '#4CAF50',
    warning: '#FF9800',
    disabled: '#9E9E9E',
    placeholder: '#9E9E9E',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: '#FF4081',
    border: '#e0e0e0',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  roundness: 8,
  animation: {
    scale: 1.0,
  },
} as const;

export type AppTheme = typeof theme;

declare global {
  namespace ReactNativePaper {
    interface ThemeColors {
      success: string;
      warning: string;
      border: string;
    }
  }
}
