import { Platform } from 'react-native';
import { Colors } from './colors';

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const Typography = {
  fontFamily: {
    regular: Platform.select({ ios: 'System', default: 'sans-serif' }),
    mono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  },
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    display: 32,
  },
  lineHeight: {
    xs: 15,
    sm: 18,
    md: 21,
    lg: 24,
    xl: 28,
    xxl: 34,
    display: 40,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
} as const;

export const Shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 6,
  },
  emeraldGlow: {
    shadowColor: Colors.brand.emeraldMuted,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
} as const;

export const Theme = {
  colors: Colors,
  spacing: Spacing,
  radii: Radii,
  typography: Typography,
  shadows: Shadows,
} as const;