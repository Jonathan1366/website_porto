import { onLanguageChange, t } from './locale';

type Point = [number, number, number];
const tau = Math.PI * 2;
const captions = ['Service topology', 'Linked blocks', 'Qubit state'];

export function mountCoreScene(scene: HTMLElement) {
  const canvas = scene.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const figure = scene.querySelector('figure')!;
  const caption = scene.querySelector<HTMLElement>('[data-caption]')!;
  const counter = scene.querySelector<HTMLElement>('[data-figure]')!;
  const toggle = scene.querySelector<HTMLButtonElement>('button')!;
  const chapters = Array.from(scene.querySelectorAll<HTMLElement>('.chapter'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false;
  let stage = -1;
  let progress = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let width = 0;
  let height = 0;
  let unit = 0;

  function project([x, y, z]: Point) {
    return [
      width * 0.5 + (x * 0.83 - z * 0.64) * unit,
      height * 0.52 + (x * 0.27 + z * 0.35 - y) * unit,
    ] as const;
  }
  function line(points: Point[], stroke: string, fill?: string, weight = 1) {
    ctx.beginPath();
    points.forEach((p, i) =>
      i ? ctx.lineTo(...project(p)) : ctx.moveTo(...project(p)),
    );
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function bead(point: Point, radius = 2) {
    ctx.beginPath();
    ctx.arc(...project(point), radius, 0, tau);
    ctx.fillStyle = '#ffbc82';
    ctx.fill();
  }
  function annotate(point: Point, label: string, side: 'left' | 'right') {
    const [x, y] = project(point);
    const sign = side === 'left' ? -1 : 1;
    const end = side === 'left' ? 28 : width - 28;
    ctx.font = '10px ui-monospace, monospace';
    ctx.textAlign = side;
    ctx.fillStyle = '#eddbcf';
    ctx.fillText(label, end, y - 9);
    ctx.beginPath();
    ctx.moveTo(end, y - 5);
    ctx.lineTo(x + sign * 12, y - 5);
    ctx.lineTo(x, y);
    ctx.lineWidth = .8;
    ctx.strokeStyle = '#d4b8a2';
    ctx.stroke();
    bead(point, 1.8);
  }

  // Each service blade shares a bus. Copper traces fan out beneath the stack.
  function services() {
    for (let i = 0; i < 19; i++) {
      const x = (i - 9) * 0.115;
      const end = 1.15 + (i % 5) * 0.19;
      const points: Point[] = [
        [x, -0.86, 0.58],
        [x, -0.86, 0.91],
        [x + 0.22, -0.86, 1.13],
        [x + 0.22, -0.86, end + 0.32],
      ];
      line(points, i % 4 ? '#847982' : '#c99c82', undefined, 0.65);
      if (i % 3 === 0)
        bead(
          [x + 0.22, -0.86, 1.13 + ((time * 0.17 + i / 19) % 1) * (end - 0.81)],
          1.7,
        );
    }
    for (let i = 0; i < 11; i++) {
      const y = -0.7 + i * 0.134;
      const shear = 0.12 * Math.sin(i * 0.45 + time * 0.48);
      const corners: Point[] = [
        [-1 + shear, y, -0.62],
        [1 + shear, y, -0.62],
        [1 + shear, y, 0.62],
        [-1 + shear, y, 0.62],
      ];
      const [a, b, c, d] = corners;
      const lower = (p: Point): Point => [p[0], p[1] - 0.057, p[2]];
      line([b, c, lower(c), lower(b)], '#7b777d', '#514f58');
      line([d, c, lower(c), lower(d)], '#8e898e', '#30313b');
      line([a, b, c, d], '#bab2b6', i === 10 ? '#bcb7bd' : '#949098');
      for (let pin = 0; pin < 12; pin++) {
        const x = -0.88 + pin * 0.158 + shear;
        line(
          [
            [x, y, 0.62],
            [x, y - 0.045, 0.62],
          ],
          '#cfc5bf',
          undefined,
          0.75,
        );
      }
      if (i === 10) {
        for (let pin = 0; pin < 11; pin++) {
          const x = -0.81 + pin * 0.157 + shear;
          line(
            [
              [x, y, -0.52],
              [x, y, -0.16],
              [x + 0.17, y, 0.01],
              [x + 0.17, y, 0.47],
            ],
            '#817d84',
            undefined,
            0.8,
          );
        }
        line(
          [
            [-0.38, y, -0.24],
            [0.34, y, -0.24],
            [0.34, y, 0.23],
            [-0.38, y, 0.23],
          ],
          '#e2d5c9',
          '#303038',
        );
        for (let n = 0; n < 4; n++) bead([-0.24 + n * 0.117, y, 0.015], 1.5);
      }
    }
  }
  function blocks() {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.04,
        y = (i - 1) * 0.3,
        r = 0.36;
      if (i < 2) {
        line(
          [
            [x, y, 0],
            [x + 1.04, y + 0.3, 0],
          ],
          '#ddaa85',
          undefined,
          1.7,
        );
        const f = (time * 0.34) % 1;
        bead([x + f * 1.04, y + f * 0.3, 0], 3);
      }
      const a: Point = [x - r, y + r, -r],
        b: Point = [x + r, y + r, -r],
        c: Point = [x + r, y + r, r],
        d: Point = [x - r, y + r, r];
      line([b, c, [x + r, y - r, r], [x + r, y - r, -r]], '#c0aab1', '#746673');
      line([d, c, [x + r, y - r, r], [x - r, y - r, r]], '#c9b4b8', '#423f4c');
      line([a, b, c, d], '#deced0', '#b1a5ae');
      const [px, py] = project([x, y, r]);
      ctx.save();
      ctx.translate(px, py);
      ctx.transform(1, 0.32, 0, 1, 0, 0);
      ctx.font = '500 ' + unit * 0.26 + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f4cfab';
      ctx.fillText(i === 1 ? '₿' : '#', 0, 0);
      ctx.restore();
    }
  }
  function qubit() {
    const radius = 1.13;
    for (let lat = -6; lat <= 6; lat++) {
      const a = (lat * Math.PI) / 14;
      const row: Point[] = Array.from({ length: 81 }, (_, i) => [
        radius * Math.cos(a) * Math.cos((i * tau) / 80),
        radius * Math.sin(a),
        radius * Math.cos(a) * Math.sin((i * tau) / 80),
      ]);
      line(
        row,
        lat === 0 ? '#dbb79f' : '#988d9b',
        undefined,
        lat === 0 ? 1.3 : 0.65,
      );
    }
    for (let lng = 0; lng < 9; lng++) {
      const a = (lng * Math.PI) / 9 + time * 0.07;
      const arc: Point[] = Array.from({ length: 81 }, (_, i) => [
        radius * Math.sin((i * tau) / 80) * Math.cos(a),
        radius * Math.cos((i * tau) / 80),
        radius * Math.sin((i * tau) / 80) * Math.sin(a),
      ]);
      line(arc, '#a397a8', undefined, 0.75);
    }
    line(
      [
        [0, -1.4, 0],
        [0, 1.42, 0],
      ],
      '#d5c7ba',
    );
    const angle = time * 0.32 + 0.9;
    const state: Point = [
      radius * 0.8 * Math.cos(angle),
      radius * 0.6,
      radius * 0.8 * Math.sin(angle),
    ];
    line([[0, 0, 0], state], '#ffd0a7', undefined, 2.5);
    bead(state, 5);
  }
  const renderers = [
    () => {
      services();
      annotate([-.94, .55, .62], 'rpc()', 'left');
      annotate([1, -.42, -.62], 'worker()', 'right');
    },
    () => {
      blocks();
      annotate([-1.32, -.14, .31], 'prev_hash', 'left');
    },
    () => {
      qubit();
      annotate([0, 1.13, 0], '|0⟩', 'right');
      annotate([0, -1.13, 0], '|1⟩', 'left');
    },
  ];
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!paused && last) time += Math.min(now - last, 50) / 1000;
    last = now;
    ctx.clearRect(0, 0, width, height);
    const position = paused ? stage : progress;
    renderers.forEach((render, i) => {
      const opacity = Math.max(0, 1 - Math.abs(position - i));
      if (opacity === 0) return;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(0, (i - position) * height * 0.12);
      render();
      ctx.restore();
    });
    if (!paused) frame = requestAnimationFrame(draw);
  }
  function requestDraw() {
    if (visible && !frame && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function syncScroll() {
    const anchor = window.innerHeight * (window.innerWidth < 740 ? 0.68 : 0.52);
    const centers = chapters.map((chapter) => {
      const rect = chapter.getBoundingClientRect();
      return rect.top + rect.height * 0.5;
    });
    progress = 0;
    for (let i = 1; i < centers.length; i++) {
      progress += Math.max(
        0,
        Math.min(1, (anchor - centers[i - 1]) / (centers[i] - centers[i - 1])),
      );
    }
    const next = Math.round(progress);
    if (next !== stage) {
      stage = next;
      counter.textContent = '0' + (stage + 1);
      caption.textContent = t(captions[stage]);
    }
    requestDraw();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    unit = Math.min(width * 0.28, height * 0.31);
    syncScroll();
  }
  function setPaused(value: boolean) {
    paused = value;
    last = 0;
    toggle.textContent = t(paused ? 'Play motion' : 'Pause motion');
    figure.dataset.paused = String(paused);
    requestDraw();
  }
  onLanguageChange(() => {
    caption.textContent = t(captions[Math.max(0, stage)]);
    setPaused(paused);
    syncScroll();
  });
  toggle.hidden = false;
  toggle.addEventListener('click', () => setPaused(!paused));
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  document.addEventListener('visibilitychange', () => {
    last = 0;
    requestDraw();
  });
  new ResizeObserver(resize).observe(canvas);
  let scrollFrame = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (visible && !scrollFrame)
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          syncScroll();
        });
    },
    { passive: true },
  );
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (visible) syncScroll();
  }).observe(figure);
  setPaused(paused);
}
