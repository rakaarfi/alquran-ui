import defaultTheme from 'tailwindcss/defaultTheme'
import type { Config } from 'tailwindcss'

// ============================================================================
// PUSAT KONTROL FONT ARAB (UI WEB)
// ============================================================================
// Untuk mencoba font Arab baru di seluruh antarmuka web, ikuti langkah-langkah ini:
// 1. Letakkan file font baru (misalnya, 'MyNewFont.otf') di dalam direktori `public/fonts`.
// 2. Ubah tiga konstanta di bawah ini agar sesuai dengan font baru Anda.
// 3. Hentikan dan jalankan ulang server pengembangan (`bun run dev`).

const arabicFontName = 'Amiri';
const arabicFontPath = '/fonts/Amiri-Regular.ttf';
const arabicFontFormat = 'truetype'; // Gunakan 'truetype' untuk .ttf, 'opentype' untuk .otf
// ============================================================================

const config = {
  content: [
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        // NOTE: These fonts are also manually defined in src/styles.css
        // as a workaround for a Tailwind JIT generation issue.
        // To change a font, update it in BOTH places.
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
        arabic: [`"${arabicFontName}"`, ...defaultTheme.fontFamily.serif],
        heading: ['Parkinsans', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
} satisfies Config

export default config