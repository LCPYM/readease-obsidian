import { App, Notice, PluginSettingTab, Setting } from "obsidian";
import type { ThemeDef, FolderRule } from "./themes";
import type { BoldStrength } from "./boldstarts";
import ReadEasePlugin from "./main";
import { FONT_OPTIONS } from "./fonts";

export interface ReadEaseSettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  darkMode: boolean;
  pageMargin: number;
  fontFamily: string;
  maxWidth: number;
  textAlign: string;
  fontWeight: number;
  paragraphSpacing: number;
  currentTheme: string;
  backgroundColor: string;
  textColor: string;
  deviceSettings: { [deviceId: string]: DeviceSettings };
  modalOpacity: number;
  themeCustomizations: { [themeName: string]: ThemeCustomization };  // 新增：每個主題的自訂值
  // 護眼
  autoTheme: AutoThemeMode;
  autoLightTheme: string;
  autoDarkTheme: string;
  nightStart: string;   // "HH:MM"
  nightEnd: string;     // "HH:MM"
  warmFilter: number;   // 0–100
  // 閱讀輔助
  rulerMode: RulerMode;
  rulerStyle: RulerStyle;  // used when the ruler is switched on
  rulerFollow: boolean;  // true = follow pointer, false = fixed in the middle
  rulerLines: number;    // 1–3 lines tall
  paragraphFocus: boolean;
  boldStarts: boolean;   // bold the first letters of Latin words (reading view)
  boldStrength: BoldStrength;
  // 自訂主題、依筆記套用、中文閱讀
  customThemes: { [id: string]: ThemeDef };
  noteThemes: boolean;
  folderRules: FolderRule[];
  cjkIndent: boolean;
  verticalWriting: boolean;
  applyInEditor: boolean;
  aidsOnly: boolean;  // true = leave the note's look alone
  lastSeenVersion: string;  // last release whose "what's new" popup was shown
}

export type AutoThemeMode = 'off' | 'system' | 'schedule';
export type RulerStyle = 'highlight' | 'spotlight';
export type RulerMode = 'off' | RulerStyle;

/** What each kind of device keeps for itself. Everything else is shared. */
export interface DeviceSettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontFamily: string;
  fontWeight: number;
  paragraphSpacing: number;
  maxWidth: number;
  pageMargin: number;
  textAlign: string;
  backgroundColor: string;
  textColor: string;
  currentTheme: string;
  themeCustomizations: { [themeName: string]: ThemeCustomization };
  // the rest is missing in data saved before 1.2.0
  aidsOnly?: boolean;
  rulerMode?: RulerMode;
  rulerStyle?: RulerStyle;
  rulerFollow?: boolean;
  rulerLines?: number;
  paragraphFocus?: boolean;
  boldStarts?: boolean;
  boldStrength?: BoldStrength;
  warmFilter?: number;
  applyInEditor?: boolean;
  cjkIndent?: boolean;
  verticalWriting?: boolean;
}

export interface ThemeCustomization {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontFamily: string;
  fontWeight: number;
  paragraphSpacing: number;
  maxWidth: number;
  pageMargin: number;
  textAlign: string;
}

export const DEFAULT_SETTINGS: ReadEaseSettings = {
  fontSize: 16,
  lineHeight: 1.6,
  letterSpacing: 0,
  darkMode: false,
  pageMargin: 40,
  fontFamily: 'system-ui',
  maxWidth: 700,
  textAlign: 'left',
  fontWeight: 400,
  paragraphSpacing: 1.0,
  currentTheme: 'original',
  backgroundColor: '#ffffff',
  textColor: '#2e3338',
  deviceSettings: {},
  modalOpacity: 0.5,
  themeCustomizations: {},
  autoTheme: 'off',
  autoLightTheme: 'original',
  autoDarkTheme: 'night',
  nightStart: '20:00',
  nightEnd: '07:00',
  warmFilter: 0,
  rulerMode: 'off',
  rulerStyle: 'highlight',
  rulerFollow: true,
  rulerLines: 1,
  paragraphFocus: false,
  boldStarts: false,
  boldStrength: 'medium',
  customThemes: {},
  noteThemes: true,
  folderRules: [],
  cjkIndent: false,
  verticalWriting: false,
  applyInEditor: false,
  aidsOnly: false,
  lastSeenVersion: ''
}

export const PRESET_THEMES = {
  original: {
    name: 'Original',
    fontSize: 16,
    lineHeight: 1.6,
    letterSpacing: 0,
    darkMode: false,
    fontFamily: 'system-ui',
    fontWeight: 400,
    paragraphSpacing: 1.0,
    textAlign: 'left',
    backgroundColor: '#ffffff',
    textColor: '#2e3338'
  },
  sepia: {
    name: 'Sepia',
    fontSize: 16,
    lineHeight: 1.65,
    letterSpacing: 0.1,
    darkMode: false,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.2,
    textAlign: 'left',
    backgroundColor: '#f4ecd8',
    textColor: '#5b4636'
  },
  gray: {
    name: 'Gray',
    fontSize: 16,
    lineHeight: 1.6,
    letterSpacing: 0,
    darkMode: false,
    fontFamily: 'system-ui',
    fontWeight: 400,
    paragraphSpacing: 1.1,
    textAlign: 'left',
    backgroundColor: '#e8e8e8',
    textColor: '#1a1a1a'
  },
  paper: {
    name: 'Paper',
    fontSize: 17,
    lineHeight: 1.7,
    letterSpacing: 0.1,
    darkMode: false,
    fontFamily: '"Times New Roman", Times, serif',
    fontWeight: 400,
    paragraphSpacing: 1.3,
    textAlign: 'justify',
    backgroundColor: '#fefefe',
    textColor: '#333333'
  },
  calm: {
    name: 'Calm',
    fontSize: 16,
    lineHeight: 1.8,
    letterSpacing: 0.3,
    darkMode: false,
    fontFamily: 'Georgia, serif',
    fontWeight: 300,
    paragraphSpacing: 1.4,
    textAlign: 'left',
    backgroundColor: '#e8f4f8',
    textColor: '#2c5364'
  },
  sakura: {
    name: 'Sakura',
    fontSize: 16,
    lineHeight: 1.7,
    letterSpacing: 0.1,
    darkMode: false,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.2,
    textAlign: 'left',
    backgroundColor: '#f8eaea',
    textColor: '#4d3438'
  },
  matcha: {
    name: 'Matcha',
    fontSize: 16,
    lineHeight: 1.7,
    letterSpacing: 0.2,
    darkMode: false,
    fontFamily: 'system-ui',
    fontWeight: 400,
    paragraphSpacing: 1.2,
    textAlign: 'left',
    backgroundColor: '#e6eed8',
    textColor: '#33402b'
  },
  dawn: {
    name: 'Dawn',
    fontSize: 16,
    lineHeight: 1.75,
    letterSpacing: 0.2,
    darkMode: false,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.3,
    textAlign: 'left',
    backgroundColor: '#f6ebe1',
    textColor: '#4d3438',
    backgroundImage: 'linear-gradient(180deg, #f8eaea, #f4ecd8)'
  },
  night: {
    name: 'Night',
    fontSize: 16,
    lineHeight: 1.7,
    letterSpacing: 0.2,
    darkMode: true,
    fontFamily: 'system-ui',
    fontWeight: 400,
    paragraphSpacing: 1.2,
    textAlign: 'left',
    backgroundColor: '#1a1a1a',
    textColor: '#d4d4d4'
  },
  midnight: {
    name: 'Midnight',
    fontSize: 17,
    lineHeight: 1.75,
    letterSpacing: 0.3,
    darkMode: true,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.3,
    textAlign: 'left',
    backgroundColor: '#0d1117',
    textColor: '#c9d1d9'
  },
  charcoal: {
    name: 'Charcoal',
    fontSize: 16,
    lineHeight: 1.65,
    letterSpacing: 0.1,
    darkMode: true,
    fontFamily: 'system-ui',
    fontWeight: 400,
    paragraphSpacing: 1.2,
    textAlign: 'left',
    backgroundColor: '#2b2b2b',
    textColor: '#e0e0e0'
  },
  forest: {
    name: 'Forest',
    fontSize: 16,
    lineHeight: 1.7,
    letterSpacing: 0.2,
    darkMode: true,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.3,
    textAlign: 'left',
    backgroundColor: '#1a2421',
    textColor: '#c8d6c2'
  },
  slate: {
    name: 'Slate',
    fontSize: 16,
    lineHeight: 1.65,
    letterSpacing: 0.1,
    darkMode: true,
    fontFamily: 'system-ui',
    fontWeight: 400,
    paragraphSpacing: 1.2,
    textAlign: 'left',
    backgroundColor: '#1e2936',
    textColor: '#cbd5e1'
  },
  coffee: {
    name: 'Coffee',
    fontSize: 16,
    lineHeight: 1.7,
    letterSpacing: 0.2,
    darkMode: true,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.25,
    textAlign: 'left',
    backgroundColor: '#2c1810',
    textColor: '#d4b5a0'
  },
  plum: {
    name: 'Plum',
    fontSize: 16,
    lineHeight: 1.7,
    letterSpacing: 0.2,
    darkMode: true,
    fontFamily: 'Georgia, serif',
    fontWeight: 400,
    paragraphSpacing: 1.25,
    textAlign: 'left',
    backgroundColor: '#241c2b',
    textColor: '#ddd2e4'
  }
};

export class ReadEaseSettingTab extends PluginSettingTab {
  plugin: ReadEasePlugin;

  constructor(app: App, plugin: ReadEasePlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  // values typed into the "new custom theme" form; kept while the tab re-renders
  private draft = { name: '', bg: '#ffffff', text: '#2e3338', dark: false };

  display(): void {
    const s = this.plugin.settings;
    this.draft = { name: '', bg: s.backgroundColor, text: s.textColor, dark: s.darkMode };
    this.render();
  }

  private themeChoices(): Record<string, string> {
    const out: Record<string, string> = {};
    const all = this.plugin.allThemes();
    Object.keys(all).forEach(key => { out[key] = all[key]?.name ?? key; });
    return out;
  }

  private renderCustomThemes(containerEl: HTMLElement): void {
    const plugin = this.plugin;
    const d = this.draft;
    new Setting(containerEl).setName('Custom themes').setHeading();

    new Setting(containerEl)
      .setName('Theme name')
      .setDesc('A new theme keeps your current font, spacing and layout, and uses the colors below')
      .addText(text => text
        .setPlaceholder('My theme')
        .setValue(d.name)
        .onChange((v) => { d.name = v; }));
    new Setting(containerEl)
      .setName('Background color')
      .addColorPicker(cp => cp.setValue(d.bg).onChange((v) => { d.bg = v; }));
    new Setting(containerEl)
      .setName('Text color')
      .addColorPicker(cp => cp.setValue(d.text).onChange((v) => { d.text = v; }));
    new Setting(containerEl)
      .setName('Dark theme')
      .setDesc('Mark it dark so links and the reading ruler use light-on-dark colors')
      .addToggle(t => t.setValue(d.dark).onChange((v) => { d.dark = v; }));
    new Setting(containerEl)
      .addButton(b => b
        .setButtonText('Save as new theme')
        .setCta()
        .onClick(async () => {
          if (await plugin.createCustomTheme(d.name, d.bg, d.text, d.dark)) {
            d.name = '';
            this.render();
          }
        }));

    Object.keys(plugin.settings.customThemes).forEach(id => {
      const theme = plugin.settings.customThemes[id];
      if (!theme) return;
      new Setting(containerEl)
        .setName(theme.name)
        .setDesc(plugin.settings.currentTheme === id ? 'In use' : '')
        .addExtraButton(b => b
          .setIcon('trash')
          .setTooltip('Delete')
          .onClick(async () => {
            await plugin.deleteCustomTheme(id);
            this.render();
          }));
    });

    const area = containerEl.createEl('textarea', {
      cls: 'readease-share-area',
      attr: { rows: '6', placeholder: 'Exported theme text appears here. Paste text here to import.' }
    });
    new Setting(containerEl)
      .setName('Share themes')
      .setDesc('Export puts all your custom themes into the box as text. Paste theme text into the box and choose import to add themes from another device.')
      .addButton(b => b
        .setButtonText('Export')
        .onClick(() => {
          const text = plugin.exportThemes();
          if (!text) { new Notice('No custom themes to export'); return; }
          area.value = text;
          area.select();
        }))
      .addButton(b => b
        .setButtonText('Import')
        .onClick(async () => {
          if (await plugin.importThemes(area.value)) this.render();
        }));
  }

  private renderChinese(containerEl: HTMLElement): void {
    const s = this.plugin.settings;
    new Setting(containerEl).setName('Chinese reading').setHeading();

    new Setting(containerEl)
      .setName('First-line indent')
      .setDesc('Indent the first line of each paragraph by two characters in reading view')
      .addToggle(t => t.setValue(s.cjkIndent).onChange(async (v) => {
        s.cjkIndent = v;
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
      }));

    new Setting(containerEl)
      .setName('Vertical writing')
      .setDesc('Experimental. Lay out reading view top to bottom, right to left. Scroll sideways, and the reading ruler is hidden.')
      .addToggle(t => t.setValue(s.verticalWriting).onChange(async (v) => {
        s.verticalWriting = v;
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
      }));
  }

  private renderEditing(containerEl: HTMLElement): void {
    const s = this.plugin.settings;
    new Setting(containerEl).setName('Editing mode').setHeading();

    new Setting(containerEl)
      .setName('Apply in editing mode')
      .setDesc('Use the theme colors, font, size, line height, letter spacing, alignment, line width and margins in the editor too (source mode and live preview). Code is left alone. The reading ruler, paragraph focus and vertical writing stay in reading view.')
      .addToggle(t => t.setValue(s.applyInEditor).onChange(async (v) => {
        s.applyInEditor = v;
        await this.plugin.saveSettings();
        this.plugin.applyStyles();
      }));
  }

  private renderNoteThemes(containerEl: HTMLElement): void {
    const plugin = this.plugin;
    const s = plugin.settings;
    new Setting(containerEl).setName('Per-note themes').setHeading();

    new Setting(containerEl)
      .setName('Apply themes by note')
      .setDesc('A note can pick its theme with the readease-theme property, or by sitting in a folder with a rule below. The previous theme returns when you leave. Two commands in the command palette set or remove the property for you.')
      .addToggle(t => t.setValue(s.noteThemes).onChange(async (v) => {
        s.noteThemes = v;
        await plugin.saveSettings();
        plugin.applyNoteTheme();
      }));

    s.folderRules.forEach((rule, index) => {
      new Setting(containerEl)
        .addText(text => text
          .setPlaceholder('Folder path')
          .setValue(rule.folder)
          .onChange(async (v) => {
            rule.folder = v.trim().replace(/^\/+|\/+$/g, '');
            await plugin.saveSettings();
            plugin.applyNoteTheme();
          }))
        .addDropdown(dd => dd
          .addOptions(this.themeChoices())
          .setValue(rule.theme)
          .onChange(async (v) => {
            rule.theme = v;
            await plugin.saveSettings();
            plugin.applyNoteTheme();
          }))
        .addExtraButton(b => b
          .setIcon('trash')
          .setTooltip('Delete rule')
          .onClick(async () => {
            s.folderRules.splice(index, 1);
            await plugin.saveSettings();
            plugin.applyNoteTheme();
            this.render();
          }));
    });

    new Setting(containerEl)
      .addButton(b => b
        .setButtonText('Add folder rule')
        .onClick(async () => {
          s.folderRules.push({ folder: '', theme: 'original' });
          await plugin.saveSettings();
          this.render();
        }));
  }

  private renderEyeCare(containerEl: HTMLElement): void {
    const s = this.plugin.settings;
    new Setting(containerEl).setName('Eye care').setHeading();

    new Setting(containerEl)
      .setName('Auto theme')
      .setDesc('Switch theme by the system light or dark mode, or by the time of day')
      .addDropdown(dd => dd
        .addOptions({ off: 'Off', system: 'Follow system', schedule: 'By time' })
        .setValue(s.autoTheme)
        .onChange(async (v) => {
          s.autoTheme = v as AutoThemeMode;
          await this.plugin.saveSettings();
          this.plugin.checkAutoTheme(true);
          this.render();
        }));

    if (s.autoTheme !== 'off') {
      const choices = this.themeChoices();
      new Setting(containerEl)
        .setName('Light theme')
        .setDesc(s.autoTheme === 'system' ? 'Used when Obsidian is in light mode' : 'Used during the day')
        .addDropdown(dd => dd
          .addOptions(choices)
          .setValue(s.autoLightTheme)
          .onChange(async (v) => {
            s.autoLightTheme = v;
            await this.plugin.saveSettings();
            this.plugin.checkAutoTheme(true);
          }));
      new Setting(containerEl)
        .setName('Dark theme')
        .setDesc(s.autoTheme === 'system' ? 'Used when Obsidian is in dark mode' : 'Used at night')
        .addDropdown(dd => dd
          .addOptions(choices)
          .setValue(s.autoDarkTheme)
          .onChange(async (v) => {
            s.autoDarkTheme = v;
            await this.plugin.saveSettings();
            this.plugin.checkAutoTheme(true);
          }));
    }

    if (s.autoTheme === 'schedule') {
      new Setting(containerEl)
        .setName('Night starts')
        .setDesc('Time of day when the dark theme begins (24-hour clock)')
        .addText(text => {
          text.inputEl.type = 'time';
          text.setValue(s.nightStart).onChange(async (v) => {
            if (!v) return;
            s.nightStart = v;
            await this.plugin.saveSettings();
            this.plugin.checkAutoTheme(true);
          });
        });
      new Setting(containerEl)
        .setName('Night ends')
        .setDesc('Time of day when the light theme returns')
        .addText(text => {
          text.inputEl.type = 'time';
          text.setValue(s.nightEnd).onChange(async (v) => {
            if (!v) return;
            s.nightEnd = v;
            await this.plugin.saveSettings();
            this.plugin.checkAutoTheme(true);
          });
        });
    }

    new Setting(containerEl)
      .setName('Warm filter')
      .setDesc('Add a warm tint over the whole screen to reduce blue light (0 = off)')
      .addSlider(slider => slider
        .setLimits(0, 100, 5)
        .setValue(s.warmFilter)
        .onChange(async (v) => {
          s.warmFilter = v;
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));
  }

  private renderReadingAids(containerEl: HTMLElement): void {
    const s = this.plugin.settings;
    new Setting(containerEl).setName('Reading aids').setHeading();

    new Setting(containerEl)
      .setName('Reading ruler')
      .setDesc('A line guide for reading and editing. On mobile it stays in the middle of the screen in reading view, and follows the text cursor in editing mode.')
      .addToggle(toggle => toggle
        .setValue(s.rulerMode !== 'off')
        .onChange(async (v) => {
          s.rulerMode = v ? s.rulerStyle : 'off';
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Ruler style')
      .setDesc('Highlight tints the current line, while spotlight dims everything else')
      .addDropdown(dd => dd
        .addOptions({ highlight: 'Highlight', spotlight: 'Spotlight' })
        .setValue(s.rulerStyle)
        .onChange(async (v) => {
          s.rulerStyle = v as RulerStyle;
          if (s.rulerMode !== 'off') s.rulerMode = s.rulerStyle;
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Follow pointer')
      .setDesc('Follow the pointer, or the text cursor while typing. Turn off to keep the ruler in the middle of the page.')
      .addToggle(toggle => toggle
        .setValue(s.rulerFollow)
        .onChange(async (v) => {
          s.rulerFollow = v;
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Ruler height')
      .setDesc('How many lines the ruler covers')
      .addDropdown(dd => dd
        .addOptions({ '1': '1 line', '2': '2 lines', '3': '3 lines' })
        .setValue(String(s.rulerLines))
        .onChange(async (v) => {
          s.rulerLines = Number(v);
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Paragraph focus')
      .setDesc('Fade everything except one paragraph: under your pointer in reading view, at the text cursor in editing mode')
      .addToggle(toggle => toggle
        .setValue(s.paragraphFocus)
        .onChange(async (v) => {
          s.paragraphFocus = v;
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Ease bold')
      .setDesc('In reading view, bold the first letters of each word. Latin letters only.')
      .addToggle(toggle => toggle
        .setValue(s.boldStarts)
        .onChange(async (v) => {
          s.boldStarts = v;
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Ease bold strength')
      .setDesc('How much of each word is bold')
      .addDropdown(dd => dd
        .addOptions({ low: 'Low', medium: 'Medium', high: 'High' })
        .setValue(s.boldStrength)
        .onChange(async (v) => {
          s.boldStrength = v as BoldStrength;
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));
  }

  private render(): void {
    const {containerEl} = this;
    // Rebuilding the tab would otherwise jump back to the top
    const scroller = containerEl.closest<HTMLElement>('.vertical-tab-content') ?? containerEl;
    const scrollTop = scroller.scrollTop;
    containerEl.empty();

    containerEl.createEl('p', {
      text: `This device: ${this.plugin.getDeviceKind()}. Appearance and reading aids are saved separately for phones, tablets and computers.`,
      cls: 'setting-item-description'
    });

    // Modal 透明度設定
    new Setting(containerEl)
      .setName('Modal opacity')
      .setDesc('Transparency of the reading settings modal (0.3 = 70% transparent, 1.0 = opaque)')
      .addSlider(slider => slider
        .setLimits(0.3, 1.0, 0.05)
        .setValue(this.plugin.settings.modalOpacity)
        .onChange(async (value) => {
          this.plugin.settings.modalOpacity = value;
          await this.plugin.saveSettings();
        }));

    // 預設主題選擇
    new Setting(containerEl).setName('Themes').setHeading();
    
    const currentTheme = this.plugin.settings.currentTheme;
    const hasCustomization = !!this.plugin.settings.themeCustomizations[currentTheme];
    
    if (hasCustomization) {
      containerEl.createEl('p', {
        text: `⚠️ Theme "${this.plugin.allThemes()[currentTheme]?.name}" has custom settings. Double-click it to reset.`,
        cls: ['setting-item-description', 'readease-settings-note']
      });
    }
    
    const themeContainer = containerEl.createDiv({ cls: 'readease-settings-theme-grid' });

    const allThemes = this.plugin.allThemes();
    Object.keys(allThemes).forEach(key => {
      const theme = allThemes[key];
      if (!theme) return;
      const hasThemeCustom = !!this.plugin.settings.themeCustomizations[key];
      const isActive = this.plugin.settings.currentTheme === key;
      const btn = themeContainer.createEl('button', {
        text: theme.name + (hasThemeCustom ? ' *' : ''),
        cls: isActive
          ? ['readease-settings-theme-btn', 'is-active']
          : ['readease-settings-theme-btn']
      });
      btn.setCssProps({
        '--readease-btn-bg': theme.backgroundColor,
        '--readease-btn-image': theme.backgroundImage ?? 'none',
        '--readease-btn-fg': theme.textColor
      });

      let lastClickTime = 0;
      btn.onclick = async () => {
        const now = Date.now();
        const isDoubleClick = (now - lastClickTime) < 400;
        lastClickTime = now;

        if (key === this.plugin.settings.currentTheme && isDoubleClick) {
          // 雙擊當前主題 → 重置為預設值
          await this.plugin.resetCurrentTheme();
          this.render();
        } else {
          // 切換到其他主題（或單擊當前主題）
          await this.plugin.switchTheme(key);
          this.render();
        }
      };
    });

    this.renderCustomThemes(containerEl);
    this.renderEyeCare(containerEl);
    this.renderReadingAids(containerEl);
    this.renderChinese(containerEl);
    this.renderEditing(containerEl);
    this.renderNoteThemes(containerEl);

    new Setting(containerEl).setName('Appearance').setHeading();

    // 所有設定項
    new Setting(containerEl)
      .setName('Font size')
      .setDesc('Reading view font size in pixels')
      .addSlider(slider => slider
        .setLimits(12, 32, 1)
        .setValue(this.plugin.settings.fontSize)
        .onChange(async (value) => {
          this.plugin.settings.fontSize = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Font family')
      .setDesc('Choose your reading font (30+ options)')
      .addDropdown(dropdown => {
        FONT_OPTIONS.forEach(opt => { dropdown.addOption(opt.value, opt.display); });
        if (!FONT_OPTIONS.some(o => o.value === this.plugin.settings.fontFamily)) {
          dropdown.addOption(this.plugin.settings.fontFamily, 'Custom font');
        }

        dropdown.setValue(this.plugin.settings.fontFamily);
        dropdown.onChange(async (value) => {
          this.plugin.settings.fontFamily = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        });
      });



    new Setting(containerEl)
      .setName('Font weight')
      .setDesc('Text thickness (300 = light, 400 = regular, 600 = semibold, 700 = bold)')
      .addSlider(slider => slider
        .setLimits(300, 700, 100)
        .setValue(this.plugin.settings.fontWeight)
        .onChange(async (value) => {
          this.plugin.settings.fontWeight = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Line height')
      .setDesc('Space between lines')
      .addSlider(slider => slider
        .setLimits(1.0, 2.5, 0.1)
        .setValue(this.plugin.settings.lineHeight)
        .onChange(async (value) => {
          this.plugin.settings.lineHeight = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Paragraph spacing')
      .setDesc('Space between paragraphs')
      .addSlider(slider => slider
        .setLimits(0.5, 2.5, 0.1)
        .setValue(this.plugin.settings.paragraphSpacing)
        .onChange(async (value) => {
          this.plugin.settings.paragraphSpacing = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Letter spacing')
      .setDesc('Space between characters')
      .addSlider(slider => slider
        .setLimits(-1, 3, 0.1)
        .setValue(this.plugin.settings.letterSpacing)
        .onChange(async (value) => {
          this.plugin.settings.letterSpacing = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Max line width')
      .setDesc('Maximum reading width (0 = unlimited)')
      .addSlider(slider => slider
        .setLimits(0, 1200, 50)
        .setValue(this.plugin.settings.maxWidth)
        .onChange(async (value) => {
          this.plugin.settings.maxWidth = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Page margin')
      .setDesc('Left and right padding')
      .addSlider(slider => slider
        .setLimits(0, 100, 5)
        .setValue(this.plugin.settings.pageMargin)
        .onChange(async (value) => {
          this.plugin.settings.pageMargin = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    new Setting(containerEl)
      .setName('Text alignment')
      .setDesc('How text lines up')
      .addDropdown(dropdown => dropdown
        .addOption('left', 'Left')
        .addOption('justify', 'Justify')
        .addOption('center', 'Center')
        .setValue(this.plugin.settings.textAlign)
        .onChange(async (value) => {
          this.plugin.settings.textAlign = value;
          this.plugin.saveThemeCustomization();
          await this.plugin.saveSettings();
          this.plugin.applyStyles();
        }));

    // Reset 按鈕
    new Setting(containerEl)
      .setName('Reset current theme')
      .setDesc('Reset current theme to its default values')
      .addButton(button => button
        .setButtonText('Reset')
        .onClick(async () => {
          await this.plugin.resetCurrentTheme();
          this.render();
        })
        .buttonEl.addClass('mod-warning'));

    scroller.scrollTop = scrollTop;
  }
}
