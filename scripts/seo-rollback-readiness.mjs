// Build a rollback checklist without changing any Git refs or deployments.
export function buildSeoRollbackChecklist(plan, { deploymentUrl, deployedCommit } = {}) {
  if (!plan || !/^[a-f0-9]{40}$/i.test(plan.baseCommit || '') || !Array.isArray(plan.steps)) throw new Error('Valid pinned execution plan required');
  if (!/^[a-f0-9]{40}$/i.test(deployedCommit || '')) throw new Error('Deployed commit SHA required');
  const target = new URL(deploymentUrl);
  if (target.protocol !== 'https:' || !target.hostname.endsWith('.vercel.app') && target.hostname !== 'fullyfundedhub.com') throw new Error('Untrusted deployment URL');
  return {
    priorCommit: plan.baseCommit,
    deployedCommit,
    deploymentUrl: target.href,
    expectedAffectedPages: plan.steps.map(step => step.url),
    verification: ['Confirm production deployment commit', 'Run post-fix live verification', 'Check HTTP status, canonical and indexability on affected pages'],
    onFailure: ['Stop further promotions', 'Review logs and compare deployed diff', 'Use Vercel deployment rollback or Git revert with owner approval', 'Verify restored pages and document incident'],
    rollbackExecuted: false,
    note: 'Checklist only: no rollback or deployment was performed.',
  };
}
