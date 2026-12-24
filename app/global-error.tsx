'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('Global error:', error); }, [error]);
  return (
    <html lang="mr">
      <body style={{ margin: 0, padding: '15vh 24px', font: "18px/1.7 'Nirmala UI','Noto Sans Devanagari',sans-serif", color: '#2c0d17' }}>
        <h1>काहीतरी चुकले</h1>
        <p>वेबसाईट उघडता आली नाही. पुन्हा प्रयत्न करा.</p>
        <button onClick={reset} style={{ minHeight: 54, padding: '8px 28px', border: 0, borderRadius: 10, background: '#ffb81f', color: '#560a21', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}>पुन्हा उघडा</button>
      </body>
    </html>
  );
}
