const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const config = require('../config');
const { Registration } = require('../models/Registration');
const { PortalUser, PORTAL_ROLES } = require('../models/PortalUser');
const {
  verifyPassword,
  hashPassword,
  verifyHashedPassword,
  signToken,
  requireAuth,
  requireRole,
} = require('../adminAuth');
const {
  sortRegistrations,
  streamAbstractBookPdf,
  buildAbstractBookDocx,
  buildRegistrationsCsv,
} = require('../exportAbstractBook');
const { sendRoleAssignmentEmail } = require('../mailer');

const router = express.Router();

// Prevent browser/proxy caching on authenticated admin endpoints
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilterQuery(query = {}, user = null) {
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
      { adminRemarks: rx },
      { assignedEvaluatorName: rx },
      { 'authors.firstName': rx },
      { 'authors.lastName': rx },
      { 'authors.email': rx },
    ];
  }

  // Evaluators only see papers assigned to them
  if (user && user.role === 'Evaluator') {
    if (mongoose.isValidObjectId(user.id)) {
      filter.assignedEvaluator = new mongoose.Types.ObjectId(user.id);
    } else {
      filter._id = null;
    }
  }

  return filter;
}

function serializeRegistration(doc) {
  const evaluation = doc.evaluation || {};
  const attendance = doc.attendance || {};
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
    adminRemarks: doc.adminRemarks || '',
    attendanceMode: doc.attendanceMode || 'Offline',
    assignedEvaluatorId: doc.assignedEvaluator ? doc.assignedEvaluator.toString() : '',
    assignedEvaluatorName: doc.assignedEvaluatorName || '',
    evaluation: {
      score: typeof evaluation.score === 'number' ? evaluation.score : null,
      decision: evaluation.decision || '',
      remarks: evaluation.remarks || '',
      evaluatedByName: evaluation.evaluatedByName || '',
      evaluatedAt: evaluation.evaluatedAt || null,
    },
    attendance: {
      status: attendance.status || 'Pending',
      method: attendance.method || '',
      recordedBy: attendance.recordedBy || '',
      recordedAt: attendance.recordedAt || null,
    },
    createdAt: doc.createdAt,
  };
}

function serializeUser(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    contact: doc.contact || '',
    affiliation: doc.affiliation || '',
    active: doc.active !== false,
    createdAt: doc.createdAt,
  };
}

function computeStats(allDocs, portalUsers = []) {
  const byTrack = {};
  const byCategory = {};
  let totalAuthors = 0;
  let totalFiles = 0;
  let assignedCount = 0;
  let evaluatedCount = 0;
  let presentCount = 0;
  let offlineCount = 0;
  let onlineCount = 0;

  for (const doc of allDocs) {
    totalAuthors += (doc.authors || []).length;
    totalFiles += (doc.files || []).length;
    byTrack[doc.track] = (byTrack[doc.track] || 0) + 1;
    byCategory[doc.category] = (byCategory[doc.category] || 0) + 1;

    if (doc.assignedEvaluator) assignedCount += 1;
    if (doc.evaluation && typeof doc.evaluation.score === 'number') evaluatedCount += 1;
    if (doc.attendance && doc.attendance.status === 'Present') presentCount += 1;
    if (doc.attendanceMode === 'Online') onlineCount += 1;
    else offlineCount += 1;
  }

  let totalStaff = 0;
  let totalEvaluators = 0;
  let totalAdmins = 0;
  for (const u of portalUsers) {
    if (u.role === 'Staff') totalStaff += 1;
    else if (u.role === 'Evaluator') totalEvaluators += 1;
    else if (u.role === 'Admin') totalAdmins += 1;
  }

  return {
    totalRegistrations: allDocs.length,
    totalAuthors,
    totalFiles,
    assignedCount,
    evaluatedCount,
    presentCount,
    offlineCount,
    onlineCount,
    totalPortalUsers: portalUsers.length,
    totalStaff,
    totalEvaluators,
    totalAdmins,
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
 * Supports:
 *  - Master Admin password login: { password, expectedRole? }
 *  - Portal user account login:   { email, password, expectedRole? }
 */
router.post('/login', async (req, res, next) => {
  try {
    const email = req.body && typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = req.body && typeof req.body.password === 'string' ? req.body.password : '';
    const rawExpected =
      req.body && typeof req.body.expectedRole === 'string' ? req.body.expectedRole.trim() : '';
    const expectedRole = PORTAL_ROLES.includes(rawExpected) ? rawExpected : '';

    if (!password) {
      return res.status(400).json({ message: 'Password is required.' });
    }

    const portalPath = (role) => `/${String(role).toLowerCase()}`;

    // 1. Account login (Admin / Staff / Evaluator stored in MongoDB)
    if (email) {
      const user = await PortalUser.findOne({ email }).lean();
      if (!user || !verifyHashedPassword(password, user.passwordHash)) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }
      if (user.active === false) {
        return res.status(403).json({ message: 'This account has been deactivated by an Admin.' });
      }
      if (expectedRole && user.role !== expectedRole) {
        return res.status(403).json({
          message: `This is a ${user.role} account. Please sign in at ${portalPath(user.role)}.`,
        });
      }
      const session = signToken({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      });
      return res.json(session);
    }

    // 2. Master Admin password login (ADMIN_PASSWORD in backend/.env)
    if (expectedRole && expectedRole !== 'Admin') {
      return res.status(403).json({
        message: `Please sign in with your ${expectedRole} email and password.`,
      });
    }
    if (!verifyPassword(password)) {
      return res.status(401).json({ message: 'Incorrect admin password.' });
    }
    return res.json(signToken({ id: 'master', name: 'Admin', email: '', role: 'Admin' }));
  } catch (err) {
    return next(err);
  }
});

// Protect every route below
router.use(requireAuth);

/**
 * GET /api/admin/me
 */
router.get('/me', (req, res) => {
  return res.json({ user: req.user });
});

/* ==================== Portal Users (Admin only) ==================== */

router.get('/users', requireRole('Admin'), async (_req, res, next) => {
  try {
    const users = await PortalUser.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
    return res.json({ users: users.map(serializeUser) });
  } catch (err) {
    return next(err);
  }
});

router.get('/evaluators', requireRole('Admin'), async (_req, res, next) => {
  try {
    const evaluators = await PortalUser.find(
      { role: 'Evaluator', active: true },
      { passwordHash: 0 }
    )
      .sort({ name: 1 })
      .lean();
    return res.json({ evaluators: evaluators.map(serializeUser) });
  } catch (err) {
    return next(err);
  }
});

router.post('/users', requireRole('Admin'), async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const role = typeof req.body?.role === 'string' ? req.body.role.trim() : '';
    const contact = typeof req.body?.contact === 'string' ? req.body.contact.trim() : '';
    const affiliation = typeof req.body?.affiliation === 'string' ? req.body.affiliation.trim() : '';

    if (!name) return res.status(400).json({ message: 'Full name is required.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (!PORTAL_ROLES.includes(role)) {
      return res.status(400).json({ message: `Role must be one of: ${PORTAL_ROLES.join(', ')}.` });
    }

    const user = await PortalUser.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      contact,
      affiliation,
      active: true,
    });

    const emailStatus = await sendRoleAssignmentEmail({ name, email, role, password });

    return res.status(201).json({ user: serializeUser(user), emailStatus });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: 'A portal account with this email already exists.' });
    }
    return next(err);
  }
});

router.patch('/users/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    const existing = await PortalUser.findById(req.params.id, {
      email: 1,
      passwordHash: 1,
    }).lean();
    if (!existing) return res.status(404).json({ message: 'User not found.' });

    // Once email and password are set, they cannot be modified again
    if (typeof req.body?.email === 'string') {
      const requestedEmail = req.body.email.trim().toLowerCase();
      if (requestedEmail && existing.email && requestedEmail !== existing.email) {
        return res.status(403).json({ message: 'Email cannot be changed once set.' });
      }
    }
    if (typeof req.body?.password === 'string' && req.body.password.length > 0) {
      if (existing.passwordHash) {
        return res.status(403).json({ message: 'Password cannot be changed once set.' });
      }
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
      }
    }

    const update = {};
    if (typeof req.body?.name === 'string' && req.body.name.trim()) update.name = req.body.name.trim();
    if (typeof req.body?.contact === 'string') update.contact = req.body.contact.trim();
    if (typeof req.body?.affiliation === 'string') update.affiliation = req.body.affiliation.trim();
    if (typeof req.body?.active === 'boolean') update.active = req.body.active;
    if (typeof req.body?.role === 'string' && PORTAL_ROLES.includes(req.body.role)) {
      update.role = req.body.role;
    }
    if (!existing.passwordHash && typeof req.body?.password === 'string' && req.body.password.length >= 6) {
      update.passwordHash = hashPassword(req.body.password);
    }

    const user = await PortalUser.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, projection: { passwordHash: 0 } }
    ).lean();

    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Keep cached evaluator display name in sync if renamed
    if (update.name) {
      await Registration.updateMany(
        { assignedEvaluator: user._id },
        { $set: { assignedEvaluatorName: user.name } }
      );
    }

    return res.json({ user: serializeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.delete('/users/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    const user = await PortalUser.findByIdAndDelete(req.params.id).lean();
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Unassign removed evaluator from any assigned papers
    await Registration.updateMany(
      { assignedEvaluator: user._id },
      { $set: { assignedEvaluator: null, assignedEvaluatorName: '' } }
    );

    return res.json({ message: 'Account removed.', id: req.params.id });
  } catch (err) {
    return next(err);
  }
});

/* ==================== Registrations & Role-Scoped Views ==================== */

/**
 * GET /api/admin/registrations?q=...&track=...&category=...&sort=paperId|newest|oldest
 */
router.get('/registrations', async (req, res, next) => {
  try {
    const filter = buildFilterQuery(req.query, req.user);
    const sortMode = typeof req.query.sort === 'string' ? req.query.sort : 'paperId';

    const statsFilter =
      req.user.role === 'Evaluator' && mongoose.isValidObjectId(req.user.id)
        ? { assignedEvaluator: new mongoose.Types.ObjectId(req.user.id) }
        : {};

    const [filteredDocs, allDocs, portalUsers] = await Promise.all([
      Registration.find(filter).lean(),
      Registration.find(statsFilter, {
        authors: 1,
        files: 1,
        track: 1,
        category: 1,
        assignedEvaluator: 1,
        evaluation: 1,
        attendance: 1,
        attendanceMode: 1,
      }).lean(),
      req.user.role === 'Admin'
        ? PortalUser.find({}, { role: 1 }).lean()
        : Promise.resolve([]),
    ]);

    const sorted = sortRegistrations(filteredDocs, sortMode);

    return res.json({
      registrations: sorted.map(serializeRegistration),
      stats: computeStats(allDocs, portalUsers),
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

    if (
      req.user.role === 'Evaluator' &&
      (!doc.assignedEvaluator || doc.assignedEvaluator.toString() !== req.user.id)
    ) {
      return res.status(403).json({ message: 'This paper is not assigned to you.' });
    }

    return res.json(serializeRegistration(doc));
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/registrations/:id/remark  (Admin only)
 */
router.patch('/registrations/:id/remark', requireRole('Admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid registration ID.' });
    }
    const adminRemarks =
      typeof req.body?.adminRemarks === 'string' ? req.body.adminRemarks.trim().slice(0, 1000) : '';

    const doc = await Registration.findByIdAndUpdate(
      req.params.id,
      { $set: { adminRemarks } },
      { new: true }
    ).lean();

    if (!doc) return res.status(404).json({ message: 'Registration not found.' });
    return res.json({ registration: serializeRegistration(doc) });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/registrations/:id/assign  (Admin only)
 */
router.patch('/registrations/:id/assign', requireRole('Admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid registration ID.' });
    }
    const evaluatorId =
      typeof req.body?.evaluatorId === 'string' ? req.body.evaluatorId.trim() : '';

    let assignedEvaluator = null;
    let assignedEvaluatorName = '';

    if (evaluatorId) {
      if (!mongoose.isValidObjectId(evaluatorId)) {
        return res.status(400).json({ message: 'Invalid evaluator ID.' });
      }
      const ev = await PortalUser.findOne({ _id: evaluatorId, role: 'Evaluator' }).lean();
      if (!ev) return res.status(404).json({ message: 'Evaluator account not found.' });
      assignedEvaluator = ev._id;
      assignedEvaluatorName = ev.name;
    }

    const doc = await Registration.findByIdAndUpdate(
      req.params.id,
      { $set: { assignedEvaluator, assignedEvaluatorName } },
      { new: true }
    ).lean();

    if (!doc) return res.status(404).json({ message: 'Registration not found.' });
    return res.json({ registration: serializeRegistration(doc) });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/admin/registrations/:id/evaluate  (Admin or assigned Evaluator)
 */
router.post(
  '/registrations/:id/evaluate',
  requireRole('Admin', 'Evaluator'),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid registration ID.' });
      }
      const existing = await Registration.findById(req.params.id).lean();
      if (!existing) return res.status(404).json({ message: 'Registration not found.' });

      if (
        req.user.role === 'Evaluator' &&
        (!existing.assignedEvaluator || existing.assignedEvaluator.toString() !== req.user.id)
      ) {
        return res.status(403).json({ message: 'You can only evaluate papers assigned to you.' });
      }

      const rawScore = Number(req.body?.score);
      if (!Number.isFinite(rawScore) || rawScore < 0 || rawScore > 100) {
        return res.status(400).json({ message: 'Score must be a number between 0 and 100.' });
      }
      const decision = typeof req.body?.decision === 'string' ? req.body.decision.trim() : '';
      if (!['Approved', 'Revision', 'Rejected'].includes(decision)) {
        return res
          .status(400)
          .json({ message: 'Decision must be Approved, Revision, or Rejected.' });
      }
      const remarks =
        typeof req.body?.remarks === 'string' ? req.body.remarks.trim().slice(0, 2000) : '';

      const doc = await Registration.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            evaluation: {
              score: Math.round(rawScore * 100) / 100,
              decision,
              remarks,
              evaluatedBy: req.user.id,
              evaluatedByName: req.user.name,
              evaluatedAt: new Date(),
            },
          },
        },
        { new: true }
      ).lean();

      return res.json({ registration: serializeRegistration(doc) });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * PATCH /api/admin/registrations/:id/attendance-mode  (Admin or Staff)
 */
router.patch(
  '/registrations/:id/attendance-mode',
  requireRole('Admin', 'Staff'),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid registration ID.' });
      }
      const attendanceMode =
        typeof req.body?.attendanceMode === 'string' ? req.body.attendanceMode.trim() : '';
      if (!['Offline', 'Online'].includes(attendanceMode)) {
        return res.status(400).json({ message: 'Attendance mode must be Offline or Online.' });
      }

      const doc = await Registration.findByIdAndUpdate(
        req.params.id,
        { $set: { attendanceMode } },
        { new: true }
      ).lean();

      if (!doc) return res.status(404).json({ message: 'Registration not found.' });
      return res.json({ registration: serializeRegistration(doc) });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * POST /api/admin/registrations/:id/attendance  (Admin or Staff)
 */
router.post(
  '/registrations/:id/attendance',
  requireRole('Admin', 'Staff'),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid registration ID.' });
      }
      const status = typeof req.body?.status === 'string' ? req.body.status.trim() : 'Present';
      if (!['Pending', 'Present', 'Absent'].includes(status)) {
        return res.status(400).json({ message: 'Status must be Pending, Present, or Absent.' });
      }
      const method =
        typeof req.body?.method === 'string' && req.body.method.trim()
          ? req.body.method.trim().slice(0, 80)
          : 'Desk Manual';

      const doc = await Registration.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            attendance: {
              status,
              method,
              recordedBy: req.user.name,
              recordedAt: status === 'Pending' ? null : new Date(),
            },
          },
        },
        { new: true }
      ).lean();

      if (!doc) return res.status(404).json({ message: 'Registration not found.' });
      return res.json({ registration: serializeRegistration(doc) });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * DELETE /api/admin/registrations/:id  (Admin only)
 */
router.delete('/registrations/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid registration ID.' });
    }
    const doc = await Registration.findByIdAndDelete(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Registration not found.' });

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
 * Admin: all files | Evaluator: paper_pdf & paper_docx of assigned papers only
 */
router.get(
  '/registrations/:id/files/:fileType',
  requireRole('Admin', 'Evaluator'),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid registration ID.' });
      }
      const doc = await Registration.findById(req.params.id).lean();
      if (!doc) return res.status(404).json({ message: 'Registration not found.' });

      if (req.user.role === 'Evaluator') {
        const assigned = doc.assignedEvaluator && doc.assignedEvaluator.toString() === req.user.id;
        if (!assigned || !['paper_pdf', 'paper_docx'].includes(req.params.fileType)) {
          return res.status(403).json({ message: 'Access denied for this file.' });
        }
      }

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
  }
);

/* ==================== Abstract Book Exports (Admin only) ==================== */

router.get('/export/pdf', requireRole('Admin'), async (req, res, next) => {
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

router.get('/export/docx', requireRole('Admin'), async (req, res, next) => {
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

router.get('/export/csv', requireRole('Admin'), async (req, res, next) => {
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
