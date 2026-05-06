const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const frontendDistPath = path.join(__dirname, 'dist');
const indexFilePath = path.join(frontendDistPath, 'index.html');
const notFoundFilePath = path.join(frontendDistPath, '404.html');
const localOrigin = `http://localhost:${PORT}`;
const loopbackOrigin = `http://127.0.0.1:${PORT}`;
const allowedOrigins = [
  process.env.RENDER_EXTERNAL_URL,
  process.env.PUBLIC_URL,
  process.env.CLIENT_ORIGIN,
  localOrigin,
  loopbackOrigin,
  'http://localhost:3000',
  'http://localhost:8080',
].filter(Boolean);

function isAllowedOrigin(origin) {
  if (!origin) {
    return true;
  }

  if (allowedOrigins.includes(origin)) {
    return true;
  }

  return allowedOrigins.some((allowedOrigin) => origin.startsWith(allowedOrigin));
}

if (!fs.existsSync(indexFilePath)) {
  throw new Error(`Missing frontend build output at ${indexFilePath}`);
}

app.set('trust proxy', 1);
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Basic test route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend is running',
    port: PORT,
    host: HOST,
    externalUrl: process.env.RENDER_EXTERNAL_URL || null,
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use(express.static(frontendDistPath, { extensions: ['html'] }));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }

  if (req.path.startsWith('/api/')) {
    next();
    return;
  }

  const routePath = req.path.replace(/\/+$/, '') || '/';

  if (routePath === '/') {
    res.sendFile(indexFilePath);
    return;
  }

  const exportedHtmlPath = path.join(frontendDistPath, `${routePath}.html`);

  if (fs.existsSync(exportedHtmlPath)) {
    res.sendFile(exportedHtmlPath);
    return;
  }

  if (fs.existsSync(notFoundFilePath)) {
    res.status(404).sendFile(notFoundFilePath);
    return;
  }

  res.status(404).send('Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
});
