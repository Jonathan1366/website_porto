import { mountCoreScene } from './core-scene';
import { mountReplays } from './replay';
import { mountTrace } from './trace';
import './navigation';
import { enableCaseImages } from './image-viewer';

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

const scene = document.querySelector<HTMLElement>('.core-scene');
if (scene) mountCoreScene(scene);
