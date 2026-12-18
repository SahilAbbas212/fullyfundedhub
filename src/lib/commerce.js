export function adSetup(env) {
  const publisher = env.VITE_ADSENSE_PUBLISHER;
  const slot = env.VITE_ADSENSE_SLOT;
  if (
    env.VITE_ADS_APPROVED !== 'true' ||
    !/^ca-pub-\d{16}$/.test(publisher) ||
    !/^\d{10}$/.test(slot)
  )
    return null;
  return { publisher, slot };
}
export function pageGroup(path) {
  if (/^\/guides(?:\/[a-z-]+)?$/.test(path)) return 'guides';
  if (/^\/blog\/[a-f0-9-]{36}$/i.test(path)) return 'article';
  if (/^\/opportunities\/[a-f0-9-]{36}$/i.test(path)) return 'listing';
  return (
    { '/': 'home', '/blog': 'blog', '/opportunities': 'directory' }[path] ||
    null
  );
}
