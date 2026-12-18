// Exercise the candidate Vercel handler before it owns the production URL.
import sitemap from '../api/sitemap.js';

export async function candidateSitemap() {
  const response = {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    end(xml) { this.xml = xml; },
  };
  await sitemap({ method: 'GET' }, response);
  if (response.code !== 200 || !response.xml) {
    throw new Error('Candidate sitemap unavailable');
  }
  return response.xml;
}
