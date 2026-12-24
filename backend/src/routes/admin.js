const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const config = require('../config');
const { Registration } = require('../models/Registration');
const { verifyPassword, signToken, requireAdmin } = require('../adminAuth');
const {
  sortRegistrations,
  streamAbstractBookPdf,
  buildAbstractBookDocx,
  buildRegistrationsCsv,
} = require('../exportAbstractBook');

const router = express.Router();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilterQuery(query = {}) {
  const filter = {};
  const track = typeof query.track === 'string' ? query.track.trim() : '';
  const category = typeof query.category === 'string' ? query.category.trim() : '';
  const q = typeof query.q === 'string' ? query.q.trim() : '';

  if (track) filter.track = track;
  if (category) filter.category = category;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { paperId: rx },
      { paperTitle: rx },
      { transactionId: rx },
      { 'authors.firstName': rx },
      { 'authors.lastName': rx },
      { 'authors.email': rx },
    ];
  }
  return filter;
}

function serializeRegistration(doc) {
  return {
    id: doc._id.toString(),
    paperId: doc.paperId,
    paperTitle: doc.paperTitle,
    track: doc.track,
    abstract: doc.abstract,
    category: doc.category,
    idDriveLink: doc.idDriveLink || null,
    transactionId: doc.transactionId,
    confirmed: doc.confirmed,
    authors: [...(doc.authors || [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
    files: (doc.files || []).map((f) => ({
      fileType: f.fileType,
      originalName: f.originalName,
      mimeType: f.mimeType,
      sizeBytes: f.sizeBytes,
      uploadedAt: f.uploadedAt,
    })),
    createdAt: doc.createdAt,
  };
}

function computeStats(allDocs) {
  const byTrack = {};
  const byCategory = {};
  let totalAuthors = 0;
  let totalFiles = 0;

  for (const doc of allDocs) {
    totalAuthors += (doc.authors || []).length;
    totalFiles += (doc.files || []).length;
    byTrack[doc.track] = (byTrack[doc.track] || 0) + 1;
    byCategory[doc.category] = (byCategory[doc.category] || 0) + 1;
  }

  return {
    totalRegistrations: allDocs.length,
    totalAuthors,
    totalFiles,
    byTrack,
    byCategory,
  };
}

function resolveStoredFile(storedPath) {
  const resolvedBase = path.resolve(config.uploadDir);
  const resolvedTarget = path.resolve(resolvedBase, storedPath || '');
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) return null;
  return resolvedTarget;
}

/**
 * POST /api/admin/login
 */
router.post('/login', (req, res) => {
  const password = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!verifyPassword(password)) {
    return res.status(401).json({ message: 'Incorrect admin password.' });
  }
  const session = signToken();
  return res.json(session);
});

// Protect every route below
router.use(requireAdmin);

/**
 * GET /api/admin/registrations?q=...&track=...&category=...&sort=paperId|newest|oldest
 */
router.get('/registrations', async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);
    const sortMode = typeof req.query.sort === 'string' ? req.query.sort : 'paperId';

    const [filteredDocs, allDocs] = await Promise.all([
      Registration.find(filter).lean(),
      Registration.find({}, { authors: 1, files: 1, track: 1, category: 1 }).lean(),
    ]);

    const sorted = sortRegistrations(filteredDocs, sortMode);

    return res.json({
      registrations: sorted.map(serializeRegistration),
      stats: computeStats(allDocs),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/registrations/:id
 */
router.get('/registrations/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid registration ID.' });
    }
    const doc = await Registration.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Registration not found.' });
    return res.json(serializeRegistration(doc));
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/admin/registrations/:id
 */
router.delete('/registrations/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid registration ID.' });
    }
    const doc = await Registration.findByIdAndDelete(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Registration not found.' });

    // Best-effort cleanup of stored uploaded files
    for (const f of doc.files || []) {
      const fullPath = resolveStoredFile(f.storedPath);
      if (fullPath) {
        fs.promises.unlink(fullPath).catch(() => {});
      }
    }

    return res.json({ message: 'Registration deleted.', id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/registrations/:id/files/:fileType
 */
router.get('/registrations/:id/files/:fileType', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid registration ID.' });
    }
    const doc = await Registration.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Registration not found.' });

    const fileMeta = (doc.files || []).find((f) => f.fileType === req.params.fileType);
    if (!fileMeta) return res.status(404).json({ message: 'File not found.' });

    const fullPath = resolveStoredFile(fileMeta.storedPath);
    if (!fullPath || !fs.existsSync(fullPath)) {
      return res.status(404).json({ message: 'Stored file is missing on server.' });
    }

    return res.download(fullPath, fileMeta.originalName);
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/export/pdf
 * Exact conference Abstract Book PDF: INDEX table + formatted paper abstracts.
 */
router.get('/export/pdf', async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);
    const sortMode = typeof req.query.sort === 'string' ? req.query.sort : 'paperId';
    const docs = await Registration.find(filter).lean();
    const sorted = sortRegistrations(docs, sortMode);
    streamAbstractBookPdf(sorted, res);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/export/docx
 * Editable Word (.docx) Abstract Book: INDEX table + formatted paper abstracts.
 */
router.get('/export/docx', async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);
    const sortMode = typeof req.query.sort === 'string' ? req.query.sort : 'paperId';
    const docs = await Registration.find(filter).lean();
    const sorted = sortRegistrations(docs, sortMode);
    const buffer = await buildAbstractBookDocx(sorted);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="PiCET-2027-Abstract-Book.docx"');
    return res.send(buffer);
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/export/csv
 */
router.get('/export/csv', async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query);
    const sortMode = typeof req.query.sort === 'string' ? req.query.sort : 'paperId';
    const docs = await Registration.find(filter).lean();
    const sorted = sortRegistrations(docs, sortMode);
    const csv = buildRegistrationsCsv(sorted);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="PiCET-2027-Registrations.csv"');
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
