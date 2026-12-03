/**
 * Identidad visual "guardabosques": colores del bosque (pino, musgo, ocre del atardecer) sobre un fondo
 * de papel cálido, y títulos en Bitter, una serif de losa parecida a la señalización de parques.
 */
export const colors = {
  primary: '#1F4D3A',
  primaryPressed: '#163A2C',
  primarySoft: '#E3EBE2',
  primaryTint: '#9DBBA8',
  /** Ocre del atardecer: acentos, nunca para estados. */
  accent: '#C0692A',
  accentSoft: '#F6E5D3',
  background: '#F4F0E6',
  surface: '#FFFDF8',
  surfaceMuted: '#EEE8DA',
  border: '#E1D8C5',
  text: '#1D2420',
  textMuted: '#59615A',
  textSubtle: '#888B80',
  danger: '#B23A2E',
  dangerSoft: '#F9E5E1',
  warning: '#A8661A',
  warningSoft: '#FBEFD9',
  info: '#2F6A84',
  infoSoft: '#E3EEF3',
  success: '#2E7A4F',
  successSoft: '#E2F0E6',
  admin: '#5B4B9A',
  map: {
    forest: '#CFE3D3',
    stream: '#6FA8C9',
    road: '#9E8A6E',
    trail: '#B07B4F',
    contour: '#B9CDBF',
  },
} as const;

/** Familias de letra. Si la fuente aún no carga, el sistema usa la de por defecto. */
export const fonts = {
  display: 'Bitter_700Bold',
  displaySemi: 'Bitter_600SemiBold',
} as const;

export const severityColors = {
  alta: { fg: colors.danger, bg: colors.dangerSoft },
  media: { fg: colors.warning, bg: colors.warningSoft },
  baja: { fg: colors.success, bg: colors.successSoft },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;
export const radius = { sm: 6, md: 10, lg: 12, pill: 999 } as const;

/** Sombra muy ligera para separar tarjetas del fondo sin bordes gruesos. */
export const shadow = {
  shadowColor: '#3B2F1A',
  shadowOpacity: 0.06,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
} as const;

export const typography = {
  eyebrow: { fontSize: 10, fontWeight: '700' as const, letterSpacing: 0.8, color: colors.textSubtle },
  title: { fontSize: 25, fontFamily: fonts.display, color: colors.text },
  h2: { fontSize: 17, fontFamily: fonts.display, color: colors.text },
  h3: { fontSize: 15, fontFamily: fonts.displaySemi, color: colors.text },
  body: { fontSize: 14, color: colors.text },
  caption: { fontSize: 12, color: colors.textMuted },
  kpi: { fontSize: 30, fontFamily: fonts.display, color: colors.text },
  /** Texto que explica qué significa un dato. */
  hint: { fontSize: 12, lineHeight: 17, color: colors.textMuted },
};
