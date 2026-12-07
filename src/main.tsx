import { createRoot } from 'react-dom/client';
import { mountSystemMap } from './system-map';
import { ProjectPreview } from './atlas-preview';
import { mountReplays } from './replay';
import { mountTrace } from './trace';
import './navigation';
import { enableCaseImages } from './image-viewer';

const systemMap = document.querySelector<HTMLElement>('[data-system-map]');
if (systemMap) mountSystemMap(systemMap);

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

const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
document.querySelectorAll<HTMLElement>('.project .visual').forEach(stage => {
  let frame = 0;
  stage.addEventListener('pointermove', event => {
    if (!pointerMotion.matches || frame || event.pointerType === 'touch') return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const bounds = stage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      stage.style.setProperty('--light-x', (x * 100) + '%');
      stage.style.setProperty('--light-y', (y * 100) + '%');
      stage.style.setProperty('--tilt-x', ((.5 - y) * 3) + 'deg');
      stage.style.setProperty('--tilt-y', ((x - .5) * 4) + 'deg');
      stage.dataset.spotlight = '';
    });
  });
  stage.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    delete stage.dataset.spotlight;
  });
});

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
  picker.addEventListener('keydown', event => {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const index = choices.indexOf(event.target);
    const offset = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (!offset) return;
    event.preventDefault();
    const next = choices[(index + offset + choices.length) % choices.length];
    next.focus();
    selectProject(next);
  });

  const gallery = document.querySelector<HTMLElement>('.project-grid')!;
  let start: Touch | undefined;
  gallery.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !(event.target as HTMLElement).closest('button, a')
      ? event.touches[0] : undefined;
  }, { passive: true });
  gallery.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = undefined;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const index = choices.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    selectProject(choices[(index + (dx < 0 ? 1 : -1) + choices.length) % choices.length]);
  }, { passive: true });
  selectProject(choices[0]);
  picker.hidden = false;
}
