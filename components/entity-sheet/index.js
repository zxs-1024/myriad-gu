Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    entity: {
      type: Object,
      value: null
    }
  },

  data: {
    displayEntity: null,
    hasRefinement: false,
    history: []
  },

  observers: {
    'visible, entity'(visible, entity) {
      if (!visible) {
        if (this.data.history.length) {
          this.setData({ history: [] });
        }
        return;
      }
      if (!entity) {
        this.setData({
          displayEntity: null,
          hasRefinement: false
        });
        return;
      }
      const hydrated = this._ensureHydrated(entity);
      const current = this.data.displayEntity;
      const isSameAsCurrent = Boolean(
        current &&
        hydrated &&
        current.id === hydrated.id &&
        current.entityType === hydrated.entityType
      );
      this.setData({
        displayEntity: hydrated,
        hasRefinement: this._hasRefinement(hydrated),
        history: isSameAsCurrent ? this.data.history : []
      });
    }
  },

  methods: {
    _ensureHydrated(entity) {
      if (!entity || !entity.id) return entity;
      const type = entity.entityType || (entity.biography ? 'character' : (entity.summary ? 'event' : 'gu'));
      if (Array.isArray(entity.poems) && (type !== 'gu' || entity.refinementInfo)) {
        return entity;
      }
      const app = getApp();
      if (app && typeof app.getStore === 'function') {
        const full = app.getStore().getEntityDetail(type, entity.id);
        if (full) return full;
      }
      return entity;
    },

    _hasRefinement(entity) {
      if (!entity || entity.entityType !== 'gu' || !entity.refinementInfo) return false;
      const info = entity.refinementInfo;
      return Boolean(
        (info.craftedBy && info.craftedBy.length) ||
        (info.usedIn && info.usedIn.length) ||
        (info.chains && info.chains.length)
      );
    },

    onClose() {
      this.setData({ history: [] });
      this.triggerEvent('close');
    },

    noop() {},

    onPreviewImage() {
      const entity = this.data.displayEntity || this.properties.entity;
      if (!entity || !entity.image) return;
      wx.previewImage({
        current: entity.image,
        urls: [entity.image]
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
      const current = this.data.displayEntity || this.properties.entity;
      if (current && current.id === id && (current.entityType || 'gu') === targetType) {
        return;
      }
      const app = getApp();
      if (!app || typeof app.getStore !== 'function') return;
      const next = app.getStore().getEntityDetail(targetType, id);
      if (!next) return;
      const nextHistory = current ? this.data.history.concat([current]) : this.data.history;
      this.setData({
        displayEntity: next,
        hasRefinement: this._hasRefinement(next),
        history: nextHistory
      });
      this.triggerEvent('select', { type: targetType, id });
    },

    onBackHistory() {
      const hist = this.data.history;
      if (!hist || !hist.length) return;
      const prev = hist[hist.length - 1];
      const nextHistory = hist.slice(0, hist.length - 1);
      this.setData({
        displayEntity: prev,
        hasRefinement: this._hasRefinement(prev),
        history: nextHistory
      });
    },

    onOpenDetail() {
      const entity = this.data.displayEntity || this.properties.entity;
      if (!entity || !entity.id) return;
      const type = entity.entityType || 'gu';
      this.setData({ history: [] });
      this.triggerEvent('close');
      wx.navigateTo({
        url: `/pages/detail/index?type=${type}&id=${entity.id}`
      });
    },

    onOpenGraph() {
      const entity = this.data.displayEntity || this.properties.entity;
      if (!entity || !entity.id) return;
      const app = getApp();
      if (app && app.globalData) {
        app.globalData.pendingGraphFocusId = entity.id;
      }
      this.setData({ history: [] });
      this.triggerEvent('close');
      wx.switchTab({
        url: '/pages/graph/index'
      });
    }
  }
});
