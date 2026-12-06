# Prompt Launchpad

[English](README.md) | [简体中文](README.zh.md)

A DeepSeek Harness plugin for the moment a task starts: write the first-turn prompt once, click a target, and the prompt is on your clipboard while ChatGPT, Claude, Gemini, DeepSeek, Doubao, or a local agent is already opening. Every launch is recorded locally.

![Prompt Launchpad page](docs/preview.svg)

## What it does

- **One prompt, many destinations.** Write the first-turn prompt in one place, then click the target you want.
- **Click means copy + wake.** The prompt is copied to the clipboard first, then the target opens. You paste with `Ctrl+V`; the plugin never injects text into another app.
- **Web targets open in Edge** (or the system browser). App targets are checked by process name and started only when they are not already running.
- **A local launch ledger.** Time, target, prompt, status, and tags are recorded automatically. Search, filter by target or tag, and group by day.
- **Targets are yours.** Five web targets are seeded; add native apps with an absolute path and an optional process name.
- **Local-first.** Data lives in your DSH profile. No account, no telemetry, no network request.

## What it is not

- It is not a chat client and does not store model answers.
- It is not a prompt library for the DSH composer; it launches your **existing** external entries.
- It does not paste or auto-send for you. The clipboard is the handoff, so the plugin cannot misfire into the wrong window.

## Why not just a prompt library?

A prompt library stores text and puts it back into the composer it came from. Launchpad records the handoff: which prompt went to which external entry, when, and whether it opened.

| | Prompt library | Prompt Launchpad |
|---|---|---|
| Stores | prompt text | every launch: prompt, target, time, status |
| Goes to | the DSH composer | an external web page or native app |
| Native apps | no | yes, process-checked |
| Handoff | injection | clipboard, no injection |

## Install

From npm:

```sh
dsh plugin --profile <profile> add dsh-prompt-launchpad
```

From a local checkout:

```sh
dsh plugin --profile <profile> add /absolute/path/to/dsh-prompt-launchpad
```

Or open **Plugins → Add plugin** in DSH and point it at the package directory. Enable the bundle, then restart the profile if DSH asks for a restart. The entry appears as **Launchpad** in the sidebar.

## Use

1. Open **Launchpad** in the sidebar.
2. Write the first-turn prompt for the task.
3. Click a target. The prompt is copied and the target opens (or starts).
4. Paste with `Ctrl+V` in the target.
5. Back in Launchpad, the launch is already in the history. Auto-tags are suggestions; edit or add tags, then click a tag to filter.

Click the same prompt into several targets in a row: the plugin reuses the prompt for ten minutes and records one prompt with several launches.

## Targets

| Kind | Fields | Behavior |
|---|---|---|
| Web | URL | Opens in Microsoft Edge (default on Windows) or the system browser. |
| App | Absolute path, optional process name | On Windows, checks `tasklist` first. Already running → does not start a second copy. Not running → starts it. |

The browser choice is in **Settings → Opening method**. The process check is Windows-first; on macOS and Linux an app target is started directly.

### Add a native app

The five seeded targets are web pages. A native app path is specific to your machine, so it is added once:

1. Find the executable: right-click the desktop or Start-menu shortcut → **Properties → Target**, or open the app and use **Task Manager → Open file location**.
2. In Launchpad, click **Add native app** in the **Native apps** group (or **Settings → Add native app**).
3. Fill in the name, keep the kind on **App**, paste the absolute `.exe` path, and optionally the process name (for example `ChatGPT.exe`).
4. Click **Check path & process**; the form reports whether the path exists and whether the process is running.
5. Save, then click the app card. The prompt is copied; if the process is not running, the exe starts. If it is already running, the plugin does not start a second copy and does not steal focus — switch to it and paste.

The same flow works for ChatGPT desktop, Doubao, and any GUI agent. A CLI-only agent needs a command target, which this version does not have; tell the author the launch command if you need it.

DSH itself is the window this page runs in. To send the prompt to a new DSH session, paste it there directly. A one-click DSH session would need a command or deep-link target, which is outside this version.

The plugin only launches targets **you** stored in your profile. The browser half sends a target id, never a command string.

## Data and privacy

- Data file: `<DSH_PROFILE_DIR>/prompt-launchpad/data.json`.
- Import and clear write a timestamped backup beside the data file; the five newest backups are kept.
- **Export JSON** downloads the complete ledger. **Import JSON** replaces it after confirmation.
- Nothing is uploaded. The plugin makes no outbound request.

Deleting the plugin does not delete the data file; remove it manually if you want a clean slate.

## Limitations

- **No automatic paste.** The handoff is the clipboard, by design.
- **Web tabs cannot be detected.** Clicking a web target opens the URL; Edge may create a new tab even when one is already open.
- **App start is not a focus action.** If an app is already running, the plugin leaves it alone; switch to it yourself.
- **Single machine.** There is no sync between profiles or computers yet.
- **First-turn prompts only.** Follow-ups are not part of the ledger.
- **Launchers are powerful.** An app target runs an executable with the Host's permissions. Only add paths you trust.

## Development

The plugin is plain ESM; there is no build step.

```sh
node --check index.js
node --check client.js
node test/store.test.mjs
node test/launcher.test.mjs
node test/api.test.mjs
```

The Host half is `index.js` plus `src/`; the browser half is `client.js`, loaded through `window.__ModuleLoader__.load`. The Host registers one prefix route, `/prompt-launchpad/api`, on DSH's web server. The browser half registers the sidebar entry and the `main` page.

For a local install, point `dsh plugin add` at this directory (the directory containing `package.json`).

## License

MIT. See [LICENSE](LICENSE).
