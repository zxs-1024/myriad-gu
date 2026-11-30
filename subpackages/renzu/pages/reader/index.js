const app = getApp();
const STORAGE_KEY = 'gu_codex_renzu_prefs_v1';

let builtinRenzuFull = null;
try {
  builtinRenzuFull = require('../../data/renzu-full.js');
} catch (e) {
  builtinRenzuFull = null;
}

function shortEpTitle(title) {
  const m = String(title || '').match(/人祖传[（(]([^）)]+)[）)]\s*[—\-－:：]*\s*(.*)/);
  if (m) return m[2] ? `${m[1]} · ${m[2]}` : `第${m[1]}篇`;
  return title || '';
}

function loadPrefs() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY);
    return raw && typeof raw === 'object' ? raw : {};
  } catch (e) {
    return {};
  }
}

Page({
  data: {
    mode: 'full', // full | guide
    theme: 'ink', // ink | paper
    fontSize: 32,
    hasFullText: false,
    episodes: [],
    currentEpisodeIdx: 0,
    currentEpisode: null,
    currentChapterTitle: '',
    prevEpisodeLabel: '',
    nextEpisodeLabel: '',
    isFinalEpisode: false,
    readCount: 0,
    annotatedParagraphs: [],
    chapters: [],
    currentChapterIdx: 0,
    tocVisible: false,
    tocQuery: '',
    tocGroups: [],
    tocSearchResults: [],
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad(options) {
    const store = app.getStore();
    if (builtinRenzuFull && !store.hasFullRenzu()) {
      store.setRenzuFull(builtinRenzuFull);
    }

    const prefs = loadPrefs();
    this._readSet = new Set(Array.isArray(prefs.readIds) ? prefs.readIds : []);

    const hasFullText = store.hasFullRenzu();
    const episodes = store.getRenzuEpisodes();
    const chapters = store.getRenzuChapters();
    const targetChapter = Number(options.chapter) || 1;
    const requestedMode = options.mode || (hasFullText ? 'full' : 'guide');
    const finalMode = requestedMode === 'full' && hasFullText ? 'full' : 'guide';
    const theme = prefs.theme === 'paper' ? 'paper' : 'ink';
    const fontSize = [28, 32, 36].includes(Number(prefs.fontSize)) ? Number(prefs.fontSize) : 32;

    let epIdx = 0;
    if (episodes.length > 0) {
      if (options.resume === '1' && Number.isFinite(Number(prefs.epIdx))) {
        epIdx = Math.max(0, Math.min(episodes.length - 1, Number(prefs.epIdx)));
      } else if (options.episode) {
        const epNo = Number(options.episode);
        const foundByNo = episodes.findIndex((e) => e.episodeNo === epNo);
        epIdx = foundByNo >= 0 ? foundByNo : 0;
      } else {
        const found = episodes.findIndex((e) => e.chapterNo === targetChapter);
        epIdx = found >= 0 ? found : 0;
      }
    }
    const chapIdx = Math.max(0, Math.min(chapters.length - 1, targetChapter - 1));

    this.setData({
      mode: finalMode,
      theme,
      fontSize,
      hasFullText,
      episodes,
      chapters,
      currentChapterIdx: chapIdx
    });
    if (episodes.length > 0) {
      this._loadEpisode(epIdx, false);
    }
  },

  _savePrefs(epIdx, theme, fontSize) {
    try {
      wx.setStorageSync(STORAGE_KEY, {
        epIdx: typeof epIdx === 'number' ? epIdx : this.data.currentEpisodeIdx,
        readIds: Array.from(this._readSet || []),
        theme: theme || this.data.theme,
        fontSize: fontSize || this.data.fontSize
      });
    } catch (e) {
      // ignore storage error
    }
  },

  _buildTocGroups(currentIdx) {
    const readSet = this._readSet || new Set();
    return (this.data.chapters || [])
      .filter((c) => Array.isArray(c.episodes) && c.episodes.length > 0)
      .map((c) => ({
        chapterNo: c.chapterNo,
        title: c.title,
        rangeText: `${c.episodes[0].episodeNo}-${c.episodes[c.episodes.length - 1].episodeNo}篇`,
        episodes: c.episodes.map((ep) => ({
          id: ep.id,
          index: ep.index,
          shortTitle: shortEpTitle(ep.title),
          wordCount: ep.wordCount,
          isRead: readSet.has(ep.id),
          isCurrent: ep.index === currentIdx
        }))
      }));
  },

  _buildTocSearch(query, currentIdx) {
    const q = String(query || '').trim();
    if (!q) return [];
    const readSet = this._readSet || new Set();
    return app.getStore().searchRenzuEpisodes(q).map((ep) => ({
      id: ep.id,
      index: ep.index,
      shortTitle: shortEpTitle(ep.title),
      wordCount: ep.wordCount,
      matchSnippet: ep.matchSnippet || '',
      isRead: readSet.has(ep.id),
      isCurrent: ep.index === currentIdx
    }));
  },

  _loadEpisode(idx, shouldScroll = true) {
    const store = app.getStore();
    const episodes = this.data.episodes;
    if (!episodes.length) return;
    const safeIdx = Math.max(0, Math.min(episodes.length - 1, idx));
    const ep = episodes[safeIdx];
    if (ep && ep.id && this._readSet) {
      this._readSet.add(ep.id);
    }
    const annotatedParagraphs = (ep.paragraphs || []).map((p) => store.annotateTextSegments(p));
    const chap = (this.data.chapters || []).find((c) => c.chapterNo === ep.chapterNo);
    const prevEp = safeIdx > 0 ? episodes[safeIdx - 1] : null;
    const nextEp = safeIdx < episodes.length - 1 ? episodes[safeIdx + 1] : null;

    this.setData({
      currentEpisodeIdx: safeIdx,
      currentEpisode: ep,
      currentChapterTitle: chap ? chap.title : `第 ${ep.chapterNo} 章`,
      prevEpisodeLabel: prevEp ? shortEpTitle(prevEp.title) : '',
      nextEpisodeLabel: nextEp ? shortEpTitle(nextEp.title) : '',
      isFinalEpisode: safeIdx === episodes.length - 1,
      readCount: this._readSet ? this._readSet.size : 1,
      annotatedParagraphs,
      tocGroups: this._buildTocGroups(safeIdx),
      tocSearchResults: this._buildTocSearch(this.data.tocQuery, safeIdx),
      tocVisible: false
    });
    this._savePrefs(safeIdx);
    if (shouldScroll) {
      wx.pageScrollTo({ scrollTop: 0, duration: 180 });
    }
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === 'full' && !this.data.hasFullText) {
      wx.showToast({ title: '完整正文未加载', icon: 'none' });
      return;
    }
    this.setData({ mode });
  },

  onToggleTheme() {
    const theme = this.data.theme === 'ink' ? 'paper' : 'ink';
    this.setData({ theme });
    this._savePrefs(undefined, theme, undefined);
  },

  onCycleFont() {
    const next = this.data.fontSize === 28 ? 32 : this.data.fontSize === 32 ? 36 : 28;
    this.setData({ fontSize: next });
    this._savePrefs(undefined, undefined, next);
  },

  onToggleToc() {
    this.setData({ tocVisible: !this.data.tocVisible });
  },

  onTocSearchInput(e) {
    const tocQuery = e.detail.value || '';
    this.setData({
      tocQuery,
      tocSearchResults: this._buildTocSearch(tocQuery, this.data.currentEpisodeIdx)
    });
  },

  onClearTocSearch() {
    this.setData({
      tocQuery: '',
      tocSearchResults: []
    });
  },

  onSelectEpisode(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    this._loadEpisode(idx);
  },

  onJumpChapterFull(e) {
    const chapNo = Number(e.currentTarget.dataset.chapter) || 1;
    const found = (this.data.episodes || []).findIndex((ep) => ep.chapterNo === chapNo);
    this.setData({ mode: 'full' });
    this._loadEpisode(found >= 0 ? found : 0);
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
