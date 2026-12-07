// Orthographic projection keeps the circuit traces and stacked plates on one lattice.
type Point = [number, number];
type Route = Point[];

const faces = [
  { height: 0, radius: 1.04, depth: 0.12, metal: '#a8afb4' },
  { height: 0.28, radius: 0.96, depth: 0.12, metal: '#30363b' },
  { height: 0.59, radius: 0.89, depth: 0.13, metal: '#bfc6c9' },
  { height: 0.92, radius: 0.81, depth: 0.18, metal: '#202529' },
];
const traces: Route[] = [];
for (let side = 0; side < 4; side++) {
  for (let pin = 0; pin < 12; pin++) {
    const lane = (pin - 5.5) * 0.135;
    const bend = 1.3 + Math.abs(lane) * 0.7;
    const direction = lane >= 0 ? 1 : -1;
    const end = 2.15 + ((pin * 7 + side * 3) % 9) * 0.17;
    const route: Route = [
      [0.97, lane],
      [bend, lane],
      [bend + 0.32, lane + direction * 0.32],
      [end + 0.45, lane + direction * 0.32],
    ];
    traces.push(
      route.map(([x, y]): Point => {
        if (side === 1) return [-y, x];
        if (side === 2) return [-x, -y];
        if (side === 3) return [y, -x];
        return [x, y];
      }),
    );
  }
}

export function mountCoreScene(scene: HTMLElement) {
  const canvas = scene.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const toggle = scene.querySelector<HTMLButtonElement>('.scene-play')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stopped = reduced.matches;
  let visible = false;
  let frame = 0;
  let previous = 0;
  let time = 0;
  let pointer = 0;
  let drift = 0;
  let width = 0;
  let height = 0;
  let scale = 1;

  function project(x: number, y: number, z = 0): Point {
    return [
      width * 0.5 + (x - y) * scale * 0.82 + drift * z * 6,
      height * 0.59 + (x + y) * scale * 0.41 - z * scale * 0.93,
    ];
  }
  function path(points: Point[], color: string, fill = '') {
    if (!ctx) return;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function dot(p: Point, radius: number, ink: string) {
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(...p, radius, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
  }
  function blockNode(x: number, y: number) {
    const half = 0.09;
    const corners: Point[] = [
      [x - half, y - half],
      [x + half, y - half],
      [x + half, y + half],
      [x - half, y + half],
    ];
    const roof = corners.map(([a, b]) => project(a, b, -0.05));
    const base = corners.map(([a, b]) => project(a, b, -0.16));
    path([roof[1], roof[2], base[2], base[1]], '#777e82', '#a4aaae');
    path([roof[2], roof[3], base[3], base[2]], '#777e82', '#bcc2c6');
    path(roof, '#777e82', '#e3e7e9');
  }
  function plate(
    r: number,
    top: number,
    thickness: number,
    metal: string,
    index: number,
  ) {
    if (!ctx) return;
    const corners: Point[] = [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ];
    const roof = corners.map(([x, y]) => project(x, y, top));
    const base = corners.map(([x, y]) => project(x, y, top - thickness));
    path([roof[1], roof[2], base[2], base[1]], '#34393c', '#52585c');
    path([roof[2], roof[3], base[3], base[2]], '#32373a', '#72787a');
    path(roof, '#252a2c', metal);
    for (let i = 0; i < 18; i++) {
      const x = -r + ((i + 0.5) * 2 * r) / 18;
      path(
        [project(x, r, top - 0.018), project(x, r, top - thickness + 0.015)],
        '#c4c4bc',
      );
      path(
        [project(r, x, top - 0.018), project(r, x, top - thickness + 0.015)],
        '#a3a5a5',
      );
    }
    const inset = r * 0.86;
    path(
      [
        ...corners.map(([x, y]) => project(x * 0.86, y * 0.86, top)),
        project(-inset, -inset, top),
      ],
      '#888e90',
    );
    corners.forEach(([x, y]) =>
      dot(project(x * 0.92, y * 0.92, top), 1.5, '#d5d8d8'),
    );
    if (index === faces.length - 1) {
      const [cx, cy] = project(0, 0, top);
      ctx.save();
      ctx.transform(0.82, 0.41, -0.82, 0.41, cx, cy);
      ctx.beginPath();
      ctx.arc(0, 0, r * scale * 0.63, 0, Math.PI * 2);
      ctx.strokeStyle = '#bd9b77';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ebd5b9';
      ctx.font = '600 ' + scale * 0.72 + 'px system-ui';
      ctx.fillText('₿', 0, 0);
      ctx.restore();
    }
  }
  function draw(now: number) {
    frame = 0;
    if (!ctx || !visible || document.hidden) return;
    if (!stopped && previous) time += Math.min(now - previous, 64) / 1000;
    previous = now;
    if (!stopped) drift += (pointer - drift) * 0.07;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = Math.max(0.8, scale / 110);
    traces.forEach((route, i) => {
      path(
        route.map(([x, y]) => project(x, y, -0.16)),
        i % 7 ? '#afb7bb' : '#9c795d',
      );
      const end = route[route.length - 1];
      if (i % 6 === 0) blockNode(...end);
      else dot(project(...end, -0.16), 1.8, '#929b9d');
      if (i % 4 === 0) {
        const t = (time * 0.53 + i * 0.37) % 3;
        const k = Math.floor(t),
          f = t - k;
        const [x, y] = route[k],
          [nx, ny] = route[k + 1];
        dot(project(x + (nx - x) * f, y + (ny - y) * f, -0.16), 2.6, '#b86026');
      }
    });
    faces.forEach((face, i) => {
      const lift = i * 0.1 * (1 + Math.sin(time * 0.8));
      plate(face.radius, face.height + lift, face.depth, face.metal, i);
    });
    if (!stopped) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(width * 0.19, height * 0.28);
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    refresh();
  }
  function setMotion(paused: boolean) {
    stopped = paused;
    toggle.textContent = paused ? 'Play motion' : 'Pause motion';
    toggle.setAttribute(
      'aria-label',
      paused ? 'Play background animation' : 'Pause background animation',
    );
    refresh();
  }
  toggle.hidden = false;
  setMotion(stopped);
  toggle.onclick = () => setMotion(!stopped);
  scene.onpointermove = (e) => {
    if (e.pointerType === 'mouse' && !stopped)
      pointer =
        (e.clientX - scene.getBoundingClientRect().left) / scene.clientWidth -
        0.5;
  };
  scene.onpointerleave = () => {
    pointer = 0;
  };
  reduced.addEventListener('change', () => setMotion(reduced.matches));
  document.addEventListener('visibilitychange', refresh);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
}
