import { guides, guidePath, homeSearchMetadata } from '../src/content/guides.js';
import { directorySearchMetadata } from '../src/lib/catalog.js';
import { seoTitle } from '../src/lib/metadata.js';
import { staticPageMetadata } from '../src/content/static-pages.js';
export const pages = [
  [
    '/',
    homeSearchMetadata.title,
    homeSearchMetadata.description,
  ],
  [
    '/opportunities',
    directorySearchMetadata.title,
    directorySearchMetadata.description,
  ],
  ['/blog', staticPageMetadata['/blog'].title, staticPageMetadata['/blog'].description],
  ['/about', staticPageMetadata['/about'].title, staticPageMetadata['/about'].description],
  ['/contact', staticPageMetadata['/contact'].title, staticPageMetadata['/contact'].description],
  ['/faq', staticPageMetadata['/faq'].title, staticPageMetadata['/faq'].description],
  ['/privacy', staticPageMetadata['/privacy'].title, staticPageMetadata['/privacy'].description],
  ['/terms', staticPageMetadata['/terms'].title, staticPageMetadata['/terms'].description],
  ['/disclaimer', staticPageMetadata['/disclaimer'].title, staticPageMetadata['/disclaimer'].description],
  ['/cookie-policy', staticPageMetadata['/cookie-policy'].title, staticPageMetadata['/cookie-policy'].description],
  ['/advertising', staticPageMetadata['/advertising'].title, staticPageMetadata['/advertising'].description],
  ['/editorial-policy', staticPageMetadata['/editorial-policy'].title, staticPageMetadata['/editorial-policy'].description],
  [
    '/guides',
    'Scholarship Guides 2027: Deadlines, Fees, IELTS',
    'Scholarship guides for 2027: deadlines, application fees, IELTS rules, country programmes and free GPA/cost calculators.',
  ],
  ...guides.map((g) => [
    guidePath(g.slug),
    g.seoTitle || seoTitle(g.title),
    g.metaDescription || g.intro,
  ]),
];
