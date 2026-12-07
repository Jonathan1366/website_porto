import { useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { currentLanguage, onLanguageChange, t } from './locale';

const steps = [
  { name: 'Go API', action: 'Validate', log: 'Payload validated' },
  { name: 'PostgreSQL', action: 'Save', log: 'Incident saved to PostgreSQL' },
  { name: 'Kafka', action: 'Publish', log: 'Event published to Kafka' },
];
const stepDuration = 620;

function RequestDemo() {
  useSyncExternalStore(onLanguageChange, currentLanguage);
  const [step, setStep] = useState(-1);
  const running = step >= 0 && step < steps.length;
  const complete = step === steps.length;
  const log = complete ? 'Incident created' : (steps[step - 1]?.log ?? 'Ready to run');

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(step + 1), stepDuration);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  function run() {
    if (!running) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setStep(reduced ? steps.length : 0);
    }
  }

  return (
    <div className="request-window" data-running={running}>
      <div className="request-title">
        <span aria-hidden="true">&gt;_</span>
        <strong>{t('Follow a request')}</strong>
        <small>{t('Simulation')}</small>
      </div>
      <pre className="request-command"><code>POST <b>/incidents</b></code></pre>
      <ol className="request-flow" aria-label={t('Request flow')}>
        {steps.map((item, index) => (
          <li key={item.name} data-state={step === index ? 'active' : step > index ? 'done' : 'idle'}>
            <b>{item.name}</b>
            <span>{t(item.action)}</span>
          </li>
        ))}
      </ol>
      <div className="request-result">
        <code key={step} aria-hidden="true"><b>{complete ? '201' : '›'}</b> {t(log)}</code>
        <span className="sr-only" role="status">{t(complete ? '201 · Incident created' : running ? 'Processing request' : 'Ready to run')}</span>
      </div>
      <div className="request-actions">
        <button type="button" onClick={run} aria-disabled={running}>
          <span aria-hidden="true">{complete ? '↻' : '▷'}</span>
          {t(complete ? 'Run again' : 'Run request')}
        </button>
      </div>
    </div>
  );
}

export function mountRequestDemo() {
  const element = document.querySelector('[data-request-demo]');
  if (element) createRoot(element).render(<RequestDemo />);
}
