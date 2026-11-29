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

  methods: {
    onClose() {
      this.triggerEvent('close');
    },

    noop() {},

    onPreviewImage() {
      const entity = this.properties.entity;
      if (!entity || !entity.image) return;
      wx.previewImage({
        current: entity.image,
        urls: [entity.image]
      });
    },

    onOpenDetail() {
      const entity = this.properties.entity;
      if (!entity || !entity.id) return;
      const type = entity.entityType || 'gu';
      this.triggerEvent('close');
      wx.navigateTo({
        url: `/pages/detail/index?type=${type}&id=${entity.id}`
      });
    },

    onOpenGraph() {
      const entity = this.properties.entity;
      if (!entity || !entity.id) return;
      const app = getApp();
      if (app && app.globalData) {
        app.globalData.pendingGraphFocusId = entity.id;
      }
      this.triggerEvent('close');
      wx.switchTab({
        url: '/pages/graph/index'
      });
    }
  }
});
