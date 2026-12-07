const stages = [
  {
    code: 'receive(outageReport)',
    text: 'An outage can generate several reports. Each one is an input to the case workflow.',
  },
  {
    code: 'group(relatedReports)',
    text: 'The Go service groups related reports so the field team can see which cases belong together.',
  },
  {
    code: 'assign(incident, fieldTeam)',
    text: 'The case reaches the team that can act on it, with the related reports in view.',
  },
];

export function mountSystemMap(map: HTMLElement) {
  const nodes = [...map.querySelectorAll<HTMLButtonElement>('[data-stage]')];
  const play = map.querySelector<HTMLButtonElement>('.map-play')!;
  const code = map.querySelector<HTMLElement>('.map-readout code')!;
  const description = map.querySelector<HTMLElement>('.map-readout p')!;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer: number | undefined;

  function showStage(index: number) {
    map.dataset.active = String(index);
    nodes.forEach((node, position) => node.setAttribute('aria-pressed', String(position === index)));
    code.textContent = stages[index].code;
    description.textContent = stages[index].text;
    if (!reducedMotion.matches) {
      description.getAnimations().forEach(animation => animation.cancel());
      description.animate([{ opacity: .35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
        { duration: 270, easing: 'ease-out' });
    }
  }

  function stop(label = 'Play flow') {
    window.clearTimeout(timer);
    timer = undefined;
    play.textContent = label;
    delete map.dataset.playing;
  }

  function advance(index: number) {
    showStage(index);
    if (index === stages.length - 1) {
      stop('Replay flow');
      return;
    }
    timer = window.setTimeout(() => advance(index + 1), 1250);
  }

  play.addEventListener('click', () => {
    if (timer !== undefined) {
      stop();
      return;
    }
    if (reducedMotion.matches) {
      advanceWithoutMotion();
      return;
    }
    play.textContent = 'Pause flow';
    map.dataset.playing = '';
    advance(0);
  });

  function advanceWithoutMotion() {
    const next = (Number(map.dataset.active) + 1) % stages.length;
    showStage(next);
    play.textContent = 'Next step';
  }

  nodes.forEach((node, index) => {
    node.disabled = false;
    node.addEventListener('click', () => {
      stop(reducedMotion.matches ? 'Next step' : 'Play flow');
      showStage(index);
    });
  });
  description.setAttribute('aria-live', 'polite');
  reducedMotion.addEventListener('change', () => stop(reducedMotion.matches ? 'Next step' : 'Play flow'));
  stop(reducedMotion.matches ? 'Next step' : 'Play flow');
  play.hidden = false;
  showStage(0);
}
