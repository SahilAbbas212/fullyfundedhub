const host = 'https://fullyfundedhub.com';
export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
}
export function documentHtml(
  shell,
  {
    path,
    title,
    description,
    heading = title,
    body = '',
    graph = null,
    article = false,
    image = null,
  },
) {
  const safeTitle = escapeHtml(title);
  const canonical = path ? host + path : '';
  const data = graph
    ? '<script id="page-jsonld" type="application/ld+json">' +
      JSON.stringify(graph).replace(/</g, '\\u003c') +
      '</script>'
    : '';
  const tags = path
    ? '<link rel="canonical" href="' + escapeHtml(canonical) + '" />'
    : '<meta name="robots" content="noindex, nofollow" />';
  const props = {
    description,
    'og:description': description,
    'twitter:description': description,
    'og:title': title,
    'twitter:title': title,
    'og:url': canonical,
    'og:type': article ? 'article' : 'website',
  };
  if (image && /^https:\/\//i.test(image))
    props['og:image'] = props['twitter:image'] = image;
  return shell
    .replace(
      /<title>.*?<\/title>/,
      () => '<title>' + safeTitle + '</title>' + tags + data,
    )
    .replace(
      /<meta (name|property)="([^"]+)" content="[^"]*"\s*\/>/g,
      (original, attr, key) =>
        Object.hasOwn(props, key)
          ? '<meta ' +
            attr +
            '="' +
            key +
            '" content="' +
            escapeHtml(props[key]) +
            '" />'
          : original,
    )
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root"><main><h1>' +
        escapeHtml(heading) +
        '</h1><p>' +
        escapeHtml(description) +
        '</p>' +
        body +
        '<nav aria-label="Site"><p><a href="/">Home</a> · <a href="/opportunities">Opportunities</a> · <a href="/guides">Guides</a> · <a href="/blog">Articles</a> · <a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/faq">FAQ</a></p>' +
        '<p><a href="/editorial-policy">Editorial policy</a> · <a href="/advertising">Advertising</a> · <a href="/privacy">Privacy policy</a> · <a href="/terms">Terms</a> · <a href="/disclaimer">Disclaimer</a> · <a href="/cookie-policy">Cookie policy</a></p></nav></main></div>',
    );
}

// Keep <title> within ~65 chars: drop the brand suffix first, then truncate
// at a word boundary. The full title still appears as the page H1.
export function seoTitle(title, suffix = ' — FullyFundedHub') {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  if ((clean + suffix).length <= 65) return clean + suffix;
  if (clean.length <= 65) return clean;
  const cut = clean.slice(0, 64);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 30 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}
