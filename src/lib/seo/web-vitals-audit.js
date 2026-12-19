const thresholds = {
  lcp: { good: 2500, poor: 4000, label: 'Largest Contentful Paint', advice: 'Optimize the largest visible image, server response and render-blocking resources.' },
  inp: { good: 200, poor: 500, label: 'Interaction to Next Paint', advice: 'Reduce long JavaScript tasks and expensive interaction handlers.' },
  cls: { good: 0.1, poor: 0.25, label: 'Cumulative Layout Shift', advice: 'Reserve space for images, ads and asynchronously loaded content.' },
};
export function assessWebVitals(values = {}) {
  const findings = [];
  const metrics = [];
  for (const [key, rule] of Object.entries(thresholds)) {
    const raw = values[key];
    if (raw === '' || raw === null || raw === undefined) continue;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) throw new Error('Metrics must be non-negative numbers');
    const status = value <= rule.good ? 'good' : value > rule.poor ? 'poor' : 'needs improvement';
    metrics.push({ key, label: rule.label, value, status });
    if (status !== 'good') findings.push({
      type: 'Web Vitals', code: key + '_performance', severity: status === 'poor' ? 'high' : 'medium',
      page: 'Mobile performance', url: '/', message: rule.label + ' needs improvement',
      recommendation: rule.advice + ' Validate changes with field data from PageSpeed Insights or Search Console.',
    });
  }
  return { metrics, findings };
}
