const app = getApp();

Page({
  data: {
    entityType: 'gu',
    detail: null,
    hasRefinement: false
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
    const info = detail.refinementInfo;
    const hasRefinement = Boolean(
      type === 'gu' &&
      info &&
      ((info.craftedBy && info.craftedBy.length) ||
        (info.usedIn && info.usedIn.length) ||
        (info.chains && info.chains.length))
    );
    this.setData({
      entityType: type,
      detail,
      hasRefinement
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
    const { type, id, name } = e.currentTarget.dataset;
    if (!id) {
      if (name) {
        wx.showToast({
          title: `「${name}」为典籍辅蛊，未单独建卡`,
          icon: 'none'
        });
      }
      return;
    }
    const targetType = type || 'gu';
    if (
      this.data.detail &&
      this.data.detail.id === id &&
      this.data.entityType === targetType
    ) {
      return;
    }
    const url = `/pages/detail/index?type=${targetType}&id=${id}`;
    const pages = getCurrentPages();
    if (pages && pages.length >= 9) {
      wx.redirectTo({ url });
    } else {
      wx.navigateTo({ url });
    }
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
