'use strict';
const {ItemView, Component, MarkdownRenderer, Notice, TFile, parseYaml, setIcon} = require('obsidian');
const {InterviewCatalog, ROOT} = require('./interview-catalog');
const mount = require('./interview-ui');
const TYPE = 'life-atlas-interview';

class InterviewView extends ItemView {
  constructor(leaf, plugin, catalog) { super(leaf); this.plugin = plugin; this.catalog = catalog; }
  getViewType() { return TYPE; }
  getDisplayText() { return '面试 · 技术路线图'; }
  getIcon() { return 'route'; }
  async onOpen() {
    this.contentEl.empty();
    const root = this.contentEl.createDiv({cls:'iq-app', attr:{'aria-label':'面试复习技术路线图'}});
    this.ui = mount(root, {
      load: () => this.catalog.load(),
      readAnswer: q => this.catalog.readAnswer(q),
      scrollTop: () => { this.contentEl.scrollTop = 0; },
      workbench: () => this.plugin.activate(),
      open: (path, heading) => this.openOriginal(path, heading),
      error: e => new Notice('面试题库：' + e.message, 8000),
      icons: el => { for (const icon of el.querySelectorAll('[data-lucide]')) setIcon(icon, icon.dataset.lucide); },
      disposeMarkdown: () => this.disposeMarkdown(),
      renderMarkdown: async (markdown, el, path) => {
        this.markdown = this.addChild(new Component());
        this.sourcePath = path;
        await MarkdownRenderer.render(this.app, markdown, el, path, this.markdown);
      }
    });
    this.registerDomEvent(root, 'click', e => {
      const link = e.target.closest('a.internal-link');
      if (!link) return;
      e.preventDefault(); e.stopPropagation();
      const text = link.getAttribute('data-href') || link.getAttribute('href');
      const path = text?.split('#')[0] || this.sourcePath;
      if (!text || !this.app.metadataCache.getFirstLinkpathDest(path, this.sourcePath)) {
        new Notice('原笔记链接目标不存在，未新建空白笔记。'); return;
      }
      this.app.workspace.openLinkText(text, this.sourcePath, 'tab', {active:true}).catch(e => new Notice(e.message, 8000));
    });
  }
  async openOriginal(path, heading = '') {
    if (!(this.app.vault.getAbstractFileByPath(path) instanceof TFile)) throw new Error('原笔记已移动或删除，请刷新题库');
    await this.app.workspace.openLinkText(path + (heading ? '#' + heading : ''), '', 'tab', {active:true, state:{mode:'preview'}});
  }
  disposeMarkdown() {
    if (this.markdown) { this.removeChild(this.markdown); this.markdown = null; }
  }
  async onClose() { this.ui?.dispose(); this.ui = null; }
}

module.exports = function registerInterview(plugin) {
  const app = plugin.app;
  const catalog = new InterviewCatalog({
    list: async () => app.vault.getMarkdownFiles().map(f => ({path:f.path, mtime:f.stat.mtime, size:f.stat.size})),
    read: async path => {
      const file = app.vault.getAbstractFileByPath(path);
      if (!(file instanceof TFile)) throw new Error('笔记不存在：' + path);
      return app.vault.cachedRead(file);
    }
  }, parseYaml);
  plugin.registerView(TYPE, leaf => new InterviewView(leaf, plugin, catalog));
  const open = async (view = 'roadmap') => {
    try {
      let leaf = app.workspace.getLeavesOfType(TYPE)[0];
      if (!leaf) { leaf = app.workspace.getLeaf('tab'); await leaf.setViewState({type:TYPE, active:true}); }
      await leaf.view.ui?.show(view);
      await app.workspace.revealLeaf(leaf);
    } catch (e) { new Notice('题库打开失败：' + e.message, 8000); }
  };
  plugin.openInterview = open;
  plugin.addCommand({id:'open-interview-roadmap', name:'打开面试技术路线图', callback:() => open()});
  plugin.addCommand({id:'open-interview-library', name:'打开面试题库广场', callback:() => open('home')});
  plugin.addRibbonIcon('route', '打开面试技术路线图', () => open());
  plugin.registerObsidianProtocolHandler('life-atlas-interview-roadmap', () => open());
  plugin.registerObsidianProtocolHandler('life-atlas-interview', () => open('home'));
  let timer;
  const changed = (file, oldPath = '') => {
    if (![file.path, oldPath].some(p => p === ROOT || p.startsWith(ROOT + '/'))) return;
    catalog.invalidate(file.path);
    if (oldPath) catalog.invalidate(oldPath);
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const leaf of app.workspace.getLeavesOfType(TYPE)) leaf.view.ui?.refresh();
    }, 800);
  };
  for (const event of ['create','modify','delete','rename']) plugin.registerEvent(app.vault.on(event, changed));
  plugin.register(() => { clearTimeout(timer); app.workspace.detachLeavesOfType(TYPE); });
};
