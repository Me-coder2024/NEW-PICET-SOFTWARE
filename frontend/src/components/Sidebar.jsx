import { STEPS } from '../constants';
import Illustration from './Illustration';

export default function Sidebar({ step, maxVisited, onJump, step4HasError }) {
  return (
    <aside className="side">
      <div className="side-top">
        <p className="side-kicker">Step {step + 1} of {STEPS.length}</p>
        <h2 className="side-title">{STEPS[step].title}</h2>
        <ol className="side-steps">
          {STEPS.map((s, i) => {
            const hasWarn = i === 3 && step4HasError;
            const state = hasWarn ? 'warn' : i < step ? 'done' : i === step ? 'current' : 'todo';
            const clickable = i <= maxVisited && i !== step;
            return (
              <li key={s.title} className={`side-step ${state}`}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onJump(i)}
                  aria-current={i === step ? 'step' : undefined}
                >
                  <span className="side-dot">
                    {state === 'done' ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="currentColor" d="m9.5 16.6-4.6-4.6 1.4-1.4 3.2 3.2 7.8-7.8 1.4 1.4-9.2 9.2Z" />
                      </svg>
                    ) : state === 'warn' ? (
                      '!'
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="side-text">
                    <strong>{s.title}</strong>
                    <small>{hasWarn ? 'Check file names' : s.subtitle}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <Illustration className="side-illustration" />
    </aside>
  );
}
