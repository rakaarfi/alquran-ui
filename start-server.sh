#!/bin/sh
set -e

# TanStack Start listens on PORT environment variable
# Coolify sets PORT=80, but we need to map it to 3000 internally
# So we override it here to use 3000, and Coolify will handle the external mapping
export PORT=3000

echo "Starting TanStack Start server on port $PORT"

# Start the Node.js server
exec node dist/server/server.js
