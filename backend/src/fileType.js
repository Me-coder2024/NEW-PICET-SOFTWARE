/**
 * File-type detection by CONTENT (magic bytes) + extension check.
 * No third-party dependency needed.
 */
const fs = require('fs/promises');
const path = require('path');

const KIND_INFO = {
  pdf: { exts: ['.pdf'], mime: 'application/pdf' },
  jpg: { exts: ['.jpg', '.jpeg'], mime: 'image/jpeg' },
  png: { exts: ['.png'], mime: 'image/png' },
  docx: {
    exts: ['.docx'],
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
};

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Detect the real kind of a file from its bytes. Returns 'pdf' | 'jpg' | 'png' | 'docx' | null */
async function detectKind(filePath) {
  const buf = await fs.readFile(filePath);
  if (buf.length < 8) return null;

  // PDF: "%PDF-"
  if (buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';

  // PNG
  if (buf.subarray(0, 8).equals(PNG_SIG)) return 'png';

  // DOCX = ZIP container ("PK\x03\x04") holding OOXML content types + Word part
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) {
    const hasContentTypes = buf.includes(Buffer.from('[Content_Types].xml', 'latin1'));
    const hasWordPart =
      buf.includes(Buffer.from('word/document.xml', 'latin1')) ||
      buf.includes(Buffer.from('word/styles.xml', 'latin1')) ||
      buf.includes(Buffer.from('word/settings.xml', 'latin1'));
    if (hasContentTypes && hasWordPart) return 'docx';
  }
  return null;
}

/**
 * Verify that a multer file matches one of the allowed kinds by
 * BOTH its extension and its actual content.
 * @returns {{ ok: true, kind: string, mime: string } | { ok: false, message: string }}
 */
async function verifyFile(file, allowedKinds) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const allowedExts = allowedKinds.flatMap((k) => KIND_INFO[k].exts);
  if (!allowedExts.includes(ext)) {
    return { ok: false, message: `Only ${allowedExts.join(', ')} files are allowed.` };
  }

  const kind = await detectKind(file.path);
  if (!kind || !allowedKinds.includes(kind) || !KIND_INFO[kind].exts.includes(ext)) {
    return {
      ok: false,
      message: 'File content does not match its extension or is not an allowed file type.',
    };
  }
  return { ok: true, kind, mime: KIND_INFO[kind].mime };
}

module.exports = { detectKind, verifyFile };
