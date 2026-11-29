const app = getApp();

const DIRECT_CATEGORIES = [
  'gu_house',
  'immortal_killer_move',
  'refinement_killer_move',
  'mortal_killer_move'
];

Page({
  data: {
    keyword: '',
    activeTab: 'all', // all | venerable | immortal | mortal | gu_house | immortal_killer_move | refinement_killer_move | mortal_killer_move
    activePath: 'all',
    tabs: [
      { id: 'all', label: '全部典藏' },
      { id: 'venerable', label: '九转尊蛊' },
      { id: 'immortal', label: '仙蛊 (6-8转)' },
      { id: 'mortal', label: '凡蛊 (1-5转)' },
      { id: 'gu_house', label: '仙蛊屋', color: '#E5B85B' },
      { id: 'immortal_killer_move', label: '仙道杀招', color: '#C69CF2' },
      { id: 'refinement_killer_move', label: '炼道杀招', color: '#F0A45D' },
      { id: 'mortal_killer_move', label: '凡道杀招', color: '#8CC9A4' }
    ],
    pathOptions: [],
    items: [],
    totalCount: 0
  },

  onLoad() {
    const store = app.getStore();
    this.setData({
      pathOptions: [{ id: 'all', name: '诸道全览', color: '#D9B66B' }].concat(store.getAvailablePaths()),
      totalCount: store.guList.length
    });
    this.refreshList();
  },

  refreshList() {
    const store = app.getStore();
    const { keyword, activeTab, activePath } = this.data;
    const filters = { keyword, path: activePath };
    if (activeTab === 'venerable' || activeTab === 'immortal' || activeTab === 'mortal') {
      filters.rankTier = activeTab;
      filters.category = 'gu';
    } else if (DIRECT_CATEGORIES.indexOf(activeTab) !== -1) {
      filters.category = activeTab;
    }
    this.setData({
      items: store.queryGu(filters)
    });
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value || '' }, () => this.refreshList());
  },

  onClearSearch() {
    this.setData({ keyword: '' }, () => this.refreshList());
  },

  onSelectTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.id }, () => this.refreshList());
  },

  onSelectPath(e) {
    this.setData({ activePath: e.currentTarget.dataset.id }, () => this.refreshList());
  },

  onOpenDetail(e) {
    const { type, id } = e.detail;
    wx.navigateTo({
      url: `/pages/detail/index?type=${type}&id=${id}`
    });
  }
});
