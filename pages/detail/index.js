const app = getApp();

Page({
  data: {
    entityType: 'gu',
    detail: null
  },

  onLoad(options) {
    const type = options.type || 'gu';
    const id = options.id || '';
    const detail = app.getStore().getEntityDetail(type, id);
    if (!detail) {
      wx.showToast({ title: '未找到对应卷宗', icon: 'none' });
      return;
    }
    wx.setNavigationBarTitle({
      title: detail.name || detail.title || '典籍卷宗'
    });
    this.setData({
      entityType: type,
      detail
    });
  },

  onPreviewImage() {
    const d = this.data.detail;
    if (!d || !d.image) return;
    wx.previewImage({
      current: d.image,
      urls: [d.image]
    });
  },

  onJumpEntity(e) {
    const { type, id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/index?type=${type}&id=${id}`
    });
  },

  onJumpGraph() {
    const d = this.data.detail;
    if (!d || this.data.entityType !== 'character') return;
    app.globalData.pendingGraphFocusId = d.id;
    wx.switchTab({
      url: '/pages/graph/index'
    });
  },

  onJumpRenzu() {
    wx.navigateTo({
      url: '/subpackages/renzu/pages/reader/index?chapter=1&mode=full'
    });
  }
});
