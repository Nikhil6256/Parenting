'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    error?.name === 'ChunkLoadError' ||
    error?.message?.includes('Loading chunk') ||
    error?.message?.includes('chunk');

  useEffect(() => {
    console.error('App Error Boundary caught:', error);

    // Auto-reload on ChunkLoadError (happens when a new Vercel deployment replaces JS chunks)
    if (isChunkError && typeof window !== 'undefined') {
      const storageKey = 'last_chunk_reload';
      const lastReload = sessionStorage.getItem(storageKey);
      const now = Date.now();

      // Only auto-reload once per 10 seconds to avoid infinite reload loops
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        sessionStorage.setItem(storageKey, now.toString());
        window.location.reload();
      }
    }
  }, [error, isChunkError]);

  const handleReset = () => {
    if (isChunkError && typeof window !== 'undefined') {
      window.location.reload();
    } else {
      reset();
    }
  };

  return (
    <div className="wrap" data-page="lost">
      <h1>{isChunkError ? 'The website was just updated' : 'Something went wrong'}</h1>
      <p>{isChunkError ? 'Reload to see the new page.' : 'This page could not be opened. Please try again.'}</p>
      <div className="row"><button className="btn" type="button" onClick={handleReset}>Reload</button><Link className="more" href="/">Go to home page</Link></div>
    </div>
  );
}
