# ReadEase — 讓 Obsidian 讀得舒服

[English](README.md) | [繁體中文](ZH-README.md)

> **讓每篇筆記讀得舒服，寫得舒服。**

ReadEase 把主題、排版及閱讀輔助集中於一個浮動面板。面板留在筆記旁邊，每項改動即時可見，期間仍可捲動頁面和打字。

- **閱讀及編輯模式均可使用：**閱讀時套用主題、字體和版面，寫作時亦可選擇套用
- **可只用閱讀輔助：**保留原有外觀，只加上閱讀標尺、段落聚焦、Ease bold 或暖色濾鏡
- **電腦、平板及手機：**每類裝置各自記住設定

![筆記旁的 ReadEase 面板](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/hero-zh.jpg)

[![Buy Me A Coffee](https://img.shields.io/badge/請我喝杯咖啡-支持開發-yellow?style=flat&logo=buy-me-a-coffee)](https://buymeacoffee.com/lcpym)

---

# 🎉 感謝超過 500 次下載 — ReadEase 1.2.0 推出

下載次數已超過 500，感謝各位使用 ReadEase 閱讀。今次更新**新增 4 款主題**以作慶祝，另有下列改動。

## 🌸 4 款新主題

![Sakura、Matcha、Dawn、Plum 及其配色](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/themes-new-zh.jpg)

| 主題 | 特色 |
|---|---|
| Sakura | 淡櫻花粉 |
| Matcha | 柔和抹茶綠 |
| Dawn | 由櫻粉過渡至米黃的淡漸變 |
| Plum | 適合昏暗環境的深紫 |

*色樣使用各主題的實際顏色；字型在你的裝置上可能略有不同。*

## ✨ 1.2.0 更新要點

| 範疇 | 改動 |
|---|---|
| 主題 | 新增 Sakura、Matcha、Dawn、Plum，預設主題共 15 款 |
| 編輯模式 | 閱讀標尺及段落聚焦在寫作時同樣可用 |
| 只用閱讀輔助 | 新增開關及指令：保留原有外觀，單獨使用輔助功能 |
| Ease bold | 新功能：加粗每個英文單字的字首 |
| 面板 | 不再阻擋筆記，開啟時仍可捲動及打字，亦可縮小至標題列 |
| 手機及平板 | 解決開啟面板時被側欄阻礙的問題；開始打字時面板自動縮小 |
| 閱讀標尺 | 開關與樣式分為兩個控制項 |
| 裝置設定 | 手機、平板、電腦各有一份設定，畫面尺寸改變不再令設定歸零 |
| 更新通知 | 以一次性彈窗說明改動 |

---

## 📚 功能介紹

### 🎨 主題

![原有的 11 款主題及其配色](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/themes-classic-zh.jpg)

- **按一下**切換主題
- **連按兩下**目前的主題，可重置對它的修改
- 修改過的主題會顯示 ✦

### 🔤 字體與版面

| 設定 | 範圍 |
|---|---|
| 字體大小 | 12–32px |
| 字體粗細 | 300–700 |
| 字體 | 超過 50 款：無襯線、襯線、中文及等寬字體，包括 Atkinson Hyperlegible 及 Lexend |
| 行高 | 1.0–2.5 |
| 段落間距 | 0.5–2.5em（閱讀模式） |
| 字元間距 | −1 至 3px |
| 行寬 | 0（不限）至 1200px |
| 頁面邊距 | 0–100px |
| 文字對齊 | 靠左、左右對齊、置中 |

### 📏 閱讀標尺

高度 1 至 3 行，可選「高亮」或「聚光」樣式；可跟隨指標或文字游標，亦可固定位置。

![高亮及聚光樣式的閱讀標尺](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/ruler-zh.jpg)

### 🔎 段落聚焦

![段落聚焦](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/focus-zh.jpg)

### 🅱️ Ease bold

加粗每個單字的字首，分三級強度。只限閱讀模式及英文等拉丁字母；程式碼、數學公式及標題不受影響。

![Ease bold 關閉與開啟的比較](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/ease-bold-zh.jpg)

### ✏️ 編輯模式

開啟 **Apply in editing mode**，來源模式及即時預覽便會套用主題。程式碼不受影響。

![編輯模式下的閱讀輔助](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/editing-zh.jpg)

### 🧩 只用閱讀輔助

![在原有外觀上使用閱讀輔助](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/aids-only-zh.jpg)

### 🌙 護眼

- **自動主題：**跟隨 Obsidian 的明暗模式，或按每日時段切換
- **暖色濾鏡：**在畫面加上暖色，減少藍光

### 🎭 自訂主題與依筆記套用

- 把目前的排版連同自選背景色及文字色存成主題
- 以純文字匯出及匯入主題
- 在筆記加入 `readease-theme` 屬性，或設定資料夾規則

### 🀄 中文閱讀

首行縮排，以及閱讀模式下由右至左的直排（實驗功能）。

![直排中文](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/chinese-zh.jpg)

### 📱 手機及平板

![手機上展開及縮小的面板](https://raw.githubusercontent.com/LCPYM/readease-obsidian/main/images/mobile-zh.jpg)

---

## 🎮 使用方法

1. 按側邊欄的**書本圖示**，或在命令面板執行 **Open reading settings**
2. 調整任何設定，即時生效
3. 電腦版可拖動面板，亦可把它縮小
4. 設定自動儲存

| 指令 | 作用 |
|---|---|
| Open reading settings | 開啟面板 |
| Toggle reading aids only | 停用或啟用主題及排版 |
| Toggle ease bold | 開關 Ease bold |
| Use current theme for this note | 把主題存到筆記 |
| Remove theme from this note | 移除筆記的主題 |

面板透明度、自訂主題、自動主題時間及資料夾規則，在 **設定 → ReadEase** 中調整。

---
## 🚀 安裝方法

### 通過社群外掛市場安裝（推薦）
1. 打開 Obsidian → 設定 → 社群外掛
2. 搜尋 **ReadEase**
3. 按安裝 → 啟用

### 通過 BRAT 安裝（測試版）
1. 先安裝 [BRAT 外掛](https://github.com/TfTHacker/obsidian42-brat)
2. 添加 Beta 外掛：`LCPYM/readease-obsidian`

### 手動安裝
1. 從 [最新版本](https://github.com/LCPYM/readease-obsidian/releases) 下載 `main.js`、`manifest.json`、`styles.css`
2. 複製到 `.obsidian/plugins/readease/` 資料夾
3. 在「設定 → 社群外掛」中啟用

---

## 🔄 從舊版升級

你的設定會保留。1.2.0 把各裝置設定整理為手機、平板、電腦各一份；兩部電腦同步同一個 vault 時，會共用電腦版設定。ReadEase 需要 Obsidian 1.4.4 或以上。

## 📜 舊版更新紀錄

| 版本 | 內容 |
|---|---|
| 1.1.4 | 修正滑桿對齊；行高調整更精細 |
| 1.1.3 | 修正電腦版面板下拉選單及滑桿列被裁切 |
| 1.1.2 | 精簡面板版面；修正手機版面板高度 |
| 1.1.1 | 處理社群審查警告 |
| 1.1.0 | 護眼、閱讀輔助、自訂主題、中文閱讀、編輯模式、全新面板版面 |

---

## 🌐 網絡使用

當你選用**沒有 †** 標記的字體時，ReadEase 會透過 Obsidian 的請求功能，從 [Bunny Fonts](https://fonts.bunny.net)（`fonts.bunny.net`）下載該字體的拉丁字母字體檔，讓它在所有裝置上都能顯示。只使用系統字體時，不會發出任何請求。這些字體下載是外掛唯一的網絡請求。ReadEase 沒有遙測、廣告，也不要求帳戶或付款，不會讀取或傳送你的筆記。離線或下載失敗時，外掛會改用裝置上已安裝的字體。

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
> 若未安裝，外掛會自動改用最接近的可用字體。
> **沒有 †** 的字體為 Web Font，選用時才從 [Bunny Fonts](https://fonts.bunny.net) 下載，
> 有網絡連線的裝置均可使用，無需額外安裝。
