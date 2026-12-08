import {
  chooseLanguage,
  onLanguageChange,
  language,
  remember,
  t,
  translatePage,
} from './locale';
import { mountResumeViewer } from './resume-viewer';

translatePage();
mountResumeViewer();
const root = document.documentElement;
const selector = document.querySelector<HTMLSelectElement>('.language')!;
selector.value = language;
if (new URL(location.href).searchParams.has('lang'))
  remember('jfe-language', language);
selector.addEventListener('change', () => chooseLanguage(selector.value));

const theme = document.querySelector<HTMLButtonElement>('.theme-switch')!;
function updateTheme() {
  const night = root.dataset.theme === 'night';
  const label = t(night ? 'Switch to white' : 'Switch to dark mode');
  theme.title = label;
  theme.setAttribute('aria-label', label);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', night ? '#151515' : '#ffffff');
}
updateTheme();
onLanguageChange(updateTheme);
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'night' ? 'white' : 'night';
  remember('jfe-theme', root.dataset.theme);
  updateTheme();
});

const menu = document.querySelector<HTMLDetailsElement>('.index-menu')!;
const summary = menu.querySelector('summary')!;
document.addEventListener('pointerdown', (event) => {
  if (!menu.contains(event.target as Node)) menu.open = false;
});
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    menu.open = false;
    summary.focus();
  }
});
menu.addEventListener('focusout', (event) => {
  if (!menu.contains(event.relatedTarget as Node | null)) menu.open = false;
});
menu.querySelectorAll('a').forEach((link) =>
  link.addEventListener('click', () => {
    menu.open = false;
    if (link.pathname !== location.pathname) return;
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  }),
);

let scheduled = false;
function updateProgress() {
  const distance = root.scrollHeight - window.innerHeight;
  root.style.setProperty(
    '--reading',
    String(
      distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0,
    ),
  );
  scheduled = false;
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateProgress);
  }
}
window.addEventListener('scroll', schedule, { passive: true });
new ResizeObserver(schedule).observe(document.body);
schedule();
