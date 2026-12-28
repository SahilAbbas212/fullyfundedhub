import { useEffect } from 'react';
import { canonicalPath as normalizeCanonical, metaDescription, SITE_ORIGIN } from '@/lib/metadata';

const SITE_NAME = 'FullyFundedHub';
const DEFAULT_IMAGE = '/logo.jpg';

function setMetaByAttr(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  if (!href) return;
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const JSON_LD_ID = 'page-jsonld';

function setJsonLd(data) {
  let el = document.getElementById(JSON_LD_ID);
  if (!data) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.setAttribute('type', 'application/ld+json');
    el.id = JSON_LD_ID;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

/**
 * @param {{ title: string, description?: string, image?: string, noindex?: boolean, noindexFollow?: boolean, canonicalPath?: string, type?: string, jsonLd?: object|object[] }} props - one schema.org object, or an array of
 *   them (rendered as a single JSON-LD script containing a JSON array, which
 *   Google explicitly supports for multiple structured data items per page).
 */
export default function SEO({ title, description, image, noindex = false, noindexFollow = false, canonicalPath, type = 'website', jsonLd }) {
  useEffect(() => {
    const fullTitle = title || SITE_NAME;
    const origin = SITE_ORIGIN;
    // Explicit canonicalPath wins (slug URL even when reached via UUID);
    // query strings (filters/search) never enter the canonical.
    const canonicalUrl = `${origin}${normalizeCanonical(canonicalPath || window.location.pathname)}`;
    const resolvedImage = image
      ? (/^https?:\/\//.test(image) ? image : `${origin}/${String(image).replace(/^\/+/, '')}`)
      : `${origin}${DEFAULT_IMAGE}`;
    const headDescription = description ? metaDescription(description) : description;

    document.title = fullTitle;

    setMetaByAttr('name', 'description', headDescription);
    setMetaByAttr('name', 'robots', noindex ? 'noindex, nofollow' : noindexFollow ? 'noindex, follow' : 'index, follow');

    setMetaByAttr('property', 'og:title', fullTitle);
    setMetaByAttr('property', 'og:description', headDescription);
    setMetaByAttr('property', 'og:type', type);
    setMetaByAttr('property', 'og:url', canonicalUrl);
    setMetaByAttr('property', 'og:site_name', SITE_NAME);
    setMetaByAttr('property', 'og:image', resolvedImage);

    setMetaByAttr('name', 'twitter:card', 'summary_large_image');
    setMetaByAttr('name', 'twitter:title', fullTitle);
    setMetaByAttr('name', 'twitter:description', headDescription);
    setMetaByAttr('name', 'twitter:image', resolvedImage);

    setCanonical(canonicalUrl);
    setJsonLd(jsonLd);

    // Clean up page-specific structured data when this component unmounts
    // or the route changes away, so it doesn't leak onto a page that didn't
    // ask for it.
    return () => setJsonLd(null);
  }, [title, description, image, noindex, noindexFollow, canonicalPath, type, jsonLd]);

  return null;
}
