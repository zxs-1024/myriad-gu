const app = getApp();

Page({
  data: {
    chapters: [],
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad() {
    const store = app.getStore();
    this.setData({
      chapters: store.getRenzuChapters()
    });
  },

  onOpenReader(e) {
    const chapterNo = e.currentTarget.dataset.chapter || 1;
    const mode = e.currentTarget.dataset.mode || 'full';
    wx.navigateTo({
      url: `/subpackages/renzu/pages/reader/index?chapter=${chapterNo}&mode=${mode}`
    });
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
