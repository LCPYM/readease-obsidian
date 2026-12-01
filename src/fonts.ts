export interface FontOption {
  value: string;
  display: string;
  /** Bunny Fonts query for web fonts (loaded on demand); absent for system fonts */
  web?: string;
}

// † = system font (must be installed on the device); fonts without † are web fonts downloaded on demand
export const FONT_OPTIONS: FontOption[] = [
  // ── Reading-friendly ──
  { value: '"Atkinson Hyperlegible Next", "Atkinson Hyperlegible", sans-serif', display: 'Atkinson Hyperlegible', web: 'Atkinson Hyperlegible Next:wght@400;500;600;700' },
  { value: '"Lexend", sans-serif', display: 'Lexend', web: 'Lexend:wght@300;400;500;600;700' },
  // ── 設計感 Sans（† = 系統字體，需已安裝）──
  { value: 'system-ui', display: 'System UI †' },
  { value: '"Futura", "Futura PT", "Century Gothic", sans-serif', display: 'Futura †' },
  { value: '"Avenir Next", Avenir, sans-serif', display: 'Avenir †' },
  { value: '"Helvetica Neue", Helvetica, Arial, sans-serif', display: 'Helvetica Neue †' },
  { value: '"Gill Sans", "Gill Sans MT", Calibri, sans-serif', display: 'Gill Sans †' },
  { value: '"Optima", "Segoe UI", sans-serif', display: 'Optima †' },
  { value: '"Proxima Nova", "Montserrat", sans-serif', display: 'Proxima Nova †' },
  { value: '"DIN Next", "DIN", "Arial Narrow", sans-serif', display: 'DIN †' },
  { value: '"Myriad Pro", "Trebuchet MS", sans-serif', display: 'Myriad Pro †' },
  { value: '"Brandon Grotesque", "Nunito", sans-serif', display: 'Brandon Grotesque †' },
  { value: '"Trade Gothic", "Franklin Gothic Medium", sans-serif', display: 'Trade Gothic †' },
  { value: '"Univers", Arial, sans-serif', display: 'Univers †' },
  // ── 現代無襯線（Web Fonts，自動載入）──
  { value: '"Inter", -apple-system, sans-serif', display: 'Inter', web: 'Inter:wght@300;400;500;600;700' },
  { value: '"Roboto", "Noto Sans", sans-serif', display: 'Roboto', web: 'Roboto:wght@300;400;500;600;700' },
  { value: '"Open Sans", "Source Sans Pro", sans-serif', display: 'Open Sans', web: 'Open Sans:wght@300;400;500;600;700' },
  { value: '"Lato", sans-serif', display: 'Lato', web: 'Lato:wght@300;400;700' },
  { value: '"Raleway", sans-serif', display: 'Raleway', web: 'Raleway:wght@300;400;500;600;700' },
  { value: '"Poppins", sans-serif', display: 'Poppins', web: 'Poppins:wght@300;400;500;600;700' },
  { value: '"Work Sans", sans-serif', display: 'Work Sans', web: 'Work Sans:wght@300;400;500;600;700' },
  { value: '"Nunito", sans-serif', display: 'Nunito', web: 'Nunito:wght@300;400;500;600;700' },
  { value: '"DM Sans", sans-serif', display: 'DM Sans', web: 'DM Sans:wght@300;400;500;600;700' },
  { value: '"Outfit", sans-serif', display: 'Outfit', web: 'Outfit:wght@300;400;500;600;700' },
  { value: '"Manrope", sans-serif', display: 'Manrope', web: 'Manrope:wght@300;400;500;600;700' },
  { value: '"Plus Jakarta Sans", sans-serif', display: 'Plus Jakarta Sans', web: 'Plus Jakarta Sans:wght@300;400;500;600;700' },
  { value: '"Karla", sans-serif', display: 'Karla', web: 'Karla:wght@300;400;500;600;700' },
  { value: '"Cabin", sans-serif', display: 'Cabin', web: 'Cabin:wght@400;500;600;700' },
  // ── 襯線體（† = 系統字體）──
  { value: 'Georgia, serif', display: 'Georgia †' },
  { value: 'Garamond, "EB Garamond", serif', display: 'Garamond †' },
  { value: '"Baskerville", "Libre Baskerville", serif', display: 'Baskerville †' },
  { value: '"Palatino Linotype", "Book Antiqua", Palatino, serif', display: 'Palatino †' },
  { value: '"Times New Roman", Times, serif', display: 'Times New Roman †' },
  { value: '"Didot", "Bodoni MT", serif', display: 'Didot / Bodoni †' },
  { value: '"Hoefler Text", "Baskerville Old Face", serif', display: 'Hoefler Text †' },
  { value: '"Caslon", "Big Caslon", "Libre Caslon Text", serif', display: 'Caslon †' },
  { value: '"Merriweather", Georgia, serif', display: 'Merriweather', web: 'Merriweather:wght@300;400;700' },
  { value: '"Lora", serif', display: 'Lora', web: 'Lora:wght@400;500;600;700' },
  { value: '"Playfair Display", "Didot", serif', display: 'Playfair Display', web: 'Playfair Display:wght@400;500;600;700' },
  { value: '"Cormorant Garamond", Garamond, serif', display: 'Cormorant Garamond', web: 'Cormorant Garamond:wght@300;400;500;600;700' },
  { value: '"Spectral", Georgia, serif', display: 'Spectral', web: 'Spectral:wght@300;400;500;600;700' },
  { value: '"Crimson Text", Georgia, serif', display: 'Crimson Text', web: 'Crimson Text:wght@400;600;700' },
  // ── 中文字體（全部為系統字體 †）──
  { value: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif', display: 'PingFang SC / 微軟雅黑 †' },
  { value: '"PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif', display: 'PingFang TC / 微軟正黑體 †' },
  { value: '"Noto Sans TC", "Noto Sans SC", sans-serif', display: 'Noto Sans TC / SC †' },
  { value: '"Source Han Sans", "Noto Sans CJK", "思源黑體", sans-serif', display: 'Source Han Sans / 思源黑體 †' },
  { value: '"Source Han Serif", "Noto Serif CJK", "思源宋體", serif', display: 'Source Han Serif / 思源宋體 †' },
  { value: '"Hiragino Sans GB", "Heiti SC", "STHeiti", sans-serif', display: 'Hiragino / 黑體 †' },
  { value: '"STSong", "Songti SC", SimSun, serif', display: 'Songti / 宋體 †' },
  { value: '"STKaiti", "Kaiti SC", KaiTi, serif', display: 'Kaiti / 楷體 †' },
  { value: '"STFangsong", FangSong, serif', display: 'Fangsong / 仿宋 †' },
  { value: '"LiSu", "STLiSu", serif', display: 'LiSu / 隸書 †' },
  { value: '"STXingkai", "Xingkai SC", serif', display: 'Xingkai / 行楷 †' },
  { value: '"STZhongsong", "Zhongsong", serif', display: 'Zhongsong / 中宋 †' },
  // ── 等寬字體 ──
  { value: 'Consolas, "Monaco", "Courier New", monospace', display: 'Consolas / Monaco †' },
  { value: '"Cascadia Code", "Cascadia Mono", monospace', display: 'Cascadia Code †' },
  { value: '"SF Mono", Menlo, monospace', display: 'SF Mono / Menlo †' },
  { value: '"Fira Code", "Source Code Pro", monospace', display: 'Fira Code', web: 'Fira Code:wght@300;400;500;600;700' },
  { value: '"JetBrains Mono", monospace', display: 'JetBrains Mono', web: 'JetBrains Mono:wght@300;400;500;600;700' },
  { value: '"Inconsolata", monospace', display: 'Inconsolata', web: 'Inconsolata:wght@300;400;500;600;700' },
  { value: '"IBM Plex Mono", monospace', display: 'IBM Plex Mono', web: 'IBM Plex Mono:wght@300;400;500;600;700' },
  { value: '"Courier Prime", "Courier New", monospace', display: 'Courier Prime', web: 'Courier Prime:wght@400;700' },
];
