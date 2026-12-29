'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('Global error:', error); }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: '15vh 24px', font: "18px/1.7 'Nirmala UI','Noto Sans Devanagari',sans-serif", color: '#2c0d17' }}>
        <h1>Something went wrong</h1>
        <p>The website could not be opened. Please try again.</p>
        <button onClick={reset} style={{ minHeight: 54, padding: '8px 28px', border: 0, borderRadius: 10, background: '#ffb81f', color: '#560a21', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>Reload</button>
      </body>
    </html>
  );
}
