const express = require('express');
const path = require('path');
const multer = require('multer');
const pool = require('../db');
const config = require('../config');
const { FILE_FIELDS } = require('../constants');
const { validateRegistration } = require('../validation');
const { verifyFile } = require('../fileType');
const { registrationUpload, removeFiles, flattenFiles } = require('../upload');

const router = express.Router();

// Guards against double submission of the same Paper ID / Transaction ID while
// a request is still being processed (DB unique keys cover completed ones).
const inFlight = new Set();

/** Run multer and convert its errors into 400 responses. */
function handleUpload(req, res, next) {
  registrationUpload(req, res, async (err) => {
    if (!err) return next();
    await removeFiles(flattenFiles(req.files));
    if (err instanceof multer.MulterError) {
      const field = err.field || 'form';
      const maxMb = Math.round(config.maxFileSizeBytes / 1024 / 1024);
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? `File exceeds the ${maxMb} MB size limit.`
          : err.message || 'Invalid upload.';
      return res.status(400).json({ message: 'Validation failed.', errors: { [field]: message } });
    }
    return next(err);
  });
}

/**
 * GET /api/registrations/availability?paperId=...&transactionId=...
 * Lightweight check used by the form before the final submit.
 */
router.get('/availability', async (req, res, next) => {
  try {
    const paperId = typeof req.query.paperId === 'string' ? req.query.paperId.trim() : '';
    const transactionId =
      typeof req.query.transactionId === 'string' ? req.query.transactionId.trim() : '';
    const result = {};
    if (paperId) {
      const [rows] = await pool.execute('SELECT 1 FROM registrations WHERE paper_id = ? LIMIT 1', [paperId]);
      result.paperIdAvailable = rows.length === 0;
    }
    if (transactionId) {
      const [rows] = await pool.execute(
        'SELECT 1 FROM registrations WHERE transaction_id = ? LIMIT 1',
        [transactionId]
      );
      result.transactionIdAvailable = rows.length === 0;
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/registrations  (multipart/form-data)
 */
router.post('/', handleUpload, async (req, res, next) => {
  const uploaded = flattenFiles(req.files);
  let lockKeys = [];
  let conn;

  try {
    // 1. Validate text fields + presence/names of files
    const { errors, data } = validateRegistration(req.body || {}, req.files || {});

    // 2. Verify every uploaded file by extension AND content
    for (const [field, spec] of Object.entries(FILE_FIELDS)) {
      const f = req.files && req.files[field] && req.files[field][0];
      if (!f) continue;
      const check = await verifyFile(f, spec.kinds);
      if (!check.ok) errors[field] = errors[field] || check.message;
      else f.detectedMime = check.mime;
    }

    if (Object.keys(errors).length > 0) {
      await removeFiles(uploaded);
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    // 3. Block concurrent duplicate submissions
    lockKeys = [`paper:${data.paperId.toLowerCase()}`, `txn:${data.transactionId.toLowerCase()}`];
    if (lockKeys.some((k) => inFlight.has(k))) {
      lockKeys = [];
      await removeFiles(uploaded);
      return res
        .status(409)
        .json({ message: 'A registration with this Paper ID or Transaction ID is already being processed.' });
    }
    lockKeys.forEach((k) => inFlight.add(k));

    // 4. Save everything in ONE transaction
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [regResult] = await conn.execute(
      `INSERT INTO registrations
         (paper_id, paper_title, track, abstract, category, id_drive_link, transaction_id, confirmed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.paperId,
        data.paperTitle,
        data.track,
        data.abstract,
        data.category,
        data.idDriveLink,
        data.transactionId,
        data.confirmed ? 1 : 0,
      ]
    );
    const registrationId = regResult.insertId;

    const authors = [
      { ...data.submittingAuthor, isSubmitting: 1 },
      ...data.coAuthors.map((a) => ({ ...a, isSubmitting: 0 })),
    ];
    for (let i = 0; i < authors.length; i += 1) {
      const a = authors[i];
      await conn.execute(
        `INSERT INTO authors
           (registration_id, first_name, last_name, email, orcid, is_submitting, position)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [registrationId, a.firstName, a.lastName, a.email, a.orcid || null, a.isSubmitting, i]
      );
    }

    for (const [field, spec] of Object.entries(FILE_FIELDS)) {
      const f = req.files && req.files[field] && req.files[field][0];
      if (!f) continue;
      await conn.execute(
        `INSERT INTO files
           (registration_id, file_type, original_name, stored_path, mime_type, size_bytes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          registrationId,
          spec.fileType,
          f.originalname.slice(0, 255),
          path.relative(config.uploadDir, f.path).split(path.sep).join('/'),
          f.detectedMime || f.mimetype,
          f.size,
        ]
      );
    }

    await conn.commit();

    return res.status(201).json({
      message: 'Registration submitted successfully.',
      registrationId,
      paperId: data.paperId,
    });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    await removeFiles(uploaded);

    if (err && err.code === 'ER_DUP_ENTRY') {
      const msg = String(err.sqlMessage || err.message || '');
      if (msg.includes('paper_id')) {
        return res.status(409).json({
          message: 'A registration already exists for this Paper ID.',
          errors: { paperId: 'This Paper ID is already registered.' },
        });
      }
      if (msg.includes('transaction_id')) {
        return res.status(409).json({
          message: 'This Transaction ID has already been used.',
          errors: { transactionId: 'This Transaction ID has already been used.' },
        });
      }
      return res.status(409).json({ message: 'Duplicate entry.' });
    }
    return next(err);
  } finally {
    if (conn) conn.release();
    lockKeys.forEach((k) => inFlight.delete(k));
  }
});

module.exports = router;
