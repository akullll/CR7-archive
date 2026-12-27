// Local preview only. Static hosts serve the public folder directly.
import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join, extname } from 'node:path'
import { spawn } from 'node:child_process'

const root = fileURLToPath(new URL('../public/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

export async function createPreview() {
  const paths = new Map()
  async function scan(dir, prefix) {
    for (const item of await readdir(dir, { withFileTypes: true })) {
      if (item.name.startsWith('.')) continue
      const file = join(dir, item.name)
      const key = prefix + item.name
      if (item.isDirectory()) await scan(file, key + '/')
      if (item.isFile()) paths.set(key, file)
    }
  }
  await scan(root, '/')
  paths.set('/', paths.get('/index.html'))
  return createServer(async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    let pathname
    try {
      pathname = decodeURIComponent(request.url.split('?')[0])
    } catch {
      response.writeHead(400).end()
      return
    }
    const file = paths.get(pathname)
    if (!file) return response.writeHead(404).end('File not found')
    try {
      const bytes = await readFile(file)
      response.writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Content-Length': bytes.length,
        'Cache-Control': 'no-store',
      })
      response.end(request.method === 'HEAD' ? undefined : bytes)
    } catch {
      response.writeHead(404).end('File not found')
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3000)
  const host = '127.0.0.1'
  const server = await createPreview()
  server.on('error', err => {
    if (err.code === 'EADDRINUSE') {
      server.listen(0, host)
      return
    }
    console.error(err.message)
    process.exitCode = 1
  })
  server.on('listening', () => {
    const url = 'http://' + host + ':' + server.address().port + '/'
    console.log('\nCR7 - The Ronaldo Archive\n' + url + '\nPress Ctrl+C to stop.')
    if (process.argv.includes('--open') && process.platform === 'win32') {
      const child = spawn('explorer.exe', [url], { detached: true, stdio: 'ignore' })
      child.on('error', () => console.log('Open the address above in your browser.'))
      child.unref()
    }
  })
  server.listen(port, host)
}
