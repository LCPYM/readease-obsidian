import { requestUrl } from 'obsidian';
import { parseLatinFaces } from './fontcss';

// Obsidian's Content Security Policy blocks external stylesheets, so web fonts
// cannot be loaded with <link> or @import. Instead we download the font files
// with Obsidian's request API and register them with the FontFace API.
const pending = new Map<string, Promise<void>>();
const registered: FontFace[] = [];

// older DOM typings lack FontFaceSet.add / delete
interface FontSet { add(face: FontFace): void; delete(face: FontFace): boolean }
const fontSet = (): FontSet => document.fonts as unknown as FontSet;

export function ensureWebFont(spec: string): Promise<void> {
  let job = pending.get(spec);
  if (!job) {
    job = loadWebFont(spec).catch((err) => {
      pending.delete(spec); // allow a retry on the next change
      console.error('ReadEase: could not load web font', spec, err);
    });
    pending.set(spec, job);
  }
  return job;
}

async function loadWebFont(spec: string): Promise<void> {
  const query = spec.replace(/ /g, '+').replace(/;/g, '%3B');
  const cssUrl = `https://fonts.bunny.net/css2?family=${query}&display=swap`;
  const css = (await requestUrl({ url: cssUrl })).text;

  await Promise.all(parseLatinFaces(css).map(async (f) => {
    const file = await requestUrl({ url: f.url });
    const face = new FontFace(f.family, file.arrayBuffer, {
      style: f.style,
      weight: f.weight,
      ...(f.unicodeRange ? { unicodeRange: f.unicodeRange } : {}),
    });
    await face.load();
    fontSet().add(face);
    registered.push(face);
  }));
}

export function unloadWebFonts(): void {
  registered.forEach((face) => { fontSet().delete(face); });
  registered.length = 0;
  pending.clear();
}
