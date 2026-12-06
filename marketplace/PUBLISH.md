# Publish to the DSH plugin market

Two external accounts are needed: **GitHub** (repository + the awesome-dsh-plugin PR) and **npm** (the package). This workspace has neither login, so the commands below are for your terminal. Everything else is already prepared.

## 0. What is already done

- Package: `dsh-prompt-launchpad@0.1.0`, 19 files, ~41 KB, `pnpm pack` verified.
- `dsh.bundle.patch` and `dsh.client` are declared; `icon.svg`, `docs/preview.svg`, `docs/DETAIL.md`, zh/en locale metadata, bilingual README, LICENSE, CHANGELOG, 27 tests.
- Marketplace copy: [LISTING.md](LISTING.md) / [LISTING.zh.md](LISTING.zh.md).
- Registry entry: [awesome-dsh-plugin.yml](awesome-dsh-plugin.yml).
- PR body: [PR_BODY.md](PR_BODY.md).

## 1. Create the GitHub repository

Create a **public** repo named `dsh-prompt-launchpad` under your account, without a README (the local repo already has one).

Web UI: <https://github.com/new> → name `dsh-prompt-launchpad` → Public → Create.

Then push:

```sh
cd C:\Users\xlk\Documents\deepseek-harness\default-workspace\ai-launchpad
git remote add origin https://github.com/<github-owner>/dsh-prompt-launchpad.git
git push -u origin main
```

Or with GitHub CLI installed:

```sh
gh repo create <github-owner>/dsh-prompt-launchpad --public --source=. --remote=origin --push
```

## 2. Add the `dsh-plugin` topic

GitHub repo → **About** (gear) → **Topics** → add `dsh-plugin` → Save.

This is an independent discovery channel; the curated list also requires it.

## 3. Add repository metadata to `package.json`

After the repo exists, add these next to `author`:

```json
"repository": {
  "type": "git",
  "url": "git+https://github.com/<github-owner>/dsh-prompt-launchpad.git"
},
"homepage": "https://github.com/<github-owner>/dsh-prompt-launchpad#readme",
"bugs": {
  "url": "https://github.com/<github-owner>/dsh-prompt-launchpad/issues"
},
```

Commit and push:

```sh
git add package.json
git commit -m "chore: add repository metadata"
git push
```

## 4. Publish to npm

The npm name `dsh-prompt-launchpad` is free (checked 2026-12-06). The package is unscoped and has `publishConfig.access: public`.

```sh
cd C:\Users\xlk\Documents\deepseek-harness\default-workspace\ai-launchpad
pnpm login          # or: npm login
pnpm publish --access public
# npm alternative:
# npm publish
```

Verify:

- <https://www.npmjs.com/package/dsh-prompt-launchpad>
- `npm view dsh-prompt-launchpad version` → `0.1.0`
- In a scratch profile: `dsh plugin --profile <test-profile> add dsh-prompt-launchpad`

If you use the prepared tarball instead:

```sh
pnpm pack --pack-destination dist
npm publish dist/dsh-prompt-launchpad-0.1.0.tgz
```

## 5. Add the awesome-dsh-plugin entry

The curated list is the source of **dsh-market** and the **DSH Discover catalog**. Do not PR the market app repo.

The repo must be **at least 1 day old** for the awesome CI. You can open the PR earlier; the CI re-runs by itself and clears after the age gate. No resubmission needed.

```sh
# fork https://github.com/awesome-dsh-plugin/awesome-dsh-plugin first
git clone https://github.com/<github-owner>/awesome-dsh-plugin.git
cd awesome-dsh-plugin
git checkout -b add-<github-owner>-dsh-prompt-launchpad

# copy the prepared entry and replace <github-owner>
#   data/plugins/<github-owner>__dsh-prompt-launchpad.yml
```

Copy [awesome-dsh-plugin.yml](awesome-dsh-plugin.yml), replace every `<github-owner>`, and save it as:

```
data/plugins/<github-owner>__dsh-prompt-launchpad.yml
```

Then:

```sh
git add data/plugins/<github-owner>__dsh-prompt-launchpad.yml
git commit -m "Add <github-owner>/dsh-prompt-launchpad"
git push origin add-<github-owner>-dsh-prompt-launchpad
```

Open the PR against `awesome-dsh-plugin:main` with [PR_BODY.md](PR_BODY.md) as the body. A maintainer/CI will point out anything to change; push fixes to the same branch.

## 6. DSH Discover

After the catalog rebuilds (the awesome list feeds `dsh-plugin-catalog`):

1. DSH → **Plugins → Discover → Index sources**.
2. Add `https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json`.
3. Search `dsh-prompt-launchpad`; install/update from there.

The visual **dsh-market** reads `awesome-dsh-plugin.com/plugins.json` automatically; it usually appears within a day after the PR merges.

## 7. Optional: dsh-plugin.org

<https://dsh-plugin.org/submit> is a separate community directory. Its embedded hub requires an npm package; submit the npm name and repo after step 4. Optional.

## 8. Tag the release

```sh
git tag v0.1.0
git push origin v0.1.0
```

Create a GitHub Release from the tag; attach nothing or the `dist` tarball.

## Assets and copy

| Asset | Path | Notes |
|---|---|---|
| Plugin icon | `icon.svg` | 36×36, transparent, paper plane + baseline, `#5B6CFF`; no tile, no text, no scripts. Exported via `icon` and `./icon`. |
| Feature image | `docs/preview.svg` | 640×300, text-free; composer + web/app target rows + history. |
| Detail document | `docs/DETAIL.md` / `.zh.md` | One image line each; the long copy belongs in the listing/README. |
| Short/long intro | `marketplace/LISTING.md` / `.zh.md` | Short description, long description, advantages, privacy, limitations. |
| Registry entry | `marketplace/awesome-dsh-plugin.yml` | One YAML file = the whole submission. |
| PR body | `marketplace/PR_BODY.md` | Checklist + summary + why-different + tests. |

## Gates checklist

- [ ] GitHub repo public, `main` pushed
- [ ] `dsh-plugin` topic added
- [ ] `repository`/`homepage`/`bugs` in `package.json`
- [ ] npm package published and installable
- [ ] repo at least 1 day old (for the awesome CI)
- [ ] one YAML file at `data/plugins/<owner>__dsh-prompt-launchpad.yml`
- [ ] `dsh.bundle` + `dsh.client` declared (already true)
- [ ] category `ui`, description factual, no superlatives
- [ ] PR opened; CI green
- [ ] Discover index added; search finds it
- [ ] `v0.1.0` tag + GitHub release

## If the PR is rejected

The usual causes: file not under `data/plugins/`, more than one file, repo name/URL mismatch, missing `dsh.bundle`, invalid category, superlatives in the description, or missing `dsh-plugin` topic. Fix the same branch; do not open a second PR.
