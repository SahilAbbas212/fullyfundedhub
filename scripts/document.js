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
        '<p><a href="/">Home</a> · <a href="/opportunities">Opportunities</a> · <a href="/guides">Guides</a> · <a href="/blog">Articles</a></p></main></div>',
    );
}
