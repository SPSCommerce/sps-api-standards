# Patching guidelines

## Build and test commands

Run commands from `rulesets/` unless stated otherwise. Do not fetch dependencies or publish releases to validate a documentation change. This checkout has no installed test dependencies or `pnpm` executable. Statuses below describe this checkout, not CI.

| Command | Source | Status and result |
| --- | --- | --- |
| `pnpm install --frozen-lockfile` | `.github/workflows/release.yml` (CI, `rulesets/`) | read from repository (not run) — dependency download is not an offline check. |
| `pnpm test` | `CONTRIBUTING.md`, `rulesets/package.json`, `.github/workflows/release.yml` | not found — attempted in `rulesets/`; `pnpm` is unavailable, so tests did not run. |
| `pnpm exec jest -t sps-hosts-https-only` | `CONTRIBUTING.md` | not found — `pnpm` is unavailable; targeted tests did not run. |
| `spectral lint test/root.openapi.yml --ruleset src/url-structure.ruleset.yml` | `CONTRIBUTING.md` | not found — the Spectral CLI is unavailable; lint did not run. |
| `yq eval-all '. as $item ireduce ({}; . *+ $item)' rulesets/src/*.ruleset.yml >> sps-api-standards.spectral.yml` | `.github/workflows/release.yml` (CI, repository root) | read from repository (not run) — this is the CI merge after removal of the existing generated file, not a safe standalone check. |

`rulesets/package.json` defines a test script, but no build, lint or type-check script. The workflow merges YAML to build the published ruleset; there is no separate local build command in the package (`rulesets/package.json`, `.github/workflows/release.yml`). `CONTRIBUTING.md` documents Node 22.13 minimum; CI uses Node 24 (`.github/workflows/release.yml`).

## Baseline and benign control

A clean CI validation runs the Jest tests and merges the source rulesets without errors (`.github/workflows/release.yml`). The local test baseline is **UNKNOWN** because dependencies and `pnpm` are unavailable. As a benign control, keep `https://api.test.com` accepted by `sps-hosts-https-only` and `http://localhost:4000` accepted for local testing (`rulesets/test/url-structure/sps-hosts-https-only.test.js`). Also preserve the root fixture's lack of error and warning diagnostics (`rulesets/test/root.test.js`).

## Reproducing and fixing a rule bug

Use a small OpenAPI YAML input in the affected rule's `rulesets/test/<category>/sps-*.test.js`. Feed it to `SpectralTestHarness` and assert the specific rule's diagnostic and severity, or its absence. Show a failing case before the fix and a benign passing case afterward (`rulesets/test/harness/spectral-test-harness.js`, `CONTRIBUTING.md`). For a documentation or site-setting issue, identify the exact Markdown or `_config.yml` value and the expected safe value; whether a remote Pages build actually consumed it is **UNKNOWN**. Do not treat a lint pass as proof of runtime authorization.

Change only the affected source rule, test and matching standards text, or the affected site configuration. Follow the existing YAML and Jest style. Put positive and negative tests beside the existing rule tests, as required by `CONTRIBUTING.md`. Avoid unrelated refactors. The merged root ruleset is a release artifact built from `rulesets/src/*.ruleset.yml` (`README.md`, `.github/workflows/release.yml`); coordinate changes to its published behavior with maintainers.

## Preserve contracts and performance

Keep rule identifiers, diagnostic severity, OpenAPI format scope and documented exceptions unless the fix explicitly changes them. Changes to these can affect consumers of the versioned and `main` ruleset (`README.md`, `rulesets/src/`). Preserve the `/_webhooks/` contract exception and the documented localhost testing exception unless the bug requires a narrow correction (`standards/webhooks.md`, `rulesets/src/root.ruleset.yml`, `rulesets/src/url-structure.ruleset.yml`). Avoid broad regular expressions that slow Spectral: `rulesets/src/url-structure.ruleset.yml` notes a path regex disabled for performance. Measured performance limits are **UNKNOWN**.

## Reviewer evidence and approval

Show the affected file and rule, minimal reproducer or configuration read, failing and passing diagnostics when runnable, benign control, commands and exact results, and any changes to standards or merged output. Explain compatibility and performance impact. `CONTRIBUTING.md` asks for positive and negative tests and maintainer review; `.github/CODEOWNERS` identifies default owners. Changes to authentication, authorization, data stores, deployment, or secret handling require owning-team review. Do not include or request any real secret, token value, or credential in an issue, fixture, log or pull request.
