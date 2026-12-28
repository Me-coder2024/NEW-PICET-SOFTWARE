const TRACKS = [
  'Artificial Intelligence and Machine Learning',
  'Networking, Cybersecurity and Cognitive Intelligence',
  'Quantum Technologies',
  'Emerging Frontiers and Interdisciplinary Applications',
];

const CATEGORIES = [
  'Student (B.Tech, M.Tech, PhD)',
  'Academician (National)',
  'Industry (Professionals)',
  'Foreign Student (From outside India)',
  'Academician (International)',
];

/**
 * Upload fields accepted by the API.
 * kinds = allowed detected content kinds (see fileType.js)
 */
const FILE_FIELDS = {
  idProof: { fileType: 'id_proof', label: 'Student / Faculty ID', kinds: ['pdf', 'jpg', 'png'] },
  paperDocx: { fileType: 'paper_docx', label: 'Document file (DOCX)', kinds: ['docx'] },
  paperPdf: { fileType: 'paper_pdf', label: 'PDF file', kinds: ['pdf'] },
  copyrightForm: { fileType: 'copyright_form', label: 'Copyright form', kinds: ['pdf'] },
  paymentProof: { fileType: 'payment_proof', label: 'Payment proof', kinds: ['pdf', 'jpg', 'png'] },
};

const MAX_CO_AUTHORS = 4;

module.exports = { TRACKS, CATEGORIES, FILE_FIELDS, MAX_CO_AUTHORS };
