# Threat model (draft for owning-team review)

## Scope and location

This repository publishes REST API design standards and a Spectral ruleset for OpenAPI 3.x contracts. Engineers read the standards on the public documentation site or consume the merged ruleset from a release or the root of `main` (`README.md`, `CONTRIBUTING.md`). The ruleset runs in a consumer's linting process; this repository does not implement the APIs it describes (`README.md`, `rulesets/src/.spectral.yml`). A push to `main` runs validation and release steps; pull requests run validation (`.github/workflows/release.yml`).

## Entry points and controlled inputs

| Entry point | Input and use |
| --- | --- |
| Public documentation and merged ruleset (`README.md`, `_config.yml`, `sps-api-standards.spectral.yml`) | Readers and lint consumers load published Markdown and YAML. Repository contributors can change these files through pull requests. The site selects a remote theme in `_config.yml`. |
| Spectral CLI (`README.md`, `CONTRIBUTING.md`) | A consumer supplies an OpenAPI document and ruleset to `spectral lint`. Server URLs, security schemes, security requirements, paths, operations, headers and webhook definitions in that document are checked by `rulesets/src/*.ruleset.yml`, assembled through `rulesets/src/.spectral.yml`. This is contract linting, not request authentication. |
| Jest test harness (`rulesets/test/harness/spectral-test-harness.js`, `rulesets/test/**/*.test.js`) | Tests supply inline YAML or `rulesets/test/root.openapi.yml` to the Spectral parser and assert rule diagnostics. |
| Push to `main` and pull request targeting `main` (`.github/workflows/release.yml`) | Proposed repository changes trigger dependency install, tests and ruleset merge. On `main`, the workflow also bundles documentation, publishes a release and invokes the Azure pipeline. `.github/.dependabot.yml` proposes weekly dependency updates. |

There is no implemented HTTP route, webhook receiver, queue consumer or scheduled application job in this repository. Webhook URLs in `standards/webhooks.md` are examples, not handlers. The only scheduled configuration found is the weekly dependency-update schedule in `.github/.dependabot.yml`.

## Trust boundaries and decisions

- External contributors can propose changes, but maintainers merge them; `.github/CODEOWNERS` assigns default review to `@SPSCommerce/dpe`. `CONTRIBUTING.md` requires renewed review of external contributions and scrutiny of `.github` changes. Repository-host enforcement of these rules is **UNKNOWN**.
- `.github/workflows/release.yml` processes contributed files on pull requests. Only the `main` release job uses named release credentials and invokes publishing. Which other protections gate that job is **UNKNOWN**.
- `_config.yml` names a remote theme. The assessment reports that a Pages build may consume third-party theme content; whether and when that dependency changes is **UNKNOWN**.
- `standards/authentication.md` requires API authentication, token validation and 401/403 decisions in consuming services. `rulesets/src/authentication.ruleset.yml` and `rulesets/src/request-response.ruleset.yml` check *specifications*, not service requests. `standards/webhooks.md` calls for a unique webhook secret or token; `rulesets/src/webhooks.ruleset.yml` checks only contract shape and internal marking. Actual enforcement by downstream services is **UNKNOWN**.

## Assets

- Public standards, site content, merged ruleset and release artifacts (`README.md`, `standards/`, `sps-api-standards.spectral.yml`, `.github/workflows/release.yml`). Incorrect rules can mislead API designers.
- API contract inputs and test fixtures (`rulesets/test/`, `rulesets/src/`). Consumers' live data is outside this repository.
- Release credentials by name only: `GH_TOKEN`, `GITHUB_TOKEN` (both mapped from `GH_TOKEN`), and `AZURE_DEVOPS_TOKEN` (`.github/workflows/release.yml`). The release workflow publishes with these; maintainers are identified in `.github/CODEOWNERS`.
- Tokens, API keys and webhook secrets in downstream API designs (`standards/authentication.md`, `standards/webhooks.md`). No actual secret value is required for this repository's tests.

## Assessment-reported weaknesses

These items come from an assessment and have not all been confirmed live. A passing lint result is not proof that a deployed API is safe.

- **Medium — Public governance and tooling details.** Assessment reference: this repository's issue 22 (not a tracked file); the assessment reports public issue text exposing internal process details. Current issue visibility and content are **UNKNOWN**.
- **Low — Moving third-party Pages theme.** `_config.yml`: `remote_theme` has no pinned ref, creating a potential dependency on changing theme code at site-build time.
- **Informational — HTTP Basic lint gap.** `rulesets/src/authentication.ruleset.yml` (`sps-no-http-basic`): the lowercase `basic` match misses case variants; the assessment also flags Swagger 2 and URL credential patterns outside this check.
- **Informational — HTTPS/domain lint gaps.** `rulesets/src/url-structure.ruleset.yml` (`sps-hosts-https-only`, `sps-hosts-spscommerce-domain`): a `localhost` prefix can match another host, the domain match is not anchored, and the HTTPS check targets OpenAPI 3 only.
- **Informational — Empty security requirement passes.** `rulesets/src/request-response.ruleset.yml` (`sps-authorization-missing`): a nonempty array can contain `{}`; operation overrides and webhook signing are not checked by that rule.

## Out of scope and assumptions

- Runtime APIs and webhook producers/consumers are outside this repository (`README.md`, `standards/webhooks.md`). Their deployments, authorization decisions, signing implementations and exposure are **UNKNOWN**.
- The assessment lists no attack paths. Exploitability of the reported lint gaps in a consuming service is **UNKNOWN**.
- Pages build settings, current third-party theme contents and issue 22's present state are **UNKNOWN** beyond the repository configuration and assessment report.
