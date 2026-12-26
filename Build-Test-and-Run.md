---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "33298a7e571b71ac8760422f6a42380b6c00b68f"
compiled_at: "2026-12-26T07:44:07.417Z"
kind: "build_test_run"
claim_status: "grounded"
confidence: "high"
source_paths: [".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml","package.json","test/fixtures/compiler-e2e/basic-node-service/repo/package.json","test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json"]
page_state: "generated"
---
# Build, Test, and Run

## Detected package manifests

- [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json)
- [test/fixtures/compiler-e2e/basic-node-service/repo/package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/basic-node-service/repo/package.json)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json)

## Detected CI files

- [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml)
- [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml)
- [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml)
- [.github/workflows/npm-publish.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/npm-publish.yml)
- [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml)
- [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml)

## Package scripts

- Package manifests with scripts: 3
- Scripts detected: 28

| Manifest | Package | Script | Command |
| --- | --- | --- | --- |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L42) | `@mfittko/repo-wiki` | `build` | `tsc --project tsconfig.json` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L59) | `@mfittko/repo-wiki` | `changelog:ensure` | `node ./scripts/update-changelog.mjs ensure` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L60) | `@mfittko/repo-wiki` | `changelog:release` | `node ./scripts/update-changelog.mjs release` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L61) | `@mfittko/repo-wiki` | `changelog:update` | `node ./scripts/update-changelog.mjs update` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L46) | `@mfittko/repo-wiki` | `check` | `npm run build && npm run test:compiled` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L38) | `@mfittko/repo-wiki` | `clean` | `rm -rf dist .tsbuildinfo` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L51) | `@mfittko/repo-wiki` | `compile:local` | `npm run build --silent && node ./dist/bin/repo-wiki.js compile --scan .llmwiki/run --plan .llmwiki/bootstrap-plan.json --wiki .llmwiki/wiki` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L45) | `@mfittko/repo-wiki` | `coverage` | `npm run build && npm run coverage:compiled` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L44) | `@mfittko/repo-wiki` | `coverage:compiled` | `c8 --include=dist/src/**/*.js --reporter=text --check-coverage --lines 95 node ./dist/test/run-compiled-tests.js` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L53) | `@mfittko/repo-wiki` | `kb:bootstrap` | `npm run build --silent && node ./dist/bin/repo-wiki.js run --mode bootstrap --repo . --scan .llmwiki/run --plan .llmwiki/bootstrap-plan.json --wiki .llmwiki/wiki` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L54) | `@mfittko/repo-wiki` | `kb:incremental` | `npm run build --silent && node ./dist/bin/repo-wiki.js run --mode incremental --repo . --scan .llmwiki/run --plan .llmwiki/incremental-plan.json --wiki .llmwiki/wiki` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L55) | `@mfittko/repo-wiki` | `kb:publish` | `npm run build --silent && node ./dist/bin/repo-wiki.js publish --wiki .llmwiki/wiki` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L40) | `@mfittko/repo-wiki` | `lint:code` | `tsc --project tsconfig.json --noEmit` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L58) | `@mfittko/repo-wiki` | `lint:docs` | `npm run build --silent && node ./dist/bin/repo-wiki.js lint-docs --repo . --scan .llmwiki/run` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L52) | `@mfittko/repo-wiki` | `lint:local` | `npm run build --silent && node ./dist/bin/repo-wiki.js lint --wiki .llmwiki/wiki --scan .llmwiki/run` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L57) | `@mfittko/repo-wiki` | `pack:check` | `npm run build --silent && npm pack --dry-run` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L50) | `@mfittko/repo-wiki` | `plan:bootstrap` | `npm run build --silent && node ./dist/bin/repo-wiki.js plan --scan .llmwiki/run --out .llmwiki/bootstrap-plan.json` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L39) | `@mfittko/repo-wiki` | `prepare` | `npm run build` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L48) | `@mfittko/repo-wiki` | `repo-wiki` | `npm run build --silent && node ./dist/bin/repo-wiki.js` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L49) | `@mfittko/repo-wiki` | `scan:bootstrap` | `npm run build --silent && node ./dist/bin/repo-wiki.js scan --mode bootstrap --repo . --out .llmwiki/run` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L56) | `@mfittko/repo-wiki` | `self:wiki` | `npm run kb:bootstrap` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L41) | `@mfittko/repo-wiki` | `smoke:consumer` | `set -eu; tmp_dir=$(mktemp -d); trap 'rm -rf "$tmp_dir"' EXIT; pack_out=$(npm pack --pack-destination "$tmp_dir"); tarball=$(printf '%s\n' "$pack_out" \| tail -n 1); tarball_path="$tmp_dir/$tarball"; if [ ! -f "$tarball_path" ]; then echo 'No tarball produced' >&2; exit 1; fi; consumer_dir="$tmp_dir/consumer"; mkdir -p "$consumer_dir"; cd "$consumer_dir"; npm init -y >/dev/null; npm install --no-audit --no-fund "$tarball_path" >/dev/null; npx --no-install repo-wiki --version >/dev/null` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L47) | `@mfittko/repo-wiki` | `test` | `npm run check` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L43) | `@mfittko/repo-wiki` | `test:compiled` | `node ./dist/test/run-compiled-tests.js` |
| [package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/package.json#L62) | `@mfittko/repo-wiki` | `verify` | `npm test` |
| [test/fixtures/compiler-e2e/basic-node-service/repo/package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/basic-node-service/repo/package.json#L5) | `basic-node-service-fixture` | `build` | `node ./infra/deploy.js` |
| [test/fixtures/compiler-e2e/basic-node-service/repo/package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/basic-node-service/repo/package.json#L6) | `basic-node-service-fixture` | `test` | `node --test` |
| [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json#L5) | `docs-only-fixture` | `test` | `echo docs` |

## CI workflow commands

- Commands detected: 49

| Source | Command |
| --- | --- |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L36) | `echo "No changelog update needed` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L37) | `exit 0` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L39) | `git config user.name "github-actions[bot]` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L40) | `git config user.email "41898282+github-actions[bot]@users.noreply.github.com` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L41) | `git add CHANGELOG.md` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L42) | `git commit -m "Update changelog for PR #$PR_NUMBER` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml#L43) | `git push origin HEAD:main` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L39) | `version="$INPUT_VERSION` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L40) | `date="$INPUT_DATE` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L42) | `version="${RELEASE_TAG#v}` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L43) | `date="$(date -u +%F)` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L46) | `date="$(date -u +%F)` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L48) | `echo "version=$version" >> "$GITHUB_OUTPUT` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L49) | `echo "date=$date" >> "$GITHUB_OUTPUT` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L55) | `node ./scripts/update-changelog.mjs release --version "$VERSION" --date "$RELEASE_DATE` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L62) | `echo "No changelog rotation needed` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L63) | `exit 0` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L65) | `git config user.name "github-actions[bot]` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L66) | `git config user.email "41898282+github-actions[bot]@users.noreply.github.com` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L67) | `git add CHANGELOG.md` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L68) | `git commit -m "Rotate changelog for release $VERSION` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml#L69) | `git push origin HEAD:main` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L21) | `npm ci` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L24) | `npm run lint:code` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L35) | `npm run check` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L37) | `npm run coverage` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L39) | `npm run pack:check` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L41) | `npm run smoke:consumer` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L43) | `npm audit --omit=dev --audit-level=high` |
| [.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/ci.yml#L53) | `npm ci` |
| [.github/workflows/npm-publish.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/npm-publish.yml#L22) | `npm ci` |
| [.github/workflows/npm-publish.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/npm-publish.yml#L25) | `npm run check` |
| [.github/workflows/npm-publish.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/npm-publish.yml#L28) | `npm pack --dry-run` |
| [.github/workflows/npm-publish.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/npm-publish.yml#L31) | `npm publish --provenance --access public` |
| [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml#L30) | `npm ci` |
| [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml#L39-L43) | `node ./dist/bin/repo-wiki.js run --mode bootstrap --repo . --scan .llmwiki/run --plan .llmwiki/bootstrap-plan.json --wiki .llmwiki/wiki` |
| [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml#L50) | `node scripts/attach-review-context.mjs --pr "$PR_NUMBER" --repo . --format both` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L46) | `npm ci` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L49) | `npm run build` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L54) | `node ./dist/bin/repo-wiki.js scan --mode "$MODE" --repo . --out .llmwiki/run` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L57) | `node ./dist/bin/repo-wiki.js plan --scan .llmwiki/run --out .llmwiki/plan.json` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L77) | `node ./dist/bin/repo-wiki.js compile --scan .llmwiki/run --plan .llmwiki/plan.json --wiki .llmwiki/wiki` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L80) | `node ./dist/bin/repo-wiki.js lint --wiki .llmwiki/wiki --scan .llmwiki/run` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L102) | `npm ci` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L103) | `npm run build` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L113) | `node ./dist/bin/repo-wiki.js publish --target github-wiki --wiki .llmwiki/wiki` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L130) | `npm ci` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L131) | `npm run build` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml#L142) | `node ./dist/bin/repo-wiki.js publish --target github-pages --wiki .llmwiki/wiki --branch gh-pages --pages-path "$PAGES_PATH` |

## Manual verification guidance

Treat extracted scripts as a starting point. Verify the canonical build, test, and run paths against CI workflows, container entrypoints, and deployment configs when they exist.
