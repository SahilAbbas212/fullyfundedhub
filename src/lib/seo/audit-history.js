const STORAGE_KEY = 'fullyfundedhub:seo-audit-history:v1';
export function summarizeAudit({ queue = [], pagesScanned = 0, articles = 0, technicalChecked = false, date = new Date().toISOString() } = {}) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const item of queue) if (Object.hasOwn(counts, item.severity)) counts[item.severity] += 1;
  return { date, pagesScanned, articles, technicalChecked, total: queue.length, ...counts };
}
export function readAuditHistory(storage) {
  try {
    const value = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter(x => x && typeof x.date === 'string' && Number.isFinite(x.total)).slice(0, 20) : [];
  } catch { return []; }
}
export function saveAuditSnapshot(storage, snapshot) {
  const history = [snapshot, ...readAuditHistory(storage)].slice(0, 20);
  storage.setItem(STORAGE_KEY, JSON.stringify(history));
  return history;
}
export function compareAuditSnapshots(current, previous) {
  if (!previous) return null;
  return { total: current.total - previous.total, critical: current.critical - previous.critical, high: current.high - previous.high, pagesScanned: current.pagesScanned - previous.pagesScanned };
}
