# PR to awesome-dsh-plugin

Repository: `hibobzz/dsh-prompt-launchpad`; created `2026-12-06T07:41:30Z`.

---

- [x] I added **one file** at `data/plugins/hibobzz__dsh-prompt-launchpad.yml` — that single file is the whole submission.
- [x] My repo's `package.json` declares **`dsh.bundle`** (`dsh.bundle.patch: ./cordis.patch.yml`) and **`dsh.client`** for the browser half.
- [ ] My repo is at least **1 day old** — created `2026-12-06T07:41:30Z`. If this box is still open, the CI re-runs by itself; no resubmission needed.
- [x] `category: ui` — it is a sidebar page and a launcher.
- [x] Description states what the plugin does, no superlatives.
- [ ] Add the `dsh-plugin` topic in the repo's About panel before opening the PR.

## What it does

Prompt Launchpad owns the first turn of a task: write the prompt once, click a target, and the prompt is copied while the target opens. Web targets open in Edge or the system browser; native app targets are checked by process name and started only when absent. Every launch is recorded locally with time, target, status, and tags.

It is not a chat client and not a prompt library for the DSH composer. It is the launch ledger between them: the prompt library remembers text, Launchpad remembers the handoff.

## Why it is different

| | Prompt library | Chat archive | Browser extension | Prompt Launchpad |
|---|---|---|---|---|
| Stores | prompt text | prompts + answers | injected text | each launch: prompt, target, time, status |
| Goes to | DSH composer | the same chat | one web page | any web page or native app |
| Native apps | no | no | no | yes, process-checked |
| Handoff | injection | n/a | DOM injection | clipboard, no injection |

## How it works

- Host half: one prefix route `/prompt-launchpad/api` on the DSH web server, backed by `data.json` in the profile, plus a launcher that only acts on targets the user stored.
- Browser half: registers the sidebar `sidebar.panellist` entry and the `main` page; no Harness Client package is imported.
- Web target → `msedge.exe` (or the system handler); app target → `tasklist` process check, then `spawn` the configured exe.
- Clipboard handoff: the browser copies the prompt before calling the Host; nothing is injected into another app.
- No network request, no telemetry, no account.

## Setup

- Install the bundle; open **Launchpad** in the sidebar.
- Five web targets are seeded; add native apps with an absolute exe path and an optional process name. **Check path & process** verifies both before saving.
- Windows is the primary platform for app process checks; web targets work on macOS and Linux.

## Privacy

- Data: `<DSH_PROFILE_DIR>/prompt-launchpad/data.json`.
- Import/clear write timestamped backups; a corrupt data file is preserved, not overwritten.
- App targets run with the Host's user permissions; users only add paths they trust.

## Tests

27 Node tests in the repo (`node test/store.test.mjs`, `launcher.test.mjs`, `api.test.mjs`, `index.test.mjs`), covering the store, dedupe, tags, import/export, corrupt recovery, process checks, origin gate, and the `/check` endpoint. `node --check` passes for the Host and browser halves; `pnpm pack` produces 19 files.

## Install

```sh
dsh plugin --profile <profile> add dsh-prompt-launchpad
```

or from the repo:

```sh
dsh plugin --profile <profile> add https://github.com/hibobzz/dsh-prompt-launchpad
```
