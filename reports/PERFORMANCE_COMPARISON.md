# Performance Comparison (synthetic/local, not field data)
| Metric | Before | After | Method |
|---|---|---|---|
| CSS bundle | 104,908 bytes | 65,282 bytes (-37.8%) | production build output, phase 4 |
| Trust page initial-HTML words (/about) | 25 | 274 | production fetch vs branch build |
| /privacy | 27 | 511 | same |
| /faq | 26 | 269 | same |
| /terms | 29 | 348 | same |
| /contact | 23 | 161 | same |
| /guides/without-ielts | 404 | 451 words | same |
Lighthouse/Core Web Vitals field data: not measured (offline; preview SSO-protected). No scores claimed. Measure on preview/production after merge approval.
