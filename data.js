export const STORAGE_KEY = 'picet_2027_portal_v4';

export const CONFERENCE_TRACKS = [
  'Artificial Intelligence and Machine Learning',
  'Networking, Cybersecurity and Cognitive Intelligence',
  'Quantum Technologies',
  'Emerging Frontiers and Interdisciplinary Applications'
];

export const INITIAL_STATE = {
  // D1 – Users (Accounts, roles, user profiles and selected attendance mode)
  users: [
    { id: 'USR-101', name: 'Admin Coordinator', email: 'admin@picet.org', contact: '9876500001', role: 'Admin', affiliation: 'Parul University', attendanceMode: 'Offline' },
    { id: 'USR-102', name: 'Meera Patel', email: 'staff@picet.org', contact: '9876501234', role: 'Staff', affiliation: 'Parul University', attendanceMode: 'Offline' },
    { id: 'USR-103', name: 'Siddharth Mehta', email: 'siddharth@picet.org', contact: '9876598765', role: 'Staff', affiliation: 'Parul University', attendanceMode: 'Offline' },
    { id: 'USR-104', name: 'Dr. Neha Iyer', email: 'evaluator@picet.org', contact: '9825011223', role: 'Evaluator', affiliation: 'IIT Gandhinagar', attendanceMode: 'Online' },
    { id: 'USR-105', name: 'Dr. Rohan Shah', email: 'rohan.shah@picet.org', contact: '9825044556', role: 'Evaluator', affiliation: 'NIT Surat', attendanceMode: 'Offline' },
    { id: 'USR-201', name: 'Aarav Sharma', email: 'user@picet.org', contact: '9876543210', role: 'User', affiliation: 'Parul Institute of Engineering & Technology', attendanceMode: 'Offline', coAuthors: 'Dr. K. Verma, Sneha Patel' },
    { id: 'USR-202', name: 'Riya Shah', email: 'riya@picet.org', contact: '9876512345', role: 'User', affiliation: 'NIT Surat', attendanceMode: 'Online', coAuthors: 'Prof. A. Desai' },
    { id: 'USR-203', name: 'Kabir Joshi', email: 'kabir.j@picet.org', contact: '9825077889', role: 'User', affiliation: 'DAIICT Gandhinagar', attendanceMode: 'Offline', coAuthors: 'M. Patel' }
  ],

  // D2 – Abstracts (Abstracts only; no full paper file)
  abstracts: [
    {
      id: 'AB-2027-101',
      paperId: 'PICET-P-001',
      authorId: 'USR-201',
      authorName: 'Aarav Sharma',
      coAuthors: 'Dr. K. Verma, Sneha Patel',
      title: 'AI in Healthcare Diagnostics',
      description: 'Deep learning pipeline for early-stage radiology triage using federated hospital datasets with differential privacy guarantees.',
      topic: 'Artificial Intelligence and Machine Learning',
      submittedAt: '2027-01-04',
      adminRemarks: 'Verified abstract format and track fit.'
    },
    {
      id: 'AB-2027-102',
      paperId: 'PICET-P-002',
      authorId: 'USR-202',
      authorName: 'Riya Shah',
      coAuthors: 'Prof. A. Desai',
      title: 'Zero-Trust Cognitive Network Defense',
      description: 'Adaptive intrusion detection for campus networks combining graph neural networks with cognitive threat scoring.',
      topic: 'Networking, Cybersecurity and Cognitive Intelligence',
      submittedAt: '2027-01-06',
      adminRemarks: 'Assigned for technical evaluation.'
    },
    {
      id: 'AB-2027-103',
      paperId: 'PICET-P-003',
      authorId: 'USR-203',
      authorName: 'Kabir Joshi',
      coAuthors: 'M. Patel',
      title: 'Quantum Computing Error Mitigation',
      description: 'Zero-noise extrapolation techniques tailored for NISQ superconducting circuits under correlated gate noise.',
      topic: 'Quantum Technologies',
      submittedAt: '2027-01-08',
      adminRemarks: 'Pending review completion.'
    },
    {
      id: 'AB-2027-104',
      paperId: 'PICET-P-004',
      authorId: 'USR-201',
      authorName: 'Aarav Sharma',
      coAuthors: 'Sneha Patel',
      title: 'Interdisciplinary Smart Campus Microgrids',
      description: 'Cross-domain optimization of solar-battery microgrids with IoT telemetry for sustainable university campuses.',
      topic: 'Emerging Frontiers and Interdisciplinary Applications',
      submittedAt: '2027-01-09',
      adminRemarks: 'Awaiting evaluator assignment.'
    }
  ],

  // D3 – EvaluatorAssignments (Abstract-to-evaluator assignments)
  assignments: [
    { id: 'ASN-01', abstractId: 'AB-2027-101', evaluatorId: 'USR-104', evaluatorName: 'Dr. Neha Iyer', assignedAt: '2027-01-05' },
    { id: 'ASN-02', abstractId: 'AB-2027-102', evaluatorId: 'USR-105', evaluatorName: 'Dr. Rohan Shah', assignedAt: '2027-01-07' },
    { id: 'ASN-03', abstractId: 'AB-2027-103', evaluatorId: 'USR-104', evaluatorName: 'Dr. Neha Iyer', assignedAt: '2027-01-09' }
  ],

  // D4 – Evaluations (Scores, remarks and evaluation decisions — visible to Evaluator & Admin only)
  evaluations: [
    {
      id: 'EVL-01',
      assignmentId: 'ASN-01',
      abstractId: 'AB-2027-101',
      evaluatorId: 'USR-104',
      evaluatorName: 'Dr. Neha Iyer',
      score: 92,
      decision: 'Recommended',
      remarks: 'Strong methodology and clinical validation.',
      submittedAt: '2027-01-08 11:20'
    },
    {
      id: 'EVL-02',
      assignmentId: 'ASN-02',
      abstractId: 'AB-2027-102',
      evaluatorId: 'USR-105',
      evaluatorName: 'Dr. Rohan Shah',
      score: 86,
      decision: 'Recommended',
      remarks: 'Well-structured security architecture.',
      submittedAt: '2027-01-09 15:45'
    }
  ],

  // D5 – Attendance (Participant ID, mode, method, status, date and time)
  attendance: [
    {
      id: 'ATT-01',
      participantId: 'USR-201',
      participantName: 'Aarav Sharma',
      mode: 'Offline',
      method: 'QR Scan',
      status: 'Present',
      dateTime: '2027-03-12 09:15'
    },
    {
      id: 'ATT-02',
      participantId: 'USR-202',
      participantName: 'Riya Shah',
      mode: 'Online',
      method: 'Online Check-in',
      status: 'Not Checked In',
      dateTime: '—'
    },
    {
      id: 'ATT-03',
      participantId: 'USR-203',
      participantName: 'Kabir Joshi',
      mode: 'Offline',
      method: 'QR Scan',
      status: 'Not Checked In',
      dateTime: '—'
    }
  ]
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_STATE);
    return JSON.parse(raw);
  } catch {
    return structuredClone(INITIAL_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
