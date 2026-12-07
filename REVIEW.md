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
