const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const config = require('./config');
const { FILE_FIELDS } = require('./constants');

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadDir),
  // Generated, unguessable name - the original name is stored in the DB only
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^.a-z0-9]/g, '');
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

const ALLOWED_EXTS = ['.pdf', '.jpg', '.jpeg', '.png', '.docx'];

const upload = multer({
  storage,
  limits: {
    fileSize: config.maxFileSizeBytes,
    files: Object.keys(FILE_FIELDS).length,
    fields: 30,
    fieldSize: 1024 * 1024, // 1 MB per text field
  },
  // Quick early rejection by extension; content is verified after upload
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTS.includes(ext)) {
      const err = new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname);
      err.message = `File type ${ext || '(none)'} is not allowed.`;
      return cb(err);
    }
    cb(null, true);
  },
});

const registrationUpload = upload.fields(
  Object.keys(FILE_FIELDS).map((name) => ({ name, maxCount: 1 }))
);

/** Delete a list of multer files from disk (ignore errors). */
async function removeFiles(files) {
  await Promise.all(
    (files || []).map((f) => fs.promises.unlink(f.path).catch(() => {}))
  );
}

/** Flatten req.files ({ field: [file] }) into an array. */
function flattenFiles(reqFiles) {
  if (!reqFiles) return [];
  return Object.values(reqFiles).flat();
}

module.exports = { registrationUpload, removeFiles, flattenFiles };
