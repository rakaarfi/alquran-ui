#!/bin/sh
set -e

# TanStack Start listens on PORT environment variable
# Using port 5173 to avoid conflict with backend-go on port 3000
export PORT=5173
export HOST=0.0.0.0

echo "Starting TanStack Start server on port $PORT"

# Start the Node.js server with our custom entry point
exec node server-entry.js
