# ReadEase — working notes

Obsidian plugin (id `readease`) that restyles the reading view and, optionally, the editor through a floating panel. Published in the community directory.

Current status, local paths, release steps and user preferences (local file, not in git):

@HANDOFF.md

## Layout
- `src/main.ts` — plugin class (commands, themes, settings load/save, `applyStyles`), `ReadingSettingsPanel`
- `src/panel.ts` — `FloatingPanel`: non-modal panel base (header buttons, minimise, mobile behaviour)
- `src/settings.ts` — settings types, `PRESET_THEMES`, `ReadEaseSettingTab`
- `src/themes.ts` — pure theme helpers
- `src/devices.ts` — phone / tablet / desktop profiles and migration from 1.1.x ids
- `src/aids.ts` — `ReadingAids`: warm overlay, ruler, paragraph focus
- `src/boldstarts.ts` — "Ease bold" markdown post-processor
- `src/whatsnew.ts` — one-time release notes modal
- `src/eyecare.ts`, `src/fonts.ts`, `src/webfonts.ts`, `src/fontcss.ts` — time helpers, font list, web fonts
- `styles.css` — ALL styling. Runtime values arrive as CSS variables (`--readease-*`) set with `setCssProps`

## Behaviour to keep in mind
- `aidsOnly` removes the `readease-active` body class: theme and typography stop, reading aids and warm filter keep working.
- Per-device keys (`phone`, `tablet`, `desktop`) hold look and reading-aid settings; custom themes, folder rules, note themes, auto theme and panel opacity are shared. Old `device_*` entries are kept for downgrades.
- `allThemes()` merges `PRESET_THEMES` and `settings.customThemes`; never read `PRESET_THEMES` directly for lookups.
- Imported themes are untrusted: every field is validated in `themes.ts`. `backgroundImage` (Dawn gradient) is for built-in themes only.
- Note themes: `applyNoteTheme()` switches with `persist=false` and remembers `overrideBase`; the device profile's look is not overwritten while an override shows, and `checkAutoTheme()` waits.
- `checkAutoTheme()` acts only when the target theme changes, so manual picks survive.
- Editing mode (`applyInEditor`, body class `readease-edit`) styles `.markdown-source-view.mod-cm6` with CSS; selectors depend on Obsidian's CodeMirror class names. Editor paragraph focus is an overlay, not classes on lines.
- Ease bold wraps word starts in the custom tag `readease-bs` (reading view, Latin letters only).
- Vertical writing is experimental, reading view only, and hides the ruler.

## Commands
- `npm run dev` — watch build · `npm run build` — typecheck + production `main.js`
- `npm run lint` (= `eslint .`) must report 0 problems before every release

## Review rules (Obsidian community directory)
- No `<style>`/`<link>` elements; no `element.style.xxx = ...` — use CSS classes or `setCssProps`
- UI text in sentence case; settings headings via `new Setting(el).setName(...).setHeading()`, and never contain "settings"
- Use `Platform` (not `navigator`) for OS checks; handle every Promise (`await`, `.catch`, or `void`)
- Use `this.app`, never global `app`; no `innerHTML`; no default hotkeys; remove sample code
- Network use must be disclosed in README ("Network use" section). Obsidian's CSP blocks external stylesheets (no `<link>`/`@import` to fonts.bunny.net): web fonts are downloaded on demand with `requestUrl` and registered via `FontFace` (`src/webfonts.ts`, parser in `src/fontcss.ts`)
- Release assets: `main.js`, `manifest.json`, `styles.css`; tag must equal manifest `version` (x.y.z)

## Known open points
- See section 6 of `HANDOFF.md` for the latest review warnings.
