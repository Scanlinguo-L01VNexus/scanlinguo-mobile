// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/** Design tokens lấy theo thiết kế Figma của Scanlinguo (Assignment 2). */
export const colors = {
  primary: '#5B4EE8',
  primaryDark: '#4637D6',
  primarySoft: '#EEEBFF',
  primarySofter: '#F6F4FF',
  text: '#1D1B2E',
  textMuted: '#6B6880',
  border: '#E6E4EF',
  surface: '#FFFFFF',
  background: '#FAFAFD',
  success: '#2E9E62',
  successSoft: '#E4F5EC',
  danger: '#D64545',
  dangerSoft: '#FCEAEA',
  warning: '#C98A12',
  dark: '#1B1A24',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 20, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };

export const font = {
  h1: { fontSize: 26, fontWeight: '800' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  h3: { fontSize: 16, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  label: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.6, color: colors.textMuted },
};
