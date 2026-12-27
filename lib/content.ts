import { contentDefaults, type ContentSlug, type ContentValue, type PageContent } from "../data/page-content";

const FALLBACK_IMAGE = "/hero-books.png";
export const isImageKey = (key: string) => /image$/i.test(key);
export const isLinkKey = (key: string) => /link$/i.test(key);
export const hasContent = (slug: string): slug is ContentSlug => Object.hasOwn(contentDefaults, slug);
export const defaultContent = (slug: string): PageContent => hasContent(slug) ? contentDefaults[slug] : {};

// An empty card matching a list, used for new cards and to fill in missing fields.
export const emptyCard = (cards: Record<string, string | string[]>[]) =>
  Object.fromEntries(Object.entries(cards[0]).map(([key, value]) => [key, Array.isArray(value) ? [] : ""]));

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
const isLines = (value: ContentValue): value is string[] => Array.isArray(value) && typeof value[0] === "string";
const lines = (value: unknown) => Array.isArray(value) ? value.filter((line): line is string => typeof line === "string" && line.trim() !== "") : [];

function mergeValue(key: string, fallback: ContentValue, saved: unknown): ContentValue {
  if (typeof fallback === "string") {
    if (typeof saved !== "string") return fallback;
    return (isImageKey(key) || isLinkKey(key)) && !saved.trim() ? fallback : saved;
  }
  if (!Array.isArray(saved)) return fallback;
  if (isLines(fallback)) return lines(saved);
  const empty = emptyCard(fallback);
  return saved.filter(isRecord).map((card) => Object.fromEntries(Object.entries(empty).map(([field, blank]) => {
    if (Array.isArray(blank)) return [field, lines(card[field])];
    const text = typeof card[field] === "string" ? card[field] : "";
    if (isImageKey(field) && !text.trim()) return [field, FALLBACK_IMAGE];
    if (isLinkKey(field) && !text.trim()) return [field, "/contact"];
    return [field, text];
  })));
}

// Saved values over the defaults, always in the shape the page expects.
export function getContent<S extends ContentSlug>(slug: S, saved: unknown): (typeof contentDefaults)[S] {
  const stored = isRecord(saved) ? saved : {};
  return Object.fromEntries(Object.entries(defaultContent(slug)).map(([group, fields]) => {
    const values = isRecord(stored[group]) ? stored[group] : {};
    return [group, Object.fromEntries(Object.entries(fields).map(([key, fallback]) => [key, mergeValue(key, fallback, values[key])]))];
  })) as (typeof contentDefaults)[S];
}
