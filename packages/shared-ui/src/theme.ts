export type SubjectKey = 'astronomy' | 'anatomy' | 'chemistry';

export const COLORS = {
  bgPrimary: '#0B1026',
  bgDeep: '#060918',
  bgSurface: '#131B36',
  bgSurfaceElevated: '#1B254B',
  bgGlass: 'rgba(19, 27, 54, 0.88)',
  bgTopBar: 'rgba(11, 16, 38, 0.94)',
  bgOverlay: 'rgba(6, 9, 24, 0.78)',

  borderSubtle: 'rgba(255, 255, 255, 0.12)',
  borderStrong: 'rgba(255, 255, 255, 0.24)',

  textPrimary: '#FFFFFF',
  textSecondary: '#C7D2FE',
  textMuted: '#94A3B8',
  textInverse: '#0B1026',

  gold: '#FBBF24',
  goldLight: '#FDE68A',
  goldDark: '#B45309',
  goldGlow: 'rgba(251, 191, 36, 0.35)',

  astronomy: '#38BDF8',
  anatomy: '#FF6B6B',
  anatomyTeal: '#2DD4BF',
  chemistry: '#34D399',
  purple: '#A78BFA',

  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
} as const;

export interface SubjectTheme {
  id: SubjectKey;
  label: string;
  accent: string;
  badgeBg: string;
  border: string;
  buttonBg: string;
  buttonText: string;
}

export const SUBJECT_THEMES: Record<SubjectKey, SubjectTheme> = {
  astronomy: {
    id: 'astronomy',
    label: 'ASTRONOMY',
    accent: COLORS.astronomy,
    badgeBg: 'rgba(56, 189, 248, 0.18)',
    border: 'rgba(56, 189, 248, 0.45)',
    buttonBg: COLORS.astronomy,
    buttonText: COLORS.textInverse,
  },
  anatomy: {
    id: 'anatomy',
    label: 'BIOLOGY',
    accent: COLORS.anatomy,
    badgeBg: 'rgba(255, 107, 107, 0.18)',
    border: 'rgba(255, 107, 107, 0.45)',
    buttonBg: COLORS.anatomy,
    buttonText: COLORS.textPrimary,
  },
  chemistry: {
    id: 'chemistry',
    label: 'CHEMISTRY',
    accent: COLORS.chemistry,
    badgeBg: 'rgba(52, 211, 153, 0.18)',
    border: 'rgba(52, 211, 153, 0.35)',
    buttonBg: COLORS.chemistry,
    buttonText: COLORS.textInverse,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  heroTitle: { fontSize: 28, fontWeight: '800' as const, letterSpacing: 0.5 },
  screenTitle: { fontSize: 20, fontWeight: '700' as const, letterSpacing: 0.3 },
  sectionLabel: { fontSize: 13, fontWeight: '700' as const, letterSpacing: 1.6 },
  cardTitle: { fontSize: 20, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22 },
  caption: { fontSize: 12, fontWeight: '600' as const },
} as const;

export function getSubjectTheme(subject: SubjectKey): SubjectTheme {
  return SUBJECT_THEMES[subject] ?? SUBJECT_THEMES.astronomy;
}
