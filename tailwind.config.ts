import defaultTheme from 'tailwindcss/defaultTheme'
import type { Config } from 'tailwindcss'

const config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // 'sans' akan menjadi font default untuk seluruh aplikasi
        sans: ['"Inter"', ...defaultTheme.fontFamily.sans],
        // 'arabic' akan menjadi font khusus kita
        arabic: [
          '"KFGQPC Uthmanic Script HAFS"',
          ...defaultTheme.fontFamily.serif,
        ],
      },
    },
  },
  plugins: [],
} satisfies Config

export default config
