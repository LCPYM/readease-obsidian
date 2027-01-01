import { MarkdownView, Platform, setIcon } from 'obsidian';
import type { EventRef } from 'obsidian';
import type ReadEasePlugin from './main';

/** Places where tapping means the user is about to type. */
const TYPING_AREA = '.cm-content, .inline-title';

/**
 * A floating panel that is not a modal: the note behind it can still be scrolled and typed in.
 * Subclasses draw into contentEl in onOpen().
 */
export abstract class FloatingPanel {
  modalEl!: HTMLElement;
  contentEl!: HTMLElement;
  protected minimized = false;
  private refs: EventRef[] = [];
  private isOpen = false;

  constructor(protected plugin: ReadEasePlugin) {}

  abstract onOpen(): void;
  abstract onClose(): void;
  /** Called when the active note or its reading/editing mode changes. */
  protected abstract onViewChange(): void;

  open() {
    this.isOpen = true;
    this.modalEl = document.body.createDiv({ cls: ['modal', 'readease-modal'] });
    this.contentEl = this.modalEl.createDiv({ cls: 'modal-content' });

    this.modalEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
    // keep swipes inside the panel from opening the sidebars or pulling down the command menu
    ['touchstart', 'touchmove', 'touchend'].forEach(type => {
      this.modalEl.addEventListener(type, (e) => { e.stopPropagation(); }, { passive: true });
    });

    if (Platform.isMobile) {
      this.plugin.app.workspace.leftSplit.collapse();
      this.plugin.app.workspace.rightSplit.collapse();
      this.hideKeyboard();
      document.addEventListener('focusin', this.onTyping);
      document.addEventListener('click', this.onTyping);
    }
    this.refs = [
      this.plugin.app.workspace.on('layout-change', () => { this.onViewChange(); }),
      this.plugin.app.workspace.on('active-leaf-change', () => { this.onViewChange(); }),
    ];
    this.onOpen();
    this.plugin.refreshAids();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    document.removeEventListener('focusin', this.onTyping);
    document.removeEventListener('click', this.onTyping);
    this.refs.forEach(ref => { this.plugin.app.workspace.offref(ref); });
    this.refs = [];
    this.onClose();
    this.modalEl.remove();
    this.plugin.refreshAids();
  }

  /** Minimize and close sit side by side in the title bar, so they always line up. */
  protected createHeaderButtons(header: HTMLElement) {
    this.createHeaderButton(
      header, this.minimized ? 'chevron-up' : 'minus',
      this.minimized ? 'Expand panel' : 'Minimize panel',
      () => { this.setMinimized(!this.minimized); }
    );
    this.createHeaderButton(header, 'x', 'Close panel', () => { this.close(); });
  }

  private createHeaderButton(header: HTMLElement, icon: string, label: string, onClick: () => void) {
    const btn = header.createEl('button', { cls: 'readease-head-btn', attr: { 'aria-label': label } });
    setIcon(btn, icon);
    // a press on a button must not start dragging the panel
    btn.addEventListener('mousedown', (e) => { e.stopPropagation(); });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
  }

  /** True while the active note is being edited. */
  protected isEditing(): boolean {
    return this.plugin.app.workspace.getActiveViewOfType(MarkdownView)?.getMode() === 'source';
  }

  /** Shrink to the title bar, or open up again. */
  setMinimized(value: boolean) {
    if (this.minimized === value) return;
    // hold the desktop panel where it is, or it would re-centre as its height changes
    if (this.modalEl.hasClass('readease-modal-desktop')) {
      const r = this.modalEl.getBoundingClientRect();
      this.moveTo(r.left, r.top);
    }
    this.minimized = value;
    if (!value && Platform.isMobile) this.hideKeyboard();
    this.onOpen();
    if (!value && this.modalEl.hasClass('readease-modal-moved')) {
      const r = this.modalEl.getBoundingClientRect();
      this.moveTo(r.left, r.top);
    }
    this.plugin.refreshAids();
  }

  /** Move the desktop panel, keeping it inside the window. */
  protected moveTo(x: number, y: number) {
    const maxX = window.innerWidth  - this.modalEl.offsetWidth;
    const maxY = window.innerHeight - this.modalEl.offsetHeight;
    this.modalEl.setCssProps({
      '--readease-left': `${Math.max(0, Math.min(x, maxX))}px`,
      '--readease-top':  `${Math.max(0, Math.min(y, maxY))}px`
    });
    this.modalEl.addClass('readease-modal-moved');
  }

  private hideKeyboard() {
    const el = document.activeElement;
    if (el?.instanceOf(HTMLElement)) el.blur();
  }

  private onTyping = (e: Event) => {
    const target = e.target as Node | null;
    if (target?.instanceOf(Element) && target.closest(TYPING_AREA)) this.setMinimized(true);
  };
}
