const app = getApp();

Page({
  data: {
    activeMode: 'events', // 'events' | 'poems'

    // 编年纪事状态
    keyword: '',
    activeVolume: 'all',
    volumes: [],
    events: [],
    totalCount: 0,

    // 原著诗词状态
    poemKeyword: '',
    activePoemCategory: 'all',
    activePoemCategoryDesc: '',
    poemCategories: [],
    poems: [],
    totalPoemCount: 0,

    // 卷宗抽屉
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad() {
    const store = app.getStore();
    const VOLUMES = app.globalData.schema.VOLUMES;
    const rawCats = store.getPoemCategories();
    const poemCategories = [
      { id: 'all', name: '全部诗词', color: '#D9B66B', desc: '', count: store.poemList.length }
    ].concat(rawCats);

    this.setData({
      volumes: [{ id: 'all', short: '全卷编年' }].concat(VOLUMES),
      totalCount: store.eventList.length,
      poemCategories,
      totalPoemCount: store.poemList.length
    });
    this.refreshEvents();
    this.refreshPoems();
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (!mode || mode === this.data.activeMode) return;
    this.setData({ activeMode: mode });
  },

  // === 编年纪事 ===
  refreshEvents() {
    const store = app.getStore();
    const list = store.queryEvents({
      keyword: this.data.keyword,
      volume: this.data.activeVolume
    });
    const hydrated = list.map((ev) => Object.assign({}, ev, {
      characters: ev.characterIds.map((cid) => store.charById.get(cid)).filter(Boolean),
      guList: ev.guIds.map((gid) => store.guById.get(gid)).filter(Boolean)
    }));
    this.setData({ events: hydrated });
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value || '' }, () => this.refreshEvents());
  },

  onClearSearch() {
    this.setData({ keyword: '' }, () => this.refreshEvents());
  },

  onSelectVolume(e) {
    this.setData({ activeVolume: e.currentTarget.dataset.id }, () => this.refreshEvents());
  },

  // === 原著诗词 ===
  refreshPoems() {
    const store = app.getStore();
    const poems = store.queryPoems({
      category: this.data.activePoemCategory,
      keyword: this.data.poemKeyword
    });
    this.setData({ poems });
  },

  onPoemSearchInput(e) {
    this.setData({ poemKeyword: e.detail.value || '' }, () => this.refreshPoems());
  },

  onClearPoemSearch() {
    this.setData({ poemKeyword: '' }, () => this.refreshPoems());
  },

  onSelectPoemCategory(e) {
    const id = e.currentTarget.dataset.id;
    const hit = this.data.poemCategories.find((c) => c.id === id);
    this.setData(
      {
        activePoemCategory: id,
        activePoemCategoryDesc: hit && id !== 'all' ? (hit.desc || '') : ''
      },
      () => this.refreshPoems()
    );
  },

  onResetPoemFilters() {
    this.setData(
      {
        poemKeyword: '',
        activePoemCategory: 'all',
        activePoemCategoryDesc: ''
      },
      () => this.refreshPoems()
    );
  },

  // === 实体卷宗联动 ===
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

  onSelectSheetEntity(e) {
    const { type, id } = e.detail || {};
    if (!type || !id) return;
    const detail = app.getStore().getEntityDetail(type, id);
    if (!detail) return;
    this.setData({
      sheetEntity: detail,
      sheetVisible: true
    });
  },

  onOpenEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({
      url: `/pages/detail/index?type=event&id=${id}`
    });
  },

  onCloseSheet() {
    this.setData({ sheetVisible: false });
  }
});
