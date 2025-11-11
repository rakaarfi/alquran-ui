# --- STAGE 1: BUILD ---
FROM node:20-alpine AS builder
RUN npm install -g bun
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# --- STAGE 2: PRODUCTION ---
FROM node:20-alpine
WORKDIR /app

# Copy package files and install ALL dependencies (TanStack Start needs them at runtime)
COPY package.json bun.lock ./
RUN npm install -g bun && bun install --frozen-lockfile

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Copy server entry point and startup script
COPY server-entry.js ./
COPY start-server.sh ./
RUN chmod +x start-server.sh

# Set NODE_ENV to production
ENV NODE_ENV=production
ENV PORT=5173

# Expose port 5173 (to avoid conflict with backend on 3000)
EXPOSE 5173

# Start the Node.js server
CMD ["./start-server.sh"]
