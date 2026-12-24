'use client';

import { useRef, useState } from 'react';
import { situations } from '@/lib/content';

export default function Situations() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: React.KeyboardEvent) => {
    const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (at + step + situations.length) % situations.length;
    setAt(n); tabs.current[n]?.focus();
  };
  return (
    <div className="cases">
      <div className="tabs" role="tablist" aria-label="घरातील प्रसंग">
        {situations.map((s, i) => <button key={s.id} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`t-${s.id}`} aria-controls={`p-${s.id}`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)} onKeyDown={move}>{s.tab}</button>)}
      </div>
      <div>{situations.map((s, i) => (
        <div key={s.id} className={`panel${i === at ? ' on' : ''}`} role="tabpanel" id={`p-${s.id}`} aria-labelledby={`t-${s.id}`}>
          <div className="bub old"><small>आपण सहसा म्हणतो</small><q>{s.usual}</q></div>
          <div className="bub new"><small>त्याऐवजी असे म्हणा</small><q>{s.better}</q></div>
          <p className="why"><b>असे का?</b> {s.why}</p>
        </div>))}</div>
    </div>
  );
}
