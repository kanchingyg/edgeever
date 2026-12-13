# Flaregate dogfood — fg-lane2-edgeever

Pin: `9b204ae9cd57` (`github:kanchingyg/flaregate`)  
Target: `kanchingyg/edgeever` (Workers notes/SaaS monorepo; upstream context `tianma-if/edgeever`)  
Lane: `fg-lane2-edgeever` / branch `cursor/fg-lane2-edgeever-ae8a`

## Verdict: **PARTIAL**

## Suitability

**Suitable.** Not a pure library.

- Cloudflare Workers + `wrangler.toml` (D1, R2, Durable Objects, static assets)
- Hono API under `apps/api`
- Bun workspaces monorepo (web / desktop / mobile / extension)

## Init

- Preferred `npx -y --package=github:kanchingyg/flaregate#9b204ae9cd57 flaregate init …` **fails in-repo** with `EOVERRIDE` (`fast-xml-parser` override vs direct dep).
- Workaround: clone pin → `node dist/cli.js init --ref 9b204ae9cd57` (also runs `bun install`).
- After init, `bun run flaregate` works because Bun rewrites the script to `bun x -y --package=github:…` (raw `npx` still hits `EOVERRIDE`).
- Init added: `check` / `ship` / `verify` / `flaregate` scripts, `biome.json` (baseline), `.claude` Stop hook, AGENTS block, `.cache/` gitignore. Kept existing `typecheck` / `lint` (oxlint).

## Check: intentional type break → pass

1. `mark-green` on init commit `61d39ab`.
2. Tiny break in `apps/api/src/app-error.ts` (`const _flaregateDogfood: number = "broken"`).
3. `bun run check` **failed** and surfaced the break first:
   - `apps/api/src/app-error.ts(11,11): error TS2322: Type 'string' is not assignable to type 'number'.`
4. Revert → `bun run check` **green** (`infected 0`, ~1s).

Compact fail is weakened: the same `tsc` step also dumps many **pre-existing** errors from `packages/shared/.../flomo.ts` / `html.ts` (capped `+N lines`). Root `bun run typecheck` (`tsc -p tsconfig.json`) is green; Flaregate’s **per-package** `tsc` (e.g. `apps/web/tsconfig.json`) is not. A whitespace-only edit to `app-error.ts` still fails `check` on that noise (~160s, large infected cone from `AppError`).

## Ship (optional)

`bun run ship` **failed** (~277s). No secrets invented. Blockers observed:

| Step | Issue |
|------|--------|
| lint | Biome `useTemplate` (and more) at error; init baseline did not silence ship lint for this oxlint-first repo |
| tsc | Same per-package / shared note-import failures; also `apps/site` `baseUrl` deprecation under TS 7 |
| bun | Noisy full suite; D1 free-tier write limit probe noise |
| security | Many D1 prepare / module-mutable findings (incl. desktop/web client files) |
| dry-run | Needs `apps/web/dist` (`assets.directory` missing) |

## Friction / bugs for Flaregate

1. **`npx --package=github:…` broken under npm overrides**; `bun x` works — document or detect.
2. **Per-package tsc ≠ repo root typecheck** → false red on mature monorepos that gate on root `tsc`.
3. **Infected cone from central types** (`AppError`) → ~94 tests / multi-project tsc; check not “tiny” in practice.
4. **Biome bolted onto oxlint repo** → ship lint floods; baseline incomplete for `ship`.
5. **Security rules** fire on desktop/renderer module state and dynamic-but-bound SQL patterns.
6. **dry-run** assumes built web assets without building them first.
7. Init `bun x` / install can rewrite `bun.lock` beyond script/docs churn.

## Summary

| Item | Result |
|------|--------|
| Suitable | Yes (Workers / D1 / Hono SaaS) |
| Init | OK via cloned CLI; npx-in-repo FAIL |
| check fail → pass | OK for break+revert; real edits hit baseline tsc noise |
| ship | FAIL (lint/tsc/security/dry-run) |
| Verdict | **PARTIAL** |
