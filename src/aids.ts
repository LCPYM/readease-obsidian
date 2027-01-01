import { MarkdownView, Platform } from 'obsidian';
import type ReadEasePlugin from './main';

const READING_VIEW = '.markdown-reading-view';
const SOURCE_VIEW = '.markdown-source-view';
const SECTION_CLASS = 'markdown-preview-section';

/**
 * Warm colour filter, reading ruler and paragraph focus.
 * All visuals are plain elements styled by styles.css; this class only positions them.
 */
export class ReadingAids {
  private warmEl!: HTMLElement;
  private clipEl!: HTMLElement;
  private bandEl!: HTMLElement;
  private editFocusEl!: HTMLElement;  // paragraph focus in editing mode
  private caretEl: HTMLElement | null = null;  // the editor line holding the text cursor
  private lastMoved: 'pointer' | 'caret' = 'pointer';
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
    // drawn as an overlay: the editor redraws its lines, so classes on them would not last
    this.editFocusEl = document.body.createDiv({ cls: ['readease-ruler-clip', 'readease-focus-clip'] });
    this.editFocusEl.createDiv({ cls: 'readease-ruler-band' });

    this.plugin.registerDomEvent(document, 'pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.hasPointer = true;
      this.lastMoved = 'pointer';
      this.schedule();
    });
    // scroll events do not bubble, so listen in the capture phase
    this.plugin.registerDomEvent(document, 'scroll', () => { this.schedule(); }, { capture: true, passive: true });
    this.plugin.registerEvent(this.plugin.app.workspace.on('active-leaf-change', () => { this.schedule(); }));
    // switching between reading and editing mode only changes the layout
    this.plugin.registerEvent(this.plugin.app.workspace.on('layout-change', () => {
      this.schedule();
      window.setTimeout(() => { this.schedule(); }, 100);
    }));
    this.plugin.registerDomEvent(document, 'selectionchange', () => { this.trackCaret(); });
    this.plugin.registerDomEvent(window, 'resize', () => { this.schedule(); });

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
    if (s.rulerMode === 'off') this.clipEl.removeClass('is-on');
    if (!s.paragraphFocus) {
      this.clearFocus();
      this.editFocusEl.removeClass('is-on');
    }

    this.schedule();
  }

  unload() {
    if (this.frame) window.cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.clearFocus();
    this.warmEl.remove();
    this.clipEl.remove();
    this.editFocusEl.remove();
  }

  private schedule() {
    if (this.frame) return;
    this.frame = window.requestAnimationFrame(() => {
      this.frame = 0;
      this.render();
    });
  }

  /** The active note view and whether it is being edited. */
  private activeView(): { view: HTMLElement; editing: boolean } | null {
    const md = this.plugin.app.workspace.getActiveViewOfType(MarkdownView);
    if (!md) return null;
    const editing = md.getMode() === 'source';
    const view = md.contentEl.querySelector<HTMLElement>(editing ? `${SOURCE_VIEW} .cm-scroller` : READING_VIEW);
    return view ? { view, editing } : null;
  }

  /** The middle of the view. */
  private centreProbe(view: HTMLElement): { x: number; y: number } {
    const r = view.getBoundingClientRect();
    // if the panel covers the lower part (phone and narrow tablet), use the middle of what is left
    const panel = document.querySelector('.readease-modal')?.getBoundingClientRect();
    const covered = panel && panel.width >= r.width * 0.8 && panel.top > r.top && panel.top < r.bottom;
    const bottom = covered ? panel.top : r.bottom;
    return { x: r.left + r.width / 2, y: (r.top + bottom) / 2 };
  }

  /** The mouse pointer, if it is over the view. */
  private pointerProbe(view: HTMLElement): { x: number; y: number } | null {
    if (!this.hasPointer) return null;
    const el = document.elementFromPoint(this.pointerX, this.pointerY);
    return el && view.contains(el) ? { x: this.pointerX, y: this.pointerY } : null;
  }

  private trackCaret() {
    const node = document.getSelection()?.focusNode;
    const el = node?.instanceOf(Element) ? node : node?.parentElement;
    const line = el?.closest<HTMLElement>('.cm-line');
    if (!line) return;  // keep the last line while the cursor is elsewhere, e.g. in the panel
    this.caretEl = line;
    this.lastMoved = 'caret';
    this.schedule();
  }

  /** Where the text cursor is, if it is in this view. */
  private caretProbe(view: HTMLElement): { x: number; y: number; line: HTMLElement } | null {
    const line = this.caretEl;
    if (!line || !view.contains(line)) return null;
    let r = line.getBoundingClientRect();
    // on a wrapped line, use the row the cursor is on rather than the whole line
    const sel = document.getSelection();
    if (sel?.focusNode && line.contains(sel.focusNode)) {
      const range = document.createRange();
      range.setStart(sel.focusNode, sel.focusOffset);
      r = range.getClientRects()[0] ?? r;
    }
    return { x: r.left, y: r.top + r.height / 2, line };
  }

  /**
   * The editor line both aids work from, so they never point at different places:
   * whichever of the pointer (desktop) or the text cursor moved last.
   */
  private editorAnchor(view: HTMLElement): { x: number; y: number; line: HTMLElement } | null {
    const pointer = !Platform.isMobile && this.lastMoved === 'pointer' ? this.pointerProbe(view) : null;
    if (pointer) {
      // look in the middle of the text column, so the side margins work too
      const content = (view.querySelector('.cm-content') ?? view).getBoundingClientRect();
      const line = document.elementFromPoint(content.left + content.width / 2, pointer.y)?.closest<HTMLElement>('.cm-line');
      if (line && view.contains(line)) return { ...pointer, line };
    }
    return this.caretProbe(view);
  }

  private render() {
    const s = this.plugin.settings;
    const active = this.activeView();
    const vertical = active !== null && !active.editing && this.plugin.isVertical();

    this.renderRuler(active && !vertical ? active : null);

    if (s.paragraphFocus && active?.editing) {
      this.renderEditorFocus(active.view);
    } else {
      this.editFocusEl.removeClass('is-on');
      if (s.paragraphFocus && active) {
        const probe = Platform.isMobile ? this.centreProbe(active.view) : this.pointerProbe(active.view);
        if (probe) this.focusAt(probe.x, probe.y, active.view);
      }
    }
  }

  private renderRuler(active: { view: HTMLElement; editing: boolean } | null) {
    const s = this.plugin.settings;
    let probe: { x: number; y: number; line?: HTMLElement } | null = null;
    if (s.rulerMode !== 'off' && active) {
      const { view, editing } = active;
      if (!s.rulerFollow) probe = this.centreProbe(view);
      else if (editing) probe = this.editorAnchor(view) ?? (Platform.isMobile ? this.centreProbe(view) : null);
      else probe = Platform.isMobile ? this.centreProbe(view) : this.pointerProbe(view);
    }
    if (!probe || !active) {
      this.clipEl.removeClass('is-on');
      return;
    }
    const lines = Math.max(1, Math.min(3, Math.round(s.rulerLines)));
    const h = Math.max(16, Math.round(this.lineHeight(active, probe.line) * lines));
    const top = active.view.getBoundingClientRect().top;
    this.place(this.clipEl, active, probe.y - top - h / 2, h);
  }

  /** Dim the editor above and below the paragraph that holds the text cursor. */
  private renderEditorFocus(view: HTMLElement) {
    const line = this.editorAnchor(view)?.line;
    if (!line) {
      this.editFocusEl.removeClass('is-on');
      return;
    }
    // a paragraph is the run of non-empty lines around the cursor
    const inParagraph = (el: Element | null): el is HTMLElement =>
      !!el && el.classList.contains('cm-line') && !el.classList.contains('HyperMD-header')
      && (el.textContent ?? '').trim() !== '';
    let first = line;
    let last = line;
    if (inParagraph(line)) {
      for (let el = first.previousElementSibling; inParagraph(el); el = el.previousElementSibling) first = el;
      for (let el = last.nextElementSibling; inParagraph(el); el = el.nextElementSibling) last = el;
    }
    const top = first.getBoundingClientRect().top;
    const height = last.getBoundingClientRect().bottom - top;
    this.editFocusEl.setCssProps({ '--readease-focus-bg': this.backgroundOf(view) });
    this.place(this.editFocusEl, { view, editing: true }, top - view.getBoundingClientRect().top, height);
  }

  /** The colour behind the text, so that covering text with it looks like fading. */
  private backgroundOf(view: HTMLElement): string {
    for (let el: HTMLElement | null = view; el; el = el.parentElement) {
      const color = window.getComputedStyle(el).backgroundColor;
      if (color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') return color;
    }
    return 'var(--background-primary)';
  }

  /** Lay an overlay over the view with its band at the given height. */
  private place(el: HTMLElement, active: { view: HTMLElement; editing: boolean }, top: number, height: number) {
    const s = this.plugin.settings;
    const themed = !s.aidsOnly && (!active.editing || s.applyInEditor);
    el.toggleClass('is-dark', themed ? s.darkMode : document.body.classList.contains('theme-dark'));
    const r = active.view.getBoundingClientRect();
    el.setCssProps({
      '--readease-rv-left': `${r.left}px`,
      '--readease-rv-top': `${r.top}px`,
      '--readease-rv-width': `${r.width}px`,
      '--readease-rv-height': `${r.height}px`,
      '--readease-band-top': `${top}px`,
      '--readease-band-h': `${height}px`,
    });
    el.addClass('is-on');
  }

  /** Height of one line of note text, as it is actually shown. */
  private lineHeight(active: { view: HTMLElement; editing: boolean }, anchor?: HTMLElement): number {
    const s = this.plugin.settings;
    if (!active.editing && !s.aidsOnly) return s.fontSize * s.lineHeight;
    const text = anchor
      ?? active.view.querySelector(active.editing ? '.cm-line' : '.markdown-preview-section p, .markdown-preview-section li')
      ?? active.view;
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
