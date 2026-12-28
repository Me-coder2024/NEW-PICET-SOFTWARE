import { useRef } from 'react';
import { CATEGORIES, MAX_FILE_MB } from '../../constants';
import { formatBytes } from '../../validation';
import { TextField, FieldError } from '../Fields';

export default function Step3RegistrationType({
  form,
  files,
  errors,
  onChange,
  onFileChange,
}) {
  const inputRef = useRef(null);
  const file = files.idProof;

  const openPicker = () => {
    onChange('idMode', 'file');
    if (inputRef.current) inputRef.current.click();
  };

  return (
    <div className="step-fields">
      <div className="field">
        <label id="category-label">
          Registration Category <span className="req">*</span>
        </label>
        <div
          className="category-grid"
          role="radiogroup"
          aria-labelledby="category-label"
          aria-invalid={Boolean(errors.category)}
        >
          {CATEGORIES.map((cat) => {
            const selected = form.category === cat;
            return (
              <label key={cat} className={`radio-card ${selected ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="category"
                  value={cat}
                  checked={selected}
                  onChange={() => onChange('category', cat)}
                />
                <span className="radio-dot" aria-hidden="true" />
                <span className="radio-text">{cat}</span>
              </label>
            );
          })}
        </div>
        <FieldError id="category-error" message={errors.category} />
      </div>

      <div className="field">
        <label>
          Student / Faculty ID Proof <span className="req">*</span>
        </label>
        <p className="field-sub">
          Provide your institutional ID card either as a file upload or via a Google Drive link
          (only one method).
        </p>

        {/* Hidden picker opened directly by the "Upload File" button */}
        <input
          ref={inputRef}
          id="idProof"
          name="idProof"
          type="file"
          className="sr-only"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) {
              onChange('idMode', 'file');
              onFileChange('idProof', f);
            }
            e.target.value = '';
          }}
        />

        <div className="segmented" role="tablist" aria-label="ID proof submission method">
          <button
            type="button"
            role="tab"
            aria-selected={form.idMode === 'file'}
            className={form.idMode === 'file' ? 'active' : ''}
            onClick={openPicker}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
              />
            </svg>
            Upload File
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={form.idMode === 'link'}
            className={form.idMode === 'link' ? 'active' : ''}
            onClick={() => onChange('idMode', 'link')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 1 0-7.07-7.07L11.2 4.7M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 1 0 7.07 7.07l1.6-1.6"
              />
            </svg>
            Google Drive Link
          </button>
        </div>

        {form.idMode === 'file' ? (
          <>
            <div
              className={`dropzone ${errors.idProof ? 'has-error' : ''} ${file ? 'has-file' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files && e.dataTransfer.files[0];
                if (f) onFileChange('idProof', f);
              }}
            >
              {file ? (
                <div className="file-chip">
                  <span className="file-icon" aria-hidden="true">
                    {file.name.split('.').pop().toUpperCase().slice(0, 4)}
                  </span>
                  <div className="file-meta">
                    <span className="file-name" title={file.name}>{file.name}</span>
                    <span className="file-size">{formatBytes(file.size)}</span>
                  </div>
                  <button type="button" className="link-btn" onClick={openPicker}>
                    Change
                  </button>
                  <button
                    type="button"
                    className="link-btn danger"
                    onClick={() => onFileChange('idProof', null)}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="dropzone-hint">
                  Drag and drop your ID document here, or use the <strong>Upload File</strong> button.
                </div>
              )}
            </div>
            <p className="hint">Accepted formats: PDF, JPG, JPEG, PNG (max {MAX_FILE_MB} MB).</p>
            <FieldError id="idProof-error" message={errors.idProof} />
          </>
        ) : (
          <TextField
            label="Google Drive Link"
            name="idDriveLink"
            type="url"
            value={form.idDriveLink}
            onChange={(v) => onChange('idDriveLink', v)}
            onBlur={() => onChange('idDriveLink', form.idDriveLink.trim())}
            error={errors.idDriveLink || errors.idProof}
            required
            placeholder="Paste your Google Drive link here"
            hint='Access must be set to "Anyone with the link can view". The link must start with https://drive.google.com/'
          />
        )}
      </div>
    </div>
  );
}
