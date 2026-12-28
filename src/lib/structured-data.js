// Structured-data builders + validation. Only emit schema that matches
// visible page content: no FAQPage without visible Q&A, no
// EducationalOccupationalProgram/MonetaryGrant for directory listings
// (provider, program and amount are not structured enough to claim them).
import { SITE_ORIGIN } from './metadata.js';

const abs = (path) =>
  /^https:\/\//.test(String(path)) ? String(path) : SITE_ORIGIN + (String(path).startsWith('/') ? path : '/' + path);

export function breadcrumbList(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: String(name),
      item: abs(path),
    })),
  };
}

/** @param {{name: string, path: string, description?: string, dateModified?: string}} page */
export function webPage({ name, path, description, dateModified }) {
  return {
    '@type': 'WebPage',
    name: String(name),
    url: abs(path),
    ...(description ? { description: String(description) } : {}),
    ...(dateModified ? { dateModified: String(dateModified) } : {}),
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: 'FullyFundedHub', url: SITE_ORIGIN + '/' },
  };
}

/** ItemList for a listing that is visibly rendered on the page. */
export function itemList(items) {
  return {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: String(name),
      url: abs(path),
    })),
  };
}

export function article({ headline, path, description, image, datePublished, dateModified, author }) {
  return {
    '@type': 'Article',
    headline: String(headline),
    mainEntityOfPage: abs(path),
    ...(description ? { description: String(description) } : {}),
    ...(image && /^https:\/\//.test(image) ? { image } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    author: author
      ? { '@type': 'Person', name: String(author) }
      : { '@type': 'Organization', name: 'FullyFundedHub', url: SITE_ORIGIN + '/' },
    publisher: {
      '@type': 'Organization',
      name: 'FullyFundedHub',
      logo: { '@type': 'ImageObject', url: SITE_ORIGIN + '/logo.jpg' },
    },
  };
}

export function graph(...nodes) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}

const KNOWN_TYPES = new Set([
  'Organization', 'WebSite', 'WebPage', 'Article', 'BreadcrumbList', 'ItemList',
  'ListItem', 'Person', 'ImageObject', 'SearchAction', 'FAQPage', 'Question', 'Answer',
]);

/** Structural validation for JSON-LD we emit (not a rich-results guarantee). */
export function validateJsonLd(data) {
  const issues = [];
  if (!data || typeof data !== 'object') return ['not an object'];
  if (data['@context'] !== 'https://schema.org') issues.push('missing schema.org @context');
  const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data];
  const seenTypes = new Set();
  for (const node of nodes) {
    const type = node?.['@type'];
    if (!type) { issues.push('node without @type'); continue; }
    if (!KNOWN_TYPES.has(type)) issues.push(`unexpected @type ${type}`);
    if (type !== 'ListItem' && seenTypes.has(type)) issues.push(`duplicate @type ${type}`);
    seenTypes.add(type);
    if ((type === 'BreadcrumbList' || type === 'ItemList')) {
      const items = node.itemListElement || [];
      if (!items.length) issues.push(`${type} has no items`);
      items.forEach((item, i) => {
        if (item.position !== i + 1) issues.push(`${type} position ${item.position} != ${i + 1}`);
        const url = item.item || item.url;
        if (!/^https:\/\/fullyfundedhub\.com(\/|$)/.test(url || '')) issues.push(`${type} item not absolute site URL: ${url}`);
        if (!String(item.name || '').trim()) issues.push(`${type} item without name`);
      });
    }
    if (type === 'Article' && !String(node.headline || '').trim()) issues.push('Article without headline');
    if (type === 'WebPage' && !/^https:\/\//.test(node.url || '')) issues.push('WebPage without absolute url');
    if (type === 'FAQPage' && !(node.mainEntity || []).length) issues.push('FAQPage without questions');
  }
  return issues;
}
