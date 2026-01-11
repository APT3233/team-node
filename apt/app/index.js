import http from 'http';

const PORT = 3001;

const server = http.createServer((req, res) => {
  // Set header cho JSON response
  res.setHeader('Content-Type', 'application/json');
  
  if (req.url === '/' && req.method === 'GET') {
    const response = {
      message: 'Chào mừng đến với server của apt!',
      member: 'apt',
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
  console.log(`🚀 Server apt đang chạy tại http://localhost:${PORT}`);
});

