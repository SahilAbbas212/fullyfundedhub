import { guides, guidePath } from './guides.js';

/** @typedef {{guide: string, heading: string, body: string, related: string, label: string, checked?: string, sources?: {label: string, url: string}[]}} ReadingNote */
/** @param {string} id @param {Record<string, ReadingNote>} tips */
export function articleReading(id, tips) {
  if (!Object.hasOwn(tips, id)) return null;
  /** @type {ReadingNote} */
  const tip = tips[id];
  const guide = guides.find(item => item.slug === tip.guide);
  if (!guide || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(tip.related)) return null;
  const sources = (tip.sources || []).filter(source => {
    try { return new URL(source.url).protocol === 'https:'; }
    catch { return false; }
  });
  return {...tip, guideTitle: guide.title, guideUrl: guidePath(guide.slug), sources};
}
