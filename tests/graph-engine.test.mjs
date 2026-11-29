import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const { RelationshipGraphEngine } = require(path.join(ROOT, 'core/graph-engine.js'));

const SAMPLE_GRAPH = {
  nodes: [
    { id: 'fy', name: '古月方源', rank: 9, isFocal: true, pathColor: '#E0893D' },
    { id: 'bnb', name: '白凝冰', rank: 7, pathColor: '#85D1F0' },
    { id: 'fjg', name: '凤九歌', rank: 8, pathColor: '#D98CA8' },
    { id: 'lg', name: '龙公', rank: 8, pathColor: '#7CC6C9' }
  ],
  edges: [
    { id: 'e1', source: 'fy', target: 'bnb', label: '亦敌亦友', color: '#B482E0', dash: [6, 4] },
    { id: 'e2', source: 'fy', target: 'fjg', label: '宿命交锋', color: '#D44D55', dash: [] },
    { id: 'e3', source: 'fy', target: 'lg', label: '宿命死敌', color: '#D44D55', dash: [] }
  ]
};

test('RelationshipGraphEngine 生成无 NaN 稳定布局并支持视口坐标往返变换', () => {
  const engine = new RelationshipGraphEngine({ width: 400, height: 600 });
  engine.setData(SAMPLE_GRAPH);

  assert.equal(engine.nodes.length, 4);
  assert.equal(engine.edges.length, 3);
  engine.nodes.forEach((n) => {
    assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y), `节点 ${n.id} 坐标非法`);
  });

  const target = engine.nodes[1];
  const screen = engine.worldToScreen(target.x, target.y);
  const back = engine.screenToWorld(screen.x, screen.y);
  assert.ok(Math.abs(back.x - target.x) < 1e-6);
  assert.ok(Math.abs(back.y - target.y) < 1e-6);

  // 点击命中节点测试
  const hit = engine.hitTestNode(screen.x, screen.y);
  assert.equal(hit && hit.id, target.id);
});

test('RelationshipGraphEngine 支持缩放、点击选中节点与点击空白清除选中', () => {
  let selectedNode = null;
  let cleared = false;
  const engine = new RelationshipGraphEngine({
    width: 400,
    height: 600,
    onSelectNode: (n) => { selectedNode = n; },
    onClearSelection: () => { cleared = true; }
  });
  engine.setData(SAMPLE_GRAPH);

  const prevScale = engine.camera.scale;
  engine.zoomAt(1.3, 200, 300);
  assert.ok(engine.camera.scale > prevScale);

  const fy = engine.nodeMap.get('fy');
  const pos = engine.worldToScreen(fy.x, fy.y);
  engine.onPointerDown(pos.x, pos.y);
  engine.onPointerUp(pos.x, pos.y);
  assert.equal(selectedNode && selectedNode.id, 'fy');
  assert.equal(engine.selectedNodeId, 'fy');

  // 点击远离节点的空白角清除选中
  engine.onPointerDown(2, 2);
  engine.onPointerUp(2, 2);
  assert.equal(cleared, true);
  assert.equal(engine.selectedNodeId, null);
});
