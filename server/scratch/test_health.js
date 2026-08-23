const http = require('http');

http.get('http://localhost:5001/api/health', (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    console.log('Response Body:', JSON.parse(data));
    process.exit(0);
  });
}).on('error', (err) => {
  console.error('Error contacting health endpoint:', err.message);
  process.exit(1);
});
