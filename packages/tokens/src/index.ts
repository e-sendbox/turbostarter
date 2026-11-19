export const tokens = {
  color: {
    background: '#ffffff',
    surface: '#f8fafc',
    foreground: '#111827',
    muted: '#6b7280',
    primary: '#2563eb',
    primaryForeground: '#ffffff',
    border: '#d1d5db',
  },
  radius: {
    sm: '6px',
    md: '10px',
  },
  space: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    6: '24px',
  },
  font: {
    sans: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
  },
} as const;

export type Tokens = typeof tokens;
