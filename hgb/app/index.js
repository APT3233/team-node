import http from 'http';
import fs from 'fs';

const PORT = 3002;

const USER = {
  username: 'hgb',
  password: '123456'
};

const server = http.createServer((req, res) => {

  // ===== GET / =====
  if (req.url === '/' && req.method === 'GET') {
    res.setHeader('Content-Type', 'application/json');
    res.statusCode = 200;
    res.end(JSON.stringify({
      message: 'Chào mừng đến với server của hgb!',
      member: 'hgb',
      port: PORT
    }));
  }

  // ===== GET /home =====
  else if (req.url === '/home' && req.method === 'GET') {
    fs.readFile('./home.html', 'utf8', (err, data) => {
      if (err) {
        res.statusCode = 500;
        res.end('Server Error');
        return;
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(data);
    });
  }

  // ===== GET /login (trang login) =====
  else if (req.url === '/login' && req.method === 'GET') {
    fs.readFile('./login.html', 'utf8', (err, data) => {
      if (err) {
        res.statusCode = 500;
        res.end('Server Error');
        return;
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(data);
    });
  }

  // ===== POST /login =====
  else if (req.url === '/login' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => body += chunk.toString());

    req.on('end', () => {
      const data = JSON.parse(body);
      res.setHeader('Content-Type', 'application/json');

      if (
        data.username === USER.username &&
        data.password === USER.password
      ) {
        res.statusCode = 200;
        res.end(JSON.stringify({
          message: 'Login thành công',
          username: data.username
        }));
      } else {
        res.statusCode = 401;
        res.end(JSON.stringify({
          message: 'Sai username hoặc password'
        }));
      }
    });
  }

  // ===== 404 =====
  else {
    res.setHeader('Content-Type', 'application/json');
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server hgb đang chạy tại http://localhost:${PORT}`);
});
