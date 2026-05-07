const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const allowedOrigin = process.env.RENDER_EXTERNAL_URL || process.env.CLIENT_URL || '*';

app.set('trust proxy', 1);

app.use(
  cors({
    origin: allowedOrigin === '*' ? true : allowedOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

const distPath = path.join(__dirname, 'dist');

app.use(express.static(distPath));

// Basic test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

app.use((req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || req.path.startsWith('/api/') || path.extname(req.path)) {
    return next();
  }

  const requestPath = req.path === '/' ? '/index.html' : req.path.replace(/\/$/, '.html');
  const htmlPath = path.join(distPath, requestPath);

  res.sendFile(htmlPath, (error) => {
    if (error) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
});
