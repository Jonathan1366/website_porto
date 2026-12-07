'use strict';

function setupReplay(card, render, interval) {
  const controls = card.querySelector('.demo-controls');
  const play = card.querySelector('[data-play]');
  const slider = card.querySelector('[data-position]');
  const timestamp = card.querySelector('[data-time]');
  const last = Number(slider.max);
  let timer = null;

  function draw(index) {
    slider.value = index;
    const { text, datetime } = render(index);
    timestamp.textContent = text;
    timestamp.dateTime = datetime;
    slider.setAttribute('aria-valuetext', text);
  }

  function pause() {
    window.clearInterval(timer);
    timer = null;
    play.textContent = 'Play replay';
  }

  play.addEventListener('click', () => {
    if (timer !== null) {
      pause();
      return;
    }
    if (Number(slider.value) === last) draw(0);
    play.textContent = 'Pause replay';
    timer = window.setInterval(() => {
      const next = Number(slider.value) + 1;
      draw(next);
      if (next === last) pause();
    }, interval);
  });

  slider.addEventListener('input', () => {
    pause();
    draw(Number(slider.value));
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });

  draw(Number(slider.value));
  card.querySelector('[data-replay-fallback]').hidden = true;
  controls.hidden = false;
}

function clockAt(seconds, zone) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const parts = [hours, minutes, seconds % 60];
  const clock = parts.map((part) => String(part).padStart(2, '0')).join(':');
  return { text: clock + ' ' + zone, datetime: clock };
}

function setupMarket(card) {
  const candles = Array.from(card.querySelectorAll('.candle'));
  const quote = card.querySelector('[data-market-price]');
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  setupReplay(card, (index) => {
    candles.forEach((candle, position) => candle.classList.toggle('pending', position > index));
    quote.textContent = currency.format(Number(candles[index].dataset.close));
    return clockAt(9 * 3600 + index * 450, 'UTC');
  }, 320);
}

const fleetRoute = [
  [15, 77], [24, 77], [31, 67], [39, 67], [49, 57], [59, 58],
  [63, 37], [70, 30], [81, 30], [87, 22]
];

function drawFleetMap(canvas, index) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const point = ([x, y]) => [width * x / 100, height * y / 100];

  function line(points, color, thickness) {
    ctx.beginPath();
    points.forEach((coordinate, position) => {
      const [x, y] = point(coordinate);
      if (position === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function circle(coordinate, fill, radius) {
    const [x, y] = point(coordinate);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  ctx.fillStyle = '#e6eee7';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#cbdccc';
  ctx.fillRect(width * .29, height * .28, width * .15, height * .25);
  ctx.fillRect(width * .77, height * .53, width * .18, height * .38);

  const river = [[51, 0], [49, 19], [53, 37], [46, 55], [52, 76], [51, 100]];
  line(river, '#b5cfd1', 25);
  for (let x = 8; x < 100; x += 13) line([[x, 0], [x + 5, 100]], '#f6f6ed', 5);
  for (let y = 12; y < 100; y += 14) line([[0, y], [100, y - 4]], '#f6f6ed', 5);

  line(fleetRoute, '#8ca799', 7);
  if (index > 0) line(fleetRoute.slice(0, index + 1), '#2f603e', 7);
  circle(fleetRoute[0], '#739582', 6);
  circle(fleetRoute.at(-1), '#739582', 6);
  circle(fleetRoute[index], '#ffffff', 11);
  circle(fleetRoute[index], '#2f603e', 7);
}

function setupFleet(card) {
  const canvas = card.querySelector('canvas');
  const position = card.querySelector('[data-fleet-location]');
  const lastReported = card.querySelector('[data-fleet-reported]');
  const status = card.querySelector('[data-fleet-status]');
  const baseTime = 9 * 3600 + 20 * 60;
  const lastPing = fleetRoute.length - 1;

  setupReplay(card, (index) => {
    const reported = Math.min(index, lastPing);
    const location = reported === 0 ? 'Depot' : reported === lastPing ? 'Field checkpoint' : 'En route to field checkpoint';
    const reportedTime = clockAt(baseTime + reported * 60, 'WIB');
    position.textContent = location;
    lastReported.textContent = reportedTime.text;
    lastReported.dateTime = reportedTime.datetime;
    if (index >= lastPing + 2) status.textContent = 'Stale location · no new updates';
    else if (index > lastPing) status.textContent = 'Waiting for telemetry';
    else if (index === lastPing) status.textContent = 'Arrived';
    else status.textContent = index === 0 ? 'Ready to depart' : 'Moving';
    drawFleetMap(canvas, reported);
    return clockAt(baseTime + index * 60, 'WIB');
  }, 620);
}

for (const card of document.querySelectorAll('[data-replay]')) {
  if (card.dataset.replay === 'market') setupMarket(card);
  if (card.dataset.replay === 'fleet') setupFleet(card);
}

const spanButtons = document.querySelectorAll('[data-span-detail]');
const spanTitle = document.querySelector('[data-span-title]');
const spanText = document.querySelector('[data-span-text]');
for (const button of spanButtons) {
  button.disabled = false;
  button.addEventListener('click', () => {
    for (const span of spanButtons) span.setAttribute('aria-pressed', String(span === button));
    spanTitle.textContent = button.querySelector('.span-name').firstChild.textContent;
    spanText.textContent = button.dataset.spanDetail;
  });
}
