# Dependency security review

Reviewed on 18 December 2026 using `npm audit` for the root and backend
dependencies, including development dependencies. Advisory severity describes
the reported package vulnerability, not proof that this application is
exploitable.

## Findings and remediation

The following high and critical findings were addressed in the accompanying
dependency changes:

| Severity | Package | Advisory | Remediation |
| --- | --- | --- | --- |
| Critical | Vite | [Development-server remote code execution](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) | Updated to 8.4.4. |
| Critical | proxy-addr | [IPv4-mapped IPv6 trust subnet spoofing](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) | Updated to 2.0.8 via the lockfile. |
| High | jws | [Incorrect HMAC signature verification](https://github.com/advisories/GHSA-869p-cjfg-cm3x) | Updated to 3.2.3 via the lockfile. |
| High | axios | [SSRF and other advisories](https://github.com/advisories/GHSA-3p68-rc4w-qgx5) | Updated the backend transitive dependency to 1.22.0. |
| High | express-rate-limit | [IPv4-mapped IPv6 rate-limit bypass](https://github.com/advisories/GHSA-46wh-pxpv-q5gq) | Updated to 8.7.6. |
| High | deepmerge-ts | [Stack exhaustion on recursive objects](https://github.com/advisories/GHSA-ggr8-5vv4-36mx) | Overrode Prisma's dependency to 8.0.2. |
| High | effect | [Regular-expression denial of service](https://github.com/advisories/GHSA-7589-6fvf-x4pw) | Overrode Prisma's dependency to 3.22.6. |

Other fixable backend transitive advisories were addressed through compatible
lockfile updates. The Prisma CLI and client are both on 6.19.3. The
`deepmerge-ts` override crosses a major version and should be revisited when
Prisma provides compatible patched dependencies.

## Remaining advisory

The backend audit reports three moderate entries for one dependency chain:
`ts-node-dev` → `rimraf` → `glob`. The
[glob advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) concerns an
absolute ignore-pattern bypass, and npm reports no compatible fix for this
chain. It is development tooling; the production-only backend audit reports no
vulnerabilities.

## Unused dependencies removed

- Root: `express`, `mailtrap`, `howler`, `@types/howler`, `@types/cors`,
  `@types/express`, `@types/jsonwebtoken`, and the Font Awesome brands and
  regular icon packages.
- Backend: `nodemon`, `tsconfig-paths`, and the redundant `@types/bcryptjs`.
  The backend development script uses `ts-node-dev`, not `nodemon`.

## Validation

- Root audit: zero findings.
- Backend audit: zero high or critical findings; three moderate entries remain
  as described above. Production-only audit: zero findings.
- Frontend TypeScript build check and Vite production bundling passed.
- Backend TypeScript build, Prisma generation, schema validation and migration
  status check passed.
- A Prisma database read and public patterns endpoint smoke test passed.
