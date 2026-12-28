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
  return (
    <div className="step-fields">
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
