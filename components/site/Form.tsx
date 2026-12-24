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
    return [el, v.valueMissing ? 'ही माहिती भरणे आवश्यक आहे.' : v.typeMismatch ? 'पत्ता बरोबर आहे का, ते तपासा.'
      : v.tooShort ? `किमान ${el.minLength.toLocaleString('mr-IN')} अक्षरे हवीत.` : 'ही माहिती पुन्हा तपासा.'];
  }
  const get = (n: string) => form.elements.namedItem(n) as HTMLInputElement | null;
  const a = get('newPassword') ?? get('password'), b = get('confirmPassword');
  return a && b && a.value !== b.value ? [b, 'दोन्ही पासवर्ड सारखे नाहीत.'] : null;
}

/** One form behaviour for the whole site: Marathi errors next to the button, focus on the wrong field. */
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
      setState({ kind: 'bad', text: err?.message || 'काहीतरी चुकले. पुन्हा प्रयत्न करा.' });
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

// Server messages are in English; parents see Marathi.
const known: [RegExp, string][] = [
  [/already exists/i, 'या ईमेलने आधीच खाते आहे. लॉगिन करा.'],
  [/current password is incorrect/i, 'सध्याचा पासवर्ड चुकीचा आहे.'],
  [/current password required/i, 'आधी सध्याचा पासवर्ड लिहा.'],
  [/expired|invalid.*link/i, 'ही लिंक आता चालत नाही. नवीन लिंक मागवा.'],
  [/invalid email|valid email/i, 'ईमेल पत्ता बरोबर आहे का, ते तपासा.'],
  [/at least 10/i, 'प्रश्न थोडा सविस्तर लिहा. किमान १० अक्षरे हवीत.'],
];

export async function api(url: string, method: string, body: unknown) {
  let r: Response;
  try {
    r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch { throw new Error('इंटरनेट सुरू आहे का, ते तपासा आणि पुन्हा प्रयत्न करा.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = String(data.error || '');
    throw new Error(known.find(([re]) => re.test(m))?.[1] ?? (/[\u0900-\u097f]/.test(m) ? m : 'काहीतरी चुकले. पुन्हा प्रयत्न करा.'));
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
