import http from 'http';

const PORT = 3004;

const server = http.createServer((req, res) => {
  // Set header cho JSON response
  res.setHeader('Content-Type', 'application/json');
  
  if (req.url === '/' && req.method === 'GET') {
    const response = {
      message: 'Chào mừng đến với server của ttnq!',
      member: 'ttnq',
      port: PORT
    };
    res.statusCode = 200;
    res.end(JSON.stringify(response));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server ttnq đang chạy tại http://localhost:${PORT}`);
});

