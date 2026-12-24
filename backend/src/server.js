const express = require('express');
const cors = require('cors');
const config = require('./config');
const registrationsRouter = require('./routes/registrations');

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/registrations', registrationsRouter);

// 404 for unknown API routes
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found.' }));

// Central error handler -> 500
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ message: 'An unexpected server error occurred. Please try again later.' });
});

app.listen(config.port, () => {
  console.log(`PiCET 2027 API running on http://localhost:${config.port}`);
  console.log(`Uploads directory: ${config.uploadDir}`);
});
