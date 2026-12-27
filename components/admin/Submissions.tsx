'use client';
import { useEffect, useState } from 'react';

type Inquiry = { _id: string; name: string; email: string; subject: string; message: string; createdAt: string };
type Subscriber = { _id: string; email: string; createdAt: string };
export default function Submissions() {
  const [data, setData] = useState<{ inquiries: Inquiry[]; subscribers: Subscriber[] } | null>(null);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/submissions', { signal: controller.signal, cache: 'no-store' }).then(async response => {
      const result = await response.json().catch(() => null);
      if (response.status === 401) throw new Error('Your session has expired. Sign in again in a new tab, then refresh submissions.');
      if (!response.ok) throw new Error(result?.error || 'Unable to load submissions');
      setData(result);
      setError('');
    }).catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'Unable to load submissions'); });
    return () => controller.abort();
  }, [refresh]);
  return <section className="space-y-6">
    <div className="flex flex-wrap justify-between gap-3"><h1 className="font-serif-body text-3xl">Inquiries & subscribers</h1><button type="button" className="text-[#9E3E26]" onClick={() => setRefresh(value => value + 1)}>Refresh submissions</button></div>
    {error && <p role="alert">{error}</p>}
    {!data && !error && <p role="status">Loading submissions…</p>}
    {data && <>
      <h2 className="text-xl font-serif-body">Recent inquiries</h2>
      {!data.inquiries.length && <p>No inquiries yet.</p>}
      {data.inquiries.map(inquiry => <article key={inquiry._id} className="p-5 border border-[#C5A880]/50 rounded space-y-2 break-words">
        <h3 className="font-bold">{inquiry.name} — {inquiry.subject}</h3>
        <a href={`mailto:${inquiry.email}`} className="text-[#9E3E26] underline">{inquiry.email}</a>
        <p className="whitespace-pre-wrap">{inquiry.message}</p>
        <time dateTime={inquiry.createdAt} className="block text-xs">{new Date(inquiry.createdAt).toLocaleString()}</time>
      </article>)}
      <h2 className="text-xl font-serif-body">Newsletter subscribers</h2>
      {!data.subscribers.length && <p>No subscribers yet.</p>}
      <ul className="space-y-2">{data.subscribers.map(subscriber => <li key={subscriber._id} className="break-words">{subscriber.email}</li>)}</ul>
      <p className="text-xs">Showing up to the latest 100 inquiries and 100 subscribers.</p>
    </>}
  </section>;
}
