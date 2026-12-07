import { createRoot } from 'react-dom/client';
import { RequestDemo } from './request-demo';
import { ProjectPreview } from './atlas-preview';
import { mountReplays } from './replay';
import { mountTrace } from './trace';
import './navigation';
import { enableCaseImages } from './image-viewer';

const preview = document.querySelector('[data-atlas-preview]');
if (preview) createRoot(preview).render(<ProjectPreview project="atlas" />);
const fleet = document.querySelector('[data-fleet-preview]');
if (fleet) createRoot(fleet).render(<ProjectPreview project="fleet" />);

const tracePlay = document.querySelector<HTMLButtonElement>('.trace-play');
if (tracePlay) {
  tracePlay.hidden = false;
  tracePlay.onclick = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector<HTMLElement>('.trace-visual .trace-error')?.closest('.trace-preview')?.classList.toggle('highlight-failure');
      return;
    }
    document.querySelectorAll<HTMLElement>('.trace-preview-grid i').forEach((bar, index) => {
      bar.getAnimations().forEach(animation => animation.cancel());
      bar.animate([{ scale: '0 1' }, { scale: '1 1' }], {
        duration: 450, delay: index * 160, fill: 'backwards', easing: 'ease-out'
      });
    });
  };
}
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

const requestDemo = document.querySelector('[data-request-demo]');
if (requestDemo) createRoot(requestDemo).render(<RequestDemo />);

const picker = document.querySelector<HTMLElement>('.project-picker');
if (picker) {
  const choices = [...picker.querySelectorAll('button')];
  function selectProject(choice: HTMLButtonElement) {
    choices.forEach(button => {
      const selected = button === choice;
      button.setAttribute('aria-pressed', String(selected));
      const panel = document.getElementById(button.getAttribute('aria-controls')!);
      if (panel) panel.hidden = !selected;
    });
  }
  choices.forEach(button => button.addEventListener('click', () => selectProject(button)));
  selectProject(choices[0]);
  picker.hidden = false;
}
