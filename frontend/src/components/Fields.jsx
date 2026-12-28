import { useRef } from 'react';
import { formatBytes } from '../validation';

export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p className="field-error" id={id} role="alert">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path fill="currentColor" d="M10 1.7a8.3 8.3 0 1 0 0 16.6 8.3 8.3 0 0 0 0-16.6Zm.9 12.4H9.1v-1.8h1.8v1.8Zm0-3.4H9.1V5.6h1.8v5.1Z" />
      </svg>
      {message}
    </p>
  );
}

export function TextField({
  label, name, value, onChange, onBlur, error, required, maxLength,
  placeholder, hint, multiline, rows = 6, type = 'text', autoComplete, showCount,
}) {
  const errId = `${name}-error`;
  const props = {
    id: name,
    name,
    value,
    placeholder,
    autoComplete,
    onChange: (e) => onChange(e.target.value),
    onBlur,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errId : undefined,
    className: `input ${error ? 'has-error' : ''}`,
  };
  const len = (value || '').trim().length;
  return (
    <div className="field">
      <div className="field-label-row">
        <label htmlFor={name}>
          {label} {required ? <span className="req">*</span> : <span className="opt">(optional)</span>}
        </label>
        {showCount && maxLength && (
          <span className={`counter ${len > maxLength ? 'over' : ''}`}>
            {len}/{maxLength}
          </span>
        )}
      </div>
      {multiline ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
      {hint && !error && <p className="hint">{hint}</p>}
      <FieldError id={errId} message={error} />
    </div>
  );
}

export function SelectField({ label, name, value, onChange, options, error, required, placeholder }) {
  const errId = `${name}-error`;
  return (
    <div className="field">
      <label htmlFor={name}>
        {label} {required && <span className="req">*</span>}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`input select ${error ? 'has-error' : ''} ${value ? '' : 'placeholder'}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FieldError id={errId} message={error} />
    </div>
  );
}

export function FileField({ label, name, file, onChange, accept, error, hint, instruction, expectedName, required = true }) {
  const inputRef = useRef(null);
  const errId = `${name}-error`;
  const nameOk = expectedName && file ? file.name === expectedName : null;

  return (
    <div className="field">
      <label htmlFor={name}>
        {label} {required && <span className="req">*</span>}
      </label>
      {instruction && <p className="field-instruction">{instruction}</p>}
      <div
        className={`dropzone ${error ? 'has-error' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files && e.dataTransfer.files[0];
          if (f) onChange(f);
        }}
      >
        <input
          ref={inputRef}
          id={name}
          name={name}
          type="file"
          accept={accept}
          className="sr-only"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) onChange(f);
            e.target.value = ''; // allow re-selecting the same file
          }}
        />
        {file ? (
          <div className="file-chip">
            <span className="file-icon" aria-hidden="true">
              {file.name.split('.').pop().toUpperCase().slice(0, 4)}
            </span>
            <div className="file-meta">
              <span className="file-name" title={file.name}>{file.name}</span>
              <span className="file-size">
                {formatBytes(file.size)}
                {nameOk === true && <span className="name-ok"> · name matches</span>}
              </span>
            </div>
            <button type="button" className="link-btn" onClick={() => inputRef.current && inputRef.current.click()}>
              Change
            </button>
            <button type="button" className="link-btn danger" onClick={() => onChange(null)} aria-label={`Remove ${label}`}>
              Remove
            </button>
          </div>
        ) : (
          <button type="button" className="dropzone-btn" onClick={() => inputRef.current && inputRef.current.click()}>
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
            <span>
              <strong>Click to upload</strong> or drag and drop
            </span>
          </button>
        )}
      </div>
      {hint && <p className="hint">{hint}</p>}
      <FieldError id={errId} message={error} />
    </div>
  );
}
