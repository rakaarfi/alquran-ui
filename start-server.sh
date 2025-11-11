#!/bin/sh
set -e

# TanStack Start listens on PORT environment variable
# Using port 5173 to avoid conflict with backend-go on port 3000
export PORT=5173

echo "Starting TanStack Start server on port $PORT"

# Start the Node.js server
exec node dist/server/server.js
