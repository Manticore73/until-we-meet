const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'data.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function getDefaultState() {
  const now = Date.now();
  const threeDaysLater = now + 3 * 24 * 60 * 60 * 1000;
  return {
    title: 'Until we meet next',
    girlName: 'Her',
    boyName: 'Him',
    startTime: now,
    targetTime: threeDaysLater,
  };
}

function readState() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return { ...getDefaultState(), ...parsed };
    }
  } catch (err) {
    console.error('Error reading data.json:', err.message);
  }
  const initial = getDefaultState();
  writeState(initial);
  return initial;
}

function writeState(state) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];

  // API: GET /api/countdown
  if (urlPath === '/api/countdown' && req.method === 'GET') {
    const state = readState();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(state));
    return;
  }

  // API: POST /api/countdown
  if (urlPath === '/api/countdown' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
      if (body.length > 1e5) req.destroy();
    });
    req.on('end', () => {
      try {
        const incoming = JSON.parse(body);
        const current = readState();
        const updated = {
          title: typeof incoming.title === 'string' && incoming.title.trim()
            ? incoming.title.trim().slice(0, 60)
            : current.title,
          girlName: typeof incoming.girlName === 'string' && incoming.girlName.trim()
            ? incoming.girlName.trim().slice(0, 20)
            : current.girlName,
          boyName: typeof incoming.boyName === 'string' && incoming.boyName.trim()
            ? incoming.boyName.trim().slice(0, 20)
            : current.boyName,
          startTime: Number.isFinite(incoming.startTime) ? incoming.startTime : Date.now(),
          targetTime: Number.isFinite(incoming.targetTime) ? incoming.targetTime : current.targetTime,
        };
        writeState(updated);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(updated));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  // Static files
  let filePath = path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath);
  const normalizedPublic = path.resolve(PUBLIC_DIR);
  const resolvedFile = path.resolve(filePath);

  if (!resolvedFile.startsWith(normalizedPublic)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolvedFile, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('Not Found');
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
      return;
    }
    const ext = path.extname(resolvedFile).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  const localIP = getLocalIP();
  console.log('\n  ♥ 8-Bit Countdown Server Running! ♥');
  console.log(`  Local:   http://localhost:${PORT}`);
  if (localIP) {
    console.log(`  Network: http://${localIP}:${PORT}`);
  }
  console.log('  Press Ctrl+C to stop.\n');
});
