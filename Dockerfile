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

# PERBAIKAN KUNCI: Salin HANYA isi dari subdirektori 'dist/client'
# Titik (.) di akhir berarti "salin isi dari direktori sumber ke direktori tujuan saat ini".
COPY --from=builder /app/dist/client/. /usr/share/nginx/html

# Salin konfigurasi Nginx kustom kita
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
