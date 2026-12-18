# Security Policy

> Security reporting and repository safeguards verified:
> 2026-08-24T21:28:26+03:00 (`Asia/Jerusalem`).

## Supported code

Security fixes target the current `main` branch and the latest published
release. Historical learning exercises remain visible for educational evidence,
but they are not maintained as production packages or deployed services unless
a specific project says otherwise.

## Report a vulnerability privately

Use GitHub's
[private vulnerability reporting](https://github.com/LiriothTeltanion/Fullstack2026/security/advisories/new)
channel. Do not disclose an active vulnerability, exploit, credential, private
course record, or personal data in a public issue or pull request.

A useful report includes:

- the affected path, component, or commit;
- clear reproduction steps using non-sensitive sample data;
- the observed and expected behavior;
- the likely impact and any known preconditions; and
- a proposed mitigation, when available.

If the private form is unavailable, open only a non-sensitive public issue
requesting a private contact path. Do not include exploit details.

## Credential handling

- Never commit real `.env` files, `config.js` secrets, API keys, tokens,
  passwords, cookies, private keys, or recovery codes.
- Rotate any credential that was previously committed. Removing the current
  line does not invalidate the credential or erase Git history.
- Browser JavaScript cannot keep a private API secret. Use fixtures for course
  exercises or a reviewed backend boundary for a real application.
- Store CI credentials in GitHub Actions Secrets only when required, and grant
  each workflow the minimum permissions it needs.
- Use obvious placeholders in `.env.example` and other example configuration.

## Repository safeguards

- Secret scanning and push protection are enabled.
- Dependabot security updates are enabled.
- Private vulnerability reporting is enabled.
- The default branch requires a pull request and the
  `Syntax, security, docs and tests` GitHub Actions check.
- GitHub Actions receives read-only repository contents permission from the
  tracked quality workflow.

## Dependency alerts in course exercises

> Counted from the Dependabot alert list on 2026-12-10T01:57:40+02:00
> (`Asia/Jerusalem`).

Dependabot reports 149 open alerts (18 high, 113 medium, 18 low). All of them
share the same profile:

- **Packages:** `vite` (144) and `esbuild` (5), the local development server
  and bundler of React exercises.
- **Scope:** development only. The published site is static: Netlify serves
  the repository root without a build step (`netlify.toml`), so neither package
  runs in production.
- **Where:** 18 exercise folders under `Week7NodejsAndReact`, `Week8React`,
  `Week12FinalProject` and `Week14MoreTopicsAndInterviews`.
- **Why they stay open:** none of those folders has a `package-lock.json`, so
  Dependabot cannot tell which version is installed and its security-update
  job stops with `dependency_file_not_supported`. That job is the failing
  `Dependabot` check on `main`; the repository quality checks are unaffected.

The advisories concern the development server (for example, serving files to
another device on the same network while `npm run dev` is running). Before
reopening one of these exercises, install a patched version first:

```bash
npm install --save-dev vite@latest
```

Closing the alerts for good means either committing a lockfile per exercise or
dismissing them in GitHub as development-only code that is not deployed. Both
are maintainer decisions and are intentionally not automated here.

These controls reduce risk but do not prove that every exercise, dependency, or
historical commit is vulnerability-free. No CodeQL result is claimed unless a
real analysis exists.
