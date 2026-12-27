// Crawler-visible body HTML for trust/index templates.
//
// The React pages are the source of truth; this extracts their visible text
// at build time so the initial HTML (what non-JS crawlers, AI fetchers and
// AdSense review see) carries the real policy/about/FAQ content instead of
// an H1 + one line. No second copy of the copy to drift: edit the page and
// the prerender follows. Extraction failure falls back to '' (previous
// behaviour) rather than failing the build.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { escapeHtml as esc } from './document.js';

const SOURCES = {
  '/about': 'src/pages/About.jsx',
  '/contact': 'src/pages/Contact.jsx',
  '/faq': 'src/pages/FAQ.jsx',
  '/privacy': 'src/pages/Privacy.jsx',
  '/terms': 'src/pages/Terms.jsx',
  '/disclaimer': 'src/pages/Disclaimer.jsx',
  '/cookie-policy': 'src/pages/CookiePolicy.jsx',
  '/advertising': 'src/pages/PublishingPolicy.jsx',
  '/editorial-policy': 'src/pages/PublishingPolicy.jsx',
};

export function extractVisibleText(source) {
  const noComments = source.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  const chunks = [...noComments.matchAll(/>([^<>{}]+)</g)]
    .map((m) => m[1].replace(/\s+/g, ' ').trim())
    .filter((c) => c.length > 2 && !/^[{}();=]+$/.test(c));
  const words = chunks.join(' ').split(/\s+/).filter(Boolean).length;
  if (words >= 100) return chunks;
  // Data-driven pages (FAQ/About) keep copy in string literals.
  const literals = [...noComments.matchAll(/'([^'\n]{40,})'|"([^"\n]{40,})"/g)]
    .map((m) => (m[1] || m[2]).replace(/\s+/g, ' ').trim())
    .filter(
      (s) =>
        s.includes(' ') &&
        !/className|https?:\/\/|^\.|[{}<>]|tailwind|bg-|text-|hover:/.test(s),
    );
  return [...new Set([...chunks, ...literals])];
}

export function trustBody(path, root = process.cwd()) {
  const file = SOURCES[path];
  if (!file) return '';
  try {
    const chunks = extractVisibleText(readFileSync(resolve(root, file), 'utf8'));
    if (!chunks.length) return '';
    return chunks.map((c) => '<p>' + esc(c) + '</p>').join('');
  } catch {
    return '';
  }
}
