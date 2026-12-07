# Review

## Security (pre-push)

2026-12-07, first push (initial commit):
betterleaks: `dir` scan of the working tree before the first commit, rc=0, no leaks (~123 KB); the pre-push hook scans the commit again.
vibe-security: references read: secrets-and-env, deployment. Skipped (not used): database, auth, payments, mobile, AI, rate-limiting servers, data-access.
Findings: none Critical/High/Medium.
- Low, accepted by design: the locked letter files are public, so anyone can guess answers offline. Mitigated by PBKDF2-SHA256 at 600k iterations and the writer-page hint asking for an answer a stranger couldn't guess or look up (`site/write.html`).
- Low, accepted by design: "don't open until" is enforced in the page, not by encryption. The writer page says so.
- Low: GitHub Pages cannot set response headers, so the CSP is a `<meta>` tag (no `frame-ancestors`). Impact is limited: a page that frames the letter still needs the answer to read it.
security-audit: NOT RUN (guidance mode only on request; the candidates above were judged with its boundary-and-result rule: none crosses a boundary to a result).

2026-12-07, one-tap sending (GitHub key in the writing page):
betterleaks: dir scan of site/ and tests/ before commit, rc=0 (the test's fake key "github_pat_TESTKEY_not_real" is not secret-shaped enough to trip it; it is not a real key).
vibe-security: references read: secrets-and-env, deployment. Findings: none Critical/High.
- Medium, accepted by the user's choice of one-tap sending: the key is kept in the writer's browser storage (localStorage). Anyone with the unlocked device, or script running on the page, could use it to add files to the repo. Mitigations: fine-grained key limited to this one repo and to Contents only; the page's CSP allows scripts only from the site itself and network requests only to the site and api.github.com, so the key cannot be sent elsewhere; letter content is rendered with textContent only (no HTML sinks: grep for innerHTML/eval/new Function finds none); "Forget key" removes it; the key is never shown back in the field.
- Low: the key is checked against GitHub before it is saved, so a typo or wrong-scope key is not stored.
