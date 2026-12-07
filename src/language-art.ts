// Paired hemispheres with folded contours and pulses along their surface.
const finishes = [
  { hue: 216, twist: 2, depth: .57 },
  { hue: 40, twist: 3, depth: .37 },
  { hue: 8, twist: 2, depth: .32 },
  { hue: 266, twist: 3, depth: .59 },
  { hue: 20, twist: 4, depth: .48 },
];

export function mountLanguageArt(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  stage.hidden = false;
  const buttons = Array.from(stage.querySelectorAll('button'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let phase = 0;
  let frame = 0;
  let last = 0;
  let energy = 1;
  let visible = true;
  let hue = finishes[0].hue;
  let twist = finishes[0].twist;
  let depth = finishes[0].depth;
  let pointer = 0;

  function draw(now: number) {
    frame = 0;
    if (!ctx || !visible) return;
    const dt = Math.min(48, now - last);
    last = now;
    const blend = reduced.matches ? 1 : 1 - Math.exp(-dt / 140);
    const target = finishes[active];
    hue += (target.hue - hue) * blend;
    twist += (target.twist - twist) * blend;
    depth += (target.depth - depth) * blend;
    if (!reduced.matches) phase += dt * .00016 * energy;
    energy = Math.max(0, energy - dt / 3600);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr);
      canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const size = Math.min(w * .31, h * .42);
    const angle = -.35 + pointer * .42 + Math.sin(phase) * .13;
    const rings = [];
    for (const side of [-1, 1]) {
      for (let i = 1; i < 44; i++) {
        const lat = Math.PI * i / 44;
        const path = new Path2D();
        let pulseX = 0;
        let pulseY = 0;
        for (let j = 0; j <= 96; j++) {
          const t = j * Math.PI / 48;
          const fold = .07 * Math.sin(t * (4 + twist) + lat * 7 + phase) * Math.sin(lat);
          const r = Math.sin(lat) * (1 + fold);
          const x = side * (.56 + .48 * Math.cos(lat));
          const y = r * Math.cos(t) * (.86 + depth * .15);
          const z = r * Math.sin(t) * 1.18;
          const across = x * Math.cos(angle) + z * Math.sin(angle);
          const away = z * Math.cos(angle) - x * Math.sin(angle);
          const px = w / 2 + size * (across + y * .12);
          const py = h / 2 + size * (.74 * y + .52 * away - .12 * across);
          if (j === 0) path.moveTo(px, py); else path.lineTo(px, py);
          if (j === Math.floor((i * 7 + phase * 19) % 96)) {
            pulseX = px;
            pulseY = py;
          }
        }
        rings.push({path, i, pulseX, pulseY});
      }
    }
    ctx.lineWidth = Math.max(.85, size / 130);
    for (const ring of rings) {
      ctx.strokeStyle = 'hsla(' + (hue + ring.i * .55) + ' 76% 42% / .64)';
      ctx.stroke(ring.path);
      if (ring.i % 7 === 0) {
        ctx.beginPath();
        ctx.arc(ring.pulseX, ring.pulseY, size * .015, 0, 2 * Math.PI);
        ctx.fillStyle = 'hsl(' + hue + ' 85% 29%)';
        ctx.fill();
      }
    }
    if (!reduced.matches && energy > 0) frame = requestAnimationFrame(draw);
  }

  function render() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  buttons.forEach((button, index) => button.onclick = () => {
    active = index;
    buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(index === i)));
    energy = 1;
    render();
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    pointer = (event.clientX - stage.getBoundingClientRect().left) / stage.clientWidth - .5;
    energy = Math.max(energy, .22);
    render();
  });
  reduced.addEventListener('change', render);
  new ResizeObserver(render).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) render();
  }).observe(canvas);
  render();
}
