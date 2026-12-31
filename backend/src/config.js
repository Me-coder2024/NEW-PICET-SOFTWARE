const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const config = {
  port: Number(process.env.PORT) || 5000,
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  adminPassword: process.env.ADMIN_PASSWORD || 'picet2027admin',
  adminSecret: process.env.ADMIN_SECRET || '',
  uploadDir: path.resolve(__dirname, '..', process.env.UPLOAD_DIR || './uploads'),
  maxFileSizeBytes: (Number(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024,
  smtpHost: (process.env.SMTP_HOST || 'smtp.gmail.com').trim(),
  smtpPort: Number(process.env.SMTP_PORT) || 465,
  smtpUser: (process.env.SMTP_USER || '09pavan.k@gmail.com').trim(),
  smtpPass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''),
  smtpFrom: (process.env.SMTP_FROM || process.env.SMTP_USER || '09pavan.k@gmail.com').trim(),
  portalBaseUrl: (
    process.env.PORTAL_BASE_URL ||
    (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')[0]
  )
    .trim()
    .replace(/\/$/, ''),
};

module.exports = config;
