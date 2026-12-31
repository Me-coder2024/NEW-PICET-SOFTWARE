import { useCallback, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, TRACKS } from '../constants';
import {
  adminLogin,
  clearAdminToken,
  deleteAdminRegistration,
  downloadAdminExport,
  downloadAdminFile,
  fetchAdminRegistrations,
  getAdminToken,
} from '../api';
import Logos from './Logos';
import '../admin.css';

const FILE_TYPE_LABELS = {
  id_proof: 'Student / Faculty ID',
  paper_docx: 'Camera-Ready DOCX',
  paper_pdf: 'Camera-Ready PDF',
  copyright_form: 'Signed Copyright Form',
  payment_proof: 'Payment Proof',
};

const NAV_ITEMS = [
  { key: 'overview', label: 'Home' },
  { key: 'registrations', label: 'Registrations' },
  { key: 'abstracts', label: 'Abstracts' },
  { key: 'authors', label: 'Authors & Payments' },
  { key: 'files', label: 'Files & Exports' },
];

/* Icons matched directly from origin/admin-portal (icons.js) */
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
    case 'authors':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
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
    case 'card':
      return (
        <svg {...props}>
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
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

export default function AdminPanel() {
  const [authed, setAuthed] = useState(() => Boolean(getAdminToken()));
  const [authScreen, setAuthScreen] = useState('home'); // 'home' | 'login'
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activePage, setActivePage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    totalAuthors: 0,
    totalFiles: 0,
    byTrack: {},
    byCategory: {},
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortMode, setSortMode] = useState('paperId');

  const [exporting, setExporting] = useState(''); // 'pdf' | 'docx' | 'csv' | ''
  const [downloadingFile, setDownloadingFile] = useState('');
  const [selected, setSelected] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [deletingId, setDeletingId] = useState('');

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
    if (!selected) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setConfirmDeleteId('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const loadData = useCallback(async () => {
    if (!authed) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminRegistrations({
        q: debouncedQuery,
        track: trackFilter,
        category: categoryFilter,
        sort: sortMode,
      });
      setRegistrations(data.registrations || []);
      setStats(
        data.stats || {
          totalRegistrations: 0,
          totalAuthors: 0,
          totalFiles: 0,
          byTrack: {},
          byCategory: {},
        }
      );
    } catch (err) {
      if (err.status === 401) {
        clearAdminToken();
        setAuthed(false);
        setAuthScreen('login');
        setLoginError('Your session expired. Please sign in again.');
      } else {
        setError(err.message || 'Could not load registrations.');
      }
    } finally {
      setLoading(false);
    }
  }, [authed, debouncedQuery, trackFilter, categoryFilter, sortMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password) {
      setLoginError('Please enter the admin password.');
      return;
    }
    setLoginBusy(true);
    setLoginError('');
    try {
      await adminLogin(password);
      setPassword('');
      setAuthed(true);
    } catch (err) {
      setLoginError(err.message || 'Incorrect password.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setAuthed(false);
    setAuthScreen('home');
    setRegistrations([]);
    setSelected(null);
    setError('');
    setLoginError('');
    setSidebarOpen(false);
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
      if (err.status === 401) {
        clearAdminToken();
        setAuthed(false);
        setAuthScreen('login');
        setLoginError('Your session expired. Please sign in again.');
      } else {
        setError(err.message || 'Failed to download export.');
      }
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
      if (err.status === 401) {
        clearAdminToken();
        setAuthed(false);
        setAuthScreen('login');
        setLoginError('Your session expired. Please sign in again.');
      } else {
        setError(err.message || 'Could not download file.');
      }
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
      if (err.status === 401) {
        clearAdminToken();
        setAuthed(false);
        setAuthScreen('login');
        setLoginError('Your session expired. Please sign in again.');
      } else {
        setError(err.message || 'Failed to delete registration.');
      }
    } finally {
      setDeletingId('');
    }
  };

  const hasFilters = Boolean(debouncedQuery || trackFilter || categoryFilter);

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setTrackFilter('');
    setCategoryFilter('');
    setSortMode('paperId');
  };

  const goPage = (pageKey) => {
    setActivePage(pageKey);
    setSidebarOpen(false);
  };

  // Derived rows for Authors & Payments tab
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

  // Derived rows for Files & Exports tab
  const fileRows = useMemo(() => {
    const rows = [];
    registrations.forEach((reg) => {
      (reg.files || []).forEach((file) => {
        rows.push({
          key: `${reg.id}-${file.fileType}`,
          reg,
          file,
        });
      });
    });
    return rows;
  }, [registrations]);

  const recentRegistrations = useMemo(() => {
    return [...registrations]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
  }, [registrations]);

  /* ==================== Home Page (before Admin Sign In) ==================== */
  if (!authed && authScreen === 'home') {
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
              onClick={() => {
                setLoginError('');
                setAuthScreen('login');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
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
                onClick={() => {
                  setLoginError('');
                  setAuthScreen('login');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Login &rarr;
              </button>
            </div>

            <div className="ap-partners-card">
              <img
                src="/logos/partners-banner.png"
                alt="PiCET Associated Partners"
              />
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

  /* ==================== Login Screen (admin-portal auth-card) ==================== */
  if (!authed) {
    return (
      <div className="ap-root ap-auth-page">
        <div className="ap-auth-topbar">
          <button
            type="button"
            className="ap-btn ap-btn-secondary ap-btn-sm"
            onClick={() => {
              setLoginError('');
              setAuthScreen('home');
            }}
          >
            &larr; Back to Home
          </button>
          <span className="ap-badge ap-badge-green">Admin Portal</span>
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
              <div className="ap-auth-ill-title">Admin Conference Workspace</div>
              <p className="ap-auth-ill-desc">
                Manage submitted papers, inspect authors &amp; payment proofs, download uploaded
                files, and export the formatted Abstract Book (INDEX + Abstracts).
              </p>
            </div>
          </section>

          <section className="ap-auth-right">
            <div className="ap-auth-logos">
              <Logos variant="compact" />
            </div>

            <div className="ap-auth-title">
              <h2>Admin Sign In</h2>
              <p>Enter your admin password to access conference registration data.</p>
            </div>

            {loginError && (
              <div className="ap-alert" role="alert">
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="ap-form-group">
                <label htmlFor="admin-password">Admin Password</label>
                <div className="ap-pw-wrap">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    className="ap-input"
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError('');
                    }}
                    autoFocus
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

              <button
                type="submit"
                className="ap-btn ap-btn-primary ap-btn-lg ap-btn-full"
                disabled={loginBusy}
              >
                {loginBusy ? 'Signing in...' : 'Sign In to Admin Portal'}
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
          <strong>{stats.totalRegistrations}</strong> registration
          {stats.totalRegistrations === 1 ? '' : 's'}
        </span>
        {hasFilters && (
          <span className="ap-filter-note">
            PDF / Word / CSV exports will include these filtered entries.
          </span>
        )}
      </div>
    </>
  );

  /* ==================== Admin Dashboard Shell ==================== */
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
            <span className="ap-role-pill">Admin Portal</span>
          </div>

          <nav className="ap-sidebar-nav" aria-label="Admin sections">
            {NAV_ITEMS.map((item) => (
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
                  aria-label="Search registrations"
                />
              </div>
            </div>

            <div className="ap-topbar-right">
              <button
                type="button"
                className="ap-btn ap-btn-primary ap-btn-sm"
                onClick={() => handleExport('pdf')}
                disabled={Boolean(exporting)}
              >
                {exporting === 'pdf' ? 'Preparing PDF...' : '↓ Abstract Book PDF'}
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-secondary ap-btn-sm ap-topbar-hide-sm"
                onClick={loadData}
                disabled={loading}
              >
                {loading ? 'Loading...' : '↻ Refresh'}
              </button>
              <div className="ap-user-chip ap-topbar-hide-sm">
                <span className="ap-user-avatar">AD</span>
                <span>Admin</span>
              </div>
            </div>
          </header>

          <main className="ap-content">
            {error && (
              <div className="ap-alert" role="alert">
                <span>{error}</span>
              </div>
            )}

            {/* ---------------- TAB 1: OVERVIEW (HOME) ---------------- */}
            {activePage === 'overview' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Welcome Back, Admin!</h1>
                    <p>
                      PiCET 2027 Conference Management &mdash; Papers, Authors, Uploaded Files &amp;
                      Abstract Book Exports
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
                      <span className="ap-stat-icon">
                        <Icon name="registrations" />
                      </span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalRegistrations}</span>
                      <span className="ap-stat-delta">Submitted</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Total Authors</span>
                      <span className="ap-stat-icon">
                        <Icon name="authors" />
                      </span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalAuthors}</span>
                      <span className="ap-stat-delta">All Authors</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Uploaded Files</span>
                      <span className="ap-stat-icon">
                        <Icon name="files" />
                      </span>
                    </div>
                    <div className="ap-stat-value">
                      <span>{stats.totalFiles}</span>
                      <span className="ap-stat-delta">Verified</span>
                    </div>
                  </div>
                  <div className="ap-stat-card">
                    <div className="ap-stat-top">
                      <span>Active Tracks</span>
                      <span className="ap-stat-icon">
                        <Icon name="shield" />
                      </span>
                    </div>
                    <div className="ap-stat-value">
                      <span>
                        {Object.keys(stats.byTrack || {}).length} / {TRACKS.length}
                      </span>
                      <span className="ap-stat-delta">Tracks</span>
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
                            <span className="ap-list-track-icon">
                              <Icon name="leaf" />
                            </span>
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
                      <span>Recent Registrations</span>
                      <button
                        type="button"
                        className="ap-btn ap-btn-soft ap-btn-sm"
                        onClick={() => goPage('registrations')}
                      >
                        View All &rarr;
                      </button>
                    </div>
                    {recentRegistrations.length === 0 ? (
                      <p className="ap-empty-text">
                        {loading ? 'Loading registrations...' : 'No registrations submitted yet.'}
                      </p>
                    ) : (
                      recentRegistrations.map((reg) => {
                        const sub = getSubmittingAuthor(reg);
                        return (
                          <div className="ap-list-item" key={reg.id}>
                            <div style={{ minWidth: 0 }}>
                              <button
                                type="button"
                                className="ap-title-btn"
                                onClick={() => {
                                  setSelected(reg);
                                  setConfirmDeleteId('');
                                }}
                              >
                                {reg.paperId} &mdash; {reg.paperTitle}
                              </button>
                              <div className="ap-list-sub">
                                {sub ? `${sub.firstName} ${sub.lastName} · ${sub.email}` : '—'}
                              </div>
                            </div>
                            <span className="ap-badge ap-badge-green">
                              {(reg.authors || []).length} auth
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ---------------- TAB 2: REGISTRATIONS ---------------- */}
            {activePage === 'registrations' && (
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
                        <th className="ap-col-center">Authors</th>
                        <th>Transaction ID</th>
                        <th className="ap-col-center">Files</th>
                        <th>Submitted</th>
                        <th className="ap-col-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading && registrations.length === 0 && (
                        <tr>
                          <td colSpan={10} className="ap-empty-cell">
                            Loading registrations...
                          </td>
                        </tr>
                      )}
                      {!loading && registrations.length === 0 && (
                        <tr>
                          <td colSpan={10} className="ap-empty-cell">
                            {hasFilters
                              ? 'No registrations match your search or filters.'
                              : 'No registrations have been submitted yet.'}
                          </td>
                        </tr>
                      )}
                      {registrations.map((reg, idx) => {
                        const sub = getSubmittingAuthor(reg);
                        return (
                          <tr key={reg.id}>
                            <td className="ap-col-center ap-muted">{idx + 1}</td>
                            <td>
                              <span className="ap-badge ap-badge-green">{reg.paperId}</span>
                            </td>
                            <td style={{ maxWidth: 270 }}>
                              <button
                                type="button"
                                className="ap-title-btn"
                                onClick={() => {
                                  setSelected(reg);
                                  setConfirmDeleteId('');
                                }}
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
                            <td style={{ maxWidth: 210 }}>
                              <span>{reg.track}</span>
                              <span className="ap-cell-sub">
                                <span className="ap-badge ap-badge-slate" style={{ marginTop: 4 }}>
                                  {reg.category}
                                </span>
                              </span>
                            </td>
                            <td className="ap-col-center">{(reg.authors || []).length}</td>
                            <td className="ap-mono">{reg.transactionId}</td>
                            <td className="ap-col-center">{(reg.files || []).length}</td>
                            <td className="ap-muted ap-nowrap">{formatDate(reg.createdAt)}</td>
                            <td className="ap-col-right ap-nowrap">
                              <div className="ap-action-row">
                                <button
                                  type="button"
                                  className="ap-btn ap-btn-soft ap-btn-sm"
                                  onClick={() => {
                                    setSelected(reg);
                                    setConfirmDeleteId('');
                                  }}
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

            {/* ---------------- TAB 3: ABSTRACTS ---------------- */}
            {activePage === 'abstracts' && (
              <>
                <div className="ap-banner">
                  <div>
                    <h1>Abstract Management</h1>
                    <p>
                      View submitted abstracts, co-authors, and download the formatted Abstract Book
                      (INDEX + Abstracts)
                    </p>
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
                        <th className="ap-col-center">Sr. No.</th>
                        <th>Paper ID</th>
                        <th>Title and Abstract</th>
                        <th>Author and Co-Authors</th>
                        <th>Corresponding Mail</th>
                        <th>Track</th>
                        <th className="ap-col-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.length === 0 && (
                        <tr>
                          <td colSpan={7} className="ap-empty-cell">
                            {loading ? 'Loading abstracts...' : 'No abstracts found.'}
                          </td>
                        </tr>
                      )}
                      {registrations.map((reg, idx) => {
                        const authors = reg.authors || [];
                        const sub = getSubmittingAuthor(reg);
                        const coNames = authors
                          .filter((a) => !a.isSubmitting)
                          .map((a) => `${a.firstName} ${a.lastName}`.trim())
                          .join(', ');
                        return (
                          <tr key={reg.id}>
                            <td className="ap-col-center ap-muted">{idx + 1}</td>
                            <td>
                              <span className="ap-badge ap-badge-slate">{reg.paperId}</span>
                            </td>
                            <td style={{ maxWidth: 360 }}>
                              <button
                                type="button"
                                className="ap-title-btn"
                                onClick={() => {
                                  setSelected(reg);
                                  setConfirmDeleteId('');
                                }}
                              >
                                {reg.paperTitle}
                              </button>
                              <div className="ap-abstract-snippet">{reg.abstract}</div>
                            </td>
                            <td style={{ minWidth: 180 }}>
                              <span className="ap-cell-strong">
                                {sub ? `${sub.firstName} ${sub.lastName}`.trim() : '—'}
                              </span>
                              <span className="ap-cell-sub">
                                Co: {coNames || 'None'}
                              </span>
                            </td>
                            <td>{sub ? sub.email : '—'}</td>
                            <td style={{ maxWidth: 190 }}>{reg.track}</td>
                            <td className="ap-col-right">
                              <button
                                type="button"
                                className="ap-btn ap-btn-secondary ap-btn-sm"
                                onClick={() => {
                                  setSelected(reg);
                                  setConfirmDeleteId('');
                                }}
                              >
                                Read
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

            {/* ---------------- TAB 4: AUTHORS & PAYMENTS ---------------- */}
            {activePage === 'authors' && (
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
                        <tr>
                          <td colSpan={7} className="ap-empty-cell">
                            {loading ? 'Loading authors...' : 'No authors found.'}
                          </td>
                        </tr>
                      )}
                      {authorRows.map(({ key, reg, author, position, paymentFile }) => (
                        <tr key={key}>
                          <td>
                            <span className="ap-badge ap-badge-green">{reg.paperId}</span>
                          </td>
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
                            <span
                              className={`ap-badge ${author.isSubmitting ? 'ap-badge-green' : 'ap-badge-blue'}`}
                            >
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

            {/* ---------------- TAB 5: FILES & EXPORTS ---------------- */}
            {activePage === 'files' && (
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
                        <tr>
                          <td colSpan={6} className="ap-empty-cell">
                            {loading ? 'Loading files...' : 'No uploaded files found.'}
                          </td>
                        </tr>
                      )}
                      {fileRows.map(({ key, reg, file }) => (
                        <tr key={key}>
                          <td>
                            <span className="ap-badge ap-badge-green">{reg.paperId}</span>
                          </td>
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
                onClick={() => {
                  setSelected(null);
                  setConfirmDeleteId('');
                }}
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
                  <span className="ap-detail-label">Transaction ID</span>
                  <p className="ap-mono">{selected.transactionId}</p>
                </div>
                <div>
                  <span className="ap-detail-label">Submitted On</span>
                  <p>{formatDate(selected.createdAt)}</p>
                </div>
                {selected.idDriveLink && (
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

              <div className="ap-detail-section">
                <h4>Uploaded Files ({(selected.files || []).length})</h4>
                {(selected.files || []).length === 0 ? (
                  <p className="ap-empty-text">No uploaded files.</p>
                ) : (
                  <ul className="ap-detail-list">
                    {(selected.files || []).map((f) => {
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
                )}
              </div>
            </div>

            <div className="ap-modal-footer">
              {confirmDeleteId === selected.id ? (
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
              )}
              <button
                type="button"
                className="ap-btn ap-btn-secondary ap-btn-sm"
                onClick={() => {
                  setSelected(null);
                  setConfirmDeleteId('');
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Container */}
      {toast && (
        <div className="ap-toast-container" role="status" aria-live="polite">
          <div className="ap-toast">{toast}</div>
        </div>
      )}
    </div>
  );
}
