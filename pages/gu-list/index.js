const app = getApp();

const DIRECT_CATEGORIES = [
  'gu_house',
  'immortal_killer_move',
  'refinement_killer_move',
  'mortal_killer_move'
];

Page({
  data: {
    activeMode: 'codex', // 'codex' | 'recipes'

    // 万蛊图鉴状态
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
    totalCount: 0,

    // 升炼蛊方（一转↔九转）状态
    recipeKeyword: '',
    sortOrder: 'asc', // 'asc' (1→9) | 'desc' (9→1)
    activeRank: 'all',
    activeRecipeType: 'all',
    activeChainId: 'all',
    activeChainName: '',
    hasRecipeFilter: false,
    rankOptions: [],
    recipeTypeOptions: [],
    chains: [],
    recipes: [],
    totalRecipeCount: 0,

    // 卷宗底部抽屉
    sheetVisible: false,
    sheetEntity: null
  },

  onLoad() {
    const store = app.getStore();
    const Schema = app.globalData.schema;
    const rankOptions = [{ id: 'all', label: '全部转阶', color: '#D9B66B' }];
    for (let r = 1; r <= 9; r++) {
      const meta = Schema.getRankMeta(r);
      rankOptions.push({
        id: String(r),
        rank: r,
        label: meta.label,
        color: meta.color
      });
    }
    const recipeTypeOptions = [{ id: 'all', label: '全部类型', color: '#D9B66B' }].concat(
      Object.values(Schema.RECIPE_TYPES || {}).map((t) => ({
        id: t.id,
        label: t.name,
        color: t.color
      }))
    );

    this.setData({
      pathOptions: [{ id: 'all', name: '诸道全览', color: '#D9B66B' }].concat(store.getAvailablePaths()),
      totalCount: store.guList.length,
      rankOptions,
      recipeTypeOptions,
      chains: store.getRefinementChains(),
      totalRecipeCount: store.recipeList.length
    });
    this.refreshList();
    this.refreshRecipes();
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (!mode || mode === this.data.activeMode) return;
    this.setData({ activeMode: mode });
  },

  // === 万蛊图鉴筛选 ===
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
    if (!type || !id) return;
    wx.navigateTo({
      url: `/pages/detail/index?type=${type}&id=${id}`
    });
  },

  // === 升炼蛊方筛选与排序 ===
  refreshRecipes() {
    const store = app.getStore();
    const { activeRank, activeRecipeType, activeChainId, recipeKeyword, sortOrder } = this.data;
    const recipes = store.queryRecipes({
      rank: activeRank === 'all' ? 'all' : Number(activeRank),
      recipeType: activeRecipeType,
      chainId: activeChainId,
      keyword: recipeKeyword,
      sortOrder
    });
    const hasRecipeFilter =
      activeRank !== 'all' ||
      activeRecipeType !== 'all' ||
      activeChainId !== 'all' ||
      Boolean((recipeKeyword || '').trim());
    this.setData({
      recipes,
      hasRecipeFilter
    });
  },

  onRecipeSearchInput(e) {
    this.setData({ recipeKeyword: e.detail.value || '' }, () => this.refreshRecipes());
  },

  onClearRecipeSearch() {
    this.setData({ recipeKeyword: '' }, () => this.refreshRecipes());
  },

  onSetSortOrder(e) {
    const order = e.currentTarget.dataset.order;
    if (!order || order === this.data.sortOrder) return;
    this.setData({ sortOrder: order }, () => this.refreshRecipes());
  },

  onSelectRank(e) {
    const id = String(e.currentTarget.dataset.id);
    this.setData({ activeRank: id }, () => this.refreshRecipes());
  },

  onSelectRecipeType(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ activeRecipeType: id }, () => this.refreshRecipes());
  },

  onToggleChainFilter(e) {
    const { id, name } = e.currentTarget.dataset;
    if (!id) return;
    if (this.data.activeChainId === id) {
      this.setData({ activeChainId: 'all', activeChainName: '' }, () => this.refreshRecipes());
    } else {
      this.setData({ activeChainId: id, activeChainName: name || '' }, () => this.refreshRecipes());
    }
  },

  onResetRecipeFilters() {
    this.setData(
      {
        recipeKeyword: '',
        activeRank: 'all',
        activeRecipeType: 'all',
        activeChainId: 'all',
        activeChainName: ''
      },
      () => this.refreshRecipes()
    );
  },

  // === 点击升炼节点/蛊虫直启卷宗弹窗 ===
  onTapGu(e) {
    const { id, name } = e.currentTarget.dataset;
    if (!id) {
      if (name) {
        wx.showToast({
          title: `「${name}」为典籍辅蛊，未单独建卡`,
          icon: 'none'
        });
      }
      return;
    }
    const detail = app.getStore().getEntityDetail('gu', id);
    if (!detail) return;
    this.setData({
      sheetEntity: detail,
      sheetVisible: true
    });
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

  onCloseSheet() {
    this.setData({ sheetVisible: false });
  }
});
