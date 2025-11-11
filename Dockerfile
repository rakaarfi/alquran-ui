# --- STAGE 1: BUILD ---
# Menggunakan image Node.js versi 20 yang stabil
FROM node:20-alpine AS builder

# Instal Bun
RUN npm install -g bun

WORKDIR /app

# Salin file package.json dan bun.lock untuk caching dependensi
COPY package.json bun.lock ./

# --frozen-lockfile memastikan instalasi sesuai dengan lockfile
RUN bun install --frozen-lockfile

# Salin sisa kode aplikasi
COPY . .

# Jalankan perintah build
RUN bun run build

# --- STAGE 2: FINAL ---
# Mulai dari image Node yang sama, tapi lebih kecil
FROM node:20-alpine

WORKDIR /app

# Salin dependensi produksi dan hasil build dari stage pertama
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json .

# Expose port yang akan digunakan oleh vite preview
# Coolify akan secara otomatis memetakan port 80 ke port ini.
EXPOSE 4173

# Perintah untuk menjalankan server preview Vite.
# --host 0.0.0.0 penting agar bisa diakses dari luar kontainer.
CMD ["bun", "run", "serve", "--host", "0.0.0.0"]
