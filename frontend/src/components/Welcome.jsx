import Logos from './Logos';
import Illustration from './Illustration';

export default function Welcome({ onStart }) {
  return (
    <div className="card welcome">
      <section className="welcome-left">
        <div className="welcome-top">
          <Logos />
        </div>
        <div className="welcome-copy">
          <p className="welcome-kicker">Welcome to</p>
          <h1 className="welcome-title">
            PiCET 2027
            <br />
            Registration
          </h1>
          <p className="welcome-sub">
            9th Parul University International Conference on Engineering and Technology
          </p>
          <button type="button" className="btn btn-primary btn-start" onClick={onStart}>
            Start
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M6.4 18.6 5 17.2 14.2 8H6V6h11.6v11.6h-2V9.4l-9.2 9.2Z" />
            </svg>
          </button>
        </div>
        <div className="welcome-checklist">
          <p>Keep these ready before you start:</p>
          <ul>
            <li>Paper ID, title and abstract</li>
            <li>Author names, emails and ORCID iDs</li>
            <li>Student / Faculty ID (file or Drive link)</li>
            <li>Camera-ready DOCX, PDF and signed copyright form</li>
            <li>Payment transaction ID and proof</li>
          </ul>
        </div>
      </section>
      <section className="welcome-right" aria-hidden="true">
        <Illustration className="illustration" />
      </section>
    </div>
  );
}
