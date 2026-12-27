'use client';
import { defaultContent, emptyCard, isImageKey } from '../../lib/content';
import type { ContentValue, PageContent } from '../../data/page-content';
import ImageField from './ImageField';

type Value = string | string[];
const box = 'w-full p-2 border border-[#C5A880]/50 rounded bg-white text-sm';
// "cardLinkText" becomes "Card link text"
const label = (key: string) => key.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, letter => letter.toUpperCase()).replace(/\bi\b/g, 'I');

function Field({ id, name, sample, value, onChange }: { id: string; name: string; sample: Value; value: Value; onChange: (value: Value) => void }) {
  const isList = Array.isArray(sample);
  const long = /text|description|excerpt|quote/i.test(name) && !/button|link/i.test(name);
  return <div>
    <label htmlFor={id} className="block text-xs mb-1">{label(name)}{isList && ' (one per line)'}</label>
    {isList ? <textarea id={id} rows={4} className={box} value={(value as string[]).join('\n')} onChange={event => onChange(event.target.value ? event.target.value.split('\n') : [])} />
      : isImageKey(name) ? <ImageField id={id} value={value as string} original={sample as string} onChange={onChange} />
      : long ? <textarea id={id} rows={3} className={box} value={value as string} onChange={event => onChange(event.target.value)} />
      : <input id={id} className={box} value={value as string} onChange={event => onChange(event.target.value)} />}
  </div>;
}

// Builds a form from the page's default content, so every field there is editable.
export default function ContentEditor({ slug, content, onChange }: { slug: string; content: PageContent; onChange: (content: PageContent) => void }) {
  return <div className="space-y-4">
    {Object.entries(defaultContent(slug)).map(([group, fields]) => {
      const set = (key: string, value: ContentValue) => onChange({ ...content, [group]: { ...content[group], [key]: value } });
      return <details key={group} className="bg-[#FCFAF7] border border-[#C5A880]/40 rounded-lg p-6">
        <summary className="cursor-pointer font-serif-body text-lg text-[#9E3E26]">{label(group)}</summary>
        <div className="space-y-4 mt-4">
          {Object.entries(fields).map(([key, sample]) => {
            const id = `content-${group}-${key}`;
            const value = content[group][key];
            if (typeof sample === 'string' || typeof sample[0] === 'string') {
              return <Field key={key} id={id} name={key} sample={sample as Value} value={value as Value} onChange={next => set(key, next)} />;
            }
            const template = (sample as Record<string, Value>[]);
            const cards = value as Record<string, Value>[];
            const move = (from: number, to: number) => { const next = [...cards]; next.splice(to, 0, ...next.splice(from, 1)); set(key, next); };
            return <section key={key} aria-label={label(key)} className="space-y-3">
              <h4 className="text-sm font-bold">{label(key)}</h4>
              {cards.map((card, index) => <fieldset key={index} className="border border-[#C5A880]/40 rounded p-4 space-y-3">
                <legend className="text-sm">{label(key)} {index + 1}</legend>
                {Object.entries(template[0]).map(([field, fieldSample]) => <Field key={field} id={`${id}-${index}-${field}`} name={field} sample={isImageKey(field) ? '' : fieldSample} value={card[field]}
                  onChange={next => set(key, cards.map((entry, i) => i === index ? { ...entry, [field]: next } : entry))} />)}
                <div className="flex gap-4 text-sm text-[#9E3E26]">
                  {index > 0 && <button type="button" onClick={() => move(index, index - 1)}>Move up</button>}
                  {index < cards.length - 1 && <button type="button" onClick={() => move(index, index + 1)}>Move down</button>}
                  <button type="button" onClick={() => set(key, cards.filter((_, i) => i !== index))}>Remove</button>
                </div>
              </fieldset>)}
              <button type="button" className="text-sm text-[#9E3E26]" onClick={() => set(key, [...cards, emptyCard(template)])}>Add to {label(key).toLowerCase()}</button>
            </section>;
          })}
        </div>
      </details>;
    })}
  </div>;
}
