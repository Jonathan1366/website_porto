import { currentLanguage, onLanguageChange, t } from './locale';
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';

type Clock = { text: string; datetime: string };
type ReplayProps = {
  controls: HTMLElement;
  fallback: HTMLElement;
  label: string;
  initial: number;
  last: number;
  interval: number;
  clock: (index: number) => Clock;
  renderFrame: (index: number, playing: boolean) => void;
};

function ReplayControls({ controls, fallback, label, initial, last, interval, clock, renderFrame }: ReplayProps) {
  const [step, setStep] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const language = useSyncExternalStore(onLanguageChange, currentLanguage);
  const current = clock(step);

  useLayoutEffect(() => {
    renderFrame(step, playing);
    fallback.hidden = true;
    controls.hidden = false;
  }, [controls, fallback, renderFrame, step, playing, language]);

  useEffect(() => {
    if (!playing || step >= last) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === last) setPlaying(false);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [interval, last, playing, step]);

  useEffect(() => {
    function pauseWhenHidden() {
      if (document.hidden) setPlaying(false);
    }

    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);

  function togglePlayback() {
    if (playing) {
      setPlaying(false);
    } else {
      if (step === last) setStep(0);
      setPlaying(true);
    }
  }

  return (
    <>
      <button type="button" className="button primary replay-button" onClick={togglePlayback}>
        <span className={playing ? 'play-symbol is-playing' : 'play-symbol'} aria-hidden="true" />
        {t(playing ? 'Pause replay' : 'Play replay')}
      </button>
      <input
        className="demo-scrubber"
        type="range"
        aria-label={t(label)}
        aria-valuetext={current.text}
        min={0}
        max={last}
        value={step}
        onChange={(event) => {
          setPlaying(false);
          setStep(event.currentTarget.valueAsNumber);
        }}
      />
      <time className="demo-time" data-time dateTime={current.datetime}>{current.text}</time>
    </>
  );
}

function clockAt(seconds: number, zone: string): Clock {
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  const clock = parts.map((part) => String(part).padStart(2, '0')).join(':');
  return { text: clock + ' ' + zone, datetime: clock };
}

function mountMarket(card: HTMLElement, controls: HTMLElement, fallback: HTMLElement) {
  const candles = Array.from(card.querySelectorAll<HTMLElement>('.candle'));
  const quote = card.querySelector<HTMLElement>('[data-market-price]');
  if (!quote || candles.length < 2) return;

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const clock = (index: number) => clockAt(9 * 3600 + index * 450, 'UTC');
  const last = candles.length - 1;

  function renderFrame(index: number, playing: boolean) {
    card.toggleAttribute('data-playing', playing);
    candles.forEach((candle, position) => {
      candle.classList.toggle('pending', position > index);
      candle.classList.toggle('is-current', position === index);
    });
    if (quote) quote.textContent = currency.format(Number(candles[index].dataset.close));
  }

  createRoot(controls).render(
    <ReplayControls controls={controls} fallback={fallback} label="Market replay position" initial={last} last={last} interval={320} clock={clock} renderFrame={renderFrame} />,
  );
}

type Point = [number, number];
const fleetRoute: Point[] = [
  [15, 77], [24, 77], [31, 67], [39, 67], [49, 57], [59, 58],
  [63, 37], [70, 30], [81, 30], [87, 22],
];

function drawFleetMap(canvas: HTMLCanvasElement, index: number) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const ctx = context;
  const { width, height } = canvas;
  const point = ([x, y]: Point) => [width * x / 100, height * y / 100];

  function line(points: Point[], color: string, thickness: number) {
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

  ctx.fillStyle = '#ededed';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#dadada';
  ctx.fillRect(width * .29, height * .28, width * .15, height * .25);
  ctx.fillRect(width * .77, height * .53, width * .18, height * .38);
  line([[51, 0], [49, 19], [53, 37], [46, 55], [52, 76], [51, 100]], '#c2c2c2', 25);
  for (let x = 8; x < 100; x += 13) line([[x, 0], [x + 5, 100]], '#f9f9f9', 5);
  for (let y = 12; y < 100; y += 14) line([[0, y], [100, y - 4]], '#f9f9f9', 5);
  line(fleetRoute, '#8e8e8e', 7);
  if (index > 0) line(fleetRoute.slice(0, index + 1), '#191919', 7);
}

function mountFleet(card: HTMLElement, controls: HTMLElement, fallback: HTMLElement) {
  const canvas = card.querySelector('canvas');
  const marker = card.querySelector<HTMLElement>('.route-marker');
  const position = card.querySelector('[data-fleet-location]');
  const lastReported = card.querySelector<HTMLTimeElement>('[data-fleet-reported]');
  const status = card.querySelector('[data-fleet-status]');
  if (!canvas || !marker || !position || !lastReported || !status) return;

  const baseTime = 9 * 3600 + 20 * 60;
  const lastPing = fleetRoute.length - 1;
  const clock = (index: number) => clockAt(baseTime + index * 60, 'WIB');
  let previousStep = 0;
  const renderFrame = (index: number, playing: boolean) => {
    const reported = Math.min(index, lastPing);
    const reportedTime = clock(reported);
    const stale = index >= lastPing + 2;
    const [x, y] = fleetRoute[reported];

    position.textContent = t(reported === 0 ? 'Depot' : reported === lastPing ? 'Field checkpoint' : 'En route to field checkpoint');
    lastReported.textContent = reportedTime.text;
    lastReported.dateTime = reportedTime.datetime;
    if (stale) status.textContent = t('Stale location · no new updates');
    else if (index > lastPing) status.textContent = t('Waiting for telemetry');
    else if (index === lastPing) status.textContent = t('Arrived');
    else status.textContent = t(index === 0 ? 'Ready to depart' : 'Moving');

    marker.toggleAttribute('data-moving', playing && index === previousStep + 1 && index <= lastPing);
    marker.toggleAttribute('data-stale', stale);
    marker.style.setProperty('--marker-x', x + '%');
    marker.style.setProperty('--marker-y', y + '%');
    marker.hidden = false;
    drawFleetMap(canvas, reported);
    previousStep = index;
  };

  createRoot(controls).render(
    <ReplayControls controls={controls} fallback={fallback} label="Route replay position" initial={0} last={lastPing + 3} interval={620} clock={clock} renderFrame={renderFrame} />,
  );
}

export function mountReplays() {
  for (const card of document.querySelectorAll<HTMLElement>('[data-replay]')) {
    const controls = card.querySelector<HTMLElement>('.demo-controls');
    const fallback = card.querySelector<HTMLElement>('[data-replay-fallback]');
    if (!controls || !fallback) continue;
    if (card.dataset.replay === 'market') mountMarket(card, controls, fallback);
    if (card.dataset.replay === 'fleet') mountFleet(card, controls, fallback);
  }
}
