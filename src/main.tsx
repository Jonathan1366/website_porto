import { createRoot } from 'react-dom/client';
import { AtlasPreview } from './atlas-preview';
import { mountReplays } from './replay';
import { mountTrace } from './trace';
import './navigation';
import { enableCaseImages } from './image-viewer';

const preview = document.querySelector('[data-atlas-preview]');
if (preview) createRoot(preview).render(<AtlasPreview />);
enableCaseImages();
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

if (preview instanceof HTMLElement && window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  const stage = preview;
  let lightFrame = 0;

  stage.addEventListener('pointermove', (event) => {
    if (lightFrame) window.cancelAnimationFrame(lightFrame);
    lightFrame = window.requestAnimationFrame(() => {
      const bounds = stage.getBoundingClientRect();
      stage.style.setProperty('--light-x', ((event.clientX - bounds.left) * 100 / bounds.width) + '%');
      stage.style.setProperty('--light-y', ((event.clientY - bounds.top) * 100 / bounds.height) + '%');
      stage.dataset.spotlight = '';
    });
  });

  stage.addEventListener('pointerleave', () => {
    if (lightFrame) window.cancelAnimationFrame(lightFrame);
    lightFrame = 0;
    delete stage.dataset.spotlight;
  });
}

import { mountLanguageArt } from './language-art';
const languageStage = document.querySelector<HTMLElement>('.language-stage');
if (languageStage) mountLanguageArt(languageStage);
