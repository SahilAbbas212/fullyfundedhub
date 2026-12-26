# Coordinated editorial schedule (review)
 
Wednesday and Saturday at 04:00 UTC (09:00 PKT): the existing full editorial scan must successfully deliver the current run to the queue before the restricted verification worker executes. A missing or stale scan stops publishing. The workflow uses the original two credentials, admin switch, reviewed source policies, per-slot cap and rolling 24-hour cap.

Other days at 05:25 UTC: a bounded read-only source-free deadline count runs against the public catalog. Results are in the Actions summary; this lightweight job intentionally does not create queue entries or modify listings. The full scan still records detailed deadline findings twice weekly. Dates requiring immediate attention may therefore need manual review in Listings between full scans.

The current provider coverage and two-publication maximum are unchanged. No promise of two new scholarships per run is made. No extra paid service is required. Full source scans drop from seven to two per week. Actual usage savings and free-tier quotas still need monitoring.

## Activation (not authorized by this file)
1. Review the PR and isolated CI results. Confirm production's current function definition and both schedules.
2. Pause VERIFICATION_PUBLISH and the admin publication switch; wait for active runs to finish.
3. Run only verification/schedule-v2.sql as database owner, not the original migration. This changes only the existing private schedule function, preserving controls, credentials, history and all catalog data.
4. Merge the PR, verify the new schedules and the deployed admin controls. Restore the publishing switch and variable only after checks are successful. Observe the first actual scheduled execution. GitHub schedules may be late.
5. Rollback: disable publishing and restore the old workflows, worker and UI, and change the slot_at day predicate back to =6 in a reviewed transaction; preserve audit rows. Do not delete data or restore old permissions.

Manual editorial runs remain available but cannot call publishing. A failed scan must not trigger the verifier. The reusable workflow is not separately scheduled. No direct publication from review branches.
