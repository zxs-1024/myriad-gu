const app = getApp();

let localRenzuFull = null;
try {
  localRenzuFull = require('../../data/renzu-full.local.js');
} catch (e) {
  localRenzuFull = null;
}

Page({
  data: {
    mode: 'full', // full | guide
    theme: 'ink', // ink | paper
    fontSize: 30,
    hasFullText: false,
    episodes: [],
    currentEpisodeIdx: 0,
    currentEpisode: null,
    annotatedParagraphs: [],
    chapters: [],
    currentChapterIdx: 0,
    tocVisible: false,
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad(options) {
    const store = app.getStore();
    if (localRenzuFull && !store.hasFullRenzu()) {
      store.setRenzuFull(localRenzuFull);
    }

    const hasFullText = store.hasFullRenzu();
    const episodes = store.getRenzuEpisodes();
    const chapters = store.getRenzuChapters();
    const targetChapter = Number(options.chapter) || 1;
    const requestedMode = options.mode || (hasFullText ? 'full' : 'guide');
    const finalMode = requestedMode === 'full' && hasFullText ? 'full' : 'guide';

    let epIdx = 0;
    if (episodes.length > 0) {
      const found = episodes.findIndex((e) => e.chapterNo === targetChapter);
      epIdx = found >= 0 ? found : 0;
    }
    const chapIdx = Math.max(0, Math.min(chapters.length - 1, targetChapter - 1));

    this.setData({
      mode: finalMode,
      hasFullText,
      episodes,
      chapters,
      currentChapterIdx: chapIdx
    });
    if (episodes.length > 0) {
      this._loadEpisode(epIdx);
    }
  },

  _loadEpisode(idx) {
    const store = app.getStore();
    const episodes = this.data.episodes;
    if (!episodes.length) return;
    const safeIdx = Math.max(0, Math.min(episodes.length - 1, idx));
    const ep = episodes[safeIdx];
    const annotatedParagraphs = (ep.paragraphs || []).map((p) => store.annotateTextSegments(p));
    this.setData({
      currentEpisodeIdx: safeIdx,
      currentEpisode: ep,
      annotatedParagraphs,
      tocVisible: false
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 180 });
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === 'full' && !this.data.hasFullText) {
      wx.showToast({ title: '请先运行 import-renzu.py 导入本地正文', icon: 'none' });
      return;
    }
    this.setData({ mode });
  },

  onToggleTheme() {
    this.setData({ theme: this.data.theme === 'ink' ? 'paper' : 'ink' });
  },

  onCycleFont() {
    const next = this.data.fontSize === 28 ? 32 : this.data.fontSize === 32 ? 36 : 28;
    this.setData({ fontSize: next });
  },

  onToggleToc() {
    this.setData({ tocVisible: !this.data.tocVisible });
  },

  onSelectEpisode(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    this._loadEpisode(idx);
  },

  onPrevEpisode() {
    this._loadEpisode(this.data.currentEpisodeIdx - 1);
  },

  onNextEpisode() {
    this._loadEpisode(this.data.currentEpisodeIdx + 1);
  },

  onSelectGuideChapter(e) {
    this.setData({ currentChapterIdx: Number(e.currentTarget.dataset.idx) });
  },

  onTapEntity(e) {
    const { type, id } = e.currentTarget.dataset;
    if (!type || !id) return;
    const detail = app.getStore().getEntityDetail(type, id);
    if (!detail) return;
    this.setData({
      sheetEntity: detail,
      sheetVisible: true
    });
  },

  onCloseSheet() {
    this.setData({ sheetVisible: false });
  },

  noop() {}
});
