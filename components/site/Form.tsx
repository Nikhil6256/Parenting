'use client';

import { useState } from 'react';

type Values = Record<string, string>;
interface Props {
  submit: string;
  busy: string;
  onSend: (v: Values) => Promise<string | void>; // text = message shown on success, throw Error(text) = problem
  children: React.ReactNode;
  after?: React.ReactNode;
  className?: string;
}

function problem(form: HTMLFormElement): [HTMLInputElement, string] | null {
  for (const el of Array.from(form.elements) as HTMLInputElement[]) {
    if (!el.willValidate || el.validity.valid) continue;
    const v = el.validity;
    return [el, v.valueMissing ? 'please fill this in.' : v.typeMismatch ? 'please check that this is correct.'
      : v.tooShort ? `use at least ${el.minLength} characters.` : 'please check this again.'];
  }
  const get = (n: string) => form.elements.namedItem(n) as HTMLInputElement | null;
  const a = get('newPassword') ?? get('password'), b = get('confirmPassword');
  return a && b && a.value !== b.value ? [b, 'the two passwords do not match.'] : null;
}

/** One form behaviour for the whole site: errors next to the button, focus on the wrong field. */
export default function Form({ submit, busy, onSend, children, after, className }: Props) {
  const [state, setState] = useState<{ kind: '' | 'bad' | 'good'; text: string }>({ kind: '', text: '' });
  const [sending, setSending] = useState(false);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    const bad = problem(form);
    if (bad) {
      bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus();
      const label = form.querySelector(`label[for="${bad[0].id}"]`)?.textContent;
      setState({ kind: 'bad', text: `${label ? `${label}: ` : ''}${bad[1]}` });
      return;
    }
    setSending(true); setState({ kind: '', text: busy });
    try {
      const values = Object.fromEntries(Array.from(new FormData(form)).map(([k, v]) => [k, String(v)]));
      const text = await onSend(values);
      if (text) { form.reset(); setSending(false); }
      setState({ kind: 'good', text: text || '' });
    } catch (err: any) {
      setState({ kind: 'bad', text: err?.message || 'Something went wrong. Please try again.' });
      setSending(false);
    }
  };

  return (
    <form onSubmit={send} noValidate className={className}>
      {children}
      <button className="btn" type="submit" disabled={sending}>{submit}</button>
      <p className={`msg ${state.kind}`} role="status">{state.text}</p>
      {after}
    </form>
  );
}

export function Field({ id, label, type = 'text', ...rest }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <><label htmlFor={id}>{label}</label><input id={id} name={id} type={type} required {...rest} /></>;
}

// Clearer wording for some server messages.
const known: [RegExp, string][] = [
  [/already exists/i, 'There is already an account with this email. Please log in.'],
  [/current password is incorrect/i, 'The current password is wrong.'],
  [/current password required/i, 'Enter your current password first.'],
  [/expired|invalid.*link/i, 'This link no longer works. Please ask for a new one.'],
  [/invalid email|valid email/i, 'Please check that the email address is correct.'],
  [/at least 10/i, 'Please write a little more. At least 10 characters.'],
];

export async function api(url: string, method: string, body: unknown) {
  let r: Response;
  try {
    r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch { throw new Error('Please check your internet connection and try again.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = String(data.error || '');
    throw new Error(known.find(([re]) => re.test(m))?.[1] ?? (r.status < 500 && m ? m : 'Something went wrong. Please try again.'));
  }
  return data;
}

/** Only ever go back to a page of this site after login. */
export function safeBack(to: string | null) {
  if (!to) return '';
  try {
    const u = new URL(to, window.location.origin);
    return u.origin === window.location.origin && !/^\/(login|signup)/.test(u.pathname) ? u.pathname + u.search : '';
  } catch { return ''; }
}
