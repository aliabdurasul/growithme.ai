/**
 * @nexora/ui-tokens
 * Design tokens: colors, spacing, typography, breakpoints.
 * Consumable by web (Tailwind) and future mobile clients.
 */

export const colors = {
  primary: "#0F172A", // slate-900
  secondary: "#64748B", // slate-500
  accent: "#3B82F6", // blue-500
  success: "#22C55E", // green-500
  warning: "#F59E0B", // amber-500
  error: "#EF4444", // red-500
  background: "#FFFFFF",
  surface: "#F8FAFC", // slate-50
  text: "#0F172A", // slate-900
  textMuted: "#64748B", // slate-500
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const typography = {
  fontFamily: {
    sans: ["Inter", "system-ui", "sans-serif"],
    mono: ["ui-monospace", "SFMono-Regular", "monospace"],
  },
  fontSize: {
    xs: "0.75rem",
    sm: "0.875rem",
    md: "1rem",
    lg: "1.125rem",
    xl: "1.25rem",
    xxl: "1.5rem",
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export type ColorName = keyof typeof colors;
export type SpacingName = keyof typeof spacing;
