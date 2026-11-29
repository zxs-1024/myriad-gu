(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexGraph = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function quadPoint(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  class RelationshipGraphEngine {
    constructor(options) {
      const opts = options || {};
      this.ctx = opts.ctx || null;
      this.width = opts.width || 375;
      this.height = opts.height || 520;
      this.dpr = opts.dpr || 1;
      this.onSelectNode = opts.onSelectNode || null;
      this.onSelectEdge = opts.onSelectEdge || null;
      this.onClearSelection = opts.onClearSelection || null;

      this.nodes = [];
      this.edges = [];
      this.nodeMap = new Map();

      this.camera = { tx: this.width / 2, ty: this.height / 2, scale: 1 };
      this.minScale = 0.35;
      this.maxScale = 2.6;

      this.selectedNodeId = null;
      this.selectedEdgeId = null;

      this._dragState = null;
    }

    attachContext(ctx, width, height, dpr) {
      this.ctx = ctx;
      this.resize(width, height, dpr);
    }

    resize(width, height, dpr) {
      this.width = Math.max(120, Number(width) || this.width);
      this.height = Math.max(120, Number(height) || this.height);
      if (dpr) this.dpr = dpr;
    }

    setData(graphData) {
      const rawNodes = (graphData && graphData.nodes) || [];
      const rawEdges = (graphData && graphData.edges) || [];

      this.selectedNodeId = null;
      this.selectedEdgeId = null;
      this.nodeMap.clear();

      // 统计节点度数，用于确定节点大小与初始星环层级
      const degreeMap = new Map();
      rawEdges.forEach((e) => {
        degreeMap.set(e.source, (degreeMap.get(e.source) || 0) + 1);
        degreeMap.set(e.target, (degreeMap.get(e.target) || 0) + 1);
      });

      const sorted = rawNodes.slice().sort((a, b) => {
        if (Boolean(b.isFocal) !== Boolean(a.isFocal)) return b.isFocal ? 1 : -1;
        if ((b.rank || 0) !== (a.rank || 0)) return (b.rank || 0) - (a.rank || 0);
        return (degreeMap.get(b.id) || 0) - (degreeMap.get(a.id) || 0);
      });

      this.nodes = sorted.map((n, index) => {
        const degree = degreeMap.get(n.id) || 0;
        const isVenerable = Number(n.rank) >= 9;
        const radius = n.isFocal ? 28 : isVenerable ? 24 : clamp(17 + degree * 0.8, 17, 23);

        // 确定性星环播种，保证每次渲染构图稳定美观
        let x = 0;
        let y = 0;
        if (n.isFocal && index === 0) {
          x = 0;
          y = 0;
        } else {
          const ring = index <= 6 ? 1 : index <= 18 ? 2 : 3;
          const ringRadius = ring === 1 ? 145 : ring === 2 ? 275 : 395;
          const ringBase = ring === 1 ? 1 : ring === 2 ? 7 : 19;
          const ringCount = ring === 1 ? Math.min(6, sorted.length) : ring === 2 ? Math.min(12, Math.max(1, sorted.length - 7)) : Math.max(1, sorted.length - 19);
          const angle = ((index - ringBase) / Math.max(1, ringCount)) * Math.PI * 2 - Math.PI / 2 + (hashSeed(n.id) - 0.5) * 0.25;
          x = Math.cos(angle) * ringRadius;
          y = Math.sin(angle) * ringRadius;
        }

        const node = Object.assign({}, n, {
          degree,
          isVenerable,
          radius,
          x,
          y,
          vx: 0,
          vy: 0
        });
        this.nodeMap.set(node.id, node);
        return node;
      });

      // 计算同对节点之间的多边偏移，避免连线重叠
      const pairCount = new Map();
      const pairSeen = new Map();
      rawEdges.forEach((e) => {
        const key = e.source < e.target ? `${e.source}|${e.target}` : `${e.target}|${e.source}`;
        pairCount.set(key, (pairCount.get(key) || 0) + 1);
      });

      this.edges = rawEdges
        .filter((e) => this.nodeMap.has(e.source) && this.nodeMap.has(e.target))
        .map((e) => {
          const key = e.source < e.target ? `${e.source}|${e.target}` : `${e.target}|${e.source}`;
          const total = pairCount.get(key) || 1;
          const idx = pairSeen.get(key) || 0;
          pairSeen.set(key, idx + 1);
          const curveOffset = total === 1 ? 18 : (idx - (total - 1) / 2) * 38;
          return Object.assign({}, e, { curveOffset });
        });

      this.runLayout(150);
      this.fitToView(56);
    }

    runLayout(iterations) {
      const steps = Number(iterations) || 120;
      const nCount = this.nodes.length;
      if (nCount <= 1) return;

      const repulsion = 7800;
      const springLen = nCount > 24 ? 148 : 132;
      const springK = 0.018;
      const gravity = 0.012;
      const damping = 0.82;

      for (let step = 0; step < steps; step++) {
        // 节点间斥力 + 防重叠硬推
        for (let i = 0; i < nCount; i++) {
          const a = this.nodes[i];
          for (let j = i + 1; j < nCount; j++) {
            const b = this.nodes[j];
            let dx = b.x - a.x;
            let dy = b.y - a.y;
            let distSq = dx * dx + dy * dy;
            if (distSq < 1) {
              dx = (hashSeed(a.id + b.id) - 0.5) * 4 || 1;
              dy = (hashSeed(b.id + a.id) - 0.5) * 4 || -1;
              distSq = dx * dx + dy * dy;
            }
            const dist = Math.sqrt(distSq);
            const minGap = a.radius + b.radius + 46;
            let force = repulsion / distSq;
            if (dist < minGap) {
              force += (minGap - dist) * 0.45;
            }
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            a.vx -= fx;
            a.vy -= fy;
            b.vx += fx;
            b.vy += fy;
          }
        }

        // 边弹簧引力
        for (let i = 0; i < this.edges.length; i++) {
          const edge = this.edges[i];
          const a = this.nodeMap.get(edge.source);
          const b = this.nodeMap.get(edge.target);
          if (!a || !b) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const diff = dist - springLen;
          const fx = (dx / dist) * diff * springK;
          const fy = (dy / dist) * diff * springK;
          a.vx += fx;
          a.vy += fy;
          b.vx -= fx;
          b.vy -= fy;
        }

        // 轻度向心力 + 速度积分
        const maxStep = 28;
        for (let i = 0; i < nCount; i++) {
          const node = this.nodes[i];
          if (node.isFocal) {
            node.vx *= 0.25;
            node.vy *= 0.25;
            node.x *= 0.92;
            node.y *= 0.92;
            continue;
          }
          node.vx += -node.x * gravity;
          node.vy += -node.y * gravity;
          node.vx *= damping;
          node.vy *= damping;

          const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
          if (speed > maxStep) {
            node.vx = (node.vx / speed) * maxStep;
            node.vy = (node.vy / speed) * maxStep;
          }
          node.x += node.vx;
          node.y += node.vy;
        }
      }
    }

    fitToView(padding) {
      const pad = Number(padding) || 50;
      if (this.nodes.length === 0) {
        this.camera = { tx: this.width / 2, ty: this.height / 2, scale: 1 };
        return;
      }
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      this.nodes.forEach((n) => {
        minX = Math.min(minX, n.x - n.radius - 26);
        maxX = Math.max(maxX, n.x + n.radius + 26);
        minY = Math.min(minY, n.y - n.radius - 20);
        maxY = Math.max(maxY, n.y + n.radius + 34);
      });
      const spanX = Math.max(100, maxX - minX);
      const spanY = Math.max(100, maxY - minY);
      const scaleX = (this.width - pad * 2) / spanX;
      const scaleY = (this.height - pad * 2) / spanY;
      const scale = clamp(Math.min(scaleX, scaleY), this.minScale, 1.35);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      this.camera = {
        scale,
        tx: this.width / 2 - cx * scale,
        ty: this.height / 2 - cy * scale
      };
    }

    focusNode(nodeId) {
      const node = this.nodeMap.get(nodeId);
      if (!node) return false;
      this.selectedNodeId = node.id;
      this.selectedEdgeId = null;
      const targetScale = clamp(Math.max(this.camera.scale, 1.05), this.minScale, this.maxScale);
      this.camera.scale = targetScale;
      this.camera.tx = this.width / 2 - node.x * targetScale;
      this.camera.ty = this.height / 2 - node.y * targetScale;
      return true;
    }

    screenToWorld(sx, sy) {
      return {
        x: (sx - this.camera.tx) / this.camera.scale,
        y: (sy - this.camera.ty) / this.camera.scale
      };
    }

    worldToScreen(wx, wy) {
      return {
        x: wx * this.camera.scale + this.camera.tx,
        y: wy * this.camera.scale + this.camera.ty
      };
    }

    _getEdgeControlPoint(edge, a, b) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const offset = edge.curveOffset || 0;
      return { x: mx + nx * offset, y: my + ny * offset };
    }

    hitTestNode(sx, sy) {
      const world = this.screenToWorld(sx, sy);
      for (let i = this.nodes.length - 1; i >= 0; i--) {
        const n = this.nodes[i];
        const dx = world.x - n.x;
        const dy = world.y - n.y;
        const hitR = n.radius + 8 / this.camera.scale;
        if (dx * dx + dy * dy <= hitR * hitR) {
          return n;
        }
      }
      return null;
    }

    hitTestEdge(sx, sy) {
      const world = this.screenToWorld(sx, sy);
      const threshold = 11 / this.camera.scale;
      let best = null;
      let bestDist = threshold;

      for (let i = 0; i < this.edges.length; i++) {
        const edge = this.edges[i];
        const a = this.nodeMap.get(edge.source);
        const b = this.nodeMap.get(edge.target);
        if (!a || !b) continue;
        const ctrl = this._getEdgeControlPoint(edge, a, b);
        for (let step = 1; step <= 11; step++) {
          const pt = quadPoint(a, ctrl, b, step / 12);
          const dist = Math.hypot(world.x - pt.x, world.y - pt.y);
          if (dist < bestDist) {
            bestDist = dist;
            best = edge;
          }
        }
      }
      return best;
    }

    zoomAt(factor, centerX, centerY) {
      const cx = typeof centerX === 'number' ? centerX : this.width / 2;
      const cy = typeof centerY === 'number' ? centerY : this.height / 2;
      const prevScale = this.camera.scale;
      const nextScale = clamp(prevScale * factor, this.minScale, this.maxScale);
      const ratio = nextScale / prevScale;
      this.camera.tx = cx - (cx - this.camera.tx) * ratio;
      this.camera.ty = cy - (cy - this.camera.ty) * ratio;
      this.camera.scale = nextScale;
    }

    onPointerDown(sx, sy) {
      const hitNode = this.hitTestNode(sx, sy);
      this._dragState = {
        startX: sx,
        startY: sy,
        lastX: sx,
        lastY: sy,
        moved: false,
        node: hitNode,
        mode: hitNode ? 'node' : 'pan'
      };
    }

    onPointerMove(sx, sy) {
      if (!this._dragState) return false;
      const dx = sx - this._dragState.lastX;
      const dy = sy - this._dragState.lastY;
      if (Math.hypot(sx - this._dragState.startX, sy - this._dragState.startY) > 5) {
        this._dragState.moved = true;
      }
      this._dragState.lastX = sx;
      this._dragState.lastY = sy;

      if (this._dragState.mode === 'node' && this._dragState.node && this._dragState.moved) {
        this._dragState.node.x += dx / this.camera.scale;
        this._dragState.node.y += dy / this.camera.scale;
        return true;
      }
      if (this._dragState.mode === 'pan') {
        this.camera.tx += dx;
        this.camera.ty += dy;
        return true;
      }
      return false;
    }

    onPointerUp(sx, sy) {
      if (!this._dragState) return;
      const wasClick = !this._dragState.moved;
      const clickedNode = this._dragState.node;
      this._dragState = null;

      if (!wasClick) return;

      if (clickedNode) {
        this.selectedNodeId = clickedNode.id;
        this.selectedEdgeId = null;
        if (this.onSelectNode) this.onSelectNode(clickedNode);
        return;
      }

      const hitEdge = this.hitTestEdge(sx, sy);
      if (hitEdge) {
        this.selectedEdgeId = hitEdge.id;
        this.selectedNodeId = null;
        if (this.onSelectEdge) this.onSelectEdge(hitEdge);
        return;
      }

      this.selectedNodeId = null;
      this.selectedEdgeId = null;
      if (this.onClearSelection) this.onClearSelection();
    }

    _getNeighborSet(nodeId) {
      const set = new Set([nodeId]);
      this.edges.forEach((e) => {
        if (e.source === nodeId) set.add(e.target);
        if (e.target === nodeId) set.add(e.source);
      });
      return set;
    }

    render() {
      const ctx = this.ctx;
      if (!ctx) return;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // 玄墨古籍背景与暗金星环
      ctx.fillStyle = '#0D0C0A';
      ctx.fillRect(0, 0, this.width, this.height);

      const cx = this.width / 2;
      const cy = this.height / 2;
      ctx.strokeStyle = 'rgba(217, 182, 107, 0.06)';
      ctx.lineWidth = 1;
      [90, 170, 260, 360].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // 应用世界视口变换
      ctx.translate(this.camera.tx, this.camera.ty);
      ctx.scale(this.camera.scale, this.camera.scale);

      const activeNeighbors = this.selectedNodeId ? this._getNeighborSet(this.selectedNodeId) : null;
      const activeEdge = this.selectedEdgeId ? this.edges.find((e) => e.id === this.selectedEdgeId) : null;

      // 1. 绘制连线与关系标签
      this.edges.forEach((edge) => {
        const a = this.nodeMap.get(edge.source);
        const b = this.nodeMap.get(edge.target);
        if (!a || !b) return;

        const isHighlighted =
          (this.selectedNodeId && (edge.source === this.selectedNodeId || edge.target === this.selectedNodeId)) ||
          (this.selectedEdgeId && edge.id === this.selectedEdgeId);
        const isDimmed = Boolean((this.selectedNodeId || this.selectedEdgeId) && !isHighlighted);

        const ctrl = this._getEdgeControlPoint(edge, a, b);

        ctx.save();
        ctx.globalAlpha = isDimmed ? 0.14 : isHighlighted ? 0.96 : 0.62;
        ctx.strokeStyle = edge.color || '#D9B66B';
        ctx.lineWidth = isHighlighted ? 2.4 : 1.4;
        if (edge.dash && edge.dash.length && typeof ctx.setLineDash === 'function') {
          ctx.setLineDash(edge.dash);
        }
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
        ctx.stroke();
        if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);

        // 方向箭头（在曲线末端靠近目标节点圆周处）
        const tArrow = 0.84;
        const pArrow = quadPoint(a, ctrl, b, tArrow);
        const pPrev = quadPoint(a, ctrl, b, tArrow - 0.06);
        const ang = Math.atan2(pArrow.y - pPrev.y, pArrow.x - pPrev.x);
        const headLen = isHighlighted ? 8 : 6;
        ctx.fillStyle = edge.color || '#D9B66B';
        ctx.beginPath();
        ctx.moveTo(pArrow.x, pArrow.y);
        ctx.lineTo(pArrow.x - headLen * Math.cos(ang - 0.45), pArrow.y - headLen * Math.sin(ang - 0.45));
        ctx.lineTo(pArrow.x - headLen * Math.cos(ang + 0.45), pArrow.y - headLen * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();

        // 缩放足够或被高亮时渲染连线短标签
        if ((this.camera.scale >= 0.72 || isHighlighted) && edge.label) {
          const mid = quadPoint(a, ctrl, b, 0.5);
          ctx.font = `${isHighlighted ? 'bold 11px' : '10px'} "PingFang SC", "Songti SC", sans-serif`;
          const textW = ctx.measureText(edge.label).width;
          const padX = 5;
          ctx.fillStyle = 'rgba(13, 12, 10, 0.86)';
          ctx.fillRect(mid.x - textW / 2 - padX, mid.y - 8, textW + padX * 2, 16);
          ctx.fillStyle = isHighlighted ? '#F7DF94' : '#CFC3AE';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(edge.label, mid.x, mid.y);
        }
        ctx.restore();
      });

      // 2. 绘制人物节点
      this.nodes.forEach((node) => {
        const isSelected = node.id === this.selectedNodeId;
        const isHighlighted =
          isSelected ||
          (activeNeighbors && activeNeighbors.has(node.id)) ||
          (activeEdge && (activeEdge.source === node.id || activeEdge.target === node.id));
        const isDimmed = Boolean((this.selectedNodeId || this.selectedEdgeId) && !isHighlighted);

        ctx.save();
        ctx.globalAlpha = isDimmed ? 0.2 : 1;

        // 尊者或选中节点的外圈金芒
        if (node.isVenerable || isSelected) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius + (isSelected ? 7 : 4.5), 0, Math.PI * 2);
          ctx.strokeStyle = isSelected ? '#F7DF94' : 'rgba(232, 189, 86, 0.58)';
          ctx.lineWidth = isSelected ? 2 : 1.3;
          ctx.stroke();
        }

        // 节点古漆底盘
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.isFocal ? '#2A2116' : '#1B1814';
        ctx.fill();
        ctx.lineWidth = node.isVenerable ? 2.2 : 1.5;
        ctx.strokeStyle = node.isVenerable ? '#E8BD56' : node.pathColor || '#A8894C';
        ctx.stroke();

        // 节点中心字印（姓/首字或转数）
        ctx.fillStyle = node.isVenerable ? '#F7DF94' : '#EFE7D8';
        ctx.font = `bold ${node.radius >= 24 ? 14 : 12}px "Songti SC", "PingFang SC", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const glyph = node.name.length <= 2 ? node.name : node.name.slice(0, 2);
        ctx.fillText(glyph, node.x, node.y);

        // 下方全名牌匾
        ctx.font = `${isSelected || node.isVenerable ? 'bold 12px' : '11px'} "PingFang SC", sans-serif`;
        const label = node.name;
        const tw = ctx.measureText(label).width;
        const ly = node.y + node.radius + 14;
        ctx.fillStyle = 'rgba(13, 12, 10, 0.82)';
        ctx.fillRect(node.x - tw / 2 - 5, ly - 8, tw + 10, 16);
        ctx.fillStyle = isSelected ? '#F7DF94' : node.isVenerable ? '#EBD08A' : '#E2D8C7';
        ctx.fillText(label, node.x, ly);

        ctx.restore();
      });

      ctx.restore();
    }
  }

  return {
    RelationshipGraphEngine
  };
});
