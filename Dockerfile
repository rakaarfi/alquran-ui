# --- STAGE 1: BUILD ---
FROM node:20-alpine AS builder
RUN npm install -g bun
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# --- STAGE 2: FINAL ---
FROM nginx:alpine

# Hapus semua file default dari direktori Nginx
RUN rm -rf /usr/share/nginx/html/*

# Salin hasil build dari stage 'builder'
COPY --from=builder /app/dist/client /usr/share/nginx/html

# PERBAIKAN KUNCI: Ubah kepemilikan file yang disalin ke user 'nginx'
# -R berarti rekursif (untuk semua file dan subdirektori)
RUN chown -R nginx:nginx /usr/share/nginx/html

# Salin konfigurasi Nginx kustom kita
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
