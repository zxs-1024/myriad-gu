const app = getApp();
const STORAGE_KEY = 'gu_codex_renzu_prefs_v1';

const CHAPTER_RANGES = {
  1: '第 1–6 篇',
  2: '第 7–12 篇',
  3: '第 13–22 篇',
  4: '第 23–30 篇',
  5: '第 31–38 篇'
};

Page({
  data: {
    chapters: [],
    hasResume: false,
    resumeLabel: '',
    readCount: 0,
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad() {
    const store = app.getStore();
    const chapters = store.getRenzuChapters().map((c) => Object.assign({}, c, {
      episodeRange: CHAPTER_RANGES[c.chapterNo] || ''
    }));
    this.setData({ chapters });
  },

  onShow() {
    try {
      const prefs = wx.getStorageSync(STORAGE_KEY);
      if (prefs && typeof prefs === 'object') {
        const readCount = Array.isArray(prefs.readIds) ? prefs.readIds.length : 0;
        const epNo = Number(prefs.epIdx) >= 0 ? Number(prefs.epIdx) + 1 : 1;
        this.setData({
          hasResume: readCount > 0,
          readCount,
          resumeLabel: `继续阅读 · 第 ${epNo} 篇（已读 ${readCount}/38）`
        });
      }
    } catch (e) {
      // ignore storage error
    }
  },

  onOpenReader(e) {
    const { chapter, mode, resume } = e.currentTarget.dataset;
    const finalMode = mode || 'full';
    const url = resume
      ? `/subpackages/renzu/pages/reader/index?resume=1&mode=${finalMode}`
      : `/subpackages/renzu/pages/reader/index?chapter=${chapter || 1}&mode=${finalMode}`;
    wx.navigateTo({ url });
  },

  onTapEntity(e) {
    const { type, id } = e.currentTarget.dataset;
    const detail = app.getStore().getEntityDetail(type, id);
    if (!detail) return;
    this.setData({
      sheetEntity: detail,
      sheetVisible: true
    });
  },

  onCloseSheet() {
    this.setData({ sheetVisible: false });
  }
});
