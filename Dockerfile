# --- STAGE 1: BUILD ---
# Menggunakan image Node.js versi 20 yang stabil
FROM node:20-alpine AS builder

# Instal Bun
RUN npm install -g bun

WORKDIR /app

# Salin file package.json dan bun.lockb untuk caching dependensi
COPY package.json bun.lockb ./
RUN bun install

# Salin sisa kode aplikasi
COPY . .

# Jalankan perintah build dengan variabel lingkungan
# (Variabel VITE_* akan diinjeksikan oleh Coolify di sini)
RUN bun run build

# --- STAGE 2: FINAL ---
# Menggunakan image Nginx yang sangat ringan
FROM nginx:alpine

# Salin hasil build dari stage 'builder' ke direktori default Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Salin konfigurasi Nginx kustom kita
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 (port default Nginx)
EXPOSE 80

# Perintah default untuk menjalankan Nginx
CMD ["nginx", "-g", "daemon off;"]
