/**
 * Server-side validation (mirrors the frontend rules).
 */
const { TRACKS, CATEGORIES, MAX_CO_AUTHORS } = require('./constants');

const PAPER_ID_RE = /^[A-Za-z0-9_-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ORCID_RE = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
const DRIVE_PREFIX = 'https://drive.google.com/';

const str = (v) => (typeof v === 'string' ? v.trim() : '');

function validateAuthor(author, prefix, errors) {
  const a = {
    firstName: str(author && author.firstName),
    lastName: str(author && author.lastName),
    email: str(author && author.email).toLowerCase(),
    orcid: str(author && author.orcid).toUpperCase(),
  };
  if (!a.firstName) errors[`${prefix}.firstName`] = 'First name is required.';
  else if (a.firstName.length > 100) errors[`${prefix}.firstName`] = 'First name must be at most 100 characters.';

  if (!a.lastName) errors[`${prefix}.lastName`] = 'Last name is required.';
  else if (a.lastName.length > 100) errors[`${prefix}.lastName`] = 'Last name must be at most 100 characters.';

  if (!a.email) errors[`${prefix}.email`] = 'Email is required.';
  else if (a.email.length > 254 || !EMAIL_RE.test(a.email)) errors[`${prefix}.email`] = 'Enter a valid email address.';

  if (a.orcid && !ORCID_RE.test(a.orcid)) {
    errors[`${prefix}.orcid`] = 'ORCID iD must be in the format 0000-0000-0000-0000 (last character may be X).';
  }
  return a;
}

/**
 * @param {object} body  req.body (text fields)
 * @param {object} files req.files grouped by field name
 * @returns {{ errors: object, data: object }}
 */
function validateRegistration(body, files) {
  const errors = {};
  const file = (name) => (files && files[name] && files[name][0]) || null;

  // ---------- Step 1: Paper ----------
  const paperId = str(body.paperId);
  const paperTitle = str(body.paperTitle);
  const track = str(body.track);
  const abstract = str(body.abstract);

  if (!paperId) errors.paperId = 'Paper ID is required.';
  else if (paperId.length > 50) errors.paperId = 'Paper ID must be at most 50 characters.';
  else if (!PAPER_ID_RE.test(paperId)) errors.paperId = 'Paper ID may contain only letters, numbers, - and _.';

  if (!paperTitle) errors.paperTitle = 'Paper title is required.';
  else if (paperTitle.length > 300) errors.paperTitle = 'Paper title must be at most 300 characters.';

  if (!track) errors.track = 'Please select a track.';
  else if (!TRACKS.includes(track)) errors.track = 'Invalid track selected.';

  if (!abstract) errors.abstract = 'Abstract is required.';
  else if (abstract.length > 3000) errors.abstract = 'Abstract must be at most 3000 characters.';

  // ---------- Step 2: Authors ----------
  let rawSubmitting = {};
  let rawCoAuthors = [];
  try {
    rawSubmitting = body.submittingAuthor ? JSON.parse(body.submittingAuthor) : {};
  } catch {
    errors.submittingAuthor = 'Submitting author data is malformed.';
  }
  try {
    rawCoAuthors = body.coAuthors ? JSON.parse(body.coAuthors) : [];
    if (!Array.isArray(rawCoAuthors)) throw new Error('not array');
  } catch {
    errors.coAuthors = 'Co-author data is malformed.';
    rawCoAuthors = [];
  }
  if (rawCoAuthors.length > MAX_CO_AUTHORS) {
    errors.coAuthors = `A maximum of ${MAX_CO_AUTHORS} co-authors is allowed.`;
  }

  const submittingAuthor = validateAuthor(rawSubmitting, 'submittingAuthor', errors);
  const coAuthors = rawCoAuthors.map((c, i) => validateAuthor(c, `coAuthors.${i}`, errors));

  // Unique emails within one registration
  const seen = new Map();
  [{ a: submittingAuthor, key: 'submittingAuthor' }, ...coAuthors.map((a, i) => ({ a, key: `coAuthors.${i}` }))]
    .forEach(({ a, key }) => {
      if (!a.email) return;
      if (seen.has(a.email)) {
        if (!errors[`${key}.email`]) errors[`${key}.email`] = 'This email is already used by another author.';
      } else {
        seen.set(a.email, key);
      }
    });

  // ---------- Step 3: Registration type ----------
  const category = str(body.category);
  const idDriveLink = str(body.idDriveLink);
  const idProofFile = file('idProof');

  if (!category) errors.category = 'Please select a registration category.';
  else if (!CATEGORIES.includes(category)) errors.category = 'Invalid category selected.';

  if (idProofFile && idDriveLink) {
    errors.idProof = 'Provide either an ID file or a Google Drive link, not both.';
  } else if (!idProofFile && !idDriveLink) {
    errors.idProof = 'Upload your Student / Faculty ID or provide a Google Drive link.';
  } else if (idDriveLink) {
    if (idDriveLink.length > 500) errors.idDriveLink = 'Link must be at most 500 characters.';
    else if (
      !idDriveLink.startsWith(DRIVE_PREFIX) ||
      idDriveLink.length <= DRIVE_PREFIX.length ||
      /\s/.test(idDriveLink)
    ) {
      errors.idDriveLink = `Enter a valid Google Drive link starting with ${DRIVE_PREFIX}`;
    }
  }

  // ---------- Step 4: Camera-ready files ----------
  const expectedNames = {
    paperDocx: `fullpaper_${paperId}.docx`,
    paperPdf: `fullpaper_${paperId}.pdf`,
    copyrightForm: `Copyrightform_${paperId}.pdf`,
  };
  Object.entries(expectedNames).forEach(([field, expected]) => {
    const f = file(field);
    if (!f) errors[field] = 'This file is required.';
    else if (!errors.paperId && f.originalname !== expected) {
      errors[field] = `File must be named exactly "${expected}".`;
    }
  });

  // ---------- Step 5: Payment ----------
  const transactionId = str(body.transactionId);
  if (!transactionId) errors.transactionId = 'Transaction ID is required.';
  else if (transactionId.length > 100) errors.transactionId = 'Transaction ID must be at most 100 characters.';

  if (!file('paymentProof')) errors.paymentProof = 'Payment proof is required.';

  const confirmed = body.confirmed === 'true' || body.confirmed === true || body.confirmed === '1';
  if (!confirmed) errors.confirmed = 'You must confirm the declaration to submit.';

  return {
    errors,
    data: {
      paperId,
      paperTitle,
      track,
      abstract,
      submittingAuthor,
      coAuthors,
      category,
      idDriveLink: idProofFile ? null : idDriveLink || null,
      transactionId,
      confirmed,
    },
  };
}

module.exports = { validateRegistration, PAPER_ID_RE };
