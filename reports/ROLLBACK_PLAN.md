# Rollback Plan
- Code: revert the merge commit on main; Vercel redeploys previous production build (rollback candidate retained).
- Slug: code is inert until additive column applied; UUID URLs keep working. After slug URLs are public, keep the column, stop linking slugs, keep UUID->slug 301s until Search Console shows migration complete.
- Headers/CSP report-only: remove vercel.json header block if issues.
- No production data was modified by this branch, so no data rollback is needed pre-migration. Post-migration: restore from pre-migration backup only with approval.
