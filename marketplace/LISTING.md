# Prompt Launchpad

**Copy once. Launch anywhere. Keep the ledger.**

## Short description

> Launch the first prompt to ChatGPT, Claude, DeepSeek, Doubao, or a native app — and keep a local ledger of where it went.

(Chinese: 首轮提示词只写一次：点一下复制并唤醒网页或本机 AI 入口，同时记下发给了谁。)

## Long description

Most prompt tools stop at storing text. Prompt Launchpad owns the moment the task starts.

Write the first-turn prompt once, click a target, and the prompt is on your clipboard while the target opens: a web page in Edge (or the system browser), or a native app that is checked by process name and started only when it is not already running. Every launch is recorded locally with time, target, status, and tags, so you can answer “what did I send to which AI last week?” without digging through chat history.

The plugin is local-first: one JSON file in your DSH profile, no account, no network request. It is deliberately not a chat client and not a prompt library for the DSH composer. It is the launch ledger between them.

## Why it is different

| | A prompt library | A chat archive | A browser extension | Prompt Launchpad |
|---|---|---|---|---|
| What it stores | prompt text | prompts + answers | injected text | each launch: prompt, target, time, status |
| Where the prompt goes | back into the DSH composer | the same chat | one web page | any web page or native app |
| Native apps | no | no | no | yes, process-checked |
| Handoff | injection | n/a | DOM injection | clipboard, no injection |
| Local-only | usually | depends | depends | yes |

The short version:

- **Launch, not just store.** A prompt library remembers text; Launchpad remembers the handoff.
- **Web and native in one row.** ChatGPT web, Claude, Gemini, DeepSeek, Doubao, plus ChatGPT desktop, Doubao desktop, zcode, or any GUI agent.
- **No injection, no auto-send.** The clipboard is the handoff, so it works with native apps and cannot type into the wrong window.
- **A ledger, not a chat log.** Time, target, status, and tags for every launch; no answers, no conversation archive.
- **Local-first.** One JSON file in the profile; no account, no telemetry, no outbound request.
- **Built for long first prompts.** A 240px composer that comfortably holds 200–500 characters and accepts pasted long text.

## Features

- Large first-turn composer, 20,000-character limit, live count.
- Two target groups: **Web targets** and **Native apps**; add either from the grid or Settings.
- **Click a target = copy + open.** Web targets open in Edge or the system browser; app targets are checked by process name and started only when absent.
- **Check path & process** in the native-app form before saving.
- Local launch history with time, target, status, tags, search, target/tag filters, and day groups.
- Editable tags; import/export; timestamped backups on import and clear; corrupt-file recovery that never overwrites the original.
- zh/en UI; icon, detail image, bilingual README; no runtime dependencies; 27 Node tests.

## Who it is for

- People who use two or more AI entries every day and keep losing track of which prompt went where.
- People who mix web chat accounts with desktop agents.
- People who want a local record and do not want another chat client or API-key manager.
- People who prefer a clipboard handoff over DOM injection or auto-send.

## Setup

1. Install and enable the bundle; open **Launchpad** in the sidebar.
2. The five seeded web targets are ChatGPT, Claude, Gemini, DeepSeek, and Doubao. Add or edit them in Settings.
3. To add a native app: find the exe (shortcut → Properties → Target, or Task Manager → Open file location), then **Native apps → Add native app**. Fill the absolute path and an optional process name; click **Check path & process**.
4. Write the first prompt, click a target, paste with `Ctrl+V`.
5. The launch is already in the history; edit tags or filter by target/time.

## Privacy

- Data file: `<DSH_PROFILE_DIR>/prompt-launchpad/data.json`.
- No network request, no telemetry, no account.
- Import and clear write a timestamped backup beside the data file; the five newest are kept.
- App targets run an executable with the Host's user permissions; only add paths you trust.

## Limitations

- No automatic paste; the handoff is the clipboard.
- Web tabs cannot be detected; clicking a web target may open a new tab.
- An already-running app is not started again and is not focused; switch to it yourself.
- CLI-only agents need a command target, which this version does not have.
- Single machine; no sync between profiles or computers.
- First-turn prompts only; follow-ups are not recorded.
- App paths are typed, not picked; the form checks the path and process.

## Compatibility

- DSH `>=0.2.0-rc.2` (also `>=0.2.1-rc.2`, `>=0.2.2-rc.1`); Node `>=22.19`.
- Windows is the primary platform for app process checks. Web targets work on Windows, macOS, and Linux; app targets start directly on macOS/Linux.

## Listing metadata

- **Category:** UI
- **Tags:** `dsh`, `deepseek-harness`, `prompt`, `launcher`, `clipboard`, `chatgpt`, `deepseek`, `doubao`, `local-first`, `productivity`
- **Package:** `dsh-prompt-launchpad@0.1.0`
- **Repository:** `https://github.com/<github-owner>/dsh-prompt-launchpad`
- **License:** MIT
