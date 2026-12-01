# ReadEase — Obsidian 閱讀體驗插件

[English](README.md) | [繁體中文](ZH-README.md)

> **將你的 Obsidian 閱讀視圖，變成專屬的舒適閱讀環境。**

ReadEase 提供一個懸浮設定面板，讓你在不離開當前頁面的情況下，即時調整字體、排版、主題等所有閱讀相關設定。

[![Buy Me A Coffee|149x20](https://img.shields.io/badge/請我喝杯咖啡-支持開發-yellow?style=flat&logo=buy-me-a-coffee)](https://buymeacoffee.com/lcpym)

---

## ✨ 功能介紹

### 🎨 11 種預設主題
一鍵切換精心設計的閱讀主題，適應不同光線環境與閱讀心情：

| 淺色主題 | 深色主題 |
|---|---|
| Original（原始） | Night（夜間） |
| Sepia（暖棕） | Midnight（深夜） |
| Gray（灰調） | Charcoal（炭灰） |
| Paper（紙白） | Forest（森林） |
| Calm（平靜藍） | Slate（石板藍） |
| | Coffee（咖啡深褐） |

- **單擊**切換主題
- **雙擊**當前主題可重置所有自訂修改回預設值
- 已有自訂修改的主題會顯示 ✦ 標記

### 🔤 字體控制
- **字體大小** — 12px 至 32px
- **字體粗細** — 細體 (300) 至粗體 (700)
- **字體系列** — 超過 50 款字體，分為 5 大類：
  - 設計感無襯線（Futura、Avenir、Helvetica Neue、Optima……）
  - 現代無襯線（Inter、Roboto、Poppins、Nunito、DM Sans……）
  - 英文襯線體（Georgia、Garamond、Baskerville、Playfair Display、Lora……）
  - 中文字體（蘋方、思源黑體/宋體、宋體、楷體、仿宋、隸書……）
  - 等寬字體（Fira Code、JetBrains Mono、Cascadia Code……）

### 📐 間距與版面
- **行高** — 1.0× 至 2.5×
- **段落間距** — 0.5em 至 2.5em
- **字元間距** — −1px 至 3px
- **最大行寬** — 0（不限）至 1200px
- **頁面邊距** — 0px 至 100px
- **文字對齊** — 靠左、左右對齊、居中

### 🌙 護眼
- **自動切換主題** — 跟隨 Obsidian 的明暗模式，或按每日時段切換（例如 20:00–07:00）
- **暖色濾鏡** — 以滑桿在畫面上加上暖色，減少藍光

### 🔎 閱讀輔助
- **閱讀標尺** — 高度可選 1 至 3 行，可跟隨滑鼠或固定在畫面中央；「高亮」會標示當前行，「聚光」會調暗其餘內容（手機版固定在畫面中央）
- **段落聚焦** — 淡化其他段落，只保留正在閱讀的一段
- **易讀字體** — 新增 Atkinson Hyperlegible 與 Lexend，專為提升閱讀舒適度而設計

### 🎭 自訂主題與依筆記套用
- **自訂主題** — 把目前的字體與版面設定，連同自選的背景色與文字色存成新主題，隨時可刪除
- **匯出／匯入** — 以純文字在不同裝置或朋友之間分享主題
- **依筆記套用** — 在筆記加上 `readease-theme` 屬性，或設定資料夾規則；離開該筆記後會回到原本的主題。兩個指令可代為設定或移除該屬性

### 🀄 中文閱讀強化
- **首行縮排** — 閱讀模式下段首縮排兩個字
- **直排** *(實驗性)* — 閱讀模式以由右至左的直書排版

### ✏️ 編輯模式
- **在編輯模式套用** *(預設關閉)* — 編輯器（來源模式與即時預覽）同樣使用主題的顏色、字體與版面；程式碼不受影響

### 🖥️ 智能介面
- **懸浮面板** — 閱讀時保持顯示於畫面上
- **可拖動** — 電腦版可自由拖到任意位置
- **底部抽屜** — 手機版從底部彈出，不遮擋內容
- **面板透明度** — 在插件設定中調整（30% 至 100%）
- **自動明暗模式** — 面板背景跟隨 Obsidian 的明暗主題
- **裝置獨立設定** — 電腦與手機自動套用不同設定

---

## 🚀 安裝方法

### 通過社群插件市場安裝（推薦）
1. 打開 Obsidian → 設定 → 社群插件
2. 搜尋 **ReadEase**
3. 點擊安裝 → 啟用

### 通過 BRAT 安裝（測試版）
1. 先安裝 [BRAT 插件](https://github.com/TfTHacker/obsidian42-brat)
2. 添加 Beta 插件：`LCPYM/readease-obsidian`

### 手動安裝
1. 從 [最新版本](https://github.com/LCPYM/readease-obsidian/releases) 下載 `main.js`、`manifest.json`、`styles.css`
2. 複製到 `.obsidian/plugins/readease/` 資料夾
3. 在「設定 → 社群插件」中啟用

---

## 🔄 從舊版升級

你的設定會保留。ReadEase 讀取設定時，會把已儲存的內容與新功能的預設值合併，所以 1.0.x 的設定不會遺失。1.1 版需要 Obsidian 1.4.4 或以上。

| 安裝方式 | 更新方法 |
|---|---|
| 社群插件市場 | 設定 → 社群插件 → 檢查更新 → 更新 |
| BRAT | BRAT 會自動更新測試版插件，也可以在 BRAT 內執行 **Check for updates** |
| 手動安裝 | 用 [最新版本](https://github.com/LCPYM/readease-obsidian/releases) 的 `main.js`、`manifest.json`、`styles.css` 取代 `.obsidian/plugins/readease/` 內的同名檔案。請保留 `data.json`，那是你的設定。然後重新載入 Obsidian，或把插件關閉再開啟 |

### 1.1 版新內容
- **護眼** — 依系統明暗或每日時段自動切換主題，另有暖色濾鏡
- **閱讀輔助** — 閱讀標尺（1–3 行）、段落聚焦，以及 Atkinson Hyperlegible 與 Lexend 字體
- **自訂主題** — 自選顏色，可匯出與匯入，並可依筆記或資料夾套用主題
- **中文閱讀強化** — 首行縮排與實驗性直排
- **編輯模式** — 可選擇在編輯器也使用主題
- **全新面板版面** — 分為「Appearance」與「Reading only」兩個分頁，編輯模式開關固定在頂部

---

## 🎮 使用方法

1. 點擊左側側邊欄的 **📖 書本圖示**，或使用命令面板（`Ctrl/Cmd + P` → *Open reading settings*）
2. 懸浮面板出現後，調整任何設定均**即時生效**
3. 點擊主題按鈕切換主題
4. 電腦版可拖動面板到喜歡的位置
5. 所有設定**自動儲存**，並區分不同裝置

---

## ⚙️ 插件設定頁面

在 **設定 → ReadEase** 中可調整：

| 設定項目 | 說明 |
|---|---|
| 面板透明度 | 懸浮面板的透明程度（0.3–1.0） |
| 自訂主題 | 儲存、刪除、匯出與匯入自己的主題 |
| 護眼 | 自動主題（跟隨系統或按時間）、淺色與深色所用的主題、夜間開始與結束時間、暖色濾鏡 |
| 閱讀輔助 | 閱讀標尺、跟隨滑鼠、標尺高度、段落聚焦 |
| 中文閱讀強化 | 首行縮排、直排（實驗性） |
| 編輯模式 | 在編輯器也套用主題 |
| 依筆記套用 | 開啟或關閉，並設定資料夾規則 |

---

## 🌐 網絡使用

當你選用**沒有 †** 標記的字體時，ReadEase 會透過 Obsidian 的請求功能，從 [Bunny Fonts](https://fonts.bunny.net)（`fonts.bunny.net`）下載該字體的拉丁字母字體檔，讓它在所有裝置上都能顯示。只使用系統字體時，不會發出任何請求。這些字體下載是插件唯一的網絡請求。ReadEase 沒有遙測、廣告，也不要求帳戶或付款，不會讀取或傳送你的筆記。離線或下載失敗時，插件會改用裝置上已安裝的字體。

---

## 💬 意見回饋與支持

遇到問題或有功能建議？歡迎在 [GitHub Issues](https://github.com/LCPYM/readease-obsidian/issues) 提出。

如果 ReadEase 讓你的閱讀體驗變得更好，歡迎請我喝杯咖啡，支持持續開發！☕

[![Buy Me A Coffee|170x37](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://buymeacoffee.com/lcpym)

---

## 📄 授權條款

MIT License — 免費使用，歡迎修改。

> **† 系統字體說明**
> 標有 **†** 的字體為 macOS、Windows 或 iOS 的系統字體或商業字體。
> 這些字體只有在你的裝置上**已安裝**的情況下才能正確顯示。
> 若未安裝，插件會自動 fallback 至最接近的可用字體。
> **沒有 †** 的字體為 Web Font，選用時才從 [Bunny Fonts](https://fonts.bunny.net) 下載，
> 有網絡連線的裝置均可使用，無需額外安裝。
