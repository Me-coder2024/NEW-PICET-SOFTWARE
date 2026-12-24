import { useCallback, useEffect, useState } from 'react';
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

const FILE_TYPE_LABELS = {
  id_proof: 'Student / Faculty ID',
  paper_docx: 'Camera-Ready DOCX',
  paper_pdf: 'Camera-Ready PDF',
  copyright_form: 'Signed Copyright Form',
  payment_proof: 'Payment Proof',
};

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
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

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

  // Debounce search box input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(searchInput.trim()), 250);
    return () => clearTimeout(id);
  }, [searchInput]);

  // Auto-hide toast notifications
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  // Close modal on Escape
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
    setRegistrations([]);
    setSelected(null);
    setError('');
    setLoginError('');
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
    } catch (err) {
      if (err.status === 401) {
        clearAdminToken();
        setAuthed(false);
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

  /* -------------------- Login Screen -------------------- */
  if (!authed) {
    return (
      <div className="card admin-login-card">
        <Logos />
        <div className="admin-login-copy">
          <p className="welcome-kicker">PiCET 2027</p>
          <h1>Admin Panel Sign In</h1>
          <p className="welcome-sub">
            View all submitted registrations, inspect uploaded files, and export the formatted
            Abstract Book (INDEX + Abstracts).
          </p>
        </div>

        {loginError && (
          <div className="alert-banner" role="alert">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M10 1.7a8.3 8.3 0 1 0 0 16.6 8.3 8.3 0 0 0 0-16.6Zm.9 12.4H9.1v-1.8h1.8v1.8Zm0-3.4H9.1V5.6h1.8v5.1Z"
              />
            </svg>
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="field">
            <label htmlFor="admin-password" className="field-label">
              Admin Password
            </label>
            <div className="admin-pw-wrap">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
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
                className="btn btn-ghost btn-sm admin-pw-toggle"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="admin-login-actions admin-login-actions-end">
            <button type="submit" className="btn btn-primary" disabled={loginBusy}>
              {loginBusy ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  /* -------------------- Admin Dashboard -------------------- */
  return (
    <div className="card admin-shell">
      <header className="admin-header">
        <div className="admin-header-brand">
          <Logos variant="compact" />
          <div>
            <p className="form-kicker">PiCET 2027 Conference Portal</p>
            <h1 className="admin-title">Admin Dashboard</h1>
          </div>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleExport('pdf')}
            disabled={Boolean(exporting)}
            title="Download formatted INDEX + Abstract Book as PDF"
          >
            {exporting === 'pdf' ? 'Preparing PDF...' : '↓ Abstract Book PDF'}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleExport('docx')}
            disabled={Boolean(exporting)}
            title="Download editable INDEX + Abstract Book as Word document"
          >
            {exporting === 'docx' ? 'Preparing Word...' : '↓ Word (.docx)'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => handleExport('csv')}
            disabled={Boolean(exporting)}
            title="Download full spreadsheet export as CSV"
          >
            {exporting === 'csv' ? 'Preparing CSV...' : '↓ CSV'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadData} disabled={loading}>
            ↻ Refresh
          </button>
          <button type="button" className="btn btn-ghost btn-sm admin-logout-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      {toast && (
        <div className="admin-toast" role="status">
          {toast}
        </div>
      )}

      {error && (
        <div className="alert-banner admin-alert" role="alert">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path
              fill="currentColor"
              d="M10 1.7a8.3 8.3 0 1 0 0 16.6 8.3 8.3 0 0 0 0-16.6Zm.9 12.4H9.1v-1.8h1.8v1.8Zm0-3.4H9.1V5.6h1.8v5.1Z"
            />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <section className="admin-stats" aria-label="Registration statistics">
        <div className="admin-stat-card">
          <span className="admin-stat-label">Total Papers</span>
          <strong className="admin-stat-value">{stats.totalRegistrations}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Total Authors</span>
          <strong className="admin-stat-value">{stats.totalAuthors}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Uploaded Files</span>
          <strong className="admin-stat-value">{stats.totalFiles}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">Active Tracks</span>
          <strong className="admin-stat-value">{Object.keys(stats.byTrack || {}).length}</strong>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="admin-toolbar">
        <div className="admin-search-wrap">
          <input
            type="search"
            className="input"
            placeholder="Search Paper ID, title, author, email, or transaction ID..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search registrations"
          />
        </div>
        <select
          className="input admin-select"
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value)}
          aria-label="Filter by track"
        >
          <option value="">All Tracks</option>
          {TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          className="input admin-select"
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
          className="input admin-select admin-select-sm"
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value)}
          aria-label="Sort registrations"
        >
          <option value="paperId">Sort: Paper ID ↑</option>
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
        </select>
        {hasFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
            Clear
          </button>
        )}
      </section>

      <div className="admin-meta-bar">
        <span>
          Showing <strong>{registrations.length}</strong> of <strong>{stats.totalRegistrations}</strong>{' '}
          registration{stats.totalRegistrations === 1 ? '' : 's'}
        </span>
        {hasFilters && (
          <span className="admin-filter-note">
            PDF / Word / CSV exports will include these filtered entries.
          </span>
        )}
      </div>

      {/* Registrations Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="col-center">Sr.</th>
              <th>Paper ID</th>
              <th>Title</th>
              <th>Corresponding Author</th>
              <th>Track &amp; Category</th>
              <th className="col-center">Authors</th>
              <th>Transaction ID</th>
              <th className="col-center">Files</th>
              <th>Submitted</th>
              <th className="col-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && registrations.length === 0 && (
              <tr>
                <td colSpan={10} className="admin-empty-cell">
                  Loading registrations...
                </td>
              </tr>
            )}
            {!loading && registrations.length === 0 && (
              <tr>
                <td colSpan={10} className="admin-empty-cell">
                  {hasFilters
                    ? 'No registrations match your search or filters.'
                    : 'No registrations have been submitted yet.'}
                </td>
              </tr>
            )}
            {registrations.map((reg, idx) => {
              const sub = getSubmittingAuthor(reg);
              const subName = sub ? `${sub.firstName} ${sub.lastName}`.trim() : '—';
              return (
                <tr key={reg.id}>
                  <td className="col-center muted">{idx + 1}</td>
                  <td>
                    <span className="admin-paper-badge">{reg.paperId}</span>
                  </td>
                  <td className="admin-title-cell">
                    <button
                      type="button"
                      className="admin-row-title-btn"
                      onClick={() => {
                        setSelected(reg);
                        setConfirmDeleteId('');
                      }}
                    >
                      {reg.paperTitle}
                    </button>
                  </td>
                  <td>
                    <div className="admin-author-cell">
                      <strong>{subName}</strong>
                      <span>{sub ? sub.email : '—'}</span>
                    </div>
                  </td>
                  <td>
                    <div className="admin-track-cell">
                      <span className="admin-track-name">{reg.track}</span>
                      <span className="admin-category-pill">{reg.category}</span>
                    </div>
                  </td>
                  <td className="col-center">{(reg.authors || []).length}</td>
                  <td className="mono">{reg.transactionId}</td>
                  <td className="col-center">{(reg.files || []).length}</td>
                  <td className="muted nowrap">{formatDate(reg.createdAt)}</td>
                  <td className="col-right nowrap">
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="link-btn"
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
                            className="link-btn danger"
                            onClick={() => handleDelete(reg.id)}
                            disabled={deletingId === reg.id}
                          >
                            {deletingId === reg.id ? 'Deleting...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => setConfirmDeleteId('')}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="link-btn danger"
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

      {/* Registration Detail Modal */}
      {selected && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelected(null);
              setConfirmDeleteId('');
            }
          }}
        >
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div>
                <p className="form-kicker">Paper ID – {selected.paperId}</p>
                <h2 id="admin-modal-title">{selected.paperTitle}</h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSelected(null);
                  setConfirmDeleteId('');
                }}
                aria-label="Close details"
              >
                ✕
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-grid">
                <div>
                  <span className="admin-detail-label">Track</span>
                  <p>{selected.track}</p>
                </div>
                <div>
                  <span className="admin-detail-label">Category</span>
                  <p>{selected.category}</p>
                </div>
                <div>
                  <span className="admin-detail-label">Transaction ID</span>
                  <p className="mono">{selected.transactionId}</p>
                </div>
                <div>
                  <span className="admin-detail-label">Submitted On</span>
                  <p>{formatDate(selected.createdAt)}</p>
                </div>
                {selected.idDriveLink && (
                  <div className="admin-detail-full">
                    <span className="admin-detail-label">ID Drive Link</span>
                    <p>
                      <a
                        href={selected.idDriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-ext-link"
                      >
                        {selected.idDriveLink} ↗
                      </a>
                    </p>
                  </div>
                )}
              </div>

              <div className="admin-detail-section">
                <h3>Authors ({(selected.authors || []).length})</h3>
                <ul className="admin-authors-list">
                  {(selected.authors || []).map((a, i) => (
                    <li key={`${a.email}-${i}`}>
                      <div>
                        <strong>
                          <sup>{i + 1}</sup> {a.firstName} {a.lastName}
                        </strong>
                        {a.isSubmitting && <span className="admin-sub-pill">Corresponding</span>}
                      </div>
                      <span className="admin-author-meta">
                        {a.email}
                        {a.orcid ? ` · ORCID: ${a.orcid}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="admin-detail-section">
                <h3>Abstract</h3>
                <p className="admin-abstract-preview">{selected.abstract}</p>
              </div>

              <div className="admin-detail-section">
                <h3>Uploaded Files ({(selected.files || []).length})</h3>
                {(selected.files || []).length === 0 ? (
                  <p className="muted">No uploaded files.</p>
                ) : (
                  <ul className="admin-files-list">
                    {(selected.files || []).map((f) => {
                      const key = `${selected.id}:${f.fileType}`;
                      return (
                        <li key={f.fileType}>
                          <div>
                            <strong>{FILE_TYPE_LABELS[f.fileType] || f.fileType}</strong>
                            <span className="admin-file-meta">
                              {f.originalName} · {formatBytes(f.sizeBytes)}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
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

            <div className="admin-modal-footer">
              {confirmDeleteId === selected.id ? (
                <div className="admin-modal-confirm">
                  <span>Permanently delete this registration &amp; its files?</span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(selected.id)}
                    disabled={deletingId === selected.id}
                  >
                    {deletingId === selected.id ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmDeleteId('')}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm admin-logout-btn"
                  onClick={() => setConfirmDeleteId(selected.id)}
                >
                  Delete Registration
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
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
    </div>
  );
}
