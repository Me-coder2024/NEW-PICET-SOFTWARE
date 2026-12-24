const express = require('express');
const path = require('path');
const multer = require('multer');
const config = require('../config');
const { FILE_FIELDS } = require('../constants');
const { validateRegistration } = require('../validation');
const { verifyFile } = require('../fileType');
const { registrationUpload, removeFiles, flattenFiles } = require('../upload');
const { Registration, CI_COLLATION } = require('../models/Registration');

const router = express.Router();

// Guards against double submission of the same Paper ID / Transaction ID while
// a request is still being processed (DB unique indexes cover completed ones).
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
      const exists = await Registration.exists({ paperId }).collation(CI_COLLATION);
      result.paperIdAvailable = !exists;
    }
    if (transactionId) {
      const exists = await Registration.exists({ transactionId }).collation(CI_COLLATION);
      result.transactionIdAvailable = !exists;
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

    // 4. Build embedded authors & files arrays and save as one atomic MongoDB document
    const authors = [
      {
        firstName: data.submittingAuthor.firstName,
        lastName: data.submittingAuthor.lastName,
        email: data.submittingAuthor.email,
        orcid: data.submittingAuthor.orcid || null,
        isSubmitting: true,
        position: 0,
      },
      ...data.coAuthors.map((a, idx) => ({
        firstName: a.firstName,
        lastName: a.lastName,
        email: a.email,
        orcid: a.orcid || null,
        isSubmitting: false,
        position: idx + 1,
      })),
    ];

    const files = [];
    for (const [field, spec] of Object.entries(FILE_FIELDS)) {
      const f = req.files && req.files[field] && req.files[field][0];
      if (!f) continue;
      files.push({
        fileType: spec.fileType,
        originalName: f.originalname.slice(0, 255),
        storedPath: path.relative(config.uploadDir, f.path).split(path.sep).join('/'),
        mimeType: f.detectedMime || f.mimetype,
        sizeBytes: f.size,
      });
    }

    const doc = await Registration.create({
      paperId: data.paperId,
      paperTitle: data.paperTitle,
      track: data.track,
      abstract: data.abstract,
      category: data.category,
      idDriveLink: data.idDriveLink || null,
      transactionId: data.transactionId,
      confirmed: Boolean(data.confirmed),
      authors,
      files,
    });

    return res.status(201).json({
      message: 'Registration submitted successfully.',
      registrationId: doc._id.toString(),
      paperId: doc.paperId,
    });
  } catch (err) {
    await removeFiles(uploaded);

    if (err && err.code === 11000) {
      const dupKeys = Object.keys(err.keyPattern || {});
      const msg = String(err.message || '');
      if (dupKeys.includes('paperId') || msg.includes('paperId')) {
        return res.status(409).json({
          message: 'A registration already exists for this Paper ID.',
          errors: { paperId: 'This Paper ID is already registered.' },
        });
      }
      if (dupKeys.includes('transactionId') || msg.includes('transactionId')) {
        return res.status(409).json({
          message: 'This Transaction ID has already been used.',
          errors: { transactionId: 'This Transaction ID has already been used.' },
        });
      }
      return res.status(409).json({ message: 'Duplicate entry.' });
    }
    return next(err);
  } finally {
    lockKeys.forEach((k) => inFlight.delete(k));
  }
});

module.exports = router;
