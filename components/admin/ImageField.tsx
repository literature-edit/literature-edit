'use client';
import { useEffect, useRef, useState } from 'react';
import { uploadImage } from '../../lib/upload-image';

// An image address with upload and remove buttons. Used inside cards and content sections.
// `original` is the default picture for this spot; cards have none and use the section's.
export default function ImageField({ id, value, original = '', onChange }: { id: string; value: string; original?: string; onChange: (value: string) => void }) {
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
    {value && value !== original && <button type="button" disabled={status === 'Uploading…'} className="text-sm text-[#9E3E26] underline disabled:opacity-50" onClick={() => {
      onChange(original);
      setStatus('Image removed. Save the page to show the default picture.');
    }}>Remove image</button>}
    {status && <p role="status" className="text-xs text-[#9E3E26]">{status}</p>}
  </div>;
}
