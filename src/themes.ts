/** Shape shared by preset and custom themes. */
export interface ThemeDef {
  name: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  darkMode: boolean;
  fontFamily: string;
  fontWeight: number;
  paragraphSpacing: number;
  textAlign: string;
  backgroundColor: string;
  textColor: string;
  /** A gradient drawn over backgroundColor (built-in themes only). */
  backgroundImage?: string;
  maxWidth?: number;
  pageMargin?: number;
}

/** Apply a theme to every note below `folder`. */
export interface FolderRule {
  folder: string;
  theme: string;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const ALIGNS = ['left', 'justify', 'center'];
const MAX_IMPORT = 20;

function num(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

/** Validate untrusted theme data (from an import); returns null when unusable. */
export function sanitizeTheme(raw: unknown): ThemeDef | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;

  const name = typeof o.name === 'string' ? o.name.trim().slice(0, 40) : '';
  if (!name) return null;
  if (typeof o.backgroundColor !== 'string' || !HEX.test(o.backgroundColor)) return null;
  if (typeof o.textColor !== 'string' || !HEX.test(o.textColor)) return null;

  const font = typeof o.fontFamily === 'string' && o.fontFamily.length <= 200 && /^[^;{}()<>\\/@]+$/.test(o.fontFamily)
    ? o.fontFamily
    : 'system-ui';

  return {
    name,
    fontSize: num(o.fontSize, 12, 32, 16),
    lineHeight: num(o.lineHeight, 1, 2.5, 1.6),
    letterSpacing: num(o.letterSpacing, -1, 3, 0),
    darkMode: o.darkMode === true,
    fontFamily: font,
    fontWeight: Math.round(num(o.fontWeight, 300, 700, 400)),
    paragraphSpacing: num(o.paragraphSpacing, 0.5, 2.5, 1),
    textAlign: typeof o.textAlign === 'string' && ALIGNS.indexOf(o.textAlign) >= 0 ? o.textAlign : 'left',
    backgroundColor: o.backgroundColor,
    textColor: o.textColor,
    maxWidth: num(o.maxWidth, 0, 1200, 700),
    pageMargin: num(o.pageMargin, 0, 100, 40),
  };
}

/** Parse the text produced by "Export"; throws an Error with a readable message. */
export function parseThemeExport(text: string): ThemeDef[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This is not valid theme text');
  }
  const o = data as { readease?: unknown; themes?: unknown } | null;
  if (!o || typeof o !== 'object' || o.readease !== 1 || !Array.isArray(o.themes)) {
    throw new Error('This is not a ReadEase theme export');
  }
  const out: ThemeDef[] = [];
  (o.themes as unknown[]).slice(0, MAX_IMPORT).forEach(item => {
    const t = sanitizeTheme(item);
    if (t) out.push(t);
  });
  if (out.length === 0) throw new Error('No usable themes were found');
  return out;
}

/** A theme key, or a theme name (any case), to a theme key. */
export function resolveThemeKey(value: string, themes: Record<string, ThemeDef>): string | null {
  const v = value.trim();
  if (!v) return null;
  if (Object.prototype.hasOwnProperty.call(themes, v)) return v;
  const lower = v.toLowerCase();
  const hit = Object.keys(themes).filter(k => themes[k]?.name.toLowerCase() === lower)[0];
  return hit ?? null;
}

/** The theme of the deepest folder rule that contains `path`, if any. */
export function matchFolderRule(path: string, rules: FolderRule[]): string | null {
  let best: string | null = null;
  let bestLen = 0;
  rules.forEach(r => {
    const f = r.folder.replace(/^\/+|\/+$/g, '');
    if (f && path.startsWith(f + '/') && f.length > bestLen) {
      best = r.theme;
      bestLen = f.length;
    }
  });
  return best;
}
