type Point = [x: number, y: number];
type Trace = { points: Point[]; length: number; segments: number[] };

const traces: Trace[] = Array.from({ length: 21 }, (_, index) => {
  const lane = index - 10;
  const outer = lane * 14;
  const inner = lane * 5;
  const ingress = 64 + Math.abs(lane) * 5;
  const egress = 421 - Math.abs(lane) * 4;
  const points: Point[] = [
    [-32 + (index % 4) * 13, 180 + outer],
    [ingress, 180 + outer],
    [ingress + Math.abs(outer - inner), 180 + inner],
    [egress - Math.abs(outer - inner), 180 + inner],
    [egress, 180 + outer],
    [546 - (index % 5) * 19, 180 + outer],
  ];
  const segments = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  return { points, segments, length: segments.reduce((sum, segment) => sum + segment, 0) };
});

export function mountProfileMotion() {
  const canvas = document.querySelector<HTMLCanvasElement>('.profile-art');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const ctx = context;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let started = 0;
  let played = false;
  let visible = false;
  let ink = '#141414';
  const duration = 3900;

  function draw(time: number) {
    frame = 0;
    if (!started) started = time;
    const elapsed = motion.matches ? duration : Math.min(duration, time - started);
    const { width, height } = canvas!;
    ctx.setTransform(width / 540, 0, 0, height / 360, 0, 0);
    ctx.clearRect(0, 0, 540, 360);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;

    for (let y = 12; y < 360; y += 12) {
      ctx.globalAlpha = y % 48 ? .1 : .19;
      for (let x = 12; x < 540; x += 12) ctx.fillRect(x, y, 1, 1);
    }
    traces.forEach(({ points, length, segments }, index) => {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.globalAlpha = index % 5 ? .2 : .49;
      ctx.lineWidth = index % 5 ? .7 : 1;
      ctx.stroke();

      const [endX, endY] = points[points.length - 1];
      ctx.fillRect(endX - 2, endY - 2, 4, 4);
      if (index % 3 || elapsed === duration) return;

      let distance = (elapsed / 9 + index * 19) % length;
      for (const [i, segment] of segments.entries()) {
        if (distance > segment) {
          distance -= segment;
          continue;
        }
        const [x, y] = points[i];
        const [nextX, nextY] = points[i + 1];
        const fraction = segment ? distance / segment : 0;
        const packetX = x + (nextX - x) * fraction;
        const packetY = y + (nextY - y) * fraction;
        const intensity = Math.sin(Math.PI * elapsed / duration);
        ctx.globalAlpha = .2 * intensity;
        ctx.fillRect(packetX - 5, packetY - 5, 10, 10);
        ctx.globalAlpha = .94 * intensity;
        ctx.fillRect(packetX - 2, packetY - 2, 4, 4);
        break;
      }
    });

    ctx.globalAlpha = .34;
    ctx.setLineDash([3, 5]);
    ctx.strokeRect(205, 111, 133, 138);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    if (elapsed === duration) played = true;
    else if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function render() {
    if (!visible || document.hidden) return;
    if (!frame) {
      if (played) started = performance.now() - duration;
      frame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas!.width = Math.max(1, Math.round(canvas!.clientWidth * ratio));
    canvas!.height = Math.max(1, Math.round(canvas!.clientHeight * ratio));
    render();
  }

  function setPalette() {
    ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    render();
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    render();
  }).observe(canvas);
  new MutationObserver(setPalette).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', render);
  motion.addEventListener('change', render);
  setPalette();
}

export function mountProjectDiagrams() {
  const diagrams = document.querySelector<HTMLElement>('.project-diagrams');
  if (!diagrams) return;
  const links = document.querySelectorAll<HTMLElement>('.work-list [data-project]');

  for (const link of links) {
    const show = () => { diagrams.dataset.project = link.dataset.project; };
    link.addEventListener('pointerenter', show);
    link.addEventListener('focus', show);
  }
  new IntersectionObserver(([entry]) => {
    diagrams.toggleAttribute('data-visible', entry.isIntersecting);
  }).observe(diagrams);
}
