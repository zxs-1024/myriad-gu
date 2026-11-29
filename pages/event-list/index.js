const app = getApp();

Page({
  data: {
    keyword: '',
    activeVolume: 'all',
    volumes: [],
    events: [],
    totalCount: 0,
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad() {
    const store = app.getStore();
    const VOLUMES = app.globalData.schema.VOLUMES;
    this.setData({
      volumes: [{ id: 'all', short: '全卷编年' }].concat(VOLUMES),
      totalCount: store.eventList.length
    });
    this.refreshEvents();
  },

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

  onTapEntity(e) {
    const { type, id } = e.currentTarget.dataset;
    const detail = app.getStore().getEntityDetail(type, id);
    if (!detail) return;
    this.setData({
      sheetEntity: detail,
      sheetVisible: true
    });
  },

  onOpenEventDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/index?type=event&id=${id}`
    });
  },

  onCloseSheet() {
    this.setData({ sheetVisible: false });
  }
});
