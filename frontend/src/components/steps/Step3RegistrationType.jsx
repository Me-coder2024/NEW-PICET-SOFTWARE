import { CATEGORIES, MAX_FILE_MB } from '../../constants';
import { TextField, FileField, FieldError } from '../Fields';

export default function Step3RegistrationType({
  form,
  files,
  errors,
  onChange,
  onFileChange,
}) {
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

      <div className="divider-line" />

      <div className="field">
        <label>
          Student / Faculty ID Proof <span className="req">*</span>
        </label>
        <p className="field-sub">
          Provide your institutional ID card either as a file upload or via a Google Drive link.
        </p>

        <div className="segmented" role="tablist" aria-label="ID proof submission method">
          <button
            type="button"
            role="tab"
            aria-selected={form.idMode === 'file'}
            className={form.idMode === 'file' ? 'active' : ''}
            onClick={() => onChange('idMode', 'file')}
          >
            Upload File
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={form.idMode === 'link'}
            className={form.idMode === 'link' ? 'active' : ''}
            onClick={() => onChange('idMode', 'link')}
          >
            Google Drive Link
          </button>
        </div>

        {form.idMode === 'file' ? (
          <FileField
            label="ID Document File"
            name="idProof"
            file={files.idProof}
            onChange={(f) => onFileChange('idProof', f)}
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            error={errors.idProof}
            hint={`Accepted formats: PDF, JPG, JPEG, PNG (max ${MAX_FILE_MB} MB).`}
          />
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
            placeholder="https://drive.google.com/file/d/..."
            hint='Must start with https://drive.google.com/ — make sure access is set to "Anyone with the link can view".'
          />
        )}
      </div>
    </div>
  );
}
