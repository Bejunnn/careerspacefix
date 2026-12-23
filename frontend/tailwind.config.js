import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2347F0', hover: '#1936C2' },
        surface: { DEFAULT: '#F5F7FC', card: '#FFFFFF', subtle: '#EDF1F8' },
        border: { DEFAULT: '#DFE5F2', strong: '#CBD5E1' },
        ink: '#0B132B',
        status: {
          open: { DEFAULT: '#059669', bg: '#ECFDF5' }, // Diterima
          interview: { DEFAULT: '#B45309', bg: '#FFFBEB' }, // Wawancara
          screening: { DEFAULT: '#2347F0', bg: '#EEF2FF' }, // Administrasi
          rejected: { DEFAULT: '#E11D48', bg: '#FFF1F2' }, // Ditolak
        },
      },
      // Menghasilkan kelas text-secondary dan text-muted
      textColor: { secondary: '#475569', muted: '#64748B' },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
        sans: ['"DM Sans"', ...defaultTheme.fontFamily.sans],
        mono: ['"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
      },
    },
  },
  plugins: [],
};
