# Marketplace assets

## Icon

File: `icon.svg` — 36×36, `viewBox="0 0 36 36"`, transparent, no tile, no text, no scripts.

- **One subject:** a paper plane lifting off a short baseline. The plane is the launch; the baseline is the pad.
- **One color:** `#5B6CFF` at full strength for the plane, a short baseline at 35% opacity, and a white fold line at 55%. It reads on light and dark tiles because the Plugin Manager draws the tile behind it.
- **Geometry:** the subject stays inside roughly 18–22 units, with deliberate margins; it is centered optically, not by bounding box.
- **No background:** the panel draws the tile. A baked-in background would double the tile or clash with the active theme.
- **No lettering:** at row size, text becomes mud; the silhouette carries the meaning.

Why this motif: the plugin is a launchpad for the first prompt. A rocket or a rocket pad would imply a heavy product; a paper plane is the lightest “send” mark and matches the sidebar icon (`PanelIcon` in `client.js`), which uses the same plane and baseline.

If you revise it:

1. Keep `width/height = 36`, `viewBox 0 0 36 36`, and transparency.
2. Keep one dominant subject; do not add panels, badges, or a second symbol.
3. Check it at 18, 36, and 64 px, on a light and a dark tile, beside the installed plugin icons.
4. Keep the SVG self-contained: no `<style>`, `<text>`, `<image>`, scripts, event handlers, or external references.
5. Export, then verify XML parsing and the 256 KiB limit.

The package exposes it two ways:

```json
"icon": "./icon.svg",
"exports": { "./icon": "./icon.svg" }
```

## Feature image

File: `docs/preview.svg` — 640×300, text-free.

It shows the three zones of the real page, in order:

1. **Composer** — the large first-turn input, with the step badge and the action buttons.
2. **Web targets** — five colored pills plus a dashed “add” pill.
3. **Native apps** — two app pills (window glyph) plus a dashed “add” pill.
4. **History** — two compact launch rows with target chips and a timestamp.

It is a self-contained illustration, not a screenshot: no text, no fonts, no remote assets. The dark panel has its own background and a thin border so it stays readable on both light and dark pages. Keep the width/height at 640×300; keep important content ~32 units from the edges.

`docs/DETAIL.md` and `docs/DETAIL.zh.md` are each exactly one image line:

```markdown
![Prompt Launchpad page](preview.svg)
```

That is the DSH detail-document shape: the image is the preview; the long copy lives in `locale/*.json` (`meta.description`) and `marketplace/LISTING*.md`. Do not turn the detail document into a second README.

## Markdown set

| File | Purpose |
|---|---|
| `README.md` / `README.zh.md` | Long user docs: install, use, native-app setup, privacy, limitations. |
| `marketplace/LISTING.md` / `.zh.md` | Marketplace copy: short/long description, advantage table, audience, limitations. |
| `docs/DETAIL.md` / `.zh.md` | One-image plugin detail document. |
| `marketplace/awesome-dsh-plugin.yml` | The single registry entry for the awesome-dsh-plugin PR. |
| `marketplace/PR_BODY.md` | The PR checklist and summary. |
| `marketplace/PUBLISH.md` | The release/submission runbook. |
| `CHANGELOG.md` | Version history. |

## Packaging

`package.json` `files` publishes the icon, locale files, `docs/DETAIL*.md`, `docs/preview.svg`, `README*.md`, `LICENSE`, `CHANGELOG.md`, and the runtime files. `marketplace/` and `test/` stay in the repository and are not packed.

Verify:

```sh
node --check index.js
node --check client.js
python -c "import xml.etree.ElementTree as ET; ET.parse('icon.svg'); ET.parse('docs/preview.svg'); print('svg ok')"
pnpm pack --pack-destination dist
```
