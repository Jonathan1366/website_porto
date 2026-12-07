function enhanceNavigation(nav: HTMLElement) {
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a'));
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  const mainPage = sections.some(Boolean);
  const checkedLink = links.findIndex((link) => link.getAttribute('aria-current') === 'location');
  const sideRail = matchMedia('(min-width: 801px)');
  const marker = document.createElement('span');
  marker.className = 'nav-marker';
  marker.setAttribute('aria-hidden', 'true');
  nav.append(marker);
  nav.dataset.enhanced = '';

  let selected = checkedLink;
  let hovered = -1;
  let scrollFrame = 0;

  function drawMarker() {
    const target = links[hovered >= 0 ? hovered : selected];
    marker.classList.toggle('is-visible', Boolean(target));
    if (!target) return;
    marker.style.setProperty('--nav-x', target.offsetLeft + 'px');
    marker.style.setProperty('--nav-y', target.offsetTop + 'px');
    marker.style.setProperty('--nav-height', target.offsetHeight + 'px');
    marker.style.setProperty('--nav-width', target.offsetWidth + 'px');
  }

  function setSelected(index: number) {
    if (index !== selected) {
      links[selected]?.removeAttribute('aria-current');
      links[index]?.setAttribute('aria-current', 'location');
      selected = index;
    }
    drawMarker();
  }

  function updateFromScroll() {
    scrollFrame = 0;
    const documentHeight = document.documentElement.scrollHeight;
    const atBottom = documentHeight > window.innerHeight + 24 && Math.ceil(window.scrollY + window.innerHeight) >= documentHeight - 4;
    if (atBottom) {
      setSelected(links.length - 1);
      return;
    }
    const anchorLine = sideRail.matches ? 100 : 115;
    const current = sections.reduce((index, section, position) => (
      section && section.getBoundingClientRect().top <= anchorLine ? position : index
    ), -1);
    setSelected(current);
  }

  function scheduleScrollUpdate() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateFromScroll);
  }

  links.forEach((link, index) => {
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      hovered = index;
      drawMarker();
    });
  });

  nav.addEventListener('pointerleave', () => {
    hovered = -1;
    drawMarker();
  });

  if (mainPage) {
    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleScrollUpdate);
    updateFromScroll();
  } else {
    drawMarker();
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(drawMarker);
    observer.observe(nav);
    links.forEach((link) => observer.observe(link));
  }
}

const mainNavigation = document.querySelector<HTMLElement>('.site-nav');
if (mainNavigation) enhanceNavigation(mainNavigation);

export {};
