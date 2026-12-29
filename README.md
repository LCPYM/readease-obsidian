# ReadEase — Obsidian Reading Experience Plugin

[English](README.md) | [繁體中文](ZH-README.md)

> **Transform your Obsidian reading view into a beautifully customised reading environment.**

ReadEase gives you a floating settings panel to control every aspect of your reading experience — fonts, spacing, themes, and more — without ever leaving the page you're reading.

[![Buy Me A Coffee|171x20](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-support-yellow?style=flat&logo=buy-me-a-coffee)](https://buymeacoffee.com/lcpym)

---

## ✨ Features

### 🎨 11 Preset Themes
Switch instantly between curated themes designed for different moods and lighting conditions:

| Light Themes | Dark Themes |
|---|---|
| Original | Night |
| Sepia | Midnight |
| Gray | Charcoal |
| Paper | Forest |
| Calm | Slate |
| | Coffee |

- **Single-click** to switch theme
- **Double-click** the active theme to reset all customisations back to defaults
- Themes with custom modifications are marked with ✦

### 🔤 Typography Control
- **Font size** — 12px to 32px
- **Font weight** — Light (300) to Bold (700)
- **Font family** — 50+ fonts across 5 categories:
  - Design Sans (Futura, Avenir, Helvetica Neue, Optima…)
  - Modern Sans (Inter, Roboto, Poppins, Nunito, DM Sans…)
  - Serif (Georgia, Garamond, Baskerville, Playfair Display, Lora…)
  - Chinese (PingFang, Source Han Sans/Serif, Songti, Kaiti…)
  - Monospace (Fira Code, JetBrains Mono, Cascadia Code…)

### 📐 Spacing & Layout
- **Line height** — 1.0× to 2.5×
- **Paragraph spacing** — 0.5em to 2.5em
- **Letter spacing** — −1px to 3px
- **Max line width** — 0 (unlimited) to 1200px
- **Page margin** — 0px to 100px
- **Text alignment** — Left, Justify, Center

### 🌙 Eye Care
- **Auto theme** — switch themes by Obsidian's light/dark mode, or by a daily schedule (for example 20:00–07:00)
- **Warm filter** — a slider that adds a warm tint over the screen to reduce blue light

### 🔎 Reading Aids
- **Reading ruler** — 1 to 3 lines tall, follows your pointer in reading view or stays fixed in the middle; *Highlight* tints the current line, *Spotlight* dims everything else (on mobile it stays in the middle of the screen)
- **Paragraph focus** — fades every block except the one you are reading
- **Readable fonts** — Atkinson Hyperlegible and Lexend, both designed for easier reading

### 🎭 Custom Themes & Per-Note Themes
- **Custom themes** — save your current typography with your own background and text colors; delete them any time
- **Export / import** — share themes as plain text between devices or friends
- **Per-note themes** — set the `readease-theme` property on a note, or add folder rules; the previous theme returns when you leave. Two commands set or remove the property for you

### 🀄 Chinese Reading
- **First-line indent** — indent paragraphs by two characters in reading view
- **Vertical writing** *(experimental)* — right-to-left vertical layout in reading view

### ✏️ Editing Mode
- **Apply in editing mode** *(opt-in)* — use the theme colors, font and layout in the editor too (source mode and live preview); code is left alone

### 🖥️ Smart UI
- **Floating modal** — stays on screen while you read
- **Draggable** on desktop — position it anywhere
- **Bottom sheet** on mobile — slides up from the bottom
- **Modal opacity** — adjust from 30% to 100% transparent via Plugin Settings
- **Auto dark/light mode** — modal background follows Obsidian's theme
- **Per-device settings** — different settings on desktop and mobile automatically

---

## 🚀 Installation

### Via Community Plugins *(recommended)*
1. Open Obsidian → Settings → Community Plugins
2. Search for **ReadEase**
3. Click Install → Enable

### Via BRAT (Beta)
1. Install the [BRAT plugin](https://github.com/TfTHacker/obsidian42-brat)
2. Add beta plugin: `LCPYM/readease-obsidian`

### Manual
1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/LCPYM/readease-obsidian/releases)
2. Copy to `.obsidian/plugins/readease/`
3. Enable in Settings → Community Plugins

---

## 🔄 Upgrading from an earlier version

Your settings are kept. ReadEase merges what you saved with the defaults of new features, so nothing from 1.0.x is lost. Version 1.1 needs Obsidian 1.4.4 or later.

| How you installed | How to update |
|---|---|
| Community plugins | Settings → Community plugins → Check for updates → Update |
| BRAT | BRAT updates beta plugins automatically, or run **Check for updates** in BRAT |
| Manual | Replace `main.js`, `manifest.json` and `styles.css` in `.obsidian/plugins/readease/` with the files from the [latest release](https://github.com/LCPYM/readease-obsidian/releases). Keep `data.json`, which holds your settings. Then reload Obsidian, or turn the plugin off and on |

### What's new in 1.1
- **Eye care** — auto theme by system mode or time of day, plus a warm filter
- **Reading aids** — reading ruler (1–3 lines), paragraph focus, Atkinson Hyperlegible and Lexend fonts
- **Custom themes** — your own colors, with export and import, and per-note or per-folder themes
- **Chinese reading** — first-line indent and experimental vertical writing
- **Editing mode** — optionally use the theme in the editor too
- **New panel layout** — an *Appearance* tab and a *Reading only* tab, with the editing-mode switch pinned on top

### Changelog (1.1.x)

| Version | Changes |
|---|---|
| 1.1.4 | Fixed the slider fill not lining up with its thumb; the *Line* slider now moves in steps of 0.05 so theme values such as 1.65 and 1.75 are shown correctly; removed the duplicate number box next to each slider |
| 1.1.3 | Fixed clipped dropdowns and slider rows in the desktop panel |
| 1.1.2 | Compact panel layout with a single scroll area; fixed the mobile panel height |
| 1.1.1 | Addressed the community review warnings |
| 1.1.0 | Eye care, reading aids, custom themes, Chinese reading, editing mode, new panel layout |

---

## 🎮 How to Use

1. Click the **📖 book icon** in the left ribbon, or use the command palette (`Ctrl/Cmd + P` → *Open reading settings*)
2. The floating panel appears — adjust any setting and changes apply **instantly**
3. Switch themes by clicking the theme buttons
4. Drag the panel to your preferred position (desktop)
5. Your settings are saved automatically, per device

---

## ⚙️ Plugin Settings

Access via **Settings → ReadEase**:

| Setting | Description |
|---|---|
| Modal opacity | How transparent the floating panel is (0.3–1.0) |
| Custom themes | Save, delete, export and import your own themes |
| Eye care | Auto theme (follow system or by time), the light and dark theme to use, night start and end, warm filter |
| Reading aids | Reading ruler, follow pointer, ruler height, paragraph focus |
| Chinese reading | First-line indent, vertical writing (experimental) |
| Editing mode | Apply the theme in the editor too |
| Per-note themes | Turn it on or off and set folder rules |

---

## 🌐 Network use

When you select a font **without †**, ReadEase downloads that font's Latin font files from [Bunny Fonts](https://fonts.bunny.net) (`fonts.bunny.net`) using Obsidian's request API, so the font displays on every device. Nothing is requested while you use system fonts only. These font downloads are the only network requests the plugin makes. ReadEase has no telemetry, no ads, no account or payment requirement, and does not read or send your notes. If you are offline or the download fails, the plugin falls back to fonts already installed on your device.

---

## 💬 Feedback & Support

Found a bug or have a feature request? Please open an [issue on GitHub](https://github.com/LCPYM/readease-obsidian/issues).

If ReadEase has improved your reading experience, consider buying me a coffee — it keeps the project alive! ☕

[![Buy Me A Coffee|170x37](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://buymeacoffee.com/lcpym)

---

## 📄 License

MIT License — free to use and modify.

> **† System Fonts Notice**
> Fonts marked with **†** are system or commercial fonts built into macOS, Windows, or iOS.
> They display correctly only if already installed on your device.
> If not installed, the plugin will automatically fall back to the nearest available alternative font.
> Fonts **without** † are web fonts downloaded on demand from [Bunny Fonts](https://fonts.bunny.net)
> when you select them, and are available on all devices with an internet connection.
