import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3001;

const server = http.createServer((req, res) => {

  // GET /home
  if (req.url === '/home' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    const html = fs.readFileSync(
      path.join(__dirname, 'public', 'home.html'),
      'utf-8'
    );
    res.end(html);
  }

  // POST /login
  else if (req.url === '/login' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', () => {
      let data = {};
      try {
        data = JSON.parse(body);
      } catch (err) {}

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        message: 'Login success',
        data
      }));
    });
  }

  // 404
  else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server apt đang chạy tại http://localhost:${PORT}`);
});
