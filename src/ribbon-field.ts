// Stack cross sections along a trefoil, then project the resulting ribbon into the viewport.
export function mountRibbon(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let angle = -.18;
  let target = angle;
  let frame = 0;
  let visible = false;
  let lastTime = 0;
  let settling = 1;
  function draw(time: number) {
    frame = 0;
    if (!context || !visible) return;
    const elapsed = Math.min(time - lastTime, 48);
    lastTime = time;
    settling = Math.max(0, settling - elapsed / 4000);
    angle += (target - angle) * .09;
    const rotation = angle - (reduced.matches ? 0 : settling * .48);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, w, h);
    const size = Math.min(w * .285, h * .34);
    const slices = [];
    for (let n = 0; n < 185; n++) {
      const t = n * Math.PI * 2 / 185;
      const path = new Path2D();
      const yaw = t * 2 + rotation;
      const radius = 1.04 + .45 * Math.cos(3 * t);
      const depth = radius * Math.sin(yaw);
      for (let k = 0; k <= 34; k++) {
        const u = k * Math.PI / 17;
        const r = radius + .24 * Math.cos(u);
        const x = r * Math.cos(yaw);
        const z = .72 * Math.sin(t * 3) + .24 * Math.sin(u);
        const y = r * Math.sin(yaw) * .60 + z * .87;
        const px = w * .5 + size * (x + y * .17);
        const py = h * .5 + size * (y - x * .22);
        if (k === 0) path.moveTo(px,py); else path.lineTo(px,py);
      }
      slices.push({path, depth, light: 54 + 28 * Math.sin(t * 3 - .5) + 12 * depth});
    }
    context.lineWidth = Math.max(.8, size / 140);
    for (const slice of slices.sort((a,b) => a.depth - b.depth)) {
      context.fillStyle = '#090909';
      context.fill(slice.path);
      context.strokeStyle = 'hsl(0 0% ' + slice.light + '%)';
      context.stroke(slice.path);
    }
    if (!reduced.matches && (settling || Math.abs(target-angle) > .002)) schedule();
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  canvas.onpointermove = e => {
    if (reduced.matches || e.pointerType !== 'mouse') return;
    target = -.18 + (e.offsetX / canvas.clientWidth - .5) * .7;
    schedule();
  };
  canvas.onpointerleave = () => { target = -.18; schedule(); };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(canvas);
  new ResizeObserver(schedule).observe(canvas);
  reduced.addEventListener('change', schedule);
}
