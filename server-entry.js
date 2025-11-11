import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import serverModule from './dist/server/server.js'

const PORT = process.env.PORT || 5173
const HOST = process.env.HOST || '0.0.0.0'

// MIME types for static assets
const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host}`)
    
    // Serve static files from /assets
    if (url.pathname.startsWith('/assets/')) {
      try {
        const filePath = join(process.cwd(), 'dist/client', url.pathname)
        const content = await readFile(filePath)
        const ext = extname(filePath)
        const mimeType = MIME_TYPES[ext] || 'application/octet-stream'
        
        res.statusCode = 200
        res.setHeader('Content-Type', mimeType)
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        res.end(content)
        return
      } catch (err) {
        // File not found, continue to TanStack handler
        console.error('Static file not found:', url.pathname)
      }
    }
    
    // Serve static files from public folder (fonts, images, etc)
    if (url.pathname.startsWith('/fonts/') || 
        url.pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|webp|ttf|woff|woff2|eot)$/)) {
      try {
        const filePath = join(process.cwd(), 'dist/client', url.pathname)
        const content = await readFile(filePath)
        const ext = extname(filePath)
        const mimeType = MIME_TYPES[ext] || 'application/octet-stream'
        
        res.statusCode = 200
        res.setHeader('Content-Type', mimeType)
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        res.end(content)
        return
      } catch (err) {
        // File not found, continue to TanStack handler
        console.error('Public file not found:', url.pathname)
      }
    }

    // Handle through TanStack Start
    const request = new Request(new URL(req.url || '/', `http://${req.headers.host}`), {
      method: req.method,
      headers: req.headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? req : undefined,
    })

    const response = await serverModule.fetch(request)
    
    res.statusCode = response.status
    response.headers.forEach((value, key) => {
      res.setHeader(key, value)
    })
    
    if (response.body) {
      const reader = response.body.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        res.write(value)
      }
    }
    
    res.end()
  } catch (error) {
    console.error('Server error:', error)
    res.statusCode = 500
    res.end('Internal Server Error')
  }
})

server.listen(PORT, HOST, () => {
  console.log(`✅ Server listening on http://${HOST}:${PORT}`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
  })
})
