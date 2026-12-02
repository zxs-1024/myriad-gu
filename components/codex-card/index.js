Component({
  properties: {
    mode: {
      type: String,
      value: 'gu' // 'gu' | 'character'
    },
    item: {
      type: Object,
      value: {}
    }
  },

  data: {
    flipped: false
  },

  methods: {
    toggleFlip() {
      this.setData({ flipped: !this.data.flipped });
    },

    noop() {},

    onPreviewImage() {
      if (this.data.flipped) return;
      const { item } = this.properties;
      if (!item || !item.image) return;
      wx.previewImage({
        current: item.image,
        urls: [item.image]
      });
    },

    onOpenDetail() {
      const { mode, item } = this.properties;
      if (!item || !item.id) return;
      this.triggerEvent('detail', { type: mode, id: item.id });
    },

    onJumpGraph() {
      const { item } = this.properties;
      if (!item || !item.id) return;
      this.triggerEvent('graph', { id: item.id });
    }
  }
});
