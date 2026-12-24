import { CONFIRMATION_TEXT, LIMITS, MAX_FILE_MB } from '../../constants';
import { TextField, FileField, FieldError } from '../Fields';

export default function Step5Payment({
  form,
  files,
  errors,
  onChange,
  onBlurTxn,
  txnChecking,
  onFileChange,
}) {
  const totalAuthors = 1 + form.coAuthors.length;

  return (
    <div className="step-fields">
      <div className="summary-box">
        <div className="summary-box-title">Registration Summary</div>
        <dl className="summary-grid">
          <div>
            <dt>Paper ID</dt>
            <dd>{form.paperId.trim() || '—'}</dd>
          </div>
          <div>
            <dt>Track</dt>
            <dd>{form.track || '—'}</dd>
          </div>
          <div>
            <dt>Submitting Author</dt>
            <dd>
              {[form.submittingAuthor.firstName.trim(), form.submittingAuthor.lastName.trim()]
                .filter(Boolean)
                .join(' ') || '—'}{' '}
              ({totalAuthors} {totalAuthors === 1 ? 'author' : 'authors'})
            </dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{form.category || '—'}</dd>
          </div>
        </dl>
      </div>

      <TextField
        label="Transaction ID (UTR / Reference Number)"
        name="transactionId"
        value={form.transactionId}
        onChange={(v) => onChange('transactionId', v)}
        onBlur={onBlurTxn}
        error={errors.transactionId}
        required
        maxLength={LIMITS.transactionId}
        showCount
        placeholder="Enter bank UTR or payment reference number"
        hint={
          txnChecking
            ? 'Checking Transaction ID...'
            : 'Must be unique across all registrations.'
        }
      />

      <FileField
        label="Payment Proof"
        name="paymentProof"
        file={files.paymentProof}
        onChange={(f) => onFileChange('paymentProof', f)}
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        error={errors.paymentProof}
        hint={`Upload payment receipt or screenshot. Accepted: PDF, JPG, JPEG, PNG (max ${MAX_FILE_MB} MB).`}
      />

      <div className={`confirm-box ${errors.confirmed ? 'has-error' : ''}`}>
        <label className="checkbox-row">
          <input
            type="checkbox"
            id="confirmed"
            name="confirmed"
            checked={form.confirmed}
            onChange={(e) => onChange('confirmed', e.target.checked)}
            aria-invalid={Boolean(errors.confirmed)}
            aria-describedby={errors.confirmed ? 'confirmed-error' : undefined}
          />
          <span>
            {CONFIRMATION_TEXT} <span className="req">*</span>
          </span>
        </label>
        <FieldError id="confirmed-error" message={errors.confirmed} />
      </div>
    </div>
  );
}
