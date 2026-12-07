import { useRef, useState, type KeyboardEvent } from 'react';
import workspace from '../assets/atlas-x-terminal.webp';
import chartDetail from '../assets/atlas-x-chart-detail.webp';

import routeMap from '../assets/revauto-command-center.webp';
import dashboard from '../assets/revauto-dashboard.webp';
import { openImageViewer } from './image-viewer';

const atlasViews = [
  { id: 'workspace', title: 'Workspace', image: workspace, alt: 'Atlas X trading workspace with a watchlist, candlestick chart and order book using demo data.' },
  { id: 'chart', title: 'Chart detail', image: chartDetail, alt: 'Atlas X chart detail with candlesticks and a research panel using demo data.' },
];

const fleetViews = [
  { id: 'route', title: 'Route map', image: routeMap, alt: 'RevAuto Command Center comparing two Jakarta routes.' },
  { id: 'vehicle', title: 'Dashboard', image: dashboard, alt: 'RevAuto vehicle dashboard with battery level, tire pressure and the next assignment.' },
];

export function ProjectPreview({ project }: { project: 'atlas' | 'fleet' }) {
  const views = project === 'atlas' ? atlasViews : fleetViews;
  const [selected, setSelected] = useState(0);
  const tabList = useRef<HTMLDivElement>(null);

  function moveTab(event: KeyboardEvent<HTMLButtonElement>) {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft':
        next = (selected - 1 + views.length) % views.length;
        break;
      case 'ArrowRight':
        next = (selected + 1) % views.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = views.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setSelected(next);
    tabList.current?.querySelectorAll('button')[next]?.focus();
  }

  return (
    <div className="atlas-preview">
      <div className="preview-switch" ref={tabList} role="tablist" aria-label={project === 'atlas' ? 'Atlas X preview' : 'RevAuto preview'} data-active={selected}>
        {views.map((view, index) => (
          <button
            key={view.id}
            id={project + '-tab-' + view.id}
            type="button"
            role="tab"
            aria-selected={index === selected}
            aria-controls={project + '-panel-' + view.id}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={moveTab}
          >
            {view.title}
          </button>
        ))}
      </div>
      <div className="atlas-preview-image">
        {views.map((view, index) => (
          <div
            key={view.id}
            className={'atlas-preview-panel' + (index === selected ? ' is-active' : '')}
            id={project + '-panel-' + view.id}
            role="tabpanel"
            aria-labelledby={project + '-tab-' + view.id}
            aria-hidden={index !== selected}
            tabIndex={index === selected ? 0 : -1}
          >
            <img src={view.image} alt={view.alt} width={1460} height={880} />
          </div>
        ))}
        <button
          type="button"
          className="preview-zoom"
          aria-label={'Enlarge ' + views[selected].title + ' screenshot'}
          aria-haspopup="dialog"
          onClick={() => openImageViewer(views[selected].image, views[selected].alt)}
        >⛶</button>
      </div>
    </div>
  );
}
