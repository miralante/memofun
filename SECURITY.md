# Security policy

Memofun is a static site that runs entirely in the browser. It has
no backend, no database, no accounts, no telemetry and no runtime calls to
third parties, so its attack surface is essentially the browser sandbox on
its own origin.

Memofun's static site ships **no third-party library at all** (not even from a CDN), and the codebase contains **no integration with any external API** — not even an AI one. The `scripts/` utilities (Node.js, zero npm packages) run locally, outside the site, make no network calls, and expose no service.

## Supported versions

Only the latest version deployed from the `main` branch is
supported. Older versions are not patched.

Installed PWAs pick up a change only when the service worker `VERSION` in
`sw.js` is bumped, so every security fix comes with that bump.

## Reporting a vulnerability

Report it privately through
[GitHub Security Advisories](https://github.com/miralante/memofun/security/advisories/new).
If you cannot use it, email `hello@apptonomia.uk`.

Please include:

- A description and steps to reproduce.
- The impact you observed or expect.
- The affected commit SHA or tag.

Do not open a public issue or publish proof-of-concept code before the
report has been handled.

## Response

This is a low-maintenance project, so we do not commit to fixed response or
fix times. We review reports as we can, fix confirmed issues as soon as
feasible, and keep the reporter informed when there is news.

## Out of scope

- Vulnerabilities in the user's browser or operating system: report them to
  the vendor.
- Vulnerabilities in the Cloudflare platform: report them to Cloudflare.
- Self-XSS: a user pasting malicious code into their own browser console.
