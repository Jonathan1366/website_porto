import { useState } from 'react';
import workspace from '../assets/atlas-x-terminal.webp';
import chartDetail from '../assets/atlas-x-chart-detail.webp';

const views = [
  { title: 'Workspace', image: workspace, alt: 'Atlas X trading workspace with a watchlist, candlestick chart and order book using demo data.' },
  { title: 'Chart detail', image: chartDetail, alt: 'Atlas X chart detail with candlesticks and a research panel using demo data.' },
];

export function AtlasPreview() {
  const [selected, setSelected] = useState(0);

  return (
    <div className="atlas-preview">
      <div className="atlas-preview-image">
        {views.map((view, index) => (
          <img
            key={view.title}
            src={view.image}
            alt={view.alt}
            aria-hidden={index !== selected}
            className={index === selected ? 'is-active' : undefined}
            width={1460}
            height={880}
          />
        ))}
      </div>
      <div className="preview-switch" role="group" aria-label="Atlas X preview view">
        {views.map((view, index) => (
          <button key={view.title} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            {view.title}
          </button>
        ))}
      </div>
    </div>
  );
}
