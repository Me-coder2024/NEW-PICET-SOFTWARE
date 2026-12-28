export const TRACKS = [
  'Artificial Intelligence and Machine Learning',
  'Networking, Cybersecurity and Cognitive Intelligence',
  'Quantum Technologies',
  'Emerging Frontiers and Interdisciplinary Applications',
];

export const CATEGORIES = [
  'Student (B.Tech, M.Tech, PhD)',
  'Academician (National)',
  'Industry (Professionals)',
  'Foreign Student (From outside India)',
  'Academician (International)',
];

export const STEPS = [
  { title: 'Paper Details', subtitle: 'ID, title, track and abstract' },
  { title: 'Author Details', subtitle: 'Submitting author and co-authors' },
  { title: 'Registration Type', subtitle: 'Category and ID proof' },
  { title: 'Camera-Ready Paper', subtitle: 'DOCX, PDF and copyright form' },
  { title: 'Payment Details', subtitle: 'Transaction and confirmation' },
];

export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
export const MAX_CO_AUTHORS = 4;

export const CONFIRMATION_TEXT =
  'I confirm that all the details above are correct, that the attached copyright form is signed by the submitting author on behalf of all co-authors, and that I accept the conference publication terms.';

export const LIMITS = {
  paperId: 50,
  paperTitle: 300,
  abstract: 3000,
  name: 100,
  transactionId: 100,
};

export const emptyAuthor = () => ({
  key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  firstName: '',
  lastName: '',
  email: '',
  orcid: '',
});

export const initialForm = () => ({
  paperId: '',
  paperTitle: '',
  track: '',
  abstract: '',
  submittingAuthor: emptyAuthor(),
  coAuthors: [],
  category: '',
  idMode: 'file', // 'file' | 'link'
  idDriveLink: '',
  transactionId: '',
  confirmed: false,
});

export const initialFiles = () => ({
  idProof: null,
  paperDocx: null,
  paperPdf: null,
  copyrightForm: null,
  paymentProof: null,
});
