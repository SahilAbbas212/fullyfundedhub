export default function measure(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (process.env.MEASUREMENT_ENABLED !== 'true') return res.status(404).end();
  if (
    req.method !== 'POST' ||
    req.headers.origin !== 'https://fullyfundedhub.com' ||
    req.headers.dnt === '1' ||
    req.headers['sec-gpc'] === '1'
  )
    return res.status(403).end();
  const group = req.body;
  if (
    !['home', 'blog', 'article', 'guides', 'directory', 'listing'].includes(
      group,
    )
  )
    return res.status(400).end();
  console.info('ffh_view', group);
  return res.status(204).end();
}
