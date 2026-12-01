/**
 * VisionPark Design System Central Theme Tokens
 *
 * User app (light theme) & User app (dark theme) & Admin app (dark theme)
 * Consistent status colors: green/teal = available, amber = reserved, red = full/occupied
 * Contrast ratio: at least 4.5:1 on every background
 */

export const userLightTokens = {
  primary: '#0E9F8E',
  primaryDark: '#0B7F72',
  ink: '#0B1F3A',
  mutedText: '#5B6B7C',
  background: '#F5F8FA',
  surface: '#FFFFFF',
  border: '#DDE5EC',
  reserved: '#F5A524',
  danger: '#E5484D',
  success: '#0E9F8E',
} as const;

export const userDarkTokens = {
  primary: '#14B8A6',
  primaryDark: '#0D9488',
  ink: '#F1F5F9',
  mutedText: '#94A3B8',
  background: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  reserved: '#F5A524',
  danger: '#E5484D',
  success: '#14B8A6',
} as const;

export const adminDarkTokens = {
  background: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  text: '#F1F5F9',
  mutedText: '#94A3B8',
  primary: '#F5A524',
  onPrimary: '#1A1203',
  success: '#22C55E',
  danger: '#EF4444',
  reserved: '#F5A524',
} as const;

export type ThemeTokens = typeof userLightTokens;

export const typography = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  title: 'text-[22px] sm:text-[24px] font-medium leading-tight',
  sectionHeader: 'text-[16px] sm:text-[18px] font-medium leading-snug',
  body: 'text-[14px] font-normal leading-normal',
  caption: 'text-[12px] font-normal leading-normal',
} as const;

export const layout = {
  corners: {
    input: 'rounded-[12px]',
    button: 'rounded-[12px]',
    card: 'rounded-[16px]',
    sheet: 'rounded-t-[20px]',
  },
  spacing: {
    screen: 'p-4',
    grid: 'gap-2 sm:gap-4',
  },
  shadow: 'shadow-[0_2px_8px_rgba(11,31,58,0.06)]',
} as const;

