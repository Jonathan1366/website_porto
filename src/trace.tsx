import { currentLanguage, onLanguageChange, t } from './locale';
import { useSyncExternalStore, useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';

type Span = {
  name: string;
  context: string;
  duration: string;
  detail: string;
  start: string;
  length: string;
  failed: boolean;
};

function TraceExplorer({ spans, initial }: { spans: Span[]; initial: number }) {
  useSyncExternalStore(onLanguageChange, currentLanguage);
  const [selected, setSelected] = useState(initial);

  return (
    <>
      <ul className="trace-table">
        {spans.map((span, index) => (
          <li key={span.name + span.context}>
            <button className="trace-row" type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <span className="span-name">{span.name}<br />
                <small className={span.failed ? 'trace-failed' : undefined}>{t(span.context)}</small>
              </span>
              <span className="span-bar" aria-hidden="true">
                <i className={span.failed ? 'trace-error' : undefined} style={{ '--start': span.start, '--length': span.length } as CSSProperties} />
              </span>
              <span className="span-duration">{span.duration}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="span-detail" aria-live="polite">
        <div key={selected} className="span-selection">
          <h3 data-span-title>{spans[selected].name}</h3>
          <p data-span-text>{t(spans[selected].detail)}</p>
        </div>
      </div>
    </>
  );
}

export function mountTrace() {
  const explorer = document.querySelector('[data-trace-explorer]');
  if (!explorer) return;

  const rows = Array.from(explorer.querySelectorAll<HTMLElement>('[data-span-detail]'));
  if (!rows.length) return;

  const spans = rows.map((row): Span => {
    const bar = row.querySelector('i');
    return {
      name: row.querySelector('.span-name')?.firstChild?.textContent ?? '',
      context: row.querySelector('.span-name small')?.textContent ?? '',
      duration: row.querySelector('.span-duration')?.textContent ?? '',
      detail: row.dataset.spanDetail ?? '',
      start: bar?.style.getPropertyValue('--start') ?? '0%',
      length: bar?.style.getPropertyValue('--length') ?? '0%',
      failed: bar?.classList.contains('trace-error') ?? false,
    };
  });
  const initial = Math.max(0, rows.findIndex((row) => row.getAttribute('aria-pressed') === 'true'));
  createRoot(explorer).render(<TraceExplorer spans={spans} initial={initial} />);
}
