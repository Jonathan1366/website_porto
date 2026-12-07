import { useEffect, useRef, useState } from 'react';

const stages = [
  { title: 'Request', file: 'client.http', code: ['GET /fleet/RT-124 HTTP/1.1', 'Accept: application/json'], caption: 'The client asks for the latest position of vehicle RT-124.' },
  { title: 'Service', file: 'handler.go', code: ['unit := fleet.LastSeen("RT-124")', 'stale := now.Sub(unit.SeenAt) > 30*time.Second'], caption: 'The service checks how long it has been since the vehicle last reported.' },
  { title: 'Response', file: 'response.json', code: ['{ "unit": "RT-124",', '  "age_seconds": 48, "stale": true }'], caption: 'The interface can show the last known position and flag the delayed update.' },
];

export function RequestDemo() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);
  const demo = useRef<HTMLElement>(null);
  const stage = stages[step];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step === stages.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [playing, step, run]);

  useEffect(() => {
    const element = demo.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setPlaying(true);
        observer.disconnect();
      }
    }, { threshold: .65 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <section ref={demo} className="request-demo" data-step={step} aria-label="Simulated fleet request">
    <div className="circuit" aria-hidden="true">
      <div className="board">
        {stages.map((s,i) => <div key={s.title} className={'layer layer-' + i + (step === i ? ' receiving' : '')}>
          <i className="board-outline" /><i className="board-traces" />
          <span className="processor">{['HTTP','GO','JSON'][i]}</span>
          <i className="board-port" />
        </div>)}
      </div>
    </div>
    <div className="debugger">
      <p className="demo-title"><i aria-hidden="true" />Fleet telemetry <span>/ sample request</span></p>
      <div className="stages" role="group" aria-label="Inspect a request stage">
        {stages.map((s,i) => <button key={s.title} type="button" aria-pressed={i === step} onClick={() => { setPlaying(false); setStep(i); }}>{s.title}</button>)}
      </div>
      <div className="code-output" key={step + '-' + run}>
        <span className="file-label">{stage.file}</span>
        <pre><code>{stage.code.map((line,i) => <span key={i}>{line}</span>)}</code></pre>
        <p>{stage.caption}</p>
      </div>
      <button className="run-request" type="button" onClick={() => {
        if (playing) setPlaying(false);
        else { setStep(0); setRun(run + 1); setPlaying(true); }
      }}>{playing ? 'Pause trace' : 'Replay request'} <span aria-hidden="true">{playing ? 'Ⅱ' : '↻'}</span></button>
    </div>
  </section>;
}
