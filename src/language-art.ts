// A projected torus knot. Each language changes the curve and the light on its surface.
const finishes = [
  { hue: 216, twist: 2, depth: .57 },
  { hue: 40, twist: 3, depth: .37 },
  { hue: 8, twist: 2, depth: .32 },
  { hue: 266, twist: 3, depth: .59 },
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
    const size = Math.min(w * .265, h * .27);
    const rings = [];
    for (let n = 0; n < 168; n++) {
      const a = n / 168 * Math.PI * 2;
      const path = new Path2D();
      let z = 0;
      for (let j = 0; j <= 40; j++) {
        const b = j / 40 * Math.PI * 2;
        const winding = a * (5 - twist) + phase;
        const wave = Math.cos(winding);
        const r = 1 + depth * wave + .24 * Math.cos(b);
        const x = r * Math.cos(a * twist);
        const y = r * Math.sin(a * twist);
        const lift = depth * Math.sin(winding) + .24 * Math.sin(b);
        z = y * .74 + lift * .65;
        const px = w/2 + size * (x + y * .22);
        const py = h/2 + size * (y * .55 - lift + x * (.24 + pointer * .05));
        if (j === 0) path.moveTo(px, py); else path.lineTo(px, py);
      }
      rings.push({path, z, a});
    }
    rings.sort((a,b) => a.z-b.z);
    ctx.lineWidth = 1.65;
    for (const ring of rings) {
      const light = 29 + 18 * Math.sin(ring.a * 3 + phase) + 12 * ring.z;
      ctx.strokeStyle = 'hsl(' + (hue + ring.z * 15) + ' 75% ' + Math.max(19,light) + '%)';
      ctx.stroke(ring.path);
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
