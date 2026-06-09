// Powered by OnSpace.AI
// Central design tokens for the premium dark sports theme.

export const colors = {
  // Base surfaces
  background: '#0d0e12',
  surface: '#15171d',
  surfaceAlt: '#1a1d24',
  surfaceElevated: '#1e2129',

  // Borders
  border: '#1f2937',
  borderSubtle: '#171a21',

  // Brand / accent
  primary: '#00ff66',
  primaryDim: 'rgba(0, 255, 102, 0.14)',
  primaryGlow: 'rgba(0, 255, 102, 0.35)',

  // Semantic
  live: '#ff2d2d',
  liveGlow: 'rgba(255, 45, 45, 0.45)',
  upcoming: '#9ca3af',
  finished: '#4b5563',
  warning: '#f59e0b',

  // Text
  text: '#ffffff',
  textSubtle: '#9ca3af',
  textMuted: '#6b7280',
  textOnPrimary: '#04150a',

  // Misc
  overlay: 'rgba(0, 0, 0, 0.6)',
  transparent: 'transparent',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  section: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyStrong: { fontSize: 16, fontWeight: '600' as const },
  label: { fontSize: 14, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  micro: { fontSize: 10, fontWeight: '700' as const, letterSpacing: 0.6 },
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  glow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  liveGlow: {
    shadowColor: colors.live,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
} as const;

export const theme = { colors, spacing, radius, typography, shadow };
export default theme;
