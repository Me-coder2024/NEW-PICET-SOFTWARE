import Logos from './Logos';
import Illustration from './Illustration';

function Row({ label, value }) {
  return (
    <div className="sum-row">
      <dt>{label}</dt>
      <dd>{value || '—'}</dd>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="sum-section">
      <h3>{title}</h3>
      <dl>{children}</dl>
    </section>
  );
}

export default function SuccessView({ receipt, onRegisterAnother }) {
  const r = receipt;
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
          <h1 className="success-title">REGISTRATION SUCCESSFUL</h1>
          <p className="welcome-sub">
            Your PICET 2027 registration has been submitted successfully. Please save your
            registration details for future reference.
          </p>

          <div className="summary-scroll">
            <Section title="Paper Details">
              <Row label="Registration Number" value={`PICET-${String(r.registrationId).padStart(5, '0')}`} />
              <Row label="Paper ID" value={r.paperId} />
              <Row label="Paper Title" value={r.paperTitle} />
              <Row label="Research Track" value={r.track} />
              <Row label="Abstract" value={r.abstract} />
            </Section>

            <Section title="Author Details">
              <Row label="Submitting Author" value={r.submittingAuthor.name} />
              <Row label="Email" value={r.submittingAuthor.email} />
              <Row label="ORCID ID" value={r.submittingAuthor.orcid} />
              {r.coAuthors.map((c, i) => (
                <div className="sum-coauthor" key={`${c.email}-${i}`}>
                  <Row label={`Co-Author ${i + 1}`} value={c.name} />
                  <Row label="Email" value={c.email} />
                  <Row label="ORCID ID" value={c.orcid} />
                </div>
              ))}
            </Section>

            <Section title="Registration Details">
              <Row label="Registration Category" value={r.category} />
              <Row label="ID Submission Method" value={r.idMethod.type} />
              <Row
                label={r.idMethod.type === 'File upload' ? 'ID File' : 'Drive Link'}
                value={r.idMethod.value}
              />
            </Section>

            <Section title="Camera-Ready Documents">
              <Row label="DOCX File" value={r.docxName} />
              <Row label="PDF File" value={r.pdfName} />
              <Row label="Copyright Form" value={r.copyrightName} />
            </Section>

            <Section title="Payment Details">
              <Row label="Transaction ID" value={r.transactionId} />
              <Row label="Payment Proof" value={r.paymentProofName} />
            </Section>
          </div>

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
