import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, TRACKS } from '../constants';
import {
  adminLogin,
  assignEvaluatorToPaper,
  clearAdminToken,
  createPortalUser,
  deleteAdminRegistration,
  deletePortalUser,
  downloadAdminExport,
  downloadAdminFile,
  fetchAdminRegistrations,
  fetchEvaluators,
  fetchPortalMe,
  fetchPortalUsers,
  getAdminToken,
  getAdminUser,
  recordPaperAttendance,
  setPortalScope,
  submitPaperEvaluation,
  updateAdminRemark,
  updateAttendanceMode,
  updatePortalUser,
} from '../api';
import Logos from './Logos';
import { EvaluateModal, RemarkModal, UserAccountModal } from './PortalModals';
import '../admin.css';

const FILE_TYPE_LABELS = {
  id_proof: 'Student / Faculty ID',
  paper_docx: 'Camera-Ready DOCX',
  paper_pdf: 'Camera-Ready PDF',
  copyright_form: 'Signed Copyright Form',
  payment_proof: 'Payment Proof',
};

const ROLE_MENUS = {
  Admin: [
    { key: 'overview', label: 'Home' },
    { key: 'registrations', label: 'Registrations' },
    { key: 'abstracts', label: 'Abstracts' },
    { key: 'users', label: 'Manage Users' },
    { key: 'evaluator', label: 'Assign Evaluator' },
    { key: 'attendance', label: 'Staff & Attendance' },
    { key: 'authors', label: 'Authors & Payments' },
    { key: 'files', label: 'Files & Exports' },
  ],
  Staff: [
    { key: 'overview', label: 'Home' },
    { key: 'participants', label: 'Participant List' },
    { key: 'attendance', label: 'Record Attendance' },
  ],
  Evaluator: [
    { key: 'overview', label: 'Home' },
    { key: 'assigned', label: 'Assigned Abstracts' },
  ],
};

function Icon({ name }) {
  const props = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (name) {
    case 'leaf':
      return (
        <svg {...props} width={18} height={18} strokeWidth={2.2}>
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );
    case 'overview':
      return (
        <svg {...props}>
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    case 'registrations':
    case 'assigned':
      return (
        <svg {...props}>
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case 'abstracts':
      return (
        <svg {...props}>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case 'users':
    case 'participants':
    case 'authors':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'evaluator':
      return (
        <svg {...props}>
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
    case 'attendance':
      return (
        <svg {...props}>
          <path d="m3 17 2 2 4-4" />
          <path d="m3 7 2 2 4-4" />
          <path d="M13 6h8" />
          <path d="M13 12h8" />
          <path d="M13 18h8" />
        </svg>
      );
    case 'files':
      return (
        <svg {...props}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...props}>
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'mapPin':
      return (
        <svg {...props}>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props} width={16} height={16}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...props} width={20} height={20}>
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    default:
      return null;
  }
}

function decisionBadgeClass(decision) {
  if (decision === 'Approved') return 'ap-badge-green';
  if (decision === 'Revision') return 'ap-badge-amber';
  if (decision === 'Rejected') return 'ap-badge-red';
  return 'ap-badge-slate';
}

function attendanceBadgeClass(status) {
  if (status === 'Present') return 'ap-badge-green';
  if (status === 'Absent') return 'ap-badge-red';
  return 'ap-badge-amber';
}

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getSubmittingAuthor(reg) {
  const authors = reg.authors || [];
  return authors.find((a) => a.isSubmitting) || authors[0] || null;
}

const EMPTY_STATS = {
  totalRegistrations: 0,
  totalAuthors: 0,
  totalFiles: 0,
  assignedCount: 0,
  evaluatedCount: 0,
  presentCount: 0,
  offlineCount: 0,
  onlineCount: 0,
  totalPortalUsers: 0,
  totalStaff: 0,
  totalEvaluators: 0,
  totalAdmins: 0,
  byTrack: {},
  byCategory: {},
};

const PORTAL_ROLE_MAP = {
  admin: 'Admin',
  staff: 'Staff',
  evaluator: 'Evaluator',
};

const PORTAL_COPY = {
  Admin: {
    badge: 'Admin Portal',
    title: 'Admin Sign In',
    subtitle: 'Sign in with your master Admin password or Admin account.',
    hint: 'Use the master password from backend/.env or an Admin account.',
  },
  Staff: {
    badge: 'Staff Portal',
    title: 'Staff Sign In',
    subtitle: 'Sign in with your assigned Staff email and password.',
    hint: 'Staff accounts are created by Admin under Manage Users.',
  },
  Evaluator: {
    badge: 'Evaluator Portal',
    title: 'Evaluator Sign In',
    subtitle: 'Sign in with your assigned Evaluator email and password.',
    hint: 'Evaluator accounts are created by Admin under Manage Users.',
  },
};

export default function AdminPanel({ portal = 'home', onNavigate }) {
  const portalRole = PORTAL_ROLE_MAP[portal] || null;
  if (portalRole) setPortalScope(portalRole);

  const [authed, setAuthed] = useState(() =>
    Boolean(portalRole && getAdminToken(portalRole))
  );
  const [currentUser, setCurrentUser] = useState(
    () => (portalRole && getAdminUser(portalRole)) || { role: portalRole || 'Admin', name: portalRole || 'Admin' }
  );
  const [loginMode, setLoginMode] = useState(portalRole === 'Admin' ? 'master' : 'account'); // 'master' | 'account'
  const [loginEmail, setLoginEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activePage, setActivePage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [portalUsers, setPortalUsers] = useState([]);
  const [evaluators, setEvaluators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortMode, setSortMode] = useState('paperId');

  // Staff attendance quick form selection
  const [qrPaperId, setQrPaperId] = useState('');
  const [onlinePaperId, setOnlinePaperId] = useState('');

  // Modals & busy flags
  const [exporting, setExporting] = useState('');
  const [downloadingFile, setDownloadingFile] = useState('');
  const [selected, setSelected] = useState(null);
  const [remarkTarget, setRemarkTarget] = useState(null);
  const [evalTarget, setEvalTarget] = useState(null);
  const [userModal, setUserModal] = useState(null); // null | { editing: user|null }
  const [modalBusy, setModalBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const role = portalRole || currentUser?.role || 'Admin';
  const menuItems = ROLE_MENUS[role] || ROLE_MENUS.Admin;
  const skipNextMeVerifyRef = useRef(false);
  const loadSeqRef = useRef(0);

  const goPortal = useCallback(
    (target) => {
      setLoginError('');
      setError('');
      if (onNavigate) {
        onNavigate(target);
      } else {
        const nextPath = `/${target}`;
        if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
      }
    },
    [onNavigate]
  );

  // Sync session & UI state whenever the user navigates between /home, /admin, /staff, and /evaluator
  useEffect(() => {
    loadSeqRef.current += 1;
    setSidebarOpen(false);
    setSelected(null);
    setRemarkTarget(null);
    setEvalTarget(null);
    setUserModal(null);
    setConfirmDeleteId('');
    setConfirmDeleteUserId('');
    setError('');
    setLoginError('');
    setPassword('');
    setActivePage('overview');

    if (!portalRole) {
      setAuthed(false);
      setRegistrations([]);
      setPortalUsers([]);
      setEvaluators([]);
      return;
    }

    setPortalScope(portalRole);
    const token = getAdminToken(portalRole);
    const savedUser = getAdminUser(portalRole);
    const validSession = Boolean(token && (!savedUser?.role || savedUser.role === portalRole));

    setLoginMode(portalRole === 'Staff' || portalRole === 'Evaluator' ? 'account' : 'master');
    setCurrentUser(savedUser || { role: portalRole, name: portalRole });
    setAuthed(validSession);
    if (!validSession) {
      setRegistrations([]);
      setPortalUsers([]);
      setEvaluators([]);
    }
  }, [portal, portalRole]);

  const handleAuthExpired = useCallback(
    (msg = 'Your session expired. Please sign in again.') => {
      if (portalRole) clearAdminToken(portalRole);
      setAuthed(false);
      setLoginError(msg);
    },
    [portalRole]
  );

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(searchInput.trim()), 250);
    return () => clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setRemarkTarget(null);
        setEvalTarget(null);
        setUserModal(null);
        setConfirmDeleteId('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Verify stored token & refresh role when restoring an existing session
  useEffect(() => {
    if (!authed || !portalRole || !getAdminToken(portalRole)) return;
    if (skipNextMeVerifyRef.current) {
      skipNextMeVerifyRef.current = false;
      return;
    }
    let cancelled = false;
    setPortalScope(portalRole);
    fetchPortalMe()
      .then((res) => {
        if (!cancelled && res.user) {
          if (res.user.role !== portalRole) {
            handleAuthExpired(`Please sign in with a ${portalRole} account.`);
          } else {
            setCurrentUser(res.user);
          }
        }
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) handleAuthExpired();
      });
    return () => {
      cancelled = true;
    };
  }, [authed, portalRole, handleAuthExpired]);

  const loadData = useCallback(async () => {
    if (!authed || !portalRole || !getAdminToken(portalRole)) return;
    setPortalScope(portalRole);
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminRegistrations({
        q: debouncedQuery,
        track: trackFilter,
        category: categoryFilter,
        sort: sortMode,
      });
      if (seq !== loadSeqRef.current) return;
      setRegistrations(data.registrations || []);
      setStats({ ...EMPTY_STATS, ...(data.stats || {}) });

      if (role === 'Admin') {
        const [usersResult, evalResult] = await Promise.allSettled([
          fetchPortalUsers(),
          fetchEvaluators(),
        ]);
        if (seq !== loadSeqRef.current) return;

        const failedAuth =
          (usersResult.status === 'rejected' && usersResult.reason?.status === 401) ||
          (evalResult.status === 'rejected' && evalResult.reason?.status === 401);
        if (failedAuth) {
          handleAuthExpired();
          return;
        }

        if (usersResult.status === 'fulfilled') {
          setPortalUsers(usersResult.value.users || []);
        }
        if (evalResult.status === 'fulfilled') {
          setEvaluators(evalResult.value.evaluators || []);
        }

        const subErr =
          usersResult.status === 'rejected'
            ? usersResult.reason
            : evalResult.status === 'rejected'
              ? evalResult.reason
              : null;
        if (subErr) {
          setError(subErr.message || 'Could not load portal user accounts.');
        }
      }
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Could not load portal data.');
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
    }
  }, [authed, role, debouncedQuery, trackFilter, categoryFilter, sortMode, handleAuthExpired]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep Staff attendance dropdowns pointing at valid rows
  useEffect(() => {
    if (registrations.length && !registrations.some((r) => r.id === qrPaperId)) {
      setQrPaperId(registrations[0].id);
    }
    const online = registrations.filter((r) => r.attendanceMode === 'Online');
    if (online.length && !online.some((r) => r.id === onlinePaperId)) {
      setOnlinePaperId(online[0].id);
    } else if (!online.length) {
      setOnlinePaperId('');
    }
  }, [registrations, qrPaperId, onlinePaperId]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const isUnifiedLogin = portal === 'login';
    const isAccountMode =
      (portalRole && portalRole !== 'Admin') || loginMode === 'account';
    if (isAccountMode && !loginEmail.trim()) {
      setLoginError('Please enter your email address.');
      return;
    }
    if (!password) {
      setLoginError('Please enter your password.');
      return;
    }
    setLoginBusy(true);
    setLoginError('');
    try {
      const payload = isAccountMode
        ? { email: loginEmail.trim().toLowerCase(), password }
        : { password };
      if (portalRole) setPortalScope(portalRole);
      const res = await adminLogin(payload, isUnifiedLogin ? undefined : portalRole);
      const resolvedRole = res.user?.role || portalRole || 'Admin';
      setPortalScope(resolvedRole);
      skipNextMeVerifyRef.current = true;
      setCurrentUser(res.user || { role: resolvedRole, name: resolvedRole });
      setPassword('');
      setError('');
      setActivePage('overview');
      setAuthed(true);
      if (isUnifiedLogin) {
        goPortal(resolvedRole.toLowerCase());
      }
    } catch (err) {
      setLoginError(err.message || 'Login failed.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = () => {
    if (portalRole) clearAdminToken(portalRole);
    setAuthed(false);
    setCurrentUser({ role: portalRole || 'Admin', name: portalRole || 'Admin' });
    setActivePage('overview');
    setRegistrations([]);
    setPortalUsers([]);
    setEvaluators([]);
    setSelected(null);
    setRemarkTarget(null);
    setEvalTarget(null);
    setUserModal(null);
    setError('');
    setLoginError('');
    setSidebarOpen(false);
    goPortal('home');
  };

  const handleExport = async (format) => {
    setExporting(format);
    setError('');
    try {
      await downloadAdminExport(format, {
        q: debouncedQuery,
        track: trackFilter,
        category: categoryFilter,
        sort: sortMode,
      });
      const label =
        format === 'pdf'
          ? 'Abstract Book PDF downloaded.'
          : format === 'docx'
            ? 'Abstract Book Word (.docx) downloaded.'
            : 'Registrations CSV downloaded.';
      setToast(label);
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to download export.');
    } finally {
      setExporting('');
    }
  };

  const handleDownloadFile = async (regId, file) => {
    const key = `${regId}:${file.fileType}`;
    setDownloadingFile(key);
    setError('');
    try {
      await downloadAdminFile(regId, file.fileType, file.originalName);
      setToast(`Downloaded ${file.originalName}`);
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Could not download file.');
    } finally {
      setDownloadingFile('');
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    setError('');
    try {
      await deleteAdminRegistration(id);
      setConfirmDeleteId('');
      if (selected && selected.id === id) setSelected(null);
      setToast('Registration deleted.');
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to delete registration.');
    } finally {
      setDeletingId('');
    }
  };

  const handleSaveRemark = async (id, text) => {
    setModalBusy(true);
    setError('');
    try {
      await updateAdminRemark(id, text);
      setRemarkTarget(null);
      setToast('Admin remark saved.');
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to save remark.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleAssignEvaluator = async (regId, evaluatorId) => {
    setError('');
    try {
      await assignEvaluatorToPaper(regId, evaluatorId);
      setToast(evaluatorId ? 'Evaluator assigned.' : 'Evaluator unassigned.');
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to assign evaluator.');
    }
  };

  const handleSaveEvaluation = async (regId, payload) => {
    setModalBusy(true);
    setError('');
    try {
      await submitPaperEvaluation(regId, payload);
      setEvalTarget(null);
      setToast('Evaluation submitted.');
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to submit evaluation.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleModeChange = async (regId, attendanceMode) => {
    setError('');
    try {
      await updateAttendanceMode(regId, attendanceMode);
      setToast(`Attendance mode updated to ${attendanceMode}.`);
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to update attendance mode.');
    }
  };

  const handleRecordAttendance = async (regId, status, method) => {
    if (!regId) return;
    setError('');
    try {
      await recordPaperAttendance(regId, { status, method });
      setToast(`Attendance marked ${status} (${method}).`);
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to record attendance.');
    }
  };

  const handleSaveUser = async (userId, payload) => {
    setModalBusy(true);
    setError('');
    try {
      if (userId) {
        await updatePortalUser(userId, payload);
        setToast('Account updated.');
      } else {
        const res = await createPortalUser(payload);
        const es = res?.emailStatus;
        if (es && es.sent) {
          setToast(`${payload.role} account created and email sent to ${payload.email}.`);
        } else if (es && !es.skipped && es.reason) {
          setToast(`${payload.role} account created (email not sent).`);
          setError(`Account created, but email could not be sent: ${es.reason}`);
        } else {
          setToast(`${payload.role} account created.`);
        }
      }
      setUserModal(null);
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to save account.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleToggleUserActive = async (user) => {
    setError('');
    try {
      await updatePortalUser(user.id, { active: !user.active });
      setToast(`${user.name} ${user.active ? 'deactivated' : 'activated'}.`);
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to update account status.');
    }
  };

  const handleDeleteUser = async (userId) => {
    setError('');
    try {
      await deletePortalUser(userId);
      setConfirmDeleteUserId('');
      setToast('Account removed.');
      await loadData();
    } catch (err) {
      if (err.status === 401) handleAuthExpired();
      else setError(err.message || 'Failed to remove account.');
    }
  };

  const hasFilters = Boolean(debouncedQuery || trackFilter || categoryFilter);

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setTrackFilter('');
    setCategoryFilter('');
    setRoleFilter('');
    setSortMode('paperId');
  };

  const goPage = (pageKey) => {
    setActivePage(pageKey);
    setSidebarOpen(false);
  };

  const filteredPortalUsers = useMemo(() => {
    const q = debouncedQuery.toLowerCase();
    return portalUsers.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!q) return true;
      return `${u.name} ${u.email} ${u.role} ${u.affiliation} ${u.contact}`
        .toLowerCase()
        .includes(q);
    });
  }, [portalUsers, roleFilter, debouncedQuery]);

  const authorRows = useMemo(() => {
    const rows = [];
    registrations.forEach((reg) => {
      const paymentFile = (reg.files || []).find((f) => f.fileType === 'payment_proof') || null;
      (reg.authors || []).forEach((a, i) => {
        rows.push({
          key: `${reg.id}-${i}`,
          reg,
          author: a,
          position: i + 1,
          paymentFile,
        });
      });
    });
    return rows;
  }, [registrations]);

  const fileRows = useMemo(() => {
    const rows = [];
    registrations.forEach((reg) => {
      (reg.files || []).forEach((file) => {
        rows.push({ key: `${reg.id}-${file.fileType}`, reg, file });
      });
    });
    return rows;
  }, [registrations]);

  const recentRegistrations = useMemo(
    () => [...registrations].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6),
    [registrations]
  );

  const recentEvaluations = useMemo(
    () =>
      registrations
        .filter((r) => r.evaluation && typeof r.evaluation.score === 'number')
        .sort((a, b) => new Date(b.evaluation.evaluatedAt || 0) - new Date(a.evaluation.evaluatedAt || 0))
        .slice(0, 6),
    [registrations]
  );

  const onlineParticipants = useMemo(
    () => registrations.filter((r) => r.attendanceMode === 'Online'),
    [registrations]
  );

  /* ==================== Home Page (/home) ==================== */
  if (portal === 'home') {
    return (
      <div className="ap-root ap-home-page">
        <header className="ap-home-nav">
          <div className="ap-home-nav-inner">
            <div className="ap-home-nav-brand">
              <div className="ap-brand">
                <span className="ap-home-brand-mark">PiCET</span>
                <span style={{ color: '#0f172a' }}>
                  PiCET <span style={{ fontWeight: 700, color: '#15803d' }}>2027</span>
                </span>
              </div>
              <span className="ap-home-divider" aria-hidden="true" />
              <img
                src="/logos/parul-university.png"
                alt="Parul University"
                className="ap-home-parul-logo"
              />
            </div>

            <button
              type="button"
              className="ap-btn ap-btn-primary"
              onClick={() => goPortal('login')}
            >
              Login &rarr;
            </button>
          </div>
        </header>

        <section className="ap-hero-section">
          <div className="ap-hero-inner">
            <div className="ap-hero-copy">
              <span className="ap-hero-pill">
                <Icon name="leaf" /> 9th Parul University International Conference
              </span>
              <h1 className="ap-hero-title">
                PiCET 2027
                <span>
                  9th Parul University International Conference on Engineering and Technology (PiCET
                  2027)
                </span>
              </h1>
              <button
                type="button"
                className="ap-btn ap-btn-primary ap-btn-lg"
                onClick={() => goPortal('login')}
              >
                Login &rarr;
              </button>
            </div>

            <div className="ap-partners-card">
              <img src="/logos/partners-banner.png" alt="PiCET Associated Partners" />
            </div>
          </div>
        </section>

        <section className="ap-home-band-green">
          <div className="ap-home-band-wrap">
            <div className="ap-home-band-label">Conference Tracks</div>
            <div className="ap-home-band-inner">
              {TRACKS.map((track, idx) => (
                <div className="ap-band-feature" key={track}>
                  <div className="ap-band-feature-icon">
                    <Icon name="leaf" />
                  </div>
                  <div>
                    <div className="ap-band-track-num">Track 0{idx + 1}</div>
                    <strong>{track}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ap-home-section">
          <div className="ap-home-two-col">
            <div className="ap-card">
              <h2 className="ap-home-card-heading">About PiCET 2027</h2>
              <p className="ap-home-about-lead">
                9th Parul University International Conference on Engineering and Technology
              </p>
              <p className="ap-home-about-body">
                A premier international platform for researchers, innovators, and industry leaders
                to present original research across Artificial Intelligence, Networking &amp;
                Cybersecurity, Quantum Technologies, and Interdisciplinary Engineering Frontiers.
              </p>
            </div>

            <div className="ap-card">
              <h2 className="ap-home-card-heading">Important Dates</h2>
              <div className="ap-dates-grid">
                <div className="ap-date-card">
                  <small>Abstract Deadline</small>
                  <strong>January 10, 2027</strong>
                </div>
                <div className="ap-date-card">
                  <small>Acceptance Notice</small>
                  <strong>February 05, 2027</strong>
                </div>
                <div className="ap-date-card">
                  <small>Camera-Ready &amp; Fee</small>
                  <strong>February 20, 2027</strong>
                </div>
                <div className="ap-date-card">
                  <small>Conference Dates</small>
                  <strong>March 12–14, 2027</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="ap-home-footer">
          <div className="ap-home-footer-inner">
            <div>
              <strong>PiCET 2027</strong> &mdash; 9th Parul University International Conference on
              Engineering and Technology
            </div>
            <div>
              Helpdesk: <strong>chair@picet2027.org</strong> &bull; +91 2668 260300
            </div>
          </div>
        </footer>
      </div>
    );
  }

  /* ==================== Login Screen (/login, /admin, /staff, /evaluator) ==================== */
  if (!authed || portal === 'login') {
    const isUnifiedLogin = portal === 'login';
    const copy = isUnifiedLogin
      ? {
          badge: 'Admin · Staff · Evaluator',
          title: 'Portal Sign In',
          subtitle: 'Choose your sign-in method to continue.',
          hint: 'Staff & Evaluator accounts are created by Admin under Manage Users.',
        }
      : PORTAL_COPY[portalRole] || PORTAL_COPY.Admin;
    const showTabs = isUnifiedLogin || portalRole === 'Admin';
    const showAccountFields = (portalRole && portalRole !== 'Admin') || loginMode === 'account';

    return (
      <div className="ap-root ap-auth-page">
        <div className="ap-auth-topbar">
          <button
            type="button"
            className="ap-btn ap-btn-secondary ap-btn-sm"
            onClick={() => goPortal('home')}
          >
            &larr; Back to Home
          </button>
          <span className="ap-badge ap-badge-green">{copy.badge}</span>
        </div>

        <div className="ap-auth-card">
          <section className="ap-auth-left">
            <div>
              <div className="ap-brand">
                <span className="ap-brand-mark">
                  <Icon name="leaf" />
                </span>
                <span>PiCET 2027</span>
              </div>
              <h1>9th Parul University International Conference on Engineering and Technology</h1>
              <div className="ap-auth-meta">
                <span>
                  <Icon name="calendar" /> March 12–14, 2027
                </span>
                <span>
                  <Icon name="mapPin" /> Vadodara, India
                </span>
              </div>
            </div>

            <div className="ap-auth-illustration">
              <div className="ap-auth-ill-kicker">Secure &amp; Trusted Portal</div>
              <div className="ap-auth-ill-title">
                {isUnifiedLogin ? 'Role-Based Conference Workspace' : copy.badge}
              </div>
              <p className="ap-auth-ill-desc">
                {isUnifiedLogin &&
                  'Sign in with your master Admin password or your assigned Staff / Evaluator account to open your dedicated portal.'}
                {!isUnifiedLogin && portalRole === 'Admin' &&
                  'Manage registrations, user accounts, evaluator assignments, attendance tracking & Abstract Book exports.'}
                {!isUnifiedLogin && portalRole === 'Staff' &&
                  'View conference participants, verify offline/online modes, and record check-in attendance.'}
                {!isUnifiedLogin && portalRole === 'Evaluator' &&
                  'Review assigned papers, download manuscripts, and submit evaluation scores & decisions.'}
              </p>
            </div>
          </section>

          <section className="ap-auth-right">
            <div className="ap-auth-logos">
              <Logos variant="compact" />
            </div>

            <div className="ap-auth-title">
              <h2>{copy.title}</h2>
              <p>{copy.subtitle}</p>
            </div>

            {showTabs && (
              <div className="ap-auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginMode === 'master'}
                  className={`ap-auth-tab ${loginMode === 'master' ? 'active' : ''}`}
                  onClick={() => {
                    setLoginMode('master');
                    setLoginError('');
                  }}
                >
                  {isUnifiedLogin ? 'Admin Password' : 'Master Password'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginMode === 'account'}
                  className={`ap-auth-tab ${loginMode === 'account' ? 'active' : ''}`}
                  onClick={() => {
                    setLoginMode('account');
                    setLoginError('');
                  }}
                >
                  {isUnifiedLogin ? 'Staff / Evaluator' : 'Admin Account'}
                </button>
              </div>
            )}

            {loginError && (
              <div className="ap-alert" role="alert">
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              {showAccountFields && (
                <div className="ap-form-group">
                  <label htmlFor="portal-email">Email Address</label>
                  <input
                    id="portal-email"
                    type="email"
                    className="ap-input"
                    placeholder="you@paruluniversity.ac.in"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      setLoginError('');
                    }}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              )}

              <div className="ap-form-group">
                <label htmlFor="admin-password">
                  {showAccountFields ? 'Password' : 'Master Admin Password'}
                </label>
                <div className="ap-pw-wrap">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    className="ap-input"
                    placeholder={
                      showAccountFields ? 'Enter your password' : 'Enter admin password'
                    }
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError('');
                    }}
                    autoFocus={!showAccountFields}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="ap-btn ap-btn-secondary ap-btn-sm"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {showAccountFields && (
                <p className="ap-role-hint" style={{ marginBottom: 14 }}>
                  {copy.hint}
                </p>
              )}

              <button
                type="submit"
                className="ap-btn ap-btn-primary ap-btn-lg ap-btn-full"
                disabled={loginBusy}
              >
                {loginBusy
                  ? 'Signing in...'
                  : isUnifiedLogin
                    ? 'Sign In →'
                    : `Sign In to ${portalRole} →`}
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  /* ==================== Reusable Filter Bar ==================== */
  const renderFilterBar = () => (
    <>
      <div className="ap-filter-bar">
        <select
          className="ap-input"
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value)}
          aria-label="Filter by track"
        >
          <option value="">All 4 Tracks</option>
          {TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          className="ap-input"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="ap-input"
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value)}
          aria-label="Sort registrations"
        >
          <option value="paperId">Sort: Paper ID ↑</option>
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
        </select>
        {hasFilters && (
          <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={clearFilters}>
            Clear Filters
          </button>
        )}
      </div>
      <div className="ap-filter-meta">
        <span>
          Showing <strong>{registrations.length}</strong> of{' '}
          <strong>{stats.totalRegistrations}</strong> paper
          {stats.totalRegistrations === 1 ? '' : 's'}
        </span>
        {hasFilters && role === 'Admin' && (
          <span className="ap-filter-note">
            PDF / Word / CSV exports will include these filtered entries.
          </span>
        )}
      </div>
    </>
  );

  const initials = (currentUser?.name || role).slice(0, 2).toUpperCase();

  /* ==================== Authenticated Role Shell ==================== */
  return (
    <div className="ap-root">
      <div className="ap-shell">
        <div
          className={`ap-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        <aside className={`ap-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="ap-sidebar-brand">
            <div className="ap-brand">
              <span className="ap-brand-mark">
                <Icon name="leaf" />
              </span>
              <span>PiCET</span>
            </div>
            <span className="ap-role-pill">{role} Portal</span>
          </div>

          <nav className="ap-sidebar-nav" aria-label="Portal sections">
            {menuItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`ap-nav-item ${activePage === item.key ? 'active' : ''}`}
                onClick={() => goPage(item.key)}
              >
                <Icon name={item.key} />
                <span>{item.label}</span>
              </button>
            ))}

            <button type="button" className="ap-nav-item logout-btn" onClick={handleLogout}>
              <Icon name="logout" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className="ap-main">
          <header className="ap-topbar">
            <div className="ap-topbar-left">
              <button
                type="button"
                className="ap-btn ap-btn-secondary ap-btn-sm ap-mobile-menu-btn"
                onClick={() => setSidebarOpen((v) => !v)}
                aria-label="Toggle sidebar"
              >
                <Icon name="menu" />
              </button>
              <div className="ap-topbar-search">
                <Icon name="search" />
                <input
                  type="search"
                  placeholder="Search Paper ID, title, author, email, or transaction ID..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  aria-label="Global search"
                />
              </div>
            </div>

            <div className="ap-topbar-right">
              {role === 'Admin' && (
                <button
                  type="button"
                  className="ap-btn ap-btn-primary ap-btn-sm"
                  onClick={() => handleExport('pdf')}
                  disabled={Boolean(exporting)}
                >
                  {exporting === 'pdf' ? 'Preparing PDF...' : '↓ Abstract Book PDF'}
                </button>
              )}
              <button
                type="button"
                className="ap-btn ap-btn-secondary ap-btn-sm ap-topbar-hide-sm"
                onClick={loadData}
                disabled={loading}
              >
                {loading ? 'Loading...' : '↻ Refresh'}
              </button>
              <div className="ap-user-chip ap-topbar-hide-sm">
                <span className="ap-user-avatar">{initials}</span>
                <span>{currentUser?.name || role}</span>
              </div>
            </div>
          </header>

          <main className="ap-content">
            {error && (
              <div className="ap-alert" role="alert">
                <span>{error}</span>
              </div>
            )}

            {/* ==================== ADMIN OVERVIEW ==================== */}
            {role === 'Admin' && activePage === 'overview' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Welcome Back, {currentUser?.name || 'Admin'}!</h1>
                    <p>
                      PiCET 2027 Conference Management &mdash; Users, Abstracts, Assignments,
                      Evaluations &amp; Attendance
                    </p>
                  </div>
                  <div className="ap-banner-actions">
                    <button
                      type="button"
                      className="ap-btn ap-btn-soft ap-btn-sm"
                      onClick={() => handleExport('docx')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'docx' ? 'Preparing...' : '↓ Word (.docx)'}
                    </button>
                    <button
                      type="button"
                      className="ap-btn ap-btn-secondary ap-btn-sm"
                      onClick={() => handleExport('csv')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'csv' ? 'Preparing...' : '↓ CSV'}
                    </button>
                  </div>
                </div>

                <div className="ap-stats-grid">
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Total Papers</span>
                      <span className="ap-stat-icon"><Icon name="registrations" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalRegistrations}</span>
                      <span className="ap-stat-delta">Submitted</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Total Authors</span>
                      <span className="ap-stat-icon"><Icon name="authors" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalAuthors}</span>
                      <span className="ap-stat-delta">All Papers</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Staff Accounts</span>
                      <span className="ap-stat-icon"><Icon name="users" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalStaff}</span>
                      <span className="ap-stat-delta">Desk Staff</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Evaluators</span>
                      <span className="ap-stat-icon"><Icon name="evaluator" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalEvaluators}</span>
                      <span className="ap-stat-delta">Reviewers</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Evaluations</span>
                      <span className="ap-stat-icon"><Icon name="abstracts" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.evaluatedCount}</span>
                      <span className="ap-stat-delta">{stats.assignedCount} Assigned</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Attendance</span>
                      <span className="ap-stat-icon"><Icon name="shield" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>
                        {stats.presentCount} / {stats.totalRegistrations}
                      </span>
                      <span className="ap-stat-delta">Present</span>
                    </div>
                  </div>
                </div>

                <div className="ap-grid-2">
                  <div className="ap-card">
                    <div className="ap-card-title">
                      <span>Conference Tracks ({TRACKS.length})</span>
                      <button
                        type="button"
                        className="ap-btn ap-btn-soft ap-btn-sm"
                        onClick={() => goPage('abstracts')}
                      >
                        View Abstracts &rarr;
                      </button>
                    </div>
                    {TRACKS.map((track, i) => {
                      const count = (stats.byTrack && stats.byTrack[track]) || 0;
                      return (
                        <div className="ap-list-item" key={track}>
                          <span className="ap-list-track">
                            <span className="ap-list-track-icon"><Icon name="leaf" /></span>
                            <span>
                              <strong>Track 0{i + 1}:</strong> {track}
                            </span>
                          </span>
                          <span className={`ap-badge ${count > 0 ? 'ap-badge-green' : 'ap-badge-slate'}`}>
                            {count} paper{count === 1 ? '' : 's'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="ap-card">
                    <div className="ap-card-title">
                      <span>Recent Evaluations (Monitoring)</span>
                      <button
                        type="button"
                        className="ap-btn ap-btn-soft ap-btn-sm"
                        onClick={() => goPage('evaluator')}
                      >
                        Assign &amp; Monitor &rarr;
                      </button>
                    </div>
                    {recentEvaluations.length === 0 ? (
                      recentRegistrations.length === 0 ? (
                        <p className="ap-empty-text">No submissions or evaluations yet.</p>
                      ) : (
                        <>
                          <p className="ap-empty-text" style={{ marginBottom: 8 }}>
                            No evaluations submitted yet. Recent papers:
                          </p>
                          {recentRegistrations.slice(0, 4).map((reg) => {
                            const sub = getSubmittingAuthor(reg);
                            return (
                              <div className="ap-list-item" key={reg.id}>
                                <div style={{ minWidth: 0 }}>
                                  <button
                                    type="button"
                                    className="ap-title-btn"
                                    onClick={() => setSelected(reg)}
                                  >
                                    {reg.paperId} &mdash; {reg.paperTitle}
                                  </button>
                                  <div className="ap-list-sub">
                                    {sub ? `${sub.firstName} ${sub.lastName} · ${sub.email}` : '—'}
                                  </div>
                                </div>
                                <span className="ap-badge ap-badge-amber">Pending</span>
                              </div>
                            );
                          })}
                        </>
                      )
                    ) : (
                      recentEvaluations.map((reg) => (
                        <div className="ap-list-item" key={reg.id}>
                          <div>
                            <strong>Paper {reg.paperId}</strong> &mdash;{' '}
                            {reg.evaluation.evaluatedByName || 'Evaluator'}
                            <div className="ap-list-sub">
                              {reg.evaluation.remarks || reg.paperTitle}
                            </div>
                          </div>
                          <span className={`ap-badge ${decisionBadgeClass(reg.evaluation.decision)}`}>
                            {reg.evaluation.score}/100 · {reg.evaluation.decision}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ==================== STAFF OVERVIEW ==================== */}
            {role === 'Staff' && activePage === 'overview' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Welcome, {currentUser?.name || 'Staff'}!</h1>
                    <p>
                      Registration-Desk Operations &mdash; Participant List, Offline QR Attendance
                      &amp; Online Check-in Support
                    </p>
                  </div>
                  <span className="ap-badge ap-badge-green">Attendance Desk</span>
                </div>

                <div className="ap-stats-grid">
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Registered Papers</span>
                      <span className="ap-stat-icon"><Icon name="participants" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalRegistrations}</span>
                      <span className="ap-stat-delta">Active</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Offline Attendees</span>
                      <span className="ap-stat-icon"><Icon name="mapPin" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.offlineCount}</span>
                      <span className="ap-stat-delta">QR Scan</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Online Attendees</span>
                      <span className="ap-stat-icon"><Icon name="evaluator" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.onlineCount}</span>
                      <span className="ap-stat-delta">Online Check-in</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Checked In</span>
                      <span className="ap-stat-icon"><Icon name="shield" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.presentCount}</span>
                      <span className="ap-stat-delta">Present</span>
                    </div>
                  </div>
                </div>

                <div className="ap-grid-2">
                  <div className="ap-card">
                    <div className="ap-card-title"><span>Quick Desk Actions</span></div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <button
                        type="button"
                        className="ap-btn ap-btn-soft"
                        style={{ justifyContent: 'space-between' }}
                        onClick={() => goPage('participants')}
                      >
                        <span>View Participant List &amp; Mode Corrections</span>
                        <span>&rarr;</span>
                      </button>
                      <button
                        type="button"
                        className="ap-btn ap-btn-primary"
                        style={{ justifyContent: 'space-between' }}
                        onClick={() => goPage('attendance')}
                      >
                        <span>Record Offline QR / Online Attendance</span>
                        <span>&rarr;</span>
                      </button>
                    </div>
                  </div>

                  <div className="ap-card">
                    <div className="ap-card-title"><span>Recent Check-ins</span></div>
                    {registrations.filter((r) => r.attendance?.status === 'Present').length === 0 ? (
                      <p className="ap-empty-text">No participants checked in yet.</p>
                    ) : (
                      registrations
                        .filter((r) => r.attendance?.status === 'Present')
                        .slice(0, 5)
                        .map((reg) => {
                          const sub = getSubmittingAuthor(reg);
                          return (
                            <div className="ap-list-item" key={reg.id}>
                              <div>
                                <strong>{reg.paperId}</strong> &mdash;{' '}
                                {sub ? `${sub.firstName} ${sub.lastName}` : '—'}
                                <div className="ap-list-sub">
                                  {reg.attendance.method} · {formatDate(reg.attendance.recordedAt)}
                                </div>
                              </div>
                              <span className="ap-badge ap-badge-green">Present</span>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ==================== EVALUATOR OVERVIEW ==================== */}
            {role === 'Evaluator' && activePage === 'overview' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Welcome, {currentUser?.name || 'Evaluator'}!</h1>
                    <p>Review assigned abstracts, download papers, and submit scores &amp; remarks</p>
                  </div>
                  <span className="ap-badge ap-badge-green">Reviewer Workspace</span>
                </div>

                <div className="ap-stats-grid">
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Assigned Papers</span>
                      <span className="ap-stat-icon"><Icon name="assigned" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalRegistrations}</span>
                      <span className="ap-stat-delta">Assigned</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Evaluated</span>
                      <span className="ap-stat-icon"><Icon name="shield" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.evaluatedCount}</span>
                      <span className="ap-stat-delta">Completed</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Pending Review</span>
                      <span className="ap-stat-icon"><Icon name="evaluator" /></span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{Math.max(0, stats.totalRegistrations - stats.evaluatedCount)}</span>
                      <span className="ap-stat-delta">Remaining</span>
                    </div>
                  </div>
                </div>

                <div className="ap-card">
                  <div className="ap-card-title">
                    <span>Your Assigned Abstracts</span>
                    <button
                      type="button"
                      className="ap-btn ap-btn-soft ap-btn-sm"
                      onClick={() => goPage('assigned')}
                    >
                      Open List &rarr;
                    </button>
                  </div>
                  {registrations.length === 0 ? (
                    <p className="ap-empty-text">No papers have been assigned to you yet.</p>
                  ) : (
                    registrations.slice(0, 5).map((reg) => (
                      <div className="ap-list-item" key={reg.id}>
                        <div style={{ minWidth: 0 }}>
                          <button
                            type="button"
                            className="ap-title-btn"
                            onClick={() => setSelected(reg)}
                          >
                            {reg.paperId} &mdash; {reg.paperTitle}
                          </button>
                          <div className="ap-list-sub">{reg.track}</div>
                        </div>
                        {typeof reg.evaluation?.score === 'number' ? (
                          <span className={`ap-badge ${decisionBadgeClass(reg.evaluation.decision)}`}>
                            {reg.evaluation.score}/100 · {reg.evaluation.decision}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="ap-btn ap-btn-primary ap-btn-sm"
                            onClick={() => setEvalTarget(reg)}
                          >
                            Evaluate
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {/* ==================== ADMIN: REGISTRATIONS ==================== */}
            {role === 'Admin' && activePage === 'registrations' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Registrations Management</h1>
                    <p>Browse all submitted papers, inspect uploaded documents, and remove entries</p>
                  </div>
                  <div className="ap-banner-actions">
                    <button
                      type="button"
                      className="ap-btn ap-btn-soft ap-btn-sm"
                      onClick={() => handleExport('docx')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'docx' ? 'Preparing...' : '↓ Word (.docx)'}
                    </button>
                    <button
                      type="button"
                      className="ap-btn ap-btn-secondary ap-btn-sm"
                      onClick={() => handleExport('csv')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'csv' ? 'Preparing...' : '↓ CSV'}
                    </button>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th className="ap-col-center">Sr.</th>
                        <th>Paper ID</th>
                        <th>Title</th>
                        <th>Corresponding Author</th>
                        <th>Track &amp; Category</th>
                        <th>Mode</th>
                        <th>Transaction ID</th>
                        <th className="ap-col-center">Files</th>
                        <th>Submitted</th>
                        <th className="ap-col-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading && registrations.length === 0 && (
                        <tr><td colSpan={10} className="ap-empty-cell">Loading registrations...</td></tr>
                      )}
                      {!loading && registrations.length === 0 && (
                        <tr><td colSpan={10} className="ap-empty-cell">
                          {hasFilters ? 'No registrations match your search or filters.' : 'No registrations submitted yet.'}
                        </td></tr>
                      )}
                      {registrations.map((reg, idx) => {
                        const sub = getSubmittingAuthor(reg);
                        return (
                          <tr key={reg.id}>
                            <td className="ap-col-center ap-muted">{idx + 1}</td>
                            <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                            <td style={{ maxWidth: 260 }}>
                              <button
                                type="button"
                                className="ap-title-btn"
                                onClick={() => { setSelected(reg); setConfirmDeleteId(''); }}
                              >
                                {reg.paperTitle}
                              </button>
                            </td>
                            <td>
                              <span className="ap-cell-strong">
                                {sub ? `${sub.firstName} ${sub.lastName}`.trim() : '—'}
                              </span>
                              <span className="ap-cell-sub">{sub ? sub.email : '—'}</span>
                            </td>
                            <td style={{ maxWidth: 200 }}>
                              <span>{reg.track}</span>
                              <span className="ap-cell-sub">
                                <span className="ap-badge ap-badge-slate" style={{ marginTop: 4 }}>
                                  {reg.category}
                                </span>
                              </span>
                            </td>
                            <td>
                              <span className={`ap-badge ${reg.attendanceMode === 'Online' ? 'ap-badge-blue' : 'ap-badge-green'}`}>
                                {reg.attendanceMode}
                              </span>
                            </td>
                            <td className="ap-mono">{reg.transactionId}</td>
                            <td className="ap-col-center">{(reg.files || []).length}</td>
                            <td className="ap-muted ap-nowrap">{formatDate(reg.createdAt)}</td>
                            <td className="ap-col-right ap-nowrap">
                              <div className="ap-action-row">
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-soft ap-btn-sm"
                                  onClick={() => { setSelected(reg); setConfirmDeleteId(''); }}
                                >
                                  View
                                </button>
                                {confirmDeleteId === reg.id ? (
                                  <>
                                    <button
                                      type="button"
                                      className="ap-btn ap-btn-danger ap-btn-sm"
                                      onClick={() => handleDelete(reg.id)}
                                      disabled={deletingId === reg.id}
                                    >
                                      {deletingId === reg.id ? 'Deleting...' : 'Confirm'}
                                    </button>
                                    <button
                                      type="button"
                                      className="ap-btn ap-btn-secondary ap-btn-sm"
                                      onClick={() => setConfirmDeleteId('')}
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    className="ap-btn ap-btn-danger ap-btn-sm"
                                    onClick={() => setConfirmDeleteId(reg.id)}
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== ADMIN: ABSTRACTS + REMARKS ==================== */}
            {role === 'Admin' && activePage === 'abstracts' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Abstract Management</h1>
                    <p>View submitted abstracts, co-authors, manage admin remarks &amp; export Abstract Book</p>
                  </div>
                  <div className="ap-banner-actions">
                    <button
                      type="button"
                      className="ap-btn ap-btn-primary ap-btn-sm"
                      onClick={() => handleExport('pdf')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'pdf' ? 'Preparing...' : '↓ Download PDF'}
                    </button>
                    <button
                      type="button"
                      className="ap-btn ap-btn-soft ap-btn-sm"
                      onClick={() => handleExport('docx')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'docx' ? 'Preparing...' : '↓ Download Word'}
                    </button>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th className="ap-col-center">Sr.</th>
                        <th>Paper ID</th>
                        <th>Title and Abstract</th>
                        <th>Author and Co-Authors</th>
                        <th>Corresponding Mail</th>
                        <th>Admin Remarks</th>
                        <th className="ap-col-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.length === 0 && (
                        <tr><td colSpan={7} className="ap-empty-cell">No abstracts found.</td></tr>
                      )}
                      {registrations.map((reg, idx) => {
                        const sub = getSubmittingAuthor(reg);
                        const coNames = (reg.authors || [])
                          .filter((a) => !a.isSubmitting)
                          .map((a) => `${a.firstName} ${a.lastName}`.trim())
                          .join(', ');
                        return (
                          <tr key={reg.id}>
                            <td className="ap-col-center ap-muted">{idx + 1}</td>
                            <td><span className="ap-badge ap-badge-slate">{reg.paperId}</span></td>
                            <td style={{ maxWidth: 340 }}>
                              <button
                                type="button"
                                className="ap-title-btn"
                                onClick={() => setSelected(reg)}
                              >
                                {reg.paperTitle}
                              </button>
                              <div className="ap-abstract-snippet">{reg.abstract}</div>
                            </td>
                            <td style={{ minWidth: 165 }}>
                              <span className="ap-cell-strong">
                                {sub ? `${sub.firstName} ${sub.lastName}`.trim() : '—'}
                              </span>
                              <span className="ap-cell-sub">Co: {coNames || 'None'}</span>
                            </td>
                            <td>{sub ? sub.email : '—'}</td>
                            <td style={{ maxWidth: 200 }}>
                              {reg.adminRemarks ? (
                                <span>{reg.adminRemarks}</span>
                              ) : (
                                <span className="ap-muted">—</span>
                              )}
                            </td>
                            <td className="ap-col-right ap-nowrap">
                              <div className="ap-action-row">
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-secondary ap-btn-sm"
                                  onClick={() => setRemarkTarget(reg)}
                                >
                                  Remark
                                </button>
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-soft ap-btn-sm"
                                  onClick={() => setSelected(reg)}
                                >
                                  Read
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== ADMIN: MANAGE USERS ==================== */}
            {role === 'Admin' && activePage === 'users' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Manage Portal Users</h1>
                    <p>Create &amp; manage Staff, Evaluator, and Admin accounts stored in MongoDB Atlas</p>
                  </div>
                  <button
                    type="button"
                    className="ap-btn ap-btn-primary"
                    onClick={() => setUserModal({ editing: null })}
                  >
                    + Add Account
                  </button>
                </div>

                <div className="ap-filter-bar">
                  <select
                    className="ap-input"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    aria-label="Filter by role"
                  >
                    <option value="">All Roles</option>
                    <option value="Evaluator">Evaluator</option>
                    <option value="Staff">Staff</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Name &amp; Affiliation</th>
                        <th>Email &amp; Contact</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th className="ap-col-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPortalUsers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="ap-empty-cell">
                            No portal accounts yet. Click <strong>+ Add Account</strong> to create a
                            Staff or Evaluator login.
                          </td>
                        </tr>
                      )}
                      {filteredPortalUsers.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <span className="ap-cell-strong">{u.name}</span>
                            <span className="ap-cell-sub">{u.affiliation || '—'}</span>
                          </td>
                          <td>
                            <div>{u.email}</div>
                            <span className="ap-cell-sub">{u.contact || '—'}</span>
                          </td>
                          <td>
                            <span
                              className={`ap-badge ${
                                u.role === 'Admin'
                                  ? 'ap-badge-green'
                                  : u.role === 'Evaluator'
                                    ? 'ap-badge-blue'
                                    : 'ap-badge-amber'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td>
                            <span className={`ap-badge ${u.active ? 'ap-badge-green' : 'ap-badge-red'}`}>
                              {u.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="ap-muted ap-nowrap">{formatDate(u.createdAt)}</td>
                          <td className="ap-col-right ap-nowrap">
                            <div className="ap-action-row">
                              <button
                                type="button"
                                className="ap-btn ap-btn-soft ap-btn-sm"
                                onClick={() => setUserModal({ editing: u })}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="ap-btn ap-btn-secondary ap-btn-sm"
                                onClick={() => handleToggleUserActive(u)}
                              >
                                {u.active ? 'Deactivate' : 'Activate'}
                              </button>
                              {confirmDeleteUserId === u.id ? (
                                <>
                                  <button
                                    type="button"
                                    className="ap-btn ap-btn-danger ap-btn-sm"
                                    onClick={() => handleDeleteUser(u.id)}
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    className="ap-btn ap-btn-secondary ap-btn-sm"
                                    onClick={() => setConfirmDeleteUserId('')}
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-danger ap-btn-sm"
                                  onClick={() => setConfirmDeleteUserId(u.id)}
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== ADMIN: ASSIGN EVALUATOR & MONITOR ==================== */}
            {role === 'Admin' && activePage === 'evaluator' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Assign Evaluator &amp; Monitor Evaluations</h1>
                    <p>Allocate papers to evaluators and monitor submitted scores, decisions &amp; remarks</p>
                  </div>
                  {evaluators.length === 0 && (
                    <button
                      type="button"
                      className="ap-btn ap-btn-primary ap-btn-sm"
                      onClick={() => setUserModal({ editing: null })}
                    >
                      + Create Evaluator Account
                    </button>
                  )}
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Paper ID</th>
                        <th>Title &amp; Track</th>
                        <th>Assigned Evaluator</th>
                        <th>Score</th>
                        <th>Decision</th>
                        <th>Evaluator Remarks</th>
                        <th className="ap-col-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.length === 0 && (
                        <tr><td colSpan={7} className="ap-empty-cell">No papers found.</td></tr>
                      )}
                      {registrations.map((reg) => {
                        const ev = reg.evaluation || {};
                        const hasScore = typeof ev.score === 'number';
                        return (
                          <tr key={reg.id}>
                            <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                            <td style={{ maxWidth: 280 }}>
                              <button type="button" className="ap-title-btn" onClick={() => setSelected(reg)}>
                                {reg.paperTitle}
                              </button>
                              <span className="ap-cell-sub">{reg.track}</span>
                            </td>
                            <td>
                              <select
                                className="ap-input ap-inline-select"
                                value={reg.assignedEvaluatorId || ''}
                                onChange={(e) => handleAssignEvaluator(reg.id, e.target.value)}
                                aria-label={`Assign evaluator for ${reg.paperId}`}
                              >
                                <option value="">Unassigned</option>
                                {evaluators.map((u) => (
                                  <option key={u.id} value={u.id}>
                                    {u.name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <strong>{hasScore ? `${ev.score} / 100` : '—'}</strong>
                            </td>
                            <td>
                              {hasScore ? (
                                <span className={`ap-badge ${decisionBadgeClass(ev.decision)}`}>
                                  {ev.decision}
                                </span>
                              ) : (
                                <span className="ap-badge ap-badge-amber">Awaiting Review</span>
                              )}
                            </td>
                            <td style={{ maxWidth: 220 }}>
                              {ev.remarks || <span className="ap-muted">—</span>}
                            </td>
                            <td className="ap-col-right">
                              <button
                                type="button"
                                className="ap-btn ap-btn-soft ap-btn-sm"
                                onClick={() => setEvalTarget(reg)}
                              >
                                {hasScore ? 'Edit Score' : 'Evaluate'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== EVALUATOR: ASSIGNED ABSTRACTS ==================== */}
            {role === 'Evaluator' && activePage === 'assigned' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Assigned Abstracts</h1>
                    <p>Papers assigned to you for peer review and scoring</p>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Paper ID</th>
                        <th>Title &amp; Abstract</th>
                        <th>Track</th>
                        <th>Score &amp; Decision</th>
                        <th className="ap-col-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.length === 0 && (
                        <tr>
                          <td colSpan={5} className="ap-empty-cell">
                            No papers have been assigned to you yet.
                          </td>
                        </tr>
                      )}
                      {registrations.map((reg) => {
                        const pdfFile = (reg.files || []).find((f) => f.fileType === 'paper_pdf');
                        const hasScore = typeof reg.evaluation?.score === 'number';
                        return (
                          <tr key={reg.id}>
                            <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                            <td style={{ maxWidth: 380 }}>
                              <button type="button" className="ap-title-btn" onClick={() => setSelected(reg)}>
                                {reg.paperTitle}
                              </button>
                              <div className="ap-abstract-snippet">{reg.abstract}</div>
                            </td>
                            <td style={{ maxWidth: 200 }}>{reg.track}</td>
                            <td>
                              {hasScore ? (
                                <div className="ap-eval-summary">
                                  <strong>{reg.evaluation.score}/100</strong>
                                  <span className={`ap-badge ${decisionBadgeClass(reg.evaluation.decision)}`}>
                                    {reg.evaluation.decision}
                                  </span>
                                </div>
                              ) : (
                                <span className="ap-badge ap-badge-amber">Pending</span>
                              )}
                            </td>
                            <td className="ap-col-right ap-nowrap">
                              <div className="ap-action-row">
                                {pdfFile && (
                                  <button
                                    type="button"
                                    className="ap-btn ap-btn-secondary ap-btn-sm"
                                    onClick={() => handleDownloadFile(reg.id, pdfFile)}
                                    disabled={downloadingFile === `${reg.id}:${pdfFile.fileType}`}
                                  >
                                    ↓ PDF
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-primary ap-btn-sm"
                                  onClick={() => setEvalTarget(reg)}
                                >
                                  {hasScore ? 'Update' : 'Evaluate'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== STAFF: PARTICIPANT LIST ==================== */}
            {role === 'Staff' && activePage === 'participants' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Participant List</h1>
                    <p>Verify participants and update Offline / Online attendance mode at the desk</p>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Paper ID</th>
                        <th>Participant &amp; Email</th>
                        <th>Category</th>
                        <th>Attendance Mode</th>
                        <th>Status</th>
                        <th className="ap-col-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.length === 0 && (
                        <tr><td colSpan={6} className="ap-empty-cell">No participants found.</td></tr>
                      )}
                      {registrations.map((reg) => {
                        const sub = getSubmittingAuthor(reg);
                        return (
                          <tr key={reg.id}>
                            <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                            <td>
                              <span className="ap-cell-strong">
                                {sub ? `${sub.firstName} ${sub.lastName}`.trim() : '—'}
                              </span>
                              <span className="ap-cell-sub">{sub ? sub.email : '—'}</span>
                            </td>
                            <td>{reg.category}</td>
                            <td>
                              <select
                                className="ap-input ap-inline-select"
                                value={reg.attendanceMode}
                                onChange={(e) => handleModeChange(reg.id, e.target.value)}
                                aria-label={`Attendance mode for ${reg.paperId}`}
                              >
                                <option value="Offline">Offline</option>
                                <option value="Online">Online</option>
                              </select>
                            </td>
                            <td>
                              <span className={`ap-badge ${attendanceBadgeClass(reg.attendance?.status)}`}>
                                {reg.attendance?.status || 'Pending'}
                              </span>
                            </td>
                            <td className="ap-col-right">
                              <button
                                type="button"
                                className="ap-btn ap-btn-soft ap-btn-sm"
                                onClick={() => setSelected(reg)}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== ADMIN & STAFF: ATTENDANCE ==================== */}
            {(role === 'Admin' || role === 'Staff') && activePage === 'attendance' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>
                      {role === 'Admin' ? 'Staff & Attendance Monitoring' : 'Record Attendance'}
                    </h1>
                    <p>
                      Record offline QR check-ins, online attendance, and monitor check-in
                      timestamps
                    </p>
                  </div>
                </div>

                <div className="ap-grid-2">
                  <div className="ap-card">
                    <div className="ap-card-title"><span>Quick QR Scan (Offline Attendance)</span></div>
                    <div className="ap-form-group">
                      <label htmlFor="qr-paper-select">Select or Scan Paper ID *</label>
                      <select
                        id="qr-paper-select"
                        className="ap-input"
                        value={qrPaperId}
                        onChange={(e) => setQrPaperId(e.target.value)}
                      >
                        {registrations.length === 0 && <option value="">No registrations</option>}
                        {registrations.map((reg) => {
                          const sub = getSubmittingAuthor(reg);
                          return (
                            <option key={reg.id} value={reg.id}>
                              {reg.paperId} — {sub ? `${sub.firstName} ${sub.lastName}` : ''} (
                              {reg.attendanceMode})
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <button
                      type="button"
                      className="ap-btn ap-btn-primary ap-btn-full"
                      disabled={!qrPaperId}
                      onClick={() => handleRecordAttendance(qrPaperId, 'Present', 'QR Scan')}
                    >
                      Record Offline QR Attendance
                    </button>
                  </div>

                  <div className="ap-card">
                    <div className="ap-card-title"><span>Online Attendance Support</span></div>
                    <div className="ap-form-group">
                      <label htmlFor="online-paper-select">Online Participant *</label>
                      <select
                        id="online-paper-select"
                        className="ap-input"
                        value={onlinePaperId}
                        onChange={(e) => setOnlinePaperId(e.target.value)}
                      >
                        {onlineParticipants.length === 0 && (
                          <option value="">No Online Participants</option>
                        )}
                        {onlineParticipants.map((reg) => {
                          const sub = getSubmittingAuthor(reg);
                          return (
                            <option key={reg.id} value={reg.id}>
                              {reg.paperId} — {sub ? `${sub.firstName} ${sub.lastName}` : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <button
                      type="button"
                      className="ap-btn ap-btn-soft ap-btn-full"
                      disabled={!onlinePaperId}
                      onClick={() =>
                        handleRecordAttendance(onlinePaperId, 'Present', 'Online Check-in')
                      }
                    >
                      Record Approved Online Check-in
                    </button>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Paper ID</th>
                        <th>Participant</th>
                        <th>Mode</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Recorded By &amp; Time</th>
                        <th className="ap-col-right">Quick Mark</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.length === 0 && (
                        <tr><td colSpan={7} className="ap-empty-cell">No attendance records found.</td></tr>
                      )}
                      {registrations.map((reg) => {
                        const sub = getSubmittingAuthor(reg);
                        const att = reg.attendance || {};
                        return (
                          <tr key={reg.id}>
                            <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                            <td>
                              <span className="ap-cell-strong">
                                {sub ? `${sub.firstName} ${sub.lastName}`.trim() : '—'}
                              </span>
                              <span className="ap-cell-sub">{sub ? sub.email : '—'}</span>
                            </td>
                            <td>
                              <select
                                className="ap-input ap-inline-select"
                                value={reg.attendanceMode}
                                onChange={(e) => handleModeChange(reg.id, e.target.value)}
                              >
                                <option value="Offline">Offline</option>
                                <option value="Online">Online</option>
                              </select>
                            </td>
                            <td>{att.method || '—'}</td>
                            <td>
                              <span className={`ap-badge ${attendanceBadgeClass(att.status)}`}>
                                {att.status || 'Pending'}
                              </span>
                            </td>
                            <td>
                              <div>{att.recordedBy || '—'}</div>
                              <span className="ap-cell-sub">{formatDate(att.recordedAt)}</span>
                            </td>
                            <td className="ap-col-right ap-nowrap">
                              <div className="ap-action-row">
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-soft ap-btn-sm"
                                  onClick={() =>
                                    handleRecordAttendance(
                                      reg.id,
                                      'Present',
                                      reg.attendanceMode === 'Online' ? 'Online Check-in' : 'QR Scan'
                                    )
                                  }
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-danger ap-btn-sm"
                                  onClick={() =>
                                    handleRecordAttendance(reg.id, 'Absent', 'Desk Manual')
                                  }
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== ADMIN: AUTHORS & PAYMENTS ==================== */}
            {role === 'Admin' && activePage === 'authors' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Authors &amp; Payment Directory</h1>
                    <p>Every corresponding author and co-author linked with their Paper ID &amp; payment proof</p>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Paper ID</th>
                        <th>Author Name &amp; ORCID</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Category</th>
                        <th>Transaction ID</th>
                        <th className="ap-col-right">Payment Proof</th>
                      </tr>
                    </thead>
                    <tbody>
                      {authorRows.length === 0 && (
                        <tr><td colSpan={7} className="ap-empty-cell">No authors found.</td></tr>
                      )}
                      {authorRows.map(({ key, reg, author, position, paymentFile }) => (
                        <tr key={key}>
                          <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                          <td>
                            <span className="ap-cell-strong">
                              <sup>{position}</sup> {author.firstName} {author.lastName}
                            </span>
                            {author.orcid && (
                              <span className="ap-cell-sub ap-mono">ORCID: {author.orcid}</span>
                            )}
                          </td>
                          <td>{author.email}</td>
                          <td>
                            <span className={`ap-badge ${author.isSubmitting ? 'ap-badge-green' : 'ap-badge-blue'}`}>
                              {author.isSubmitting ? 'Corresponding' : 'Co-Author'}
                            </span>
                          </td>
                          <td>{reg.category}</td>
                          <td className="ap-mono">{reg.transactionId}</td>
                          <td className="ap-col-right">
                            {paymentFile ? (
                              <button
                                type="button"
                                className="ap-btn ap-btn-soft ap-btn-sm"
                                onClick={() => handleDownloadFile(reg.id, paymentFile)}
                                disabled={downloadingFile === `${reg.id}:${paymentFile.fileType}`}
                              >
                                ↓ Proof
                              </button>
                            ) : (
                              <span className="ap-muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== ADMIN: FILES & EXPORTS ==================== */}
            {role === 'Admin' && activePage === 'files' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Files &amp; Abstract Book Exports</h1>
                    <p>Export all (or filtered) papers in the official conference Abstract Book format</p>
                  </div>
                </div>

                {renderFilterBar()}

                <div className="ap-export-grid">
                  <div className="ap-export-card">
                    <div>
                      <span className="ap-badge ap-badge-green">Recommended · Print Ready</span>
                      <h3>Abstract Book (PDF)</h3>
                      <p>
                        A4 Times New Roman layout with repeating <strong>INDEX</strong> header (Sr.
                        No., Paper ID, Title), superscript authors, italic email &amp; justified
                        abstracts.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="ap-btn ap-btn-primary ap-btn-full"
                      onClick={() => handleExport('pdf')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'pdf' ? 'Generating PDF...' : '↓ Download PDF'}
                    </button>
                  </div>

                  <div className="ap-export-card">
                    <div>
                      <span className="ap-badge ap-badge-blue">Editable</span>
                      <h3>Abstract Book (Word .docx)</h3>
                      <p>
                        Exact same <strong>INDEX</strong> table and formatted paper abstracts as an
                        editable Microsoft Word document for final editing before print.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="ap-btn ap-btn-soft ap-btn-full"
                      onClick={() => handleExport('docx')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'docx' ? 'Generating Word...' : '↓ Download Word (.docx)'}
                    </button>
                  </div>

                  <div className="ap-export-card">
                    <div>
                      <span className="ap-badge ap-badge-slate">Spreadsheet</span>
                      <h3>Full Data (CSV)</h3>
                      <p>
                        Complete Excel-compatible spreadsheet containing Paper ID, title, track,
                        category, authors, emails, ORCID, transaction ID, files &amp; abstracts.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="ap-btn ap-btn-secondary ap-btn-full"
                      onClick={() => handleExport('csv')}
                      disabled={Boolean(exporting)}
                    >
                      {exporting === 'csv' ? 'Generating CSV...' : '↓ Download CSV'}
                    </button>
                  </div>
                </div>

                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Paper ID</th>
                        <th>Document Type</th>
                        <th>Original File Name</th>
                        <th>Size</th>
                        <th>Uploaded</th>
                        <th className="ap-col-right">Download</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fileRows.length === 0 && (
                        <tr><td colSpan={6} className="ap-empty-cell">No uploaded files found.</td></tr>
                      )}
                      {fileRows.map(({ key, reg, file }) => (
                        <tr key={key}>
                          <td><span className="ap-badge ap-badge-green">{reg.paperId}</span></td>
                          <td>{FILE_TYPE_LABELS[file.fileType] || file.fileType}</td>
                          <td className="ap-mono">{file.originalName}</td>
                          <td className="ap-nowrap">{formatBytes(file.sizeBytes)}</td>
                          <td className="ap-muted ap-nowrap">{formatDate(file.uploadedAt)}</td>
                          <td className="ap-col-right">
                            <button
                              type="button"
                              className="ap-btn ap-btn-soft ap-btn-sm"
                              onClick={() => handleDownloadFile(reg.id, file)}
                              disabled={downloadingFile === `${reg.id}:${file.fileType}`}
                            >
                              {downloadingFile === `${reg.id}:${file.fileType}`
                                ? 'Downloading...'
                                : '↓ Download'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Registration Detail Modal */}
      {selected && (
        <div
          className="ap-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ap-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelected(null);
              setConfirmDeleteId('');
            }
          }}
        >
          <div className="ap-modal-card">
            <div className="ap-modal-header">
              <div>
                <span className="ap-badge ap-badge-green">Paper ID – {selected.paperId}</span>
                <h3 id="ap-modal-title">{selected.paperTitle}</h3>
              </div>
              <button
                type="button"
                className="ap-btn ap-btn-secondary ap-btn-sm"
                onClick={() => { setSelected(null); setConfirmDeleteId(''); }}
                aria-label="Close details"
              >
                ✕
              </button>
            </div>

            <div className="ap-modal-body">
              <div className="ap-detail-grid">
                <div>
                  <span className="ap-detail-label">Track</span>
                  <p>{selected.track}</p>
                </div>
                <div>
                  <span className="ap-detail-label">Category</span>
                  <p>{selected.category}</p>
                </div>
                <div>
                  <span className="ap-detail-label">Attendance</span>
                  <p>
                    {selected.attendanceMode} ·{' '}
                    <span className={`ap-badge ${attendanceBadgeClass(selected.attendance?.status)}`}>
                      {selected.attendance?.status || 'Pending'}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="ap-detail-label">Evaluator</span>
                  <p>{selected.assignedEvaluatorName || 'Unassigned'}</p>
                </div>
                {role === 'Admin' && (
                  <>
                    <div>
                      <span className="ap-detail-label">Transaction ID</span>
                      <p className="ap-mono">{selected.transactionId}</p>
                    </div>
                    <div>
                      <span className="ap-detail-label">Submitted On</span>
                      <p>{formatDate(selected.createdAt)}</p>
                    </div>
                  </>
                )}
                {selected.adminRemarks && (
                  <div className="ap-detail-full">
                    <span className="ap-detail-label">Admin Remarks</span>
                    <p>{selected.adminRemarks}</p>
                  </div>
                )}
                {typeof selected.evaluation?.score === 'number' && (
                  <div className="ap-detail-full">
                    <span className="ap-detail-label">Evaluation</span>
                    <p>
                      <strong>{selected.evaluation.score} / 100</strong> &middot;{' '}
                      <span className={`ap-badge ${decisionBadgeClass(selected.evaluation.decision)}`}>
                        {selected.evaluation.decision}
                      </span>{' '}
                      {selected.evaluation.remarks && <span>&mdash; {selected.evaluation.remarks}</span>}
                    </p>
                  </div>
                )}
                {role === 'Admin' && selected.idDriveLink && (
                  <div className="ap-detail-full">
                    <span className="ap-detail-label">ID Drive Link</span>
                    <p>
                      <a
                        href={selected.idDriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ap-ext-link"
                      >
                        {selected.idDriveLink} ↗
                      </a>
                    </p>
                  </div>
                )}
              </div>

              <div className="ap-detail-section">
                <h4>Authors ({(selected.authors || []).length})</h4>
                <ul className="ap-detail-list">
                  {(selected.authors || []).map((a, i) => (
                    <li key={`${a.email}-${i}`}>
                      <div>
                        <strong>
                          <sup>{i + 1}</sup> {a.firstName} {a.lastName}
                        </strong>{' '}
                        {a.isSubmitting && (
                          <span className="ap-badge ap-badge-green">Corresponding</span>
                        )}
                        <span className="ap-cell-sub">
                          {a.email}
                          {a.orcid ? ` · ORCID: ${a.orcid}` : ''}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="ap-detail-section">
                <h4>Abstract</h4>
                <p className="ap-abstract-preview">{selected.abstract}</p>
              </div>

              {(role === 'Admin' || role === 'Evaluator') && (
                <div className="ap-detail-section">
                  <h4>Uploaded Files</h4>
                  <ul className="ap-detail-list">
                    {(selected.files || [])
                      .filter(
                        (f) => role === 'Admin' || ['paper_pdf', 'paper_docx'].includes(f.fileType)
                      )
                      .map((f) => {
                        const key = `${selected.id}:${f.fileType}`;
                        return (
                          <li key={f.fileType}>
                            <div>
                              <strong>{FILE_TYPE_LABELS[f.fileType] || f.fileType}</strong>
                              <span className="ap-cell-sub">
                                {f.originalName} · {formatBytes(f.sizeBytes)}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="ap-btn ap-btn-soft ap-btn-sm"
                              onClick={() => handleDownloadFile(selected.id, f)}
                              disabled={downloadingFile === key}
                            >
                              {downloadingFile === key ? 'Downloading...' : '↓ Download'}
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                </div>
              )}
            </div>

            <div className="ap-modal-footer">
              {role === 'Admin' ? (
                confirmDeleteId === selected.id ? (
                  <div className="ap-confirm-inline">
                    <span>Permanently delete this registration &amp; its files?</span>
                    <button
                      type="button"
                      className="ap-btn ap-btn-danger ap-btn-sm"
                      onClick={() => handleDelete(selected.id)}
                      disabled={deletingId === selected.id}
                    >
                      {deletingId === selected.id ? 'Deleting...' : 'Yes, Delete'}
                    </button>
                    <button
                      type="button"
                      className="ap-btn ap-btn-secondary ap-btn-sm"
                      onClick={() => setConfirmDeleteId('')}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="ap-btn ap-btn-danger ap-btn-sm"
                    onClick={() => setConfirmDeleteId(selected.id)}
                  >
                    Delete Registration
                  </button>
                )
              ) : (
                <div />
              )}
              <button
                type="button"
                className="ap-btn ap-btn-secondary ap-btn-sm"
                onClick={() => { setSelected(null); setConfirmDeleteId(''); }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {remarkTarget && (
        <RemarkModal
          registration={remarkTarget}
          busy={modalBusy}
          onSave={handleSaveRemark}
          onClose={() => setRemarkTarget(null)}
        />
      )}

      {evalTarget && (
        <EvaluateModal
          registration={evalTarget}
          busy={modalBusy}
          onSave={handleSaveEvaluation}
          onClose={() => setEvalTarget(null)}
        />
      )}

      {userModal && (
        <UserAccountModal
          editingUser={userModal.editing}
          busy={modalBusy}
          onSave={handleSaveUser}
          onClose={() => setUserModal(null)}
        />
      )}

      {toast && (
        <div className="ap-toast-container" role="status" aria-live="polite">
          <div className="ap-toast">{toast}</div>
        </div>
      )}
    </div>
  );
}
