import { TRACKS, CATEGORIES, LIMITS, MAX_FILE_BYTES, MAX_FILE_MB, MAX_CO_AUTHORS } from './constants';

export const PAPER_ID_RE = /^[A-Za-z0-9_-]+$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const ORCID_RE = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
export const DRIVE_PREFIX = 'https://drive.google.com/';

const t = (v) => (typeof v === 'string' ? v.trim() : '');

export function expectedFileNames(paperId) {
  const id = t(paperId);
  return {
    paperDocx: `fullpaper_${id}.docx`,
    paperPdf: `fullpaper_${id}.pdf`,
    copyrightForm: `Copyrightform_${id}.pdf`,
  };
}

/** Basic client-side file check: extension, MIME hint and size. */
function checkFile(file, exts, mimes) {
  if (!file) return null;
  const name = file.name.toLowerCase();
  if (!exts.some((e) => name.endsWith(e))) return `Only ${exts.join(', ')} files are allowed.`;
  if (file.type && mimes.length && !mimes.includes(file.type)) return 'The file type is not allowed.';
  if (file.size === 0) return 'The file is empty.';
  if (file.size > MAX_FILE_BYTES) return `File must be ${MAX_FILE_MB} MB or smaller.`;
  return null;
}

const IMG_PDF = {
  exts: ['.pdf', '.jpg', '.jpeg', '.png'],
  mimes: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
};
const PDF = { exts: ['.pdf'], mimes: ['application/pdf'] };
const DOCX = {
  exts: ['.docx'],
  mimes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
};

function validateAuthor(a, prefix, errors) {
  const first = t(a.firstName);
  const last = t(a.lastName);
  const email = t(a.email);
  const orcid = t(a.orcid).toUpperCase();

  if (!first) errors[`${prefix}.firstName`] = 'First name is required.';
  else if (first.length > LIMITS.name) errors[`${prefix}.firstName`] = `Maximum ${LIMITS.name} characters.`;

  if (!last) errors[`${prefix}.lastName`] = 'Last name is required.';
  else if (last.length > LIMITS.name) errors[`${prefix}.lastName`] = `Maximum ${LIMITS.name} characters.`;

  if (!email) errors[`${prefix}.email`] = 'Email is required.';
  else if (!EMAIL_RE.test(email)) errors[`${prefix}.email`] = 'Enter a valid email address.';

  if (orcid && !ORCID_RE.test(orcid)) {
    errors[`${prefix}.orcid`] = 'Use the format 0000-0000-0000-0000 (last character may be X).';
  }
}

/** True when all required submitting author fields are filled & valid (optional ORCID valid if provided). */
export function isSubmittingAuthorValid(author) {
  const errs = {};
  validateAuthor(author || {}, 'submittingAuthor', errs);
  return Object.keys(errs).length === 0;
}

const FILE_SPECS = {
  idProof: IMG_PDF,
  paperDocx: DOCX,
  paperPdf: PDF,
  copyrightForm: PDF,
  paymentProof: IMG_PDF,
};

/** Validate one selected file (extension, MIME hint, empty, 10 MB limit). */
export function validateUploadedFile(field, file) {
  const spec = FILE_SPECS[field];
  if (!file || !spec) return null;
  return checkFile(file, spec.exts, spec.mimes);
}

/** Validate Step 4 camera-ready files for type, size, and exact Paper ID filename. */
export function validatePaperFileNames(form, files) {
  const errors = {};
  const expected = expectedFileNames(form.paperId);
  ['paperDocx', 'paperPdf', 'copyrightForm'].forEach((key) => {
    const f = files[key];
    if (!f) return;
    const typeErr = validateUploadedFile(key, f);
    if (typeErr) errors[key] = typeErr;
    else if (f.name !== expected[key]) {
      errors[key] = `File must be named exactly "${expected[key]}".`;
    }
  });
  return errors;
}

export function validateStep(step, form, files) {
  const errors = {};

  if (step === 0) {
    const paperId = t(form.paperId);
    if (!paperId) errors.paperId = 'Paper ID is required.';
    else if (paperId.length > LIMITS.paperId) errors.paperId = `Maximum ${LIMITS.paperId} characters.`;
    else if (!PAPER_ID_RE.test(paperId)) errors.paperId = 'Use only letters, numbers, - and _.';

    const title = t(form.paperTitle);
    if (!title) errors.paperTitle = 'Paper title is required.';
    else if (title.length > LIMITS.paperTitle) errors.paperTitle = `Maximum ${LIMITS.paperTitle} characters.`;

    if (!form.track) errors.track = 'Please select a track.';
    else if (!TRACKS.includes(form.track)) errors.track = 'Invalid track.';

    const abs = t(form.abstract);
    if (!abs) errors.abstract = 'Abstract is required.';
    else if (abs.length > LIMITS.abstract) errors.abstract = `Maximum ${LIMITS.abstract} characters.`;
  }

  if (step === 1) {
    validateAuthor(form.submittingAuthor, 'submittingAuthor', errors);
    if (form.coAuthors.length > MAX_CO_AUTHORS) {
      errors.coAuthors = `A maximum of ${MAX_CO_AUTHORS} co-authors is allowed.`;
    }
    form.coAuthors.forEach((c, i) => validateAuthor(c, `coAuthors.${i}`, errors));

    const seen = new Set();
    const all = [
      { a: form.submittingAuthor, key: 'submittingAuthor' },
      ...form.coAuthors.map((a, i) => ({ a, key: `coAuthors.${i}` })),
    ];
    all.forEach(({ a, key }) => {
      const email = t(a.email).toLowerCase();
      if (!email) return;
      if (seen.has(email)) {
        if (!errors[`${key}.email`]) errors[`${key}.email`] = 'This email is already used by another author.';
      } else seen.add(email);
    });
  }

  if (step === 2) {
    if (!form.category) errors.category = 'Please choose a registration category.';
    else if (!CATEGORIES.includes(form.category)) errors.category = 'Invalid category.';

    if (form.idMode === 'link') {
      const link = t(form.idDriveLink);
      if (!link) errors.idDriveLink = 'Google Drive link is required.';
      else if (
        !link.startsWith(DRIVE_PREFIX) ||
        link.length <= DRIVE_PREFIX.length ||
        /\s/.test(link)
      ) {
        errors.idDriveLink = `Enter a valid Google Drive link starting with ${DRIVE_PREFIX}`;
      } else if (link.length > 500) errors.idDriveLink = 'Link is too long.';
    } else if (!files.idProof) {
      errors.idProof = 'Please upload your Student / Faculty ID.';
    } else {
      const e = checkFile(files.idProof, IMG_PDF.exts, IMG_PDF.mimes);
      if (e) errors.idProof = e;
    }
  }

  if (step === 3) {
    ['paperDocx', 'paperPdf', 'copyrightForm'].forEach((k) => {
      if (!files[k]) errors[k] = 'This file is required.';
    });
    Object.assign(errors, validatePaperFileNames(form, files));
    if (!t(form.paperId)) {
      errors.paperDocx = errors.paperDocx || 'Enter a valid Paper ID in Step 1 first.';
    }
  }

  if (step === 4) {
    const txn = t(form.transactionId);
    if (!txn) errors.transactionId = 'Transaction ID is required.';
    else if (txn.length > LIMITS.transactionId) errors.transactionId = `Maximum ${LIMITS.transactionId} characters.`;

    if (!files.paymentProof) errors.paymentProof = 'Payment proof is required.';
    else {
      const e = checkFile(files.paymentProof, IMG_PDF.exts, IMG_PDF.mimes);
      if (e) errors.paymentProof = e;
    }
    if (!form.confirmed) errors.confirmed = 'Please confirm the declaration.';
  }

  return errors;
}

/** Which step does an error key belong to? */
export function stepOfKey(key) {
  if (['paperId', 'paperTitle', 'track', 'abstract'].includes(key)) return 0;
  if (key.startsWith('submittingAuthor') || key.startsWith('coAuthors')) return 1;
  if (['category', 'idProof', 'idDriveLink'].includes(key)) return 2;
  if (['paperDocx', 'paperPdf', 'copyrightForm'].includes(key)) return 3;
  return 4;
}

/** Remove all error keys that belong to a step. */
export function withoutStep(errors, step) {
  const next = {};
  Object.entries(errors).forEach(([k, v]) => {
    if (stepOfKey(k) !== step) next[k] = v;
  });
  return next;
}

export const formatBytes = (b) =>
  b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`;
