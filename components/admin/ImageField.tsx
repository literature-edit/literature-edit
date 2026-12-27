'use client';
import { useEffect, useRef, useState } from 'react';
import { uploadImage } from '../../lib/upload-image';

// An image address with an upload button. Used inside cards and content sections.
export default function ImageField({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  const [status, setStatus] = useState('');
  const latest = useRef(onChange);
  const mounted = useRef(true);
  // The upload can finish after other fields changed, or after leaving this page.
  useEffect(() => { latest.current = onChange; });
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  return <div className="space-y-2">
    <input id={id} value={value} onChange={event => onChange(event.target.value)} className="w-full p-2 border border-[#C5A880]/50 rounded bg-white text-sm" />
    <input type="file" aria-label="Upload image" accept="image/png,image/jpeg,image/gif,image/webp" disabled={status === 'Uploading…'} className="block w-full text-xs" onChange={async event => {
      const input = event.currentTarget;
      const file = input.files?.[0];
      if (!file) return;
      setStatus('Uploading…');
      try {
        const url = await uploadImage(file);
        if (!mounted.current) return;
        latest.current(url);
        setStatus('Uploaded. Save the page to publish it.');
      } catch (error) {
        if (mounted.current) setStatus(error instanceof Error ? error.message : 'Upload failed');
      } finally { input.value = ''; }
    }} />
    {status && <p role="status" className="text-xs text-[#9E3E26]">{status}</p>}
  </div>;
}
