import { MarkdownView, Notice, Platform, Plugin, Setting } from 'obsidian';
import { FloatingPanel } from './panel';
import { BoldStrength, boldWordStarts } from './boldstarts';
import { DEFAULT_SETTINGS, ReadEaseSettings, ReadEaseSettingTab, PRESET_THEMES, AutoThemeMode, RulerStyle } from './settings';
import { DeviceKind, findLegacyId } from './devices';
import { ThemeDef, parseThemeExport, resolveThemeKey, matchFolderRule } from './themes';
import { FONT_OPTIONS } from './fonts';
import { ensureWebFont, unloadWebFonts } from './webfonts';
import { ReadingAids } from './aids';
import { isNightTime } from './eyecare';
import { WhatsNewModal, WHATS_NEW_VERSION } from './whatsnew';

// CSS variables written to <body>; the rules that use them live in styles.css
const STYLE_VARS = [
  '--readease-bg', '--readease-bg-image', '--readease-text', '--readease-margin', '--readease-font',
  '--readease-size', '--readease-weight', '--readease-line', '--readease-letter',
  '--readease-align', '--readease-max-width', '--readease-paragraph', '--readease-link',
];

export default class ReadEasePlugin extends Plugin {
  settings: ReadEaseSettings;
  private deviceId: DeviceKind;
  // strength the open notes were drawn with, or null when bold word starts is off
  private drawnBold: BoldStrength | null = null;
  settingsModal: ReadingSettingsPanel | null = null;
  aids?: ReadingAids;
  private lastAutoTarget: string | null = null;
  /** Theme to return to after a note-specific theme; null when no note theme is active. */
  private overrideBase: string | null = null;
  private lastVertical = false;

  openSettingsModal() {
    // 若已有實例且是開著的，只重新繪製內容
    if (this.settingsModal) {
      this.settingsModal.setMinimized(false);
      this.settingsModal.onOpen();
      return;
    }
    // 否則建立新實例
    this.settingsModal = new ReadingSettingsPanel(this);
    this.settingsModal.open();
  }

  async onload() {
    const isNewInstall = !(await this.loadData());
    await this.loadSettings();
    this.deviceId = this.getDeviceKind();
    const isNewProfile = !this.settings.deviceSettings[this.deviceId];
    const isNewDevice = !this.loadDeviceSettings();

    if (isNewDevice) this.detectAndApplySystemTheme();
    // store the profile at once, so later changes on other devices cannot leak into it
    else if (isNewProfile) await this.saveSettings();

    this.addRibbonIcon('book-open', 'Reading settings', () => {
      this.openSettingsModal();
    });

    this.addCommand({
      id: 'open-reading-settings',
      name: 'Open reading settings',
      callback: () => {
        this.openSettingsModal();
      }
    });

    this.addCommand({
      id: 'toggle-reading-aids-only',
      name: 'Toggle reading aids only',
      callback: () => { void this.setAidsOnly(!this.settings.aidsOnly); }
    });

    this.addCommand({
      id: 'use-theme-for-note',
      name: 'Use current theme for this note',
      callback: () => { void this.setNoteTheme(true); }
    });
    this.addCommand({
      id: 'remove-theme-from-note',
      name: 'Remove theme from this note',
      callback: () => { void this.setNoteTheme(false); }
    });

    this.addCommand({
      id: 'toggle-bold-word-starts',
      name: 'Toggle ease bold',
      callback: () => {
        this.settings.boldStarts = !this.settings.boldStarts;
        void this.saveSettings().then(() => {
          this.applyStyles();
          this.settingsModal?.onOpen();
        });
      }
    });

    // must be registered before applyStyles() redraws the open notes
    this.registerMarkdownPostProcessor((el) => {
      if (this.settings.boldStarts) boldWordStarts(el, this.settings.boldStrength);
    });

    this.addSettingTab(new ReadEaseSettingTab(this.app, this));

    this.aids = new ReadingAids(this);
    this.aids.load();
    this.applyStyles();

    // Auto theme: re-check when Obsidian's light/dark mode changes and once a minute
    this.registerEvent(this.app.workspace.on('css-change', () => { this.checkAutoTheme(); this.aids?.update(); }));
    this.registerInterval(window.setInterval(() => { this.checkAutoTheme(); }, 60 * 1000));
    this.app.workspace.onLayoutReady(() => {
      this.checkAutoTheme();
      this.applyNoteTheme();
      void this.showWhatsNew(isNewInstall);
    });

    // Per-note themes
    this.registerEvent(this.app.workspace.on('file-open', () => {
      this.applyNoteTheme();
      // Obsidian restores the old scroll position of a note a moment after opening it
      if (this.isVertical()) window.setTimeout(() => { this.resetReadingScroll(); }, 150);
    }));
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => { this.applyNoteTheme(); }));
    this.registerEvent(this.app.metadataCache.on('changed', (file) => {
      if (file === this.app.workspace.getActiveFile()) this.applyNoteTheme();
    }));

    // Vertical writing scrolls sideways, so map the mouse wheel onto it
    this.registerDomEvent(document, 'wheel', (e) => {
      if (!this.isVertical() || !(e.target instanceof Element)) return;
      const scroller = e.target.closest<HTMLElement>('.markdown-reading-view .markdown-preview-view');
      if (!scroller || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault();
      scroller.scrollLeft -= e.deltaY;
    }, { passive: false });
  }

  onunload() {
    this.settingsModal?.close();
    this.aids?.unload();
    unloadWebFonts();
    document.body.removeClass('readease-active', 'readease-cjk-indent', 'readease-vertical', 'readease-edit', 'readease-bold');
    const cleared: Record<string, string> = {};
    STYLE_VARS.forEach(name => { cleared[name] = ''; });
    document.body.setCssProps(cleared);
  }

  async loadSettings() {
    const data = (await this.loadData()) as Partial<ReadEaseSettings> | null;
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    // 不與 DEFAULT_SETTINGS 共用同一個物件
    this.settings.deviceSettings = data?.deviceSettings ?? {};
    this.settings.themeCustomizations = data?.themeCustomizations ?? {};
    this.settings.customThemes = data?.customThemes ?? {};
    this.settings.folderRules = data?.folderRules ?? [];
    // before 1.2.0 the style was only stored as the ruler mode
    if (!data?.rulerStyle && data?.rulerMode && data.rulerMode !== 'off') this.settings.rulerStyle = data.rulerMode;
  }

  /** Tell the user once what this release changed. */
  private async showWhatsNew(isNewInstall: boolean) {
    if (this.settings.lastSeenVersion === WHATS_NEW_VERSION) return;
    this.settings.lastSeenVersion = WHATS_NEW_VERSION;
    await this.saveSettings();
    new WhatsNewModal(this.app, isNewInstall, () => { this.openSettingsModal(); }).open();
  }

  async saveSettings() {
    this.saveDeviceSettings();
    await this.saveData(this.settings);
  }

  /** Another device's changes arrived through sync: reload, so we don't write old data over them. */
  async onExternalSettingsChange() {
    await this.loadSettings();
    this.overrideBase = null;
    this.loadDeviceSettings();
    this.applyStyles();
    this.applyNoteTheme();
    this.settingsModal?.onOpen();
  }

  getDeviceKind(): DeviceKind {
    return Platform.isPhone ? 'phone' : Platform.isTablet ? 'tablet' : 'desktop';
  }

  /** The id this screen was saved under before 1.2.0. */
  private getLegacyDeviceId(): string {
    const os = Platform.isIosApp ? 'ios'
      : Platform.isAndroidApp ? 'android'
      : Platform.isMacOS ? 'mac'
      : Platform.isWin ? 'win'
      : Platform.isLinux ? 'linux'
      : 'other';
    const id = `device_${window.screen.width}x${window.screen.height}_${os}`;
    return id.replace(/[^a-zA-Z0-9_]/g, '_');
  }

  /**
   * Use this kind of device's profile, or start from what 1.1.x saved for it.
   * Old entries are kept, so each device can still find its own and a downgrade still works.
   * Returns false when nothing was saved for this kind of device.
   */
  loadDeviceSettings(): boolean {
    const saved = this.settings.deviceSettings;
    const legacyId = findLegacyId(Object.keys(saved), this.getLegacyDeviceId(), this.deviceId);
    const config = saved[this.deviceId] ?? (legacyId ? saved[legacyId] : undefined);
    if (!config) return false;

    const s = this.settings;
    s.fontSize            = config.fontSize;
    s.lineHeight          = config.lineHeight;
    s.letterSpacing       = config.letterSpacing;
    s.fontFamily          = config.fontFamily;
    s.fontWeight          = config.fontWeight;
    s.paragraphSpacing    = config.paragraphSpacing;
    s.maxWidth            = config.maxWidth;
    s.pageMargin          = config.pageMargin;
    s.textAlign           = config.textAlign;
    s.backgroundColor     = config.backgroundColor;
    s.textColor           = config.textColor;
    s.currentTheme        = config.currentTheme;
    // a copy, so that editing this profile leaves the old entry as it was
    s.themeCustomizations = { ...(config.themeCustomizations ?? {}) };
    s.aidsOnly            = config.aidsOnly        ?? s.aidsOnly;
    s.rulerMode           = config.rulerMode       ?? s.rulerMode;
    s.rulerStyle          = config.rulerStyle      ?? s.rulerStyle;
    s.rulerFollow         = config.rulerFollow     ?? s.rulerFollow;
    s.rulerLines          = config.rulerLines      ?? s.rulerLines;
    s.paragraphFocus      = config.paragraphFocus  ?? s.paragraphFocus;
    s.warmFilter          = config.warmFilter      ?? s.warmFilter;
    s.boldStarts          = config.boldStarts      ?? s.boldStarts;
    s.boldStrength        = config.boldStrength    ?? s.boldStrength;
    s.applyInEditor       = config.applyInEditor   ?? s.applyInEditor;
    s.cjkIndent           = config.cjkIndent       ?? s.cjkIndent;
    s.verticalWriting     = config.verticalWriting ?? s.verticalWriting;
    return true;
  }

  saveDeviceSettings() {
    const s = this.settings;
    // switches and reading aids: saved even while a note theme is showing
    const own = {
      aidsOnly:        s.aidsOnly,
      rulerMode:       s.rulerMode,
      rulerStyle:      s.rulerStyle,
      rulerFollow:     s.rulerFollow,
      rulerLines:      s.rulerLines,
      paragraphFocus:  s.paragraphFocus,
      warmFilter:      s.warmFilter,
      boldStarts:      s.boldStarts,
      boldStrength:    s.boldStrength,
      applyInEditor:   s.applyInEditor,
      cjkIndent:       s.cjkIndent,
      verticalWriting: s.verticalWriting,
    };
    // While a note-specific theme is showing, keep the saved look on the real theme
    if (this.overrideBase !== null) {
      const saved = s.deviceSettings[this.deviceId];
      if (saved) Object.assign(saved, own);
      return;
    }
    s.deviceSettings[this.deviceId] = {
      fontSize:            s.fontSize,
      lineHeight:          s.lineHeight,
      letterSpacing:       s.letterSpacing,
      fontFamily:          s.fontFamily,
      fontWeight:          s.fontWeight,
      paragraphSpacing:    s.paragraphSpacing,
      maxWidth:            s.maxWidth,
      pageMargin:          s.pageMargin,
      textAlign:           s.textAlign,
      backgroundColor:     s.backgroundColor,
      textColor:           s.textColor,
      currentTheme:        s.currentTheme,
      themeCustomizations: s.themeCustomizations,
      ...own
    };
  }

  /** Turning bold word starts off is pure CSS; turning it on needs the notes drawn again. */
  private redrawForBold() {
    const wanted = this.settings.boldStarts ? this.settings.boldStrength : null;
    if (wanted === this.drawnBold) return;
    this.drawnBold = wanted;
    if (!wanted) return;
    this.app.workspace.iterateAllLeaves(leaf => {
      if (leaf.view instanceof MarkdownView) leaf.view.previewMode.rerender(true);
    });
  }

  /** Redraw the reading aids, e.g. when the panel starts or stops covering the note. */
  refreshAids() {
    this.aids?.update();
  }

  isVertical(): boolean {
    return !this.settings.aidsOnly && this.settings.verticalWriting;
  }

  /** Master switch: on leaves notes as Obsidian shows them; reading aids and warm filter stay. */
  async setAidsOnly(value: boolean) {
    this.settings.aidsOnly = value;
    await this.saveSettings();
    this.applyStyles();
    this.settingsModal?.onOpen();
    new Notice(value ? 'Reading aids only: on' : 'Reading aids only: off');
  }

  detectAndApplySystemTheme() {
    const isDarkMode = document.body.classList.contains('theme-dark');
    if (isDarkMode) void this.switchTheme('night');
  }

  /** A leftover scroll offset from the other writing direction would push the text out of view. */
  private resetReadingScroll() {
    window.requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>('.markdown-reading-view .markdown-preview-view').forEach(el => {
        el.scrollTop = 0;
        el.scrollLeft = 0;
      });
    });
  }

  /** Preset themes plus the user's own. */
  allThemes(): Record<string, ThemeDef> {
    const out: Record<string, ThemeDef> = {};
    Object.keys(PRESET_THEMES).forEach(k => { out[k] = PRESET_THEMES[k as keyof typeof PRESET_THEMES]; });
    Object.keys(this.settings.customThemes).forEach(k => {
      const t = this.settings.customThemes[k];
      if (t) out[k] = t;
    });
    return out;
  }

  /** Save the current typography and layout, with the given colors, as a new theme. */
  async createCustomTheme(name: string, bg: string, text: string, dark: boolean): Promise<boolean> {
    const trimmed = name.trim().slice(0, 40);
    if (!trimmed) {
      new Notice('Enter a theme name');
      return false;
    }
    const s = this.settings;
    const id = `custom-${Date.now().toString(36)}`;
    s.customThemes[id] = {
      name: trimmed,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      darkMode: dark,
      fontFamily: s.fontFamily,
      fontWeight: s.fontWeight,
      paragraphSpacing: s.paragraphSpacing,
      textAlign: s.textAlign,
      backgroundColor: bg,
      textColor: text,
      maxWidth: s.maxWidth,
      pageMargin: s.pageMargin,
    };
    await this.switchTheme(id, true);
    new Notice(`Saved theme ${trimmed}`);
    return true;
  }

  async deleteCustomTheme(id: string) {
    delete this.settings.customThemes[id];
    delete this.settings.themeCustomizations[id];
    if (this.settings.currentTheme === id) await this.switchTheme('original', true);
    else await this.saveSettings();
    this.applyNoteTheme();
  }

  /** All custom themes as shareable text, or '' when there are none. */
  exportThemes(): string {
    const themes = Object.keys(this.settings.customThemes).map(k => this.settings.customThemes[k]);
    if (themes.length === 0) return '';
    return JSON.stringify({ readease: 1, themes }, null, 2);
  }

  async importThemes(text: string): Promise<boolean> {
    try {
      const themes = parseThemeExport(text);
      themes.forEach((t, i) => {
        this.settings.customThemes[`custom-${Date.now().toString(36)}${i}`] = t;
      });
      await this.saveSettings();
      new Notice(`Imported ${themes.length} theme${themes.length === 1 ? '' : 's'}`);
      return true;
    } catch (e) {
      new Notice(e instanceof Error ? e.message : 'Import failed');
      return false;
    }
  }

  /** The theme the active note asks for (property first, then folder rule). */
  private resolveNoteTheme(): string | null {
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== 'md') return null;
    const themes = this.allThemes();
    const prop: unknown = this.app.metadataCache.getFileCache(file)?.frontmatter?.['readease-theme'];
    if (typeof prop === 'string') {
      const key = resolveThemeKey(prop, themes);
      if (key) return key;
    }
    const byFolder = matchFolderRule(file.path, this.settings.folderRules);
    return byFolder && themes[byFolder] ? byFolder : null;
  }

  /** Show the active note's theme, and go back to the usual one when it has none. */
  applyNoteTheme() {
    const target = this.settings.noteThemes ? this.resolveNoteTheme() : null;
    if (target) {
      if (target === this.settings.currentTheme) return;
      if (this.overrideBase === null) this.overrideBase = this.settings.currentTheme;
      void this.switchTheme(target, true, false);
    } else if (this.overrideBase !== null) {
      const base = this.overrideBase;
      this.overrideBase = null;
      if (base !== this.settings.currentTheme) void this.switchTheme(base, true, false);
    }
  }

  async setNoteTheme(set: boolean) {
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== 'md') {
      new Notice('Open a note first');
      return;
    }
    const theme = this.allThemes()[this.settings.currentTheme];
    await this.app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
      if (set) fm['readease-theme'] = theme ? theme.name : this.settings.currentTheme;
      else delete fm['readease-theme'];
    });
    new Notice(set ? 'Theme saved to this note' : 'Theme removed from this note');
  }

  /**
   * Apply the theme chosen for the current moment (system mode or time of day).
   * It only acts when that target changes, so a manual pick is kept until the next change.
   */
  checkAutoTheme(force = false) {
    const s = this.settings;
    if (s.autoTheme === 'off') {
      this.lastAutoTarget = null;
      return;
    }
    if (this.overrideBase !== null) return;
    let dark: boolean;
    if (s.autoTheme === 'system') {
      dark = document.body.classList.contains('theme-dark');
    } else {
      const now = new Date();
      dark = isNightTime(now.getHours() * 60 + now.getMinutes(), s.nightStart, s.nightEnd);
    }
    const target = dark ? s.autoDarkTheme : s.autoLightTheme;
    if (!force && target === this.lastAutoTarget) return;
    this.lastAutoTarget = target;
    if (target !== s.currentTheme) void this.switchTheme(target, true);
  }

  async switchTheme(themeKey: string, silent = false, persist = true) {
    const theme = this.allThemes()[themeKey];
    if (!theme) return;
    if (persist) this.overrideBase = null;

    this.settings.currentTheme = themeKey;
    const customization = this.settings.themeCustomizations[themeKey];

    if (customization) {
      this.settings.fontSize         = customization.fontSize;
      this.settings.lineHeight       = customization.lineHeight;
      this.settings.letterSpacing    = customization.letterSpacing;
      this.settings.fontFamily       = customization.fontFamily;
      this.settings.fontWeight       = customization.fontWeight;
      this.settings.paragraphSpacing = customization.paragraphSpacing;
      this.settings.maxWidth         = customization.maxWidth;
      this.settings.pageMargin       = customization.pageMargin;
      this.settings.textAlign        = customization.textAlign;
    } else {
      this.settings.fontSize         = theme.fontSize;
      this.settings.lineHeight       = theme.lineHeight;
      this.settings.letterSpacing    = theme.letterSpacing;
      this.settings.fontFamily       = theme.fontFamily;
      this.settings.fontWeight       = theme.fontWeight;
      this.settings.paragraphSpacing = theme.paragraphSpacing;
      this.settings.textAlign        = theme.textAlign;
      this.settings.maxWidth         = theme.maxWidth ?? 700;
      this.settings.pageMargin       = theme.pageMargin ?? 40;
    }

    this.settings.backgroundColor = theme.backgroundColor;
    this.settings.textColor       = theme.textColor;
    this.settings.darkMode        = theme.darkMode;

    if (persist) await this.saveSettings();
    this.applyStyles();
    if (silent) {
      this.settingsModal?.onOpen();
    } else {
      new Notice(`Switched to ${theme.name}`);
    }
  }

  saveThemeCustomization() {
    const t = this.settings.currentTheme;
    this.settings.themeCustomizations[t] = {
      fontSize:         this.settings.fontSize,
      lineHeight:       this.settings.lineHeight,
      letterSpacing:    this.settings.letterSpacing,
      fontFamily:       this.settings.fontFamily,
      fontWeight:       this.settings.fontWeight,
      paragraphSpacing: this.settings.paragraphSpacing,
      maxWidth:         this.settings.maxWidth,
      pageMargin:       this.settings.pageMargin,
      textAlign:        this.settings.textAlign
    };
  }

  async resetCurrentTheme() {
    const t = this.settings.currentTheme;
    delete this.settings.themeCustomizations[t];
    await this.switchTheme(t);
    new Notice('Reset to theme defaults');
  }

  /** 把目前設定寫成 CSS 變數；實際樣式規則全部在 styles.css */
  applyStyles() {
    const s = this.settings;
    document.body.toggleClass('readease-active', !s.aidsOnly);
    document.body.toggleClass('readease-cjk-indent', s.cjkIndent);
    document.body.toggleClass('readease-vertical', s.verticalWriting);
    document.body.toggleClass('readease-edit', s.applyInEditor);
    document.body.toggleClass('readease-bold', s.boldStarts);
    // from 600 up, many fonts have no visibly heavier face left for ease bold
    document.body.toggleClass('readease-bold-stroke', !s.aidsOnly && s.fontWeight >= 600);
    this.redrawForBold();
    const vertical = this.isVertical();
    if (vertical !== this.lastVertical) {
      this.lastVertical = vertical;
      this.resetReadingScroll();
    }
    document.body.setCssProps({
      '--readease-bg':        s.backgroundColor,
      // only built-in themes carry a gradient; the solid colour stays underneath
      '--readease-bg-image':  this.allThemes()[s.currentTheme]?.backgroundImage ?? 'none',
      '--readease-text':      s.textColor,
      '--readease-margin':    `${s.pageMargin}px`,
      '--readease-font':      s.fontFamily,
      '--readease-size':      `${s.fontSize}px`,
      '--readease-weight':    String(s.fontWeight),
      '--readease-line':      String(s.lineHeight),
      '--readease-letter':    `${s.letterSpacing}px`,
      '--readease-align':     s.textAlign,
      '--readease-max-width': s.maxWidth > 0 ? `${s.maxWidth}px` : 'none',
      '--readease-paragraph': `${s.paragraphSpacing}em`,
      '--readease-link':      s.darkMode ? '#58a6ff' : '#0969da',
    });

    // 網上字體只在被選用時才下載
    const web = FONT_OPTIONS.find(o => o.value === s.fontFamily)?.web;
    if (web && !s.aidsOnly) void ensureWebFont(web);

    this.aids?.update();
  }
}

// ============================================================
// ReadingSettingsPanel
// ============================================================
class ReadingSettingsPanel extends FloatingPanel {
  private lastClickTime: Record<string, number> = {};
  private dragging = false;
  private offsetX  = 0;
  private offsetY  = 0;
  private tab: 'look' | 'aids' = 'look';

  // controls that only do something in reading view, and the notes explaining why
  private readingOnly: HTMLElement[] = [];
  /** 儲存自訂值、寫入設定並重新套用樣式 */
  private async commit() {
    this.plugin.saveThemeCustomization();
    await this.plugin.saveSettings();
    this.plugin.applyStyles();
  }

  // ----------------------------------------------------------
  createSliderWithProgress(
    container: HTMLElement,
    name: string,
    min: number,
    max: number,
    step: number,
    currentValue: number,
    unit: string,
    onChange: (value: number) => Promise<void>
  ) {
    const wrap = container.createDiv({ cls: 'readease-row' });

    const topRow = wrap.createDiv({ cls: 'readease-row-top' });
    topRow.createDiv({ cls: 'readease-row-label', text: name });
    const valueEl = topRow.createDiv({
      cls: 'slider-value-label',
      text: `${currentValue}${unit}`
    });

    const sliderWrap = wrap.createDiv({ cls: 'readease-slider-wrap' });
    new Setting(sliderWrap).addSlider(slider => {
      const sliderEl = slider.sliderEl;
      // the fill ends under the centre of the thumb, so it only needs the 0–1 position
      const updateProgress = (val: number) => {
        const ratio = max > min ? (val - min) / (max - min) : 0;
        sliderEl.setCssProps({ '--slider-ratio': `${Math.min(1, Math.max(0, ratio))}` });
        valueEl.textContent = `${Math.round(val * 100) / 100}${unit}`;
      };
      slider
        .setLimits(min, max, step)
        .setValue(currentValue)
        .onChange(async (val) => { updateProgress(val); await onChange(val); });
      // the browser snaps the value to the step grid, so show what the slider really holds
      updateProgress(sliderEl.valueAsNumber);
    });
  }

  // ----------------------------------------------------------
  createDropdownRow(
    container: HTMLElement,
    label: string,
    options: { value: string; display: string }[],
    currentValue: string,
    onChange: (value: string) => Promise<void>
  ) {
    const wrap = container.createDiv({ cls: 'readease-row' });
    wrap.createDiv({ cls: 'readease-row-label', text: label });

    const dropWrap = wrap.createDiv();
    new Setting(dropWrap).addDropdown(dropdown => {
      options.forEach(opt => { dropdown.addOption(opt.value, opt.display); });
      if (!options.some(opt => opt.value === currentValue)) dropdown.addOption(currentValue, 'Custom');
      dropdown.setValue(currentValue);
      dropdown.onChange(async (val) => { await onChange(val); });
    });
  }

  // ----------------------------------------------------------
  createToggleRow(
    container: HTMLElement,
    label: string,
    currentValue: boolean,
    onChange: (value: boolean) => Promise<void>
  ) {
    const wrap = container.createDiv({ cls: 'readease-row readease-row-inline' });
    wrap.createDiv({ cls: 'readease-row-label', text: label });
    new Setting(wrap.createDiv()).addToggle(toggle => {
      toggle.setValue(currentValue).onChange(async (val) => { await onChange(val); });
    });
  }

  // ----------------------------------------------------------
  private async handleThemeClick(key: string) {
    const now  = Date.now();
    const last = this.lastClickTime[key] ?? 0;
    const dbl  = (now - last) < 400;
    this.lastClickTime[key] = now;
    if (key === this.plugin.settings.currentTheme && dbl) {
      await this.plugin.resetCurrentTheme();
    } else {
      await this.plugin.switchTheme(key);
    }
    this.onOpen();
  }

  private async handleResetClick() {
    await this.plugin.resetCurrentTheme();
    this.onOpen();
  }

  // ----------------------------------------------------------
  onOpen() {
    const { contentEl, modalEl } = this;

    contentEl.empty();
    contentEl.addClass('reading-settings-modal');

    const isMobile = window.innerWidth < 768;
    modalEl.addClass('readease-modal');
    modalEl.toggleClass('readease-modal-mobile', isMobile);
    modalEl.toggleClass('readease-modal-desktop', !isMobile);
    modalEl.setCssProps({
      '--readease-modal-opacity': String(this.plugin.settings.modalOpacity ?? 1)
    });

    // ===== Header =====
    const stickyHeader = contentEl.createDiv({ cls: 'rm-sticky-header' });

    if (!isMobile) {
      stickyHeader.addEventListener('mousedown', (e) => { this.onMouseDown(e); });
    }

    const titleDiv = stickyHeader.createDiv({ cls: 'readease-title' });
    titleDiv.createSpan({ text: '☰', cls: 'readease-title-icon' });
    titleDiv.createEl('h2', { text: this.plugin.manifest.name, cls: 'readease-title-text' });

    modalEl.toggleClass('readease-minimized', this.minimized);
    this.createHeaderButtons(stickyHeader);

    // ===== 滾動區 =====
    const scrollArea = contentEl.createDiv({ cls: 'readease-scroll-area' });
    const scroll = scrollArea.createDiv({ cls: 'readease-scroll' });

    const s = this.plugin.settings;
    const paneLook = scroll.createDiv({ cls: 'readease-pane' });
    const paneAids = scroll.createDiv({ cls: 'readease-pane' });

    // ==========================================
    // PINNED: editing-mode switch + tabs (outside the scroll area)
    // ==========================================
    const pin = contentEl.createDiv({ cls: 'readease-pin' });
    scrollArea.before(pin);
    this.createToggleRow(
      pin, 'Apply in editing mode', s.applyInEditor,
      async (v) => {
        s.applyInEditor = v;
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
        lookHint.setText(v ? 'Applies in reading view and editing mode' : 'Applies in reading view. Turn on editing mode above to use it in the editor too.');
      }
    );
    this.createToggleRow(
      pin, 'Apply reading aids only', s.aidsOnly,
      async (v) => { await this.plugin.setAidsOnly(v); }
    );
    const tabBar = pin.createDiv({ cls: 'readease-tabs' });
    const panes: { id: 'look' | 'aids'; label: string; el: HTMLElement }[] = [
      { id: 'look',    label: 'Appearance',   el: paneLook    },
      { id: 'aids',    label: 'Reading aids', el: paneAids },
    ];
    const tabButtons: HTMLElement[] = [];
    const showTab = (id: 'look' | 'aids') => {
      this.tab = id;
      panes.forEach((pane, i) => {
        pane.el.toggleClass('is-active', pane.id === id);
        tabButtons[i]?.toggleClass('is-active', pane.id === id);
      });
      scrollArea.scrollTop = 0;
    };
    panes.forEach(pane => {
      const btn = tabBar.createEl('button', { text: pane.label, cls: 'readease-tab' });
      btn.addEventListener('click', () => { showTab(pane.id); });
      tabButtons.push(btn);
    });

    // ==========================================
    // TAB 1: APPEARANCE (everything the master switch turns off)
    // ==========================================
    const lookHint = paneLook.createDiv({ cls: 'readease-theme-hint' });

    // Themes
    const themeBlock = paneLook.createDiv();
    themeBlock.createDiv({ cls: 'section-title', text: 'Themes' });

    const currentTheme = s.currentTheme;
    if (s.themeCustomizations[currentTheme]) {
      themeBlock.createDiv({ cls: 'readease-theme-hint', text: 'Double-click to reset theme' });
    }

    const themeGrid = themeBlock.createDiv({ cls: 'readease-theme-grid' });
    const allThemes = this.plugin.allThemes();
    Object.keys(allThemes).forEach(key => {
      const theme = allThemes[key];
      if (!theme) return;
      const hasCustom = !!s.themeCustomizations[key];
      const isActive  = s.currentTheme === key;
      const btn = themeGrid.createEl('button', {
        text: theme.name + (hasCustom ? ' ✦' : ''),
        cls: isActive ? ['readease-theme-btn', 'is-active'] : ['readease-theme-btn']
      });
      btn.setCssProps({
        '--readease-btn-bg': theme.backgroundColor,
        '--readease-btn-image': theme.backgroundImage ?? 'none',
        '--readease-btn-fg': theme.textColor
      });
      btn.addEventListener('click', () => { void this.handleThemeClick(key); });
    });

    // Typography
    const fontBlock = paneLook.createDiv();
    fontBlock.createDiv({ cls: 'section-title', text: 'Typography' });
    this.createSliderWithProgress(
      fontBlock, 'Size', 12, 32, 1, s.fontSize, 'px',
      async (v) => { s.fontSize = v; await this.commit(); }
    );
    this.createSliderWithProgress(
      fontBlock, 'Weight', 300, 700, 100, s.fontWeight, '',
      async (v) => { s.fontWeight = v; await this.commit(); }
    );
    this.createDropdownRow(
      fontBlock, 'Font', FONT_OPTIONS, s.fontFamily,
      async (v) => { s.fontFamily = v; await this.commit(); }
    );

    // Spacing
    const spacingBlock = paneLook.createDiv();
    spacingBlock.createDiv({ cls: 'section-title', text: 'Spacing' });
    this.createSliderWithProgress(
      spacingBlock, 'Line', 1.0, 2.5, 0.05, s.lineHeight, '',
      async (v) => { s.lineHeight = v; await this.commit(); }
    );
    this.createSliderWithProgress(
      spacingBlock, 'Letter', -1, 3, 0.1, s.letterSpacing, 'px',
      async (v) => { s.letterSpacing = v; await this.commit(); }
    );
    this.createSliderWithProgress(
      spacingBlock, 'Paragraph', 0.5, 2.5, 0.1, s.paragraphSpacing, 'em',
      async (v) => { s.paragraphSpacing = v; await this.commit(); }
    );

    // Layout
    const layoutBlock = paneLook.createDiv();
    layoutBlock.createDiv({ cls: 'section-title', text: 'Layout' });
    this.createSliderWithProgress(
      layoutBlock, 'Width', 0, 1200, 50, s.maxWidth, 'px',
      async (v) => { s.maxWidth = v; await this.commit(); }
    );
    this.createSliderWithProgress(
      layoutBlock, 'Margin', 0, 100, 5, s.pageMargin, 'px',
      async (v) => { s.pageMargin = v; await this.commit(); }
    );
    this.createDropdownRow(
      layoutBlock, 'Align',
      [
        { value: 'left',    display: 'Left'    },
        { value: 'justify', display: 'Justify' },
        { value: 'center',  display: 'Center'  },
      ],
      s.textAlign,
      async (v) => { s.textAlign = v; await this.commit(); }
    );

    // Chinese reading
    const cjkBlock = paneLook.createDiv();
    cjkBlock.createDiv({ cls: 'section-title', text: 'Chinese reading' });
    this.createToggleRow(
      cjkBlock, 'First-line indent', s.cjkIndent,
      async (v) => { s.cjkIndent = v; await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );
    this.createToggleRow(
      cjkBlock, 'Vertical writing', s.verticalWriting,
      async (v) => { s.verticalWriting = v; await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );
    cjkBlock.createDiv({ cls: 'readease-theme-hint', text: 'Vertical writing is experimental, for reading view only, and hides the ruler' });

    // Auto theme
    const autoBlock = paneLook.createDiv();
    autoBlock.createDiv({ cls: 'section-title', text: 'Auto theme' });
    this.createDropdownRow(
      autoBlock, 'Switch theme',
      [
        { value: 'off',      display: 'Off'           },
        { value: 'system',   display: 'Follow system' },
        { value: 'schedule', display: 'By time'       },
      ],
      s.autoTheme,
      async (v) => {
        s.autoTheme = v as AutoThemeMode;
        await this.plugin.saveSettings();
        this.plugin.checkAutoTheme(true);
      }
    );
    if (s.autoTheme !== 'off') {
      autoBlock.createDiv({ cls: 'readease-theme-hint', text: 'Choose the themes and times in the plugin settings' });
    }

    // Reset
    const resetBlock = paneLook.createDiv({ cls: 'readease-reset-block' });
    const resetBtn = resetBlock.createEl('button', {
      text: 'Reset theme',
      cls: ['readease-reset-btn', 'mod-warning']
    });
    resetBtn.addEventListener('click', () => { void this.handleResetClick(); });

    // ==========================================
    // TAB 2: READING AIDS (reading view and editing mode)
    // ==========================================
    paneAids.createDiv({ cls: 'readease-theme-hint', text: 'These work in reading view and editing mode, except Ease bold' });

    const rulerBlock = paneAids.createDiv();
    rulerBlock.createDiv({ cls: 'section-title', text: 'Ruler' });
    let rulerOptions: HTMLElement | null = null;
    const enableRulerOptions = (on: boolean) => {
      rulerOptions?.toggleClass('readease-is-off', !on);
      rulerOptions?.toggleAttribute('inert', !on);
    };
    this.createToggleRow(
      rulerBlock, 'Reading ruler', s.rulerMode !== 'off',
      async (v) => {
        s.rulerMode = v ? s.rulerStyle : 'off';
        enableRulerOptions(v);
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
      }
    );
    rulerOptions = rulerBlock.createDiv();
    this.createDropdownRow(
      rulerOptions, 'Style',
      [
        { value: 'highlight', display: 'Highlight' },
        { value: 'spotlight', display: 'Spotlight' },
      ],
      s.rulerStyle,
      async (v) => {
        s.rulerStyle = v as RulerStyle;
        if (s.rulerMode !== 'off') s.rulerMode = s.rulerStyle;
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
      }
    );
    this.createDropdownRow(
      rulerOptions, 'Height',
      [
        { value: '1', display: '1 line'  },
        { value: '2', display: '2 lines' },
        { value: '3', display: '3 lines' },
      ],
      String(s.rulerLines),
      async (v) => { s.rulerLines = Number(v); await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );
    this.createToggleRow(
      rulerOptions, 'Follow pointer', s.rulerFollow,
      async (v) => { s.rulerFollow = v; await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );
    enableRulerOptions(s.rulerMode !== 'off');

    const focusBlock = paneAids.createDiv();
    focusBlock.createDiv({ cls: 'section-title', text: 'Focus' });
    this.createToggleRow(
      focusBlock, 'Paragraph focus', s.paragraphFocus,
      async (v) => { s.paragraphFocus = v; await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );

    const boldBlock = paneAids.createDiv();
    boldBlock.createDiv({ cls: 'section-title', text: 'Ease bold' });
    let strengthRow: HTMLElement | null = null;
    const enableStrength = (on: boolean) => {
      strengthRow?.toggleClass('readease-is-off', !on);
      strengthRow?.toggleAttribute('inert', !on);
    };
    this.createToggleRow(
      boldBlock, 'Ease bold', s.boldStarts,
      async (v) => {
        s.boldStarts = v;
        enableStrength(v);
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
      }
    );
    strengthRow = boldBlock.createDiv();
    this.createDropdownRow(
      strengthRow, 'Strength',
      [
        { value: 'low',    display: 'Low'    },
        { value: 'medium', display: 'Medium' },
        { value: 'high',   display: 'High'   },
      ],
      s.boldStrength,
      async (v) => { s.boldStrength = v as BoldStrength; await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );
    enableStrength(s.boldStarts);
    boldBlock.createDiv({ cls: 'readease-theme-hint', text: 'Bolds the first letters of each word (Latin letters only)' });

    const eyeBlock = paneAids.createDiv();
    eyeBlock.createDiv({ cls: 'section-title', text: 'Eye care' });
    this.createSliderWithProgress(
      eyeBlock, 'Warm filter', 0, 100, 5, s.warmFilter, '%',
      async (v) => { s.warmFilter = v; await this.plugin.saveSettings(); this.plugin.applyStyles(); }
    );
    eyeBlock.createDiv({ cls: 'readease-theme-hint', text: 'The warm filter covers the whole screen' });

    // Controls that change nothing while the master switch is on
    const off = s.aidsOnly;
    [pin.children[0], ...Array.from(paneLook.children)].forEach(el => {
      if (!(el instanceof HTMLElement) || el === lookHint) return;
      el.toggleClass('readease-is-off', off);
      el.toggleAttribute('inert', off);
    });
    if (off) lookHint.setText('Reading aids only is on. Theme and typography are not applied.');

    // Paragraph spacing and vertical writing have no effect while editing
    const paragraphRow = spacingBlock.lastElementChild;
    const verticalRow = cjkBlock.children[2];
    this.readingOnly = [];
    [paragraphRow, verticalRow, boldBlock].forEach(row => {
      if (!(row instanceof HTMLElement) || !row.parentElement) return;
      const note = row.parentElement.createDiv({ cls: 'readease-theme-hint readease-mode-note', text: 'Reading view only' });
      row.after(note);
      this.readingOnly.push(row, note);
    });
    this.onViewChange();

    showTab(this.tab);
  }

  protected onViewChange() {
    const editing = this.isEditing();
    this.readingOnly.forEach(el => {
      if (el.hasClass('readease-mode-note')) {
        el.toggleClass('is-shown', editing);
        return;
      }
      el.toggleClass('readease-is-off', editing);
      el.toggleAttribute('inert', editing);
    });
  }

  onMouseDown(e: MouseEvent) {
    if (e.button !== 0) return;
    this.dragging = true;
    const rect   = this.modalEl.getBoundingClientRect();
    this.offsetX = e.clientX - rect.left;
    this.offsetY = e.clientY - rect.top;
    e.preventDefault();
    document.body.addClass('readease-dragging');
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup',   this.onMouseUp);
  }

  // 使用箭頭函式屬性，確保 add / removeEventListener 用的是同一個參照
  private onMouseMove = (e: MouseEvent) => {
    if (!this.dragging) return;
    this.moveTo(e.clientX - this.offsetX, e.clientY - this.offsetY);
  };

  private onMouseUp = () => {
    this.dragging = false;
    document.body.removeClass('readease-dragging');
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup',   this.onMouseUp);
  };

  onClose() {
    this.onMouseUp();
    this.contentEl.empty();
    this.plugin.settingsModal = null;
  }
}
