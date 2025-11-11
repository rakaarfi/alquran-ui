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

# Salin hasil build dari stage 'builder'
COPY --from=builder /app/dist /usr/share/nginx/html

# LANGKAH DEBUG: Cetak isi direktori target untuk verifikasi di log build
RUN ls -laR /usr/share/nginx/html

# Salin konfigurasi Nginx kustom kita
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
