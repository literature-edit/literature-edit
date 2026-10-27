'use client';

import { useId, useState } from 'react';

export default function NewsletterForm() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  return (
    <form className="space-y-3" onSubmit={async event => {
      event.preventDefault();
      setStatus('sending');
      setError('');
      try {
        const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to subscribe');
        setStatus('success');
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Unable to subscribe');
        setStatus('error');
      }
    }}>
      <label className="sr-only" htmlFor={id}>Newsletter email address</label>
      <input id={id} name="email" type="email" autoComplete="email" required maxLength={254} placeholder="Your email address" value={email} onChange={event => { setEmail(event.target.value); if (status === 'success') setStatus('idle'); }} className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#C5A880]/35 rounded text-xs font-serif-body focus:outline-none focus:border-[#9E3E26]" />
      <button type="submit" disabled={status === 'sending' || status === 'success'} className="w-full py-2.5 bg-[#9E3E26] hover:bg-[#80311e] text-white font-display text-xs font-bold uppercase tracking-wider rounded transition-colors shadow-sm disabled:opacity-60">
        {status === 'sending' ? 'Subscribing…' : status === 'success' ? 'Subscribed' : 'Subscribe'}
      </button>
      {status === 'success' && <p role="status" className="text-xs text-[#2E2522]">You’re on the list. Thank you for subscribing.</p>}
      {error && <p role="alert" className="text-xs text-[#9E3E26]">{error}</p>}
    </form>
  );
}
