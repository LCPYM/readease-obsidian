import { App, Modal, Setting } from 'obsidian';

/** Raise this only for releases that are worth interrupting the user for. */
export const WHATS_NEW_VERSION = '1.2.0';

const HIGHLIGHTS = [
  'Four new themes: Sakura, Matcha, Dawn and Plum',
  'The reading ruler and paragraph focus now work in editing mode',
  'Reading aids can be used on their own, keeping your usual look',
  'Ease bold bolds the first letters of each word',
  'The panel no longer blocks the note, so you can scroll and type while it is open',
];

/** Shown once after installing or updating. */
export class WhatsNewModal extends Modal {
  constructor(app: App, private isNewInstall: boolean, private openPanel: () => void) {
    super(app);
  }

  onOpen() {
    this.titleEl.setText(`ReadEase ${WHATS_NEW_VERSION}`);
    const greeting = this.isNewInstall ? 'Welcome to ReadEase.' : 'ReadEase has been updated.';
    this.contentEl.createEl('p', { text: `${greeting} Thank you for helping it pass 500 downloads.` });
    const list = this.contentEl.createEl('ul');
    HIGHLIGHTS.forEach(text => { list.createEl('li', { text }); });
    new Setting(this.contentEl)
      .addButton(btn => btn.setButtonText('Close').onClick(() => { this.close(); }))
      .addButton(btn => btn.setButtonText('Open panel').setCta().onClick(() => {
        this.close();
        this.openPanel();
      }));
  }

  onClose() {
    this.contentEl.empty();
  }
}
