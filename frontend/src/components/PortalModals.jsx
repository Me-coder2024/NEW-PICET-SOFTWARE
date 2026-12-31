import { useState } from 'react';

export function RemarkModal({ registration, busy, onSave, onClose }) {
  const [text, setText] = useState(registration.adminRemarks || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(registration.id, text.trim());
  };

  return (
    <div
      className="ap-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ap-modal-card ap-modal-card-sm">
        <div className="ap-modal-header">
          <div>
            <span className="ap-badge ap-badge-green">Paper ID – {registration.paperId}</span>
            <h3>Admin Remarks</h3>
          </div>
          <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="ap-modal-body">
            <div style={{ fontSize: 13.5, color: 'var(--ap-slate-600)' }}>
              <strong>{registration.paperTitle}</strong>
            </div>
            <div className="ap-form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="remark-input">Remark Note</label>
              <textarea
                id="remark-input"
                className="ap-textarea"
                placeholder="Add internal review note, formatting check, or payment verification remark..."
                value={text}
                maxLength={1000}
                onChange={(e) => setText(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          <div className="ap-modal-footer">
            <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ap-btn ap-btn-primary ap-btn-sm" disabled={busy}>
              {busy ? 'Saving...' : 'Save Remark'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EvaluateModal({ registration, busy, onSave, onClose }) {
  const existing = registration.evaluation || {};
  const [score, setScore] = useState(
    typeof existing.score === 'number' ? String(existing.score) : ''
  );
  const [decision, setDecision] = useState(existing.decision || 'Approved');
  const [remarks, setRemarks] = useState(existing.remarks || '');
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(score);
    if (score === '' || !Number.isFinite(num) || num < 0 || num > 100) {
      setLocalError('Please enter a score between 0 and 100.');
      return;
    }
    setLocalError('');
    onSave(registration.id, { score: num, decision, remarks: remarks.trim() });
  };

  return (
    <div
      className="ap-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ap-modal-card ap-modal-card-sm">
        <div className="ap-modal-header">
          <div>
            <span className="ap-badge ap-badge-green">Paper ID – {registration.paperId}</span>
            <h3>Evaluate Paper</h3>
          </div>
          <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="ap-modal-body">
            <div style={{ fontSize: 13.5, color: 'var(--ap-slate-700)' }}>
              <strong>{registration.paperTitle}</strong>
            </div>

            {localError && <div className="ap-alert">{localError}</div>}

            <div className="ap-form-grid-2">
              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="eval-score">Score (0 – 100) *</label>
                <input
                  id="eval-score"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  className="ap-input"
                  value={score}
                  onChange={(e) => {
                    setScore(e.target.value);
                    setLocalError('');
                  }}
                  placeholder="e.g. 85"
                  required
                  autoFocus
                />
              </div>

              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="eval-decision">Decision *</label>
                <select
                  id="eval-decision"
                  className="ap-input"
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                >
                  <option value="Approved">Approved</option>
                  <option value="Revision">Revision</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="ap-form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="eval-remarks">Evaluator Remarks</label>
              <textarea
                id="eval-remarks"
                className="ap-textarea"
                placeholder="Write constructive feedback, strengths, or requested revisions..."
                value={remarks}
                maxLength={2000}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
          </div>
          <div className="ap-modal-footer">
            <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ap-btn ap-btn-primary ap-btn-sm" disabled={busy}>
              {busy ? 'Submitting...' : 'Submit Evaluation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function UserAccountModal({ editingUser, busy, onSave, onClose }) {
  const isEdit = Boolean(editingUser);
  const [name, setName] = useState(editingUser?.name || '');
  const [email, setEmail] = useState(editingUser?.email || '');
  const [role, setRole] = useState(editingUser?.role || 'Evaluator');
  const [contact, setContact] = useState(editingUser?.contact || '');
  const [affiliation, setAffiliation] = useState(editingUser?.affiliation || '');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setLocalError('Full name is required.');
      return;
    }
    if (!isEdit && !email.trim()) {
      setLocalError('Email address is required.');
      return;
    }
    if (!isEdit && password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }
    setLocalError('');

    const payload = {
      name: name.trim(),
      role,
      contact: contact.trim(),
      affiliation: affiliation.trim(),
    };
    if (!isEdit) {
      payload.email = email.trim().toLowerCase();
      payload.password = password;
    }

    onSave(editingUser ? editingUser.id : null, payload);
  };

  return (
    <div
      className="ap-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ap-modal-card ap-modal-card-sm">
        <div className="ap-modal-header">
          <div>
            <span className="ap-badge ap-badge-green">
              {isEdit ? 'Update Account' : 'New Portal Account'}
            </span>
            <h3>{isEdit ? `Edit ${editingUser.name}` : 'Add Staff / Evaluator / Admin'}</h3>
          </div>
          <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="ap-modal-body">
            {localError && <div className="ap-alert">{localError}</div>}

            <div className="ap-form-grid-2">
              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="u-name">Full Name *</label>
                <input
                  id="u-name"
                  type="text"
                  className="ap-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Rajesh Mehta"
                  required
                  autoFocus
                />
              </div>

              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="u-role">Role *</label>
                <select
                  id="u-role"
                  className="ap-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Evaluator">Evaluator</option>
                  <option value="Staff">Staff</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="ap-form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="u-email">Email Address *</label>
              <input
                id="u-email"
                type="email"
                className="ap-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="evaluator@paruluniversity.ac.in"
                disabled={isEdit}
                readOnly={isEdit}
                required
              />
              {isEdit && (
                <small style={{ display: 'block', marginTop: 4, fontSize: 12, color: 'var(--ap-slate-500)' }}>
                  Locked — email cannot be changed once set.
                </small>
              )}
            </div>

            <div className="ap-form-grid-2">
              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="u-contact">Contact Number</label>
                <input
                  id="u-contact"
                  type="text"
                  className="ap-input"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="u-aff">Affiliation / Dept.</label>
                <input
                  id="u-aff"
                  type="text"
                  className="ap-input"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="Parul University"
                />
              </div>
            </div>

            {isEdit ? (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 9,
                  background: 'var(--ap-slate-50)',
                  border: '1px solid var(--ap-slate-200)',
                  fontSize: 12.5,
                  color: 'var(--ap-slate-600)',
                }}
              >
                <strong>Email &amp; password are locked.</strong> Once set, they cannot be changed or reset.
              </div>
            ) : (
              <div className="ap-form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="u-pass">Password (min 6 chars) *</label>
                <input
                  id="u-pass"
                  type="password"
                  className="ap-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create initial password"
                  required
                />
                <small style={{ display: 'block', marginTop: 4, fontSize: 12, color: 'var(--ap-slate-500)' }}>
                  Email and password cannot be changed once set.{' '}
                  {(role === 'Evaluator' || role === 'Staff') &&
                    'Login details will be emailed automatically.'}
                </small>
              </div>
            )}
          </div>
          <div className="ap-modal-footer">
            <button type="button" className="ap-btn ap-btn-secondary ap-btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ap-btn ap-btn-primary ap-btn-sm" disabled={busy}>
              {busy ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
