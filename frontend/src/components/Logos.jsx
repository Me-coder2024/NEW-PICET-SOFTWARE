import { useState } from 'react';

/**
 * Logo that loads an image from /public/logos and falls back to a
 * text badge if the file has not been added yet.
 */
function Logo({ src, alt, fallback, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`logo-fallback ${className}`} aria-label={alt} role="img">
        {fallback}
      </span>
    );
  }
  return <img className={`logo-img ${className}`} src={src} alt={alt} onError={() => setFailed(true)} />;
}

export default function Logos({ variant = 'light' }) {
  return (
    <div className={`logos logos-${variant}`}>
      <Logo
        src="/logos/parul-university.png"
        alt="Parul University"
        fallback={
          <>
            <strong>Parul</strong>
            <small>University</small>
          </>
        }
      />
      <span className="logos-divider" aria-hidden="true" />
      <Logo
        src="/logos/picet.png"
        alt="PiCET 2027"
        fallback={
          <>
            <strong>
              Pi<em>CET</em>
            </strong>
            <small>2027</small>
          </>
        }
      />
    </div>
  );
}
