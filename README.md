# ReadEase — Comfortable reading for Obsidian

[English](README.md) | [繁體中文](ZH-README.md)

> **Make every note comfortable to read, and to write.**

ReadEase puts themes, typography and reading aids in one floating panel. The panel stays beside your note, so you can see each change as you make it, and keep scrolling and typing.

- **Reading view and editing mode:** use your theme, font and layout while you read, and optionally while you write
- **Reading aids on their own:** keep your own look and add only a reading ruler, paragraph focus, ease bold or a warm filter
- **Desktop, tablet and phone:** each kind of device remembers its own settings

![The ReadEase panel beside a note](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/hero-en.jpg)

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-support-yellow?style=flat&logo=buy-me-a-coffee)](https://buymeacoffee.com/lcpym)

---

# 🎉 Thank you for 500 downloads — ReadEase 1.2.0 is here

More than 500 downloads later: thank you for reading with ReadEase. This release adds **4 new themes** to celebrate, along with the changes listed below.

## 🌸 4 new themes

![Sakura, Matcha, Dawn and Plum with their colours](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/themes-new-en.jpg)

| Theme | Character |
|---|---|
| Sakura | Pale cherry-blossom pink |
| Matcha | Soft tea green |
| Dawn | A gentle gradient from pink to cream |
| Plum | Deep purple for dim rooms |

*The samples use each theme's real colours. Fonts may look different on your device.*

## ✨ What's new in 1.2.0

| Area | Change |
|---|---|
| Themes | Sakura, Matcha, Dawn and Plum, 15 preset themes in total |
| Editing mode | The reading ruler and paragraph focus now work while you write |
| Reading aids only | New switch and command: keep your usual look and use the aids alone |
| Ease bold | New: bolds the first letters of each word |
| Panel | The panel no longer blocks the note. You can scroll and type while it is open, and minimise it to its title bar |
| Phone and tablet | Opening the panel no longer gets stuck behind the sidebars, and it shrinks by itself when you start typing |
| Ruler | On/off switch and style are now separate controls |
| Per-device settings | One profile each for phone, tablet and desktop, so a new screen size no longer resets your settings |
| Release notes | A one-time pop-up tells you what changed |

---

## 📚 Features

### 🎨 Themes

![The original eleven themes with their colours](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/themes-classic-en.jpg)

- **Click** a theme to switch to it
- **Double-click** the active theme to reset your changes to it
- Themes you have modified are marked with ✦

### 🔤 Typography and layout

| Setting | Range |
|---|---|
| Font size | 12–32px |
| Font weight | 300–700 |
| Font | 50+ fonts: sans, serif, Chinese and monospace, including Atkinson Hyperlegible and Lexend |
| Line height | 1.0–2.5 |
| Paragraph spacing | 0.5–2.5em (reading view) |
| Letter spacing | −1 to 3px |
| Line width | 0 (unlimited) to 1200px |
| Page margin | 0–100px |
| Alignment | Left, justify, center |

### 📏 Reading ruler

1 to 3 lines tall, as a highlight or a spotlight. It can follow your pointer or text cursor, or stay in place.

![Reading ruler in highlight and spotlight styles](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/ruler-en.jpg)

### 🔎 Paragraph focus

![Paragraph focus](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/focus-en.jpg)

### 🅱️ Ease bold

Bolds the first letters of each word at three strengths. It works in reading view, on Latin letters only; code, maths and headings are left alone.

![Ease bold off and on](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/ease-bold-en.jpg)

### ✏️ Editing mode

Turn on **Apply in editing mode** to use your theme in source mode and live preview. Code is left alone.

![Reading aids in editing mode](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/editing-en.jpg)

### 🧩 Reading aids only

![Reading aids with the usual Obsidian look](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/aids-only-en.jpg)

### 🌙 Eye care

- **Auto theme:** switch by Obsidian's light/dark mode, or on a daily schedule
- **Warm filter:** a warm tint over the screen to reduce blue light

### 🎭 Custom themes and per-note themes

- Save your typography with your own background and text colours
- Export and import themes as plain text
- Set the `readease-theme` property on a note, or add folder rules

### 🀄 Chinese reading

First-line indent, and experimental right-to-left vertical writing in reading view.

![Vertical Chinese text](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/chinese-en.jpg)

### 📱 Phone and tablet

![The panel open and minimised on a phone](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/mobile-en.jpg)

---

## 🎮 How to use

1. Click the **book icon** in the ribbon, or run **Open reading settings** from the command palette
2. Adjust any setting; changes apply at once
3. Drag the panel where you like (desktop), or minimise it
4. Your settings are saved automatically

| Command | What it does |
|---|---|
| Open reading settings | Opens the panel |
| Toggle reading aids only | Switches theme and typography off or on |
| Toggle ease bold | Switches ease bold off or on |
| Use current theme for this note | Saves the theme to the note |
| Remove theme from this note | Removes it |

Panel opacity, custom themes, auto theme times and folder rules are under **Settings → ReadEase**.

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

## 🔄 Upgrading

Your settings are kept. In 1.2.0, per-device settings move to one profile each for phone, tablet and desktop; two computers syncing the same vault share the desktop profile. ReadEase needs Obsidian 1.4.4 or later.

## 📜 Earlier releases

| Version | Changes |
|---|---|
| 1.1.4 | Fixed slider alignment; finer line-height steps |
| 1.1.3 | Fixed clipped dropdowns and slider rows in the desktop panel |
| 1.1.2 | Compact panel layout; fixed the mobile panel height |
| 1.1.1 | Addressed community review warnings |
| 1.1.0 | Eye care, reading aids, custom themes, Chinese reading, editing mode, new panel layout |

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
