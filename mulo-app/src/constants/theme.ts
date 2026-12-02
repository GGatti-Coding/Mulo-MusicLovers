// Mulo design tokens, taken from the Phase 3 Figma design system.
// Every screen imports its colours, spacing and sizes from here.

export const Colors = {
  background: '#0E0F13',
  surface: '#1A1C23',
  surfaceRaised: '#262935',
  border: '#323644',
  primary: '#7C3AED',
  accent: '#A78BFA',
  text: '#F4F4F6',
  textMuted: '#A1A6B4',
  onPrimary: '#FFFFFF',
  success: '#22C55E',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  round: 999,
} as const;

export const FontSize = {
  tiny: 12,
  small: 13,
  body: 16,
  heading: 18,
  title: 28,
} as const;