import { MarkdownView, Platform } from 'obsidian';
import type ReadEasePlugin from './main';

const READING_VIEW = '.markdown-reading-view';
const SECTION_CLASS = 'markdown-preview-section';

/**
 * Warm colour filter, reading ruler and paragraph focus.
 * All visuals are plain elements styled by styles.css; this class only positions them.
 */
export class ReadingAids {
  private warmEl!: HTMLElement;
  private clipEl!: HTMLElement;
  private bandEl!: HTMLElement;
  private frame = 0;
  private pointerX = 0;
  private pointerY = 0;
  private hasPointer = false;
  private focusBlock: HTMLElement | null = null;
  private focusView: HTMLElement | null = null;

  constructor(private plugin: ReadEasePlugin) {}

  load() {
    this.warmEl = document.body.createDiv({ cls: 'readease-warm-overlay' });
    this.clipEl = document.body.createDiv({ cls: 'readease-ruler-clip' });
    this.bandEl = this.clipEl.createDiv({ cls: 'readease-ruler-band' });

    this.plugin.registerDomEvent(document, 'pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.hasPointer = true;
      this.schedule();
    });
    // scroll events do not bubble, so listen in the capture phase
    this.plugin.registerDomEvent(document, 'scroll', () => { this.schedule(); }, { capture: true, passive: true });
    this.plugin.registerEvent(this.plugin.app.workspace.on('active-leaf-change', () => { this.schedule(); }));

    this.update();
  }

  /** Re-read the settings (warm filter, ruler mode, paragraph focus). */
  update() {
    const s = this.plugin.settings;
    const warm = Math.max(0, Math.min(100, s.warmFilter));
    this.warmEl.toggleClass('is-on', warm > 0);
    this.warmEl.setCssProps({ '--readease-warm-opacity': String((warm / 100) * 0.5) });

    this.clipEl.toggleClass('is-highlight', s.rulerMode === 'highlight');
    this.clipEl.toggleClass('is-spotlight', s.rulerMode === 'spotlight');
    this.clipEl.toggleClass('is-dark', s.applyTheme ? s.darkMode : document.body.classList.contains('theme-dark'));
    if (s.rulerMode === 'off') this.clipEl.removeClass('is-on');
    if (!s.paragraphFocus) this.clearFocus();

    this.schedule();
  }

  unload() {
    if (this.frame) window.cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.clearFocus();
    this.warmEl.remove();
    this.clipEl.remove();
  }

  private schedule() {
    if (this.frame) return;
    this.frame = window.requestAnimationFrame(() => {
      this.frame = 0;
      this.render();
    });
  }

  /** The middle of the active reading view (used on mobile, or when the ruler is fixed). */
  private centreProbe(): { x: number; y: number; view: HTMLElement } | null {
    const md = this.plugin.app.workspace.getActiveViewOfType(MarkdownView);
    const view = md?.contentEl.querySelector<HTMLElement>(READING_VIEW);
    if (!view) return null;
    const r = view.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, view };
  }

  /** The mouse pointer, if it is over a reading view. */
  private pointerProbe(): { x: number; y: number; view: HTMLElement } | null {
    if (!this.hasPointer) return null;
    const el = document.elementFromPoint(this.pointerX, this.pointerY);
    const view = el?.closest<HTMLElement>(READING_VIEW);
    return view ? { x: this.pointerX, y: this.pointerY, view } : null;
  }

  private render() {
    const s = this.plugin.settings;
    if (s.rulerMode === 'off' && !s.paragraphFocus) return;

    if (s.rulerMode !== 'off') {
      const fixed = Platform.isMobile || !s.rulerFollow;
      const probe = this.plugin.isVertical() ? null : (fixed ? this.centreProbe() : this.pointerProbe());
      if (probe) {
        const r = probe.view.getBoundingClientRect();
        const lines = Math.max(1, Math.min(3, Math.round(s.rulerLines)));
        const h = Math.max(16, Math.round(this.lineHeight(probe.view) * lines));
        this.clipEl.setCssProps({
          '--readease-rv-left': `${r.left}px`,
          '--readease-rv-top': `${r.top}px`,
          '--readease-rv-width': `${r.width}px`,
          '--readease-rv-height': `${r.height}px`,
          '--readease-band-top': `${probe.y - r.top - h / 2}px`,
          '--readease-band-h': `${h}px`,
        });
        this.clipEl.addClass('is-on');
      } else {
        this.clipEl.removeClass('is-on');
      }
    }

    if (s.paragraphFocus) {
      const probe = Platform.isMobile ? this.centreProbe() : this.pointerProbe();
      if (probe) this.focusAt(probe.x, probe.y, probe.view);
    }
  }

  /** Height of one line of note text, as it is actually shown. */
  private lineHeight(view: HTMLElement): number {
    const s = this.plugin.settings;
    if (s.applyTheme) return s.fontSize * s.lineHeight;
    const text = view.querySelector('.markdown-preview-section p, .markdown-preview-section li') ?? view;
    const style = window.getComputedStyle(text);
    // line-height can be the keyword "normal", which is about 1.2 times the font size
    return parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
  }

  /** Mark the top-level block of the reading view under (x, y) as the one to keep bright. */
  private focusAt(x: number, y: number, view: HTMLElement) {
    let block: HTMLElement | null = document.elementFromPoint(x, y) as HTMLElement | null;
    while (block?.parentElement && !block.parentElement.classList.contains(SECTION_CLASS)) {
      block = block.parentElement;
    }
    const section = block?.parentElement;
    if (!block || !section || !section.classList.contains(SECTION_CLASS) || block === this.focusBlock) return;

    this.clearFocus();
    view.addClass('readease-focus-active');
    block.addClass('readease-focus-current');
    this.focusView = view;
    this.focusBlock = block;
  }

  private clearFocus() {
    this.focusView?.removeClass('readease-focus-active');
    this.focusBlock?.removeClass('readease-focus-current');
    this.focusView = null;
    this.focusBlock = null;
  }
}
