// Review-only checks; duplicate titles are candidates for human review, not automatic edits.
export function auditSeoMetadata(results) {
  const titleGroups = new Map();
  for (const page of results) {
    if (page.status !== 200) continue;
    if (!page.description) page.findings.push('missing_description');
    if (page.canonical) {
      try {
        const actual = new URL(page.canonical, page.url);
        const expected = new URL(page.url);
        if (actual.href !== expected.href) page.findings.push('canonical_mismatch_review');
      } catch { page.findings.push('invalid_canonical'); }
    }
    const title = page.title?.replace(/\\s+/g, ' ').trim().toLowerCase();
    if (title) titleGroups.set(title, [...(titleGroups.get(title) || []), page]);
  }
  for (const group of titleGroups.values()) if (group.length > 1) for (const page of group) page.findings.push('duplicate_title_review');
  return results;
}
