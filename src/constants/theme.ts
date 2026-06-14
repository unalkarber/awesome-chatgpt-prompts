import '@/global.css';

/**
 * Design language: warm white/beige surfaces with a single orange accent.
 * The app is light-themed only (no dark mode) per the product spec.
 */
export const Colors = {
  background: '#FFFFFF',
  surface: '#FBF6EE',
  surfaceAlt: '#F3EAD9',
  border: '#ECE1CF',
  text: '#2B2421',
  textSecondary: '#8C8178',
  primary: '#FF7A30',
  primaryDark: '#E5651E',
  onPrimary: '#FFFFFF',
  success: '#4CAF50',
  danger: '#E5484D',
  warning: '#F5A623',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  full: 999,
} as const;

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const BottomTabHeight = 64;
export const MaxContentWidth = 720;
