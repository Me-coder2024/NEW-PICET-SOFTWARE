import Logos from './Logos';
import Illustration from './Illustration';

export default function SuccessView({ receipt, onRegisterAnother }) {
  return (
    <div className="card welcome success-card">
      <section className="welcome-left">
        <Logos />
        <div className="success-body">
          <span className="success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="m9.5 16.6-4.6-4.6 1.4-1.4 3.2 3.2 7.8-7.8 1.4 1.4-9.2 9.2Z"
              />
            </svg>
          </span>
          <p className="welcome-kicker">Registration Confirmed</p>
          <h1 className="success-title">Thank you for registering for PiCET 2027</h1>
          <p className="welcome-sub">
            Your paper details, author list, camera-ready files, and payment proof have been recorded successfully.
          </p>

          <dl className="receipt-grid">
            <div>
              <dt>Registration #</dt>
              <dd>PICET-{String(receipt.registrationId).padStart(5, '0')}</dd>
            </div>
            <div>
              <dt>Paper ID</dt>
              <dd>{receipt.paperId}</dd>
            </div>
            <div>
              <dt>Submitting Author</dt>
              <dd>{receipt.authorName}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{receipt.email}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{receipt.category}</dd>
            </div>
            <div>
              <dt>Transaction ID</dt>
              <dd>{receipt.transactionId}</dd>
            </div>
          </dl>

          <button type="button" className="btn btn-primary" onClick={onRegisterAnother}>
            Register Another Paper
          </button>
        </div>
      </section>
      <section className="welcome-right" aria-hidden="true">
        <Illustration className="illustration" />
      </section>
    </div>
  );
}
