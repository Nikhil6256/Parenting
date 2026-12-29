'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeleteButton({ url, ask, name }: { url: string; ask: string; name: string }) {
  const router = useRouter();
  const [state, setState] = useState('');
  const remove = async () => {
    if (!confirm(ask)) return;
    setState('Deleting…');
    const r = await fetch(url, { method: 'DELETE' }).catch(() => null);
    if (r?.ok) router.refresh(); else setState('Could not delete');
  };
  return <button className="del" type="button" onClick={remove} disabled={state === 'Deleting…'} aria-label={`Delete ${name}`}>{state || 'Delete'}</button>;
}
