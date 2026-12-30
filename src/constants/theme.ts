/**
 * GreenStart design tokens, taken from the final Figma design.
 * Font sizes stay at 16+ for body text so older users (the "Robert" persona) can read them.
 */

import '@/global.css';

export const Brand = {
  primary: '#5DBB63',
  primaryDark: '#2E5E2A',
  primarySoft: '#E3F4E1',
  background: '#F2F2F7',
  card: '#FFFFFF',
  border: '#E5E5EA',
  text: '#1C1C1E',
  textSecondary: '#6B6B70',
  warning: '#E8892B',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 8,
  medium: 12,
  large: 16,
} as const;
