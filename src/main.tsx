import { createRoot } from 'react-dom/client';
import { AtlasPreview } from './atlas-preview';
import { mountReplays } from './replay';
import { mountTrace } from './trace';

const preview = document.querySelector('[data-atlas-preview]');
if (preview) createRoot(preview).render(<AtlasPreview />);
mountReplays();
mountTrace();

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('has-entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.14 });

  document.querySelectorAll('[data-reveal]').forEach((element) => {
    if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element);
  });
}
