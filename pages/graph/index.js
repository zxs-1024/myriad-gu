const app = getApp();
const { RelationshipGraphEngine } = require('../../core/graph-engine');

Page({
  data: {
    presets: [],
    activePresetId: 'all-core',
    activePresetDesc: '',
    relationTypes: [],
    activeRelType: 'all',
    selectedNode: null,
    selectedEdge: null,
    nodeCount: 0,
    edgeCount: 0
  },

  onLoad() {
    const store = app.getStore();
    const presets = store.getGraphPresets();
    const RELATION_TYPES = app.globalData.schema.RELATION_TYPES;
    const relationTypes = [{ id: 'all', name: '全部连线', color: '#D9B66B' }].concat(Object.values(RELATION_TYPES));
    this.setData({
      presets,
      activePresetId: presets[0] ? presets[0].id : 'all-core',
      activePresetDesc: presets[0] ? presets[0].desc : '',
      relationTypes
    });
  },

  onReady() {
    this._initCanvas();
  },

  onShow() {
    const focusId = app.globalData.pendingGraphFocusId;
    if (focusId) {
      app.globalData.pendingGraphFocusId = '';
      if (this._engine) {
        this._focusCharacterAcrossPresets(focusId);
      } else {
        this._deferredFocusId = focusId;
      }
    }
  },

  _initCanvas() {
    const query = wx.createSelectorQuery();
    query
      .select('#relationCanvas')
      .fields({ node: true, size: true, rect: true })
      .exec((res) => {
        const info = res && res[0];
        if (!info || !info.node) return;
        const canvas = info.node;
        const ctx = canvas.getContext('2d');
        const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : wx.getSystemInfoSync().pixelRatio || 2;
        canvas.width = Math.floor(info.width * dpr);
        canvas.height = Math.floor(info.height * dpr);

        this._canvasRect = { left: info.left || 0, top: info.top || 0 };
        this._engine = new RelationshipGraphEngine({
          ctx,
          width: info.width,
          height: info.height,
          dpr,
          onSelectNode: (node) => this._handleSelectNode(node),
          onSelectEdge: (edge) => this._handleSelectEdge(edge),
          onClearSelection: () => this.setData({ selectedNode: null, selectedEdge: null })
        });

        this._loadGraphData();
        if (this._deferredFocusId) {
          const targetId = this._deferredFocusId;
          this._deferredFocusId = '';
          this._focusCharacterAcrossPresets(targetId);
        }
      });
  },

  _loadGraphData() {
    if (!this._engine) return;
    const store = app.getStore();
    const relFilter = this.data.activeRelType === 'all' ? [] : [this.data.activeRelType];
    const graphData = store.getGraphData(this.data.activePresetId, { relationTypes: relFilter });
    this._engine.setData(graphData);
    this._engine.render();
    this.setData({
      activePresetDesc: graphData.preset ? graphData.preset.desc : '',
      nodeCount: graphData.nodes.length,
      edgeCount: graphData.edges.length,
      selectedNode: null,
      selectedEdge: null
    });
  },

  _focusCharacterAcrossPresets(charId) {
    const store = app.getStore();
    const presets = store.getGraphPresets();
    let matched = presets.find((p) => p.id === this.data.activePresetId && (p.characterIds || []).includes(charId));
    if (!matched) {
      matched = presets.find((p) => (p.characterIds || []).includes(charId));
    }
    if (matched && matched.id !== this.data.activePresetId) {
      this.setData({ activePresetId: matched.id, activeRelType: 'all' });
      this._loadGraphData();
    }
    if (this._engine && this._engine.focusNode(charId)) {
      this._engine.render();
      const node = this._engine.nodeMap.get(charId);
      if (node) this._handleSelectNode(node);
    }
  },

  _handleSelectNode(node) {
    const detail = app.getStore().getEntityDetail('character', node.id);
    this.setData({
      selectedNode: detail,
      selectedEdge: null
    });
    if (this._engine) this._engine.render();
  },

  _handleSelectEdge(edge) {
    this.setData({
      selectedEdge: edge,
      selectedNode: null
    });
    if (this._engine) this._engine.render();
  },

  onSelectPreset(e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.activePresetId) return;
    this.setData({ activePresetId: id }, () => this._loadGraphData());
  },

  onSelectRelType(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ activeRelType: id }, () => this._loadGraphData());
  },

  onZoomIn() {
    if (!this._engine) return;
    this._engine.zoomAt(1.24);
    this._engine.render();
  },

  onZoomOut() {
    if (!this._engine) return;
    this._engine.zoomAt(0.8);
    this._engine.render();
  },

  onResetView() {
    if (!this._engine) return;
    this._engine.fitToView(56);
    this._engine.render();
  },

  _localTouch(touch) {
    const rect = this._canvasRect || { left: 0, top: 0 };
    return {
      x: (touch.x !== undefined ? touch.x : touch.clientX - rect.left),
      y: (touch.y !== undefined ? touch.y : touch.clientY - rect.top)
    };
  },

  onTouchStart(e) {
    if (!this._engine) return;
    const touches = e.touches || [];
    if (touches.length >= 2) {
      const a = this._localTouch(touches[0]);
      const b = this._localTouch(touches[1]);
      this._pinchDist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      this._pinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      return;
    }
    if (touches.length === 1) {
      this._pinchDist = 0;
      const pt = this._localTouch(touches[0]);
      this._engine.onPointerDown(pt.x, pt.y);
    }
  },

  onTouchMove(e) {
    if (!this._engine) return;
    const touches = e.touches || [];
    if (touches.length >= 2 && this._pinchDist > 0) {
      const a = this._localTouch(touches[0]);
      const b = this._localTouch(touches[1]);
      const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const factor = dist / this._pinchDist;
      this._pinchDist = dist;
      this._engine.zoomAt(factor, mid.x, mid.y);
      this._engine.render();
      return;
    }
    if (touches.length === 1) {
      const pt = this._localTouch(touches[0]);
      if (this._engine.onPointerMove(pt.x, pt.y)) {
        this._engine.render();
      }
    }
  },

  onTouchEnd(e) {
    if (!this._engine) return;
    if (this._pinchDist > 0) {
      this._pinchDist = 0;
      return;
    }
    const changed = (e.changedTouches && e.changedTouches[0]) || null;
    if (changed) {
      const pt = this._localTouch(changed);
      this._engine.onPointerUp(pt.x, pt.y);
      this._engine.render();
    }
  },

  onOpenSelectedDetail() {
    const node = this.data.selectedNode;
    if (!node) return;
    wx.navigateTo({
      url: `/pages/detail/index?type=character&id=${node.id}`
    });
  },

  onOpenEdgeEvent(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/index?type=event&id=${id}`
    });
  },

  onCloseCard() {
    if (this._engine) {
      this._engine.selectedNodeId = null;
      this._engine.selectedEdgeId = null;
      this._engine.render();
    }
    this.setData({ selectedNode: null, selectedEdge: null });
  }
});
