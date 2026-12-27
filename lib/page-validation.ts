import { pageMap, type SitePage } from '../data/site';
import { defaultContent, isImageKey, isLinkKey } from './content';

const stringFields = new Set([
  'label', 'eyebrow', 'title', 'intro', 'image', 'imageAlt', 'closingTitle', 'closingText',
  'studioTitle', 'studioEyebrow', 'offerTitle', 'myApproachTitle', 'whySub', 'whyBody',
  'deskTitle', 'deskIntro', 'testimonialsTitle', 'ctaTitle', 'ctaText', 'footerTagline',
  'footerSubtagline', 'founderName', 'founderTitle', 'founderSub', 'founderImage',
  'storyEyebrow', 'storyTitle', 'approachEyebrow', 'approachTitle', 'approachIntro',
  'approachOutro', 'audienceEyebrow', 'audienceTitle', 'beyondEyebrow', 'beyondTitle',
  'quote', 'author', 'authorRole', 'authorImage', 'authorBio', 'publishDate', 'readTime', 'pullquote', 'pullquote2',
]);
const textArrays = new Set(['studioParagraphs', 'founderBio', 'storyParagraphs', 'approachPoints', 'beyondParagraphs', 'tags', 'articleParagraphs']);
const cardFields: Record<string, string[]> = {
  highlights: ['title', 'eyebrow', 'description'],
  offerItems: ['title', 'description', 'link', 'image'],
  myApproachItems: ['title', 'description', 'image'],
  deskCards: ['label', 'title', 'excerpt', 'image', 'link'],
  testimonials: ['quote', 'author'],
  audienceCards: ['title', 'subtitle', 'description'],
};
const isText = (value: unknown): value is string => typeof value === 'string' && value.length <= 20000;
const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const safeLink = (value: string) => !value || (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) || /^https:\/\//.test(value);
const safeImage = (value: string) => !value || (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) || /^https:\/\/res\.cloudinary\.com\//.test(value);

const isTextList = (value: unknown) => Array.isArray(value) && value.length <= 100 && value.every(isText);
const validText = (key: string, value: unknown) => isText(value) && (!isLinkKey(key) || safeLink(value)) && (!isImageKey(key) || safeImage(value));

// Accepts only groups and fields that exist in the page's default content, in the same shape.
function validateContent(slug: string, content: unknown) {
  const groups = defaultContent(slug);
  if (!isRecord(content)) throw new Error('content must be an object');
  for (const [group, fields] of Object.entries(content)) {
    if (!Object.hasOwn(groups, group) || !isRecord(fields)) throw new Error(`Unsupported content section: ${group}`);
    for (const [key, value] of Object.entries(fields)) {
      const expected = Object.hasOwn(groups[group], key) ? groups[group][key] : undefined;
      let valid = false;
      if (typeof expected === 'string') valid = validText(key, value);
      else if (Array.isArray(expected)) {
        const card = expected[0];
        valid = typeof card === 'string' ? isTextList(value) : Array.isArray(value) && value.length <= 100 && value.every(item =>
          isRecord(item) && Object.entries(item).every(([field, entry]) => Object.hasOwn(card, field) && (Array.isArray(card[field]) ? isTextList(entry) : validText(field, entry))));
      }
      if (!valid) throw new Error(`${group} – ${key}: check the text, link (starts with / or https://) or image (local path or uploaded image)`);
    }
  }
}

export function validatePageUpdate(body: unknown): { slug: string; update: Partial<SitePage> } {
  if (!isRecord(body) || typeof body.slug !== 'string' || !pageMap.has(body.slug)) throw new Error('A supported page slug is required');
  const update: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === 'slug' || key === '_id') continue;
    if (stringFields.has(key)) {
      if (!isText(value)) throw new Error(`${key} must be text (maximum 20,000 characters)`);
      if (['label', 'title', 'intro'].includes(key) && !value.trim()) throw new Error(`${key} cannot be empty`);
      if (['image', 'founderImage', 'authorImage'].includes(key) && !safeImage(value)) throw new Error(`${key} must be a local path or Cloudinary image URL`);
    } else if (key === 'content') {
      validateContent(body.slug, value);
    } else if (textArrays.has(key)) {
      if (!Array.isArray(value) || value.length > 100 || !value.every(isText)) throw new Error(`${key} must be a list of text values`);
    } else if (cardFields[key]) {
      if (!Array.isArray(value) || value.length > 100 || !value.every(card => isRecord(card) && Object.entries(card).every(([field, text]) => cardFields[key].includes(field) && isText(text) && (field !== 'link' || safeLink(text)) && (field !== 'image' || safeImage(text))) && cardFields[key].filter(field => !['image', 'link', 'author'].includes(field)).every(field => typeof card[field] === 'string'))) {
        throw new Error(`${key} contains invalid cards`);
      }
    } else throw new Error(`Unsupported page field: ${key}`);
    update[key] = value;
  }
  if (!Object.keys(update).length) throw new Error('Page content is required');
  return { slug: body.slug, update: update as Partial<SitePage> };
}
