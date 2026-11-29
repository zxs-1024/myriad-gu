const app = getApp();

Page({
  data: {
    keyword: '',
    activeTier: 'all',
    activeRegion: 'all',
    tiers: [
      { id: 'all', label: '全录群像' },
      { id: 'venerable', label: '九转尊者 / 人祖' },
      { id: 'immortal', label: '六至八转蛊仙' },
      { id: 'mortal', label: '凡间天骄' }
    ],
    regions: [],
    items: [],
    totalCount: 0
  },

  onLoad() {
    const store = app.getStore();
    const REGIONS = app.globalData.schema.REGIONS;
    const regions = [{ id: 'all', name: '五域全境', color: '#D9B66B' }].concat(Object.values(REGIONS));
    this.setData({
      regions,
      totalCount: store.characterList.length
    });
    this.refreshList();
  },

  refreshList() {
    const store = app.getStore();
    const { keyword, activeTier, activeRegion } = this.data;
    this.setData({
      items: store.queryCharacters({
        keyword,
        rankTier: activeTier,
        region: activeRegion
      })
    });
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value || '' }, () => this.refreshList());
  },

  onClearSearch() {
    this.setData({ keyword: '' }, () => this.refreshList());
  },

  onSelectTier(e) {
    this.setData({ activeTier: e.currentTarget.dataset.id }, () => this.refreshList());
  },

  onSelectRegion(e) {
    this.setData({ activeRegion: e.currentTarget.dataset.id }, () => this.refreshList());
  },

  onOpenDetail(e) {
    const { type, id } = e.detail;
    wx.navigateTo({
      url: `/pages/detail/index?type=${type}&id=${id}`
    });
  },

  onJumpGraph(e) {
    const id = e.detail.id;
    app.globalData.pendingGraphFocusId = id;
    wx.switchTab({
      url: '/pages/graph/index'
    });
  }
});
