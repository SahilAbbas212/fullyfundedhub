# Access review

The public client uses a publishable key. Signed-out published listings and details responded successfully. A successful published-only request cannot establish what other rows or columns an anonymous role can access.

## Evidence needed before release

Use an authorized read-only metadata export or [the metadata query](../scripts/review-access.sql). Only share redacted results. Review effective grants, RLS status, policy roles, permissive policy combinations, USING and WITH CHECK conditions. The following are requirements to verify, not statements of current production policy.

| Object | Required boundary |
| --- | --- |
| opportunities, blog_posts | Anonymous and student reads limited to published content. Staff-only edits. Exclude internal notes from public column access. |
| profiles | Restrict student access to permitted fields on their own profile. Students must not be able to grant themselves staff privileges. |
| saved_opportunities | Select and remove only the owner’s rows. Inserts must bind user_id to the authenticated identity. Verify uniqueness per student and opportunity. |
| contact_leads, newsletter_signups, submissions | Permit only intended form submissions. No public list access. Only authorized staff can read or moderate submissions. |

The client reads staff status from the profile. The client route guard is only a user-interface control. Server policies must enforce access independently. Use two test students and a separate staff fixture in a nonproduction environment to verify isolation. Check effective column privileges as well as table grants, plus any exposed views, functions and storage policies used by the application. No live write, cross-account check or permission change was performed.
