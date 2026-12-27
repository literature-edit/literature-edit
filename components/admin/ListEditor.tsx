'use client';
import { useId } from 'react';
import ImageField from './ImageField';

export default function ListEditor<T extends object>({ title, items, fields, empty, onChange }: {
  title: string; items: T[]; fields: { key: keyof T; label: string; multiline?: boolean }[];
  empty: T; onChange: (items: T[]) => void;
}) {
  const id = useId();
  return <section className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6 space-y-4">
    <h3 className="font-serif-body text-lg text-[#9E3E26]">{title}</h3>
    {items.map((item, index) => <fieldset key={index} className="border border-[#C5A880]/40 rounded p-4 space-y-3">
      <legend className="text-sm">{title} {index + 1}</legend>
      {fields.map(field => {
        const fieldId = `${id}-${index}-${String(field.key)}`;
        const props = { id: fieldId, value: String(item[field.key] ?? ''), onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(items.map((entry, i) => i === index ? { ...entry, [field.key]: event.target.value } : entry)), className: 'w-full p-2 border border-[#C5A880]/50 rounded bg-white text-sm' };
        return <div key={String(field.key)}><label htmlFor={fieldId} className="block text-xs mb-1">{field.label}</label>{field.key === 'image' ? <ImageField id={fieldId} value={props.value} onChange={value => onChange(items.map((entry, i) => i === index ? { ...entry, [field.key]: value } : entry))} /> : field.multiline ? <textarea {...props} rows={3} /> : <input {...props} />}</div>;
      })}
      <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="text-sm text-[#9E3E26]">Remove {title} {index + 1}</button>
    </fieldset>)}
    <button type="button" onClick={() => onChange([...items, { ...empty }])} className="text-sm text-[#9E3E26]">Add {title}</button>
  </section>;
}
