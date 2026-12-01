# ReadEase — working notes

Obsidian plugin (id `readease`) that restyles the reading view through a floating panel.
Goal: pass community review and keep the plugin maintainable.

## Layout
- `src/main.ts` — plugin class, floating panel (`ReadingSettingsModal`), drag logic
- `src/settings.ts` — settings types, `PRESET_THEMES`, `ReadEaseSettingTab`
- `src/fonts.ts` — single shared font list used by the panel and the settings tab
- `styles.css` — ALL styling. Runtime values arrive as CSS variables (`--readease-*`) set with `setCssProps`

## Eye care and reading aids
- `src/eyecare.ts`: pure time helpers (`isNightTime`), unit-tested.
- `src/aids.ts`: `ReadingAids` owns the warm overlay, the ruler and paragraph focus. Elements are plain divs styled in styles.css; JS only sets CSS variables and toggles classes.
- `checkAutoTheme()` in main.ts acts only when the target theme changes, so manual picks survive until the next change. It runs on `css-change`, every minute and on layout ready.
- These new settings are global (not per device).

## Themes, note themes, Chinese reading
- `src/themes.ts`: pure helpers (`sanitizeTheme`, `parseThemeExport`, `resolveThemeKey`, `matchFolderRule`); imports are untrusted, so every field is validated and clamped there.
- `allThemes()` merges `PRESET_THEMES` and `settings.customThemes` (ids `custom-*`); never read PRESET_THEMES directly for lookups.
- Note themes: `applyNoteTheme()` switches with `persist=false` and remembers `overrideBase`; `saveSettings()` skips `saveDeviceSettings()` while an override is showing, and `checkAutoTheme()` waits.
- Vertical writing is experimental and untested in real Obsidian layouts; the ruler is hidden in that mode.

## Editing mode
- Opt-in (`applyInEditor`, body class `readease-edit`). CSS-only, scoped to `.markdown-source-view.mod-cm6`. Obsidian variables like `--h1-color` are resolved at body level, so headings and the caret are coloured explicitly. Selectors depend on Obsidian's CodeMirror class names; recheck after Obsidian updates.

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
- `PluginSettingTab.display()` is deprecated since Obsidian 1.13.0 (`getSettingDefinitions`); adopting it raises `minAppVersion`
- `version-bump.mjs` is referenced by `npm version` but missing; `versions.json` lists 1.1.0 while `manifest.json` is 1.0.0
