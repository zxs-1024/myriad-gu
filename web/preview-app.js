(function () {
  'use strict';

  const Schema = window.GuCodexSchema;
  const Sigil = window.GuCodexSigil;
  const { CodexStore } = window.GuCodexStore;
  const { RelationshipGraphEngine } = window.GuCodexGraph;

  const store = new CodexStore({
    gu: window.GuCodexDataGu.GU_LIST,
    characters: window.GuCodexDataCharacters.CHARACTER_LIST,
    events: window.GuCodexDataEvents.EVENT_LIST,
    relations: window.GuCodexDataRelations.RELATION_LIST,
    presets: window.GuCodexDataRelations.GRAPH_PRESETS,
    renzuMeta: window.GuCodexDataRenzuMeta.RENZU_CHAPTERS,
    renzuFull: window.GuCodexDataRenzuFull || null
  });

  const RENZU_STORAGE_KEY = 'gu_codex_renzu_prefs_v1';

  function loadRenzuPrefs() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(RENZU_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveRenzuPrefs() {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(RENZU_STORAGE_KEY, JSON.stringify({
        epIdx: state.renzuEpIdx,
        readIds: Array.from(state.renzuReadSet),
        theme: state.renzuTheme,
        font: state.renzuFont,
        mode: state.renzuMode
      }));
    } catch (e) {
      // ignore storage quota / privacy mode errors
    }
  }

  const savedRenzu = loadRenzuPrefs();
  const initialEpisodes = store.getRenzuEpisodes();
  const initialEpIdx = Math.max(
    0,
    Math.min(Math.max(0, initialEpisodes.length - 1), Number(savedRenzu.epIdx) || 0)
  );
  const initialEp = initialEpisodes[initialEpIdx];
  const initialReadSet = new Set(Array.isArray(savedRenzu.readIds) ? savedRenzu.readIds : []);
  if (initialEp && initialEp.id) initialReadSet.add(initialEp.id);

  const state = {
    activeTab: 'gu',
    phoneMode: false,
    keyword: '',
    guTier: 'all',
    guPath: 'all',
    charTier: 'all',
    charRegion: 'all',
    eventVolume: 'all',
    graphPreset: 'all-core',
    graphRelType: 'all',
    renzuMode: store.hasFullRenzu() ? (savedRenzu.mode === 'guide' ? 'guide' : 'full') : 'guide',
    renzuTheme: savedRenzu.theme === 'paper' ? 'paper' : 'ink',
    renzuFont: [15, 17, 19].includes(Number(savedRenzu.font)) ? Number(savedRenzu.font) : 17,
    renzuEpIdx: initialEpIdx,
    renzuReadSet: initialReadSet,
    renzuQuery: '',
    renzuExpandedChaps: new Set([initialEp ? initialEp.chapterNo : 1]),
    renzuTocOpen: false,
    renzuGuideChapIdx: 0,
    modalStack: []
  };

  let graphEngine = null;
  let graphSelectedNode = null;
  let graphSelectedEdge = null;
  let lastCanvasSize = { w: 0, h: 0 };
  let lastFocusBeforeModal = null;
  let lastFocusBeforeLightbox = null;

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function syncBodyModalLock() {
    const modal = document.getElementById('dossierModal');
    const lb = document.getElementById('imageLightbox');
    const locked = Boolean(
      (modal && !modal.classList.contains('hidden')) ||
      (lb && !lb.classList.contains('hidden'))
    );
    document.body.classList.toggle('modal-open', locked);
  }

  function getFocusableElements(container) {
    if (!container) return [];
    const selector = 'button:not([disabled]):not(.hidden), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(selector)).filter((node) => {
      if (node.closest('.hidden')) return false;
      return node.offsetParent !== null || node === document.activeElement;
    });
  }

  function trapFocusInContainer(e, container) {
    const focusables = getFocusableElements(container);
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveAssetUrl(src) {
    if (!src) return '';
    const trimmed = String(src).trim();
    if (!trimmed) return '';
    if (/^(https?:|data:|blob:|\.\.?\/)/i.test(trimmed)) return trimmed;
    if (trimmed.startsWith('/')) return `.${trimmed}`;
    return `./${trimmed}`;
  }

  function renderCategoryPill(item, extraClass) {
    const label = (item && (item.guKindLabel || item.categoryName)) || '蛊虫';
    const color = (item && item.categoryColor) || '#E8D5A8';
    const bg = (item && item.categoryBg) || 'rgba(217,182,107,0.14)';
    const border = (item && item.categoryBorder) || 'rgba(217,182,107,0.42)';
    const cls = extraClass ? `cat-pill ${extraClass}` : 'cat-pill';
    return `<span class="${cls}" style="color:${color};background:${bg};border-color:${border}">${esc(label)}</span>`;
  }

  function renderOriginPill(item, useShort, extraClass) {
    if (!item) return '';
    const label = useShort
      ? (item.originShort || item.originName)
      : (item.originName || item.originShort);
    if (!label) return '';
    const color = item.originColor || '#D9B66B';
    const bg = item.originBg || 'rgba(217,182,107,0.12)';
    const border = item.originBorder || 'rgba(217,182,107,0.36)';
    const cls = extraClass ? `origin-pill ${extraClass}` : 'origin-pill';
    return `<span class="${cls}" style="color:${color};background:${bg};border-color:${border}">${esc(label)}</span>`;
  }

  function renderVisualSlot(item, pathId, size, frameClass, options) {
    if (item && item.image) {
      const opts = options || {};
      const entityType = opts.entityType || 'gu';
      const zoomMode = opts.zoomMode || 'none';
      const src = resolveAssetUrl(item.image);
      const border = item.rankBorder || '#87653A';
      const zoomAttr = `${esc(entityType)}:${esc(item.id)}`;
      if (zoomMode === 'badge') {
        return `
          <div class="${frameClass}" style="border-color:${border}">
            <img src="${esc(src)}" alt="${esc(item.name || '')}" loading="lazy" />
            <button class="art-zoom-btn" type="button" data-zoom-image="${zoomAttr}" title="查看大图" aria-label="查看${esc(item.name || '')}大图">⤢ 大图</button>
          </div>
        `;
      }
      if (zoomMode === 'dossier') {
        return `
          <div class="dossier-art-trigger" data-zoom-image="${zoomAttr}" role="button" tabindex="0" title="点击查看大图" aria-label="点击查看${esc(item.name || '')}大图">
            <div class="${frameClass}" style="border-color:${border}">
              <img src="${esc(src)}" alt="${esc(item.name || '')}" loading="lazy" />
              <span class="dossier-zoom-corner" aria-hidden="true">⤢</span>
            </div>
            <span class="dossier-zoom-hint">⤢ 点击查看大图</span>
          </div>
        `;
      }
      return `<div class="${frameClass}" style="border-color:${border}"><img src="${esc(src)}" alt="${esc(item.name || '')}" loading="lazy" /></div>`;
    }
    return Sigil.renderSigilSvg(pathId, item.rank, size);
  }

  const DIRECT_GU_CATEGORIES = [
    'gu_house',
    'immortal_killer_move',
    'refinement_killer_move',
    'mortal_killer_move'
  ];

  function updateGlobalStats() {
    const s = store.getStats();
    const el = document.getElementById('globalStats');
    if (!el) return;
    const renzuCount = s.hasFullRenzu ? store.getRenzuEpisodes().length : s.renzuChapterCount;
    const renzuLabel = s.hasFullRenzu ? '篇人祖传' : '章导读';
    el.innerHTML = `
      <span class="hud-stat-capsule"><span class="hud-stat-dot dot-gold" aria-hidden="true"></span><strong class="hud-stat-num">${s.guCount}</strong><span class="hud-stat-label">典藏</span></span>
      <span class="hud-stat-capsule"><span class="hud-stat-dot dot-jade" aria-hidden="true"></span><strong class="hud-stat-num">${s.characterCount}</strong><span class="hud-stat-label">群像</span></span>
      <span class="hud-stat-capsule"><span class="hud-stat-dot dot-vermilion" aria-hidden="true"></span><strong class="hud-stat-num">${s.eventCount}</strong><span class="hud-stat-label">纪事</span></span>
      <span class="hud-stat-capsule"><span class="hud-stat-dot dot-sky" aria-hidden="true"></span><strong class="hud-stat-num">${renzuCount}</strong><span class="hud-stat-label">${renzuLabel}</span></span>
    `;
  }

  // ==================== 万蛊图录 ====================
  function renderGuPanel() {
    const el = document.getElementById('panel-gu');
    const tiers = [
      { id: 'all', label: '全部典藏' },
      { id: 'venerable', label: '九转尊蛊' },
      { id: 'immortal', label: '仙蛊 (6-8转)' },
      { id: 'mortal', label: '凡蛊 (1-5转)' },
      { id: 'gu_house', label: '仙蛊屋', color: '#E5B85B' },
      { id: 'immortal_killer_move', label: '仙道杀招', color: '#C69CF2' },
      { id: 'refinement_killer_move', label: '炼道杀招', color: '#F0A45D' },
      { id: 'mortal_killer_move', label: '凡道杀招', color: '#8CC9A4' }
    ];
    const paths = [{ id: 'all', name: '诸道全览', color: '#D9B66B' }].concat(store.getAvailablePaths());
    const filters = { keyword: state.keyword, path: state.guPath };
    if (['venerable', 'immortal', 'mortal'].includes(state.guTier)) {
      filters.rankTier = state.guTier;
      filters.category = 'gu';
    } else if (DIRECT_GU_CATEGORIES.includes(state.guTier)) {
      filters.category = state.guTier;
    }
    const list = store.queryGu(filters);

    el.innerHTML = `
      <div class="section-bar">
        <div class="section-title">万蛊图录</div>
        <div class="section-desc">收录 ${list.length} / ${store.guList.length} · 蛊虫 · 仙蛊屋 · 仙道/炼道/凡道杀招 · 轻触卡片 3D 翻面观详</div>
      </div>
      <div class="pill-row">
        ${tiers.map((t) => `<button class="filter-pill ${state.guTier === t.id ? 'active' : ''}" data-gu-tier="${t.id}" type="button">${t.color ? `<span class="dot" style="background:${t.color}"></span>` : ''}${t.label}</button>`).join('')}
      </div>
      <div class="pill-row scroll-row">
        ${paths.map((p) => `<button class="filter-pill ${state.guPath === p.id ? 'active' : ''}" data-gu-path="${p.id}" type="button">${p.id !== 'all' ? `<span class="dot" style="background:${p.color}"></span>` : ''}${esc(p.name)}${p.count ? ` (${p.count})` : ''}</button>`).join('')}
      </div>
      ${list.length ? `<div class="card-grid">${list.map((g) => renderFlipCard('gu', g)).join('')}</div>` : '<div class="empty-box">未觅得符合条件的典藏条目。</div>'}
    `;
  }

  // ==================== 五域群像 ====================
  function renderCharacterPanel() {
    const el = document.getElementById('panel-character');
    const tiers = [
      { id: 'all', label: '全录群像' },
      { id: 'venerable', label: '九转尊者 / 人祖' },
      { id: 'immortal', label: '六至八转蛊仙' },
      { id: 'mortal', label: '凡间天骄' }
    ];
    const regions = [{ id: 'all', name: '五域全境', color: '#D9B66B' }].concat(Object.values(Schema.REGIONS));
    const list = store.queryCharacters({
      keyword: state.keyword,
      rankTier: state.charTier,
      region: state.charRegion
    });

    el.innerHTML = `
      <div class="section-bar">
        <div class="section-title">五域群像</div>
        <div class="section-desc">收录 ${list.length} / ${store.characterList.length} · 含十大尊者与人祖十子，翻面可定位至宿命星图</div>
      </div>
      <div class="pill-row">
        ${tiers.map((t) => `<button class="filter-pill ${state.charTier === t.id ? 'active' : ''}" data-char-tier="${t.id}" type="button">${t.label}</button>`).join('')}
      </div>
      <div class="pill-row scroll-row">
        ${regions.map((r) => `<button class="filter-pill ${state.charRegion === r.id ? 'active' : ''}" data-char-region="${r.id}" type="button">${r.id !== 'all' ? `<span class="dot" style="background:${r.color}"></span>` : ''}${esc(r.name)}</button>`).join('')}
      </div>
      ${list.length ? `<div class="card-grid">${list.map((c) => renderFlipCard('character', c)).join('')}</div>` : '<div class="empty-box">未觅得符合条件的人物卷宗。</div>'}
    `;
  }

  function renderFlipCard(mode, item) {
    const pathId = mode === 'gu' ? item.path : item.primaryPath;
    const visualHtml = renderVisualSlot(item, pathId, 84, 'card-art-frame', {
      entityType: mode,
      zoomMode: 'badge'
    });
    const hasArtClass = item.image ? ' has-art' : '';
    if (mode === 'gu') {
      return `
        <div class="flip-card tier-${esc(item.rankTier)}" data-flip-card="1">
          <div class="flip-inner">
            <div class="flip-face" style="border-color:${item.rankBorder}">
              <div class="card-top">
                <span class="seal-badge" style="color:${item.rankColor};border-color:${item.rankBorder}">${esc(item.rankLabel)}</span>
                <span class="seal-badge" style="color:${item.pathColor};border-color:${item.pathColor}">${esc(item.pathShort)}</span>
              </div>
              <div class="sigil-box${hasArtClass}">${visualHtml}</div>
              <div class="card-title">${esc(item.name)}</div>
              <div class="card-sub card-sub-gu">
                ${renderCategoryPill(item)}
                ${renderOriginPill(item, true)}
                <span class="sub-path" style="color:${item.pathColor}">${esc(item.pathName)}</span>
              </div>
              <div class="card-epithet">${esc(item.epithet)}</div>
              <div class="card-hint">轻触翻面 · 观其详录</div>
            </div>
            <div class="flip-face flip-back" style="border-color:${item.rankBorder}">
              <div class="back-head">
                <span class="back-title">${esc(item.name)}</span>
                <span class="back-rank" style="color:${item.rankColor}">${esc(item.rankLabel)}</span>
              </div>
              <div class="back-cat-row">
                ${renderCategoryPill(item, 'cat-pill-sm')}
                <span class="back-path" style="color:${item.pathColor}">${esc(item.pathName)}</span>
              </div>
              <div class="back-sec">
                <div class="back-k">效用机理</div>
                <div class="back-v clamp3">${esc(item.effect)}</div>
              </div>
              ${(item.recipe || item.originName) ? `
                <div class="back-sec back-recipe-sec">
                  <div class="back-k-row">
                    <span class="back-k">来源 · 蛊方/构筑</span>
                    ${renderOriginPill(item, false, 'origin-pill-xs')}
                  </div>
                  <div class="back-v clamp2">${esc(item.recipe || item.refinement)}</div>
                </div>
              ` : ''}
              <div class="back-sec">
                <div class="back-k">食粮消耗</div>
                <div class="back-v clamp1">${esc(item.food)}</div>
              </div>
              <div class="back-btns">
                <button class="gold-btn" type="button" data-open-entity="gu:${esc(item.id)}">展开卷宗</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }
    return `
      <div class="flip-card tier-${esc(item.rankTier)}" data-flip-card="1">
        <div class="flip-inner">
          <div class="flip-face" style="border-color:${item.rankBorder}">
            <div class="card-top">
              <span class="seal-badge" style="color:${item.rankColor};border-color:${item.rankBorder}">${esc(item.rankLabel)}</span>
              <span class="seal-badge" style="color:${item.regionColor};border-color:${item.regionColor}">${esc(item.regionName)}</span>
            </div>
            <div class="sigil-box${hasArtClass}">${visualHtml}</div>
            <div class="card-title">${esc(item.name)}</div>
            <div class="card-sub" style="color:${item.pathColor}">${esc(item.aliases[0] || item.faction)}</div>
            <div class="card-epithet">${esc(item.quote || item.biography)}</div>
            <div class="card-hint">轻触翻面 · 观其生平</div>
          </div>
          <div class="flip-face flip-back" style="border-color:${item.rankBorder}">
            <div class="back-head">
              <span class="back-title">${esc(item.name)}</span>
              <span class="back-rank" style="color:${item.rankColor}">${esc(item.rankLabel)}</span>
            </div>
            <div class="back-sec">
              <div class="back-k">势力与造诣</div>
              <div class="back-v clamp2">${esc(item.faction)} · ${esc(item.attainment)}</div>
            </div>
            <div class="back-sec">
              <div class="back-k">生平简传</div>
              <div class="back-v">${esc(item.biography)}</div>
            </div>
            <div class="back-btns">
              <button class="gold-btn" type="button" data-open-entity="character:${esc(item.id)}">展开卷宗</button>
              <button class="ghost-btn" type="button" data-focus-graph="${esc(item.id)}">星图定位</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 编年纪事 ====================
  function renderEventPanel() {
    const el = document.getElementById('panel-event');
    const vols = [{ id: 'all', short: '全卷编年' }].concat(Schema.VOLUMES);
    const list = store.queryEvents({ keyword: state.keyword, volume: state.eventVolume });

    el.innerHTML = `
      <div class="section-bar">
        <div class="section-title">编年纪事</div>
        <div class="section-desc">收录 ${list.length} / ${store.eventList.length} 件大事 · 点击内联人物与蛊虫徽章即刻弹卡</div>
      </div>
      <div class="pill-row scroll-row">
        ${vols.map((v) => `<button class="filter-pill ${state.eventVolume === v.id ? 'active' : ''}" data-ev-vol="${v.id}" type="button">${esc(v.short)}</button>`).join('')}
      </div>
      ${list.length ? `
        <div class="timeline">
          ${list.map((ev) => {
            const chars = ev.characterIds.map((id) => store.charById.get(id)).filter(Boolean);
            const gus = ev.guIds.map((id) => store.guById.get(id)).filter(Boolean);
            return `
              <article class="event-item">
                <div class="event-meta">
                  <span>${esc(ev.volumeName)} · ${esc(ev.chapterRange)} · ${esc(ev.regionName)}</span>
                  <span class="impact-pill">${esc(ev.impactLevel)}</span>
                </div>
                <div class="event-name" data-open-entity="event:${esc(ev.id)}">${esc(ev.title)}</div>
                ${ev.quote ? `<div class="quote-box">「${esc(ev.quote)}」</div>` : ''}
                <div class="event-summary">${esc(ev.summary)}</div>
                <div class="chip-group">
                  <div class="chip-label">关键人物</div>
                  <div class="chip-list">
                    ${chars.map((c) => `<span class="entity-chip chip-character" data-open-entity="character:${esc(c.id)}">${esc(c.name)}</span>`).join('')}
                  </div>
                </div>
                <div class="chip-group">
                  <div class="chip-label">核心登场蛊虫 · 仙蛊屋 · 杀招</div>
                  <div class="chip-list">
                    ${gus.map((g) => `<span class="entity-chip chip-gu" data-open-entity="gu:${esc(g.id)}"><span class="chip-cat-dot" style="background:${g.categoryColor || '#E8D5A8'}"></span>${esc(g.name)}<span class="chip-cat-tag" style="color:${g.categoryColor || '#E8D5A8'}">${esc(g.guKindLabel || g.categoryName)}</span></span>`).join('')}
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : '<div class="empty-box">未检索到相关纪事。</div>'}
    `;
  }

  // ==================== 宿命星图 ====================
  function renderGraphPanel() {
    const el = document.getElementById('panel-graph');
    const presets = store.getGraphPresets();
    const relTypes = [{ id: 'all', name: '全部连线', color: '#D9B66B' }].concat(Object.values(Schema.RELATION_TYPES));
    const currentPreset = presets.find((p) => p.id === state.graphPreset) || presets[0];

    el.innerHTML = `
      <div class="graph-shell">
        <div class="graph-toolbar">
          <div class="pill-row graph-preset-row">
            ${presets.map((p) => `<button class="filter-pill ${state.graphPreset === p.id ? 'active' : ''}" data-graph-preset="${p.id}" type="button">${esc(p.name)}</button>`).join('')}
          </div>
          <div class="pill-row scroll-row graph-rel-row">
            ${relTypes.map((r) => `<button class="filter-pill ${state.graphRelType === r.id ? 'active' : ''}" data-graph-rel="${r.id}" type="button">${r.id !== 'all' ? `<span class="dot" style="background:${r.color}"></span>` : ''}${esc(r.name)}</button>`).join('')}
          </div>
          <div class="section-desc graph-summary-line" id="graphSummaryLine">${esc(currentPreset ? currentPreset.desc : '')} · 拖拽平移 / 拖拽节点 / 滚轮缩放 / 点击节点或连线查看详释</div>
        </div>
        <div class="graph-canvas-wrap">
          <canvas id="previewGraphCanvas"></canvas>
          <div class="graph-controls" aria-label="星图缩放控制">
            <button class="graph-ctrl-btn" id="gZoomIn" type="button" aria-label="放大星图">＋</button>
            <button class="graph-ctrl-btn" id="gZoomOut" type="button" aria-label="缩小星图">－</button>
            <button class="graph-ctrl-btn small" id="gReset" type="button" aria-label="重置居中">归中</button>
          </div>
          <div class="graph-overlay-card hidden" id="graphOverlayCard"></div>
        </div>
      </div>
    `;

    mountGraphCanvas();
  }

  function mountGraphCanvas(preserveSelection = false) {
    const canvas = document.getElementById('previewGraphCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(340, Math.floor(rect.height));
    lastCanvasSize = { w, h };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);

    const ctx = canvas.getContext('2d');
    const prevNodeId = preserveSelection && graphSelectedNode ? graphSelectedNode.id : null;
    if (!preserveSelection) {
      graphSelectedNode = null;
      graphSelectedEdge = null;
    }

    graphEngine = new RelationshipGraphEngine({
      ctx,
      width: w,
      height: h,
      dpr,
      onSelectNode: (node) => {
        graphSelectedNode = store.getEntityDetail('character', node.id);
        graphSelectedEdge = null;
        renderGraphOverlay();
        graphEngine.render();
      },
      onSelectEdge: (edge) => {
        graphSelectedEdge = edge;
        graphSelectedNode = null;
        renderGraphOverlay();
        graphEngine.render();
      },
      onClearSelection: () => {
        graphSelectedNode = null;
        graphSelectedEdge = null;
        renderGraphOverlay();
      }
    });

    const relFilter = state.graphRelType === 'all' ? [] : [state.graphRelType];
    const data = store.getGraphData(state.graphPreset, { relationTypes: relFilter });
    graphEngine.setData(data);
    if (prevNodeId && graphEngine.focusNode(prevNodeId)) {
      graphSelectedNode = store.getEntityDetail('character', prevNodeId);
    }
    graphEngine.render();
    renderGraphOverlay();

    const summaryEl = document.getElementById('graphSummaryLine');
    if (summaryEl && data.preset) {
      summaryEl.textContent = `${data.preset.desc}（${data.nodes.length} 位人物 · ${data.edges.length} 条宿命脉络）`;
    }

    if (!canvas.dataset.graphBound) {
      canvas.dataset.graphBound = '1';
      let dragging = false;
      function getPos(evt) {
        const r = canvas.getBoundingClientRect();
        return { x: evt.clientX - r.left, y: evt.clientY - r.top };
      }
      canvas.addEventListener('pointerdown', (e) => {
        if (!graphEngine) return;
        dragging = true;
        canvas.setPointerCapture(e.pointerId);
        const p = getPos(e);
        graphEngine.onPointerDown(p.x, p.y);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!dragging || !graphEngine) return;
        const p = getPos(e);
        if (graphEngine.onPointerMove(p.x, p.y)) graphEngine.render();
      });
      canvas.addEventListener('pointerup', (e) => {
        if (!dragging || !graphEngine) return;
        dragging = false;
        const p = getPos(e);
        graphEngine.onPointerUp(p.x, p.y);
        graphEngine.render();
      });
      canvas.addEventListener('pointercancel', () => {
        dragging = false;
      });
      canvas.addEventListener('wheel', (e) => {
        if (!graphEngine) return;
        e.preventDefault();
        const p = getPos(e);
        graphEngine.zoomAt(e.deltaY < 0 ? 1.14 : 0.88, p.x, p.y);
        graphEngine.render();
      }, { passive: false });
    }

    const zoomInBtn = document.getElementById('gZoomIn');
    const zoomOutBtn = document.getElementById('gZoomOut');
    const resetBtn = document.getElementById('gReset');
    if (zoomInBtn) zoomInBtn.onclick = () => { if (graphEngine) { graphEngine.zoomAt(1.22); graphEngine.render(); } };
    if (zoomOutBtn) zoomOutBtn.onclick = () => { if (graphEngine) { graphEngine.zoomAt(0.82); graphEngine.render(); } };
    if (resetBtn) resetBtn.onclick = () => { if (graphEngine) { graphEngine.fitToView(56); graphEngine.render(); } };
  }

  function renderGraphOverlay() {
    const box = document.getElementById('graphOverlayCard');
    if (!box) return;
    if (!graphSelectedNode && !graphSelectedEdge) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    if (graphSelectedNode) {
      const n = graphSelectedNode;
      box.innerHTML = `
        <div class="graph-overlay-head">
          <div class="graph-overlay-meta">
            <strong class="graph-overlay-name">${esc(n.name)}</strong>
            <span class="graph-overlay-rank" style="color:${n.rankColor}">${esc(n.rankLabel)}</span>
            <span class="graph-overlay-faction">${esc(n.faction)}</span>
          </div>
          <div class="graph-overlay-actions">
            <button class="gold-btn graph-overlay-cta" type="button" data-open-entity="character:${esc(n.id)}">查看卷宗</button>
            <button class="graph-overlay-close" type="button" data-clear-graph-selection="1" aria-label="收起节点详情">✕</button>
          </div>
        </div>
        <div class="graph-overlay-bio">${esc(n.biography)}</div>
      `;
    } else if (graphSelectedEdge) {
      const e = graphSelectedEdge;
      box.innerHTML = `
        <div class="graph-overlay-head">
          <div class="graph-overlay-meta">
            <strong class="graph-overlay-name">${esc(e.sourceName)} ↔ ${esc(e.targetName)}</strong>
            <span class="seal-badge" style="color:${e.color};border-color:${e.color}">${esc(e.label)}</span>
          </div>
          <button class="graph-overlay-close" type="button" data-clear-graph-selection="1" aria-label="收起关系详情">✕</button>
        </div>
        <div class="graph-overlay-bio">${esc(e.description)}</div>
        ${e.events && e.events.length ? `
          <div class="chip-list graph-overlay-chips">
            ${e.events.map((ev) => `<span class="entity-chip chip-event" data-open-entity="event:${esc(ev.id)}">关联纪事：${esc(ev.title)}</span>`).join('')}
          </div>
        ` : ''}
      `;
    }
  }

  function focusCharacterInGraph(charId) {
    const presets = store.getGraphPresets();
    let targetPreset = presets.find((p) => p.id === state.graphPreset && p.characterIds.includes(charId));
    if (!targetPreset) targetPreset = presets.find((p) => p.characterIds.includes(charId));
    if (targetPreset) state.graphPreset = targetPreset.id;
    state.graphRelType = 'all';
    switchTab('graph');
    if (graphEngine && graphEngine.focusNode(charId)) {
      graphSelectedNode = store.getEntityDetail('character', charId);
      graphSelectedEdge = null;
      renderGraphOverlay();
      graphEngine.render();
    }
  }

  // ==================== 《人祖传》完整阅读器 ====================
  function renderAnnotatedParagraph(text) {
    const segs = store.annotateTextSegments(text);
    return segs
      .map((s) => {
        if (!s.entity) return esc(s.text);
        return `<span class="inline-hit type-${s.entity.type}" data-open-entity="${s.entity.type}:${esc(s.entity.id)}" title="点击查看 ${esc(s.text)} 典藏卡">${esc(s.text)}</span>`;
      })
      .join('');
  }

  function shortEpisodeLabel(ep) {
    if (!ep || !ep.title) return '';
    const m = String(ep.title).match(/人祖传[（(]([^）)]+)[）)]\s*[—\-－:：]*\s*(.*)/);
    if (m) {
      return m[2] ? `${m[1]} · ${m[2]}` : `第${m[1]}篇`;
    }
    return ep.title;
  }

  function highlightQueryHtml(text, query) {
    const safe = esc(text);
    const q = String(query || '').trim();
    if (!q) return safe;
    const escapedRe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(escapedRe, 'gi'), (m) => `<mark class="renzu-mark">${m}</mark>`);
  }

  function buildRenzuTocHtml(episodes, chapters) {
    const q = state.renzuQuery.trim();
    if (q) {
      const hits = store.searchRenzuEpisodes(q);
      if (!hits.length) {
        return `<div class="renzu-toc-empty">未找到包含「${esc(q)}」的篇目或段落</div>`;
      }
      return `
        <div class="renzu-search-count">命中 ${hits.length} / ${episodes.length} 篇</div>
        ${hits.map((item) => {
          const isActive = item.index === state.renzuEpIdx;
          const isRead = state.renzuReadSet.has(item.id);
          return `
            <button class="renzu-toc-item renzu-toc-hit ${isActive ? 'active' : ''}" data-renzu-ep="${item.index}" type="button">
              <div class="renzu-toc-row">
                <span class="renzu-toc-name">
                  <span class="renzu-read-dot ${isActive ? 'current' : isRead ? 'read' : ''}"></span>
                  ${highlightQueryHtml(shortEpisodeLabel(item), q)}
                </span>
                <span class="renzu-toc-wc">${item.wordCount}字</span>
              </div>
              ${item.matchSnippet ? `<div class="renzu-toc-snippet">${highlightQueryHtml(item.matchSnippet, q)}</div>` : ''}
            </button>
          `;
        }).join('')}
      `;
    }

    return chapters.map((chap) => {
      const chapEps = chap.episodes || [];
      if (!chapEps.length) return '';
      const expanded = state.renzuExpandedChaps.has(chap.chapterNo);
      const firstNo = chapEps[0].episodeNo;
      const lastNo = chapEps[chapEps.length - 1].episodeNo;
      const readInChap = chapEps.filter((e) => state.renzuReadSet.has(e.id)).length;
      const hasCurrent = chapEps.some((e) => e.index === state.renzuEpIdx);
      return `
        <div class="renzu-chap-group ${expanded ? 'expanded' : ''}">
          <button class="renzu-chap-toggle ${hasCurrent ? 'has-current' : ''}" data-renzu-toggle-ch="${chap.chapterNo}" type="button">
            <span class="renzu-chap-arrow">${expanded ? '▾' : '▸'}</span>
            <span class="renzu-chap-label">${esc(chap.title)}</span>
            <span class="renzu-chap-meta">${firstNo}-${lastNo}篇${readInChap ? ` · ${readInChap}/${chapEps.length}` : ''}</span>
          </button>
          ${expanded ? `
            <div class="renzu-chap-items">
              ${chapEps.map((item) => {
                const isActive = item.index === state.renzuEpIdx;
                const isRead = state.renzuReadSet.has(item.id);
                return `
                  <button class="renzu-toc-item ${isActive ? 'active' : ''}" data-renzu-ep="${item.index}" type="button">
                    <span class="renzu-toc-name">
                      <span class="renzu-read-dot ${isActive ? 'current' : isRead ? 'read' : ''}"></span>
                      ${esc(shortEpisodeLabel(item))}
                    </span>
                    <span class="renzu-toc-wc">${item.wordCount}字</span>
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  function updateRenzuTocOnly() {
    const tocList = document.getElementById('renzuTocList');
    if (!tocList) return;
    const episodes = store.getRenzuEpisodes();
    const chapters = store.getRenzuChapters();
    tocList.innerHTML = buildRenzuTocHtml(episodes, chapters);
    const clearBtn = document.getElementById('renzuSearchClear');
    if (clearBtn) clearBtn.classList.toggle('hidden', !state.renzuQuery.trim());
  }

  function selectRenzuEpisode(idx, shouldScroll = true) {
    const episodes = store.getRenzuEpisodes();
    if (!episodes.length) return;
    const safeIdx = Math.max(0, Math.min(episodes.length - 1, Number(idx) || 0));
    const ep = episodes[safeIdx];
    state.renzuEpIdx = safeIdx;
    state.renzuMode = 'full';
    state.renzuTocOpen = false;
    if (ep) {
      state.renzuReadSet.add(ep.id);
      state.renzuExpandedChaps.add(ep.chapterNo);
    }
    saveRenzuPrefs();
    renderRenzuPanel();
    if (shouldScroll) {
      const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
      const readerEl = document.getElementById('renzuReaderArticle');
      if (readerEl && typeof readerEl.scrollIntoView === 'function') {
        readerEl.scrollIntoView({ behavior, block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior });
      }
    }
  }

  function renderRenzuPanel() {
    const el = document.getElementById('panel-renzu');
    const hasFull = store.hasFullRenzu();
    const episodes = store.getRenzuEpisodes();
    const chapters = store.getRenzuChapters();
    const isFull = state.renzuMode === 'full' && hasFull && episodes.length > 0;

    if (isFull) {
      const safeIdx = Math.max(0, Math.min(episodes.length - 1, state.renzuEpIdx));
      state.renzuEpIdx = safeIdx;
      const ep = episodes[safeIdx];
      if (ep && ep.id && !state.renzuReadSet.has(ep.id)) {
        state.renzuReadSet.add(ep.id);
        saveRenzuPrefs();
      }
      const curChap = chapters.find((c) => c.chapterNo === ep.chapterNo) || chapters[0];
      const prevEp = safeIdx > 0 ? episodes[safeIdx - 1] : null;
      const nextEp = safeIdx < episodes.length - 1 ? episodes[safeIdx + 1] : null;
      const readCount = state.renzuReadSet.size;
      const isFinalEp = safeIdx === episodes.length - 1;

      el.innerHTML = `
        <div class="renzu-layout ${state.renzuTocOpen ? 'toc-open' : ''}">
          <aside class="renzu-sidebar" id="renzuSidebar">
            <div class="renzu-side-head">
              <div>
                <div>《人祖传》全 ${episodes.length} 篇</div>
                <div class="renzu-side-sub">五章全本 · ${(store.renzuFull.totalWordCount / 10000).toFixed(1)} 万字 · 已读 ${readCount}/${episodes.length}</div>
              </div>
              <button class="renzu-toc-close-btn" type="button" data-renzu-toc-toggle="1" aria-label="收起目录">✕</button>
            </div>
            <div class="renzu-search-wrap">
              <span class="renzu-search-ico">⌕</span>
              <input id="renzuSearchInput" class="renzu-search-input" type="text" value="${esc(state.renzuQuery)}" placeholder="搜篇名、蛊虫或正文金句…" />
              <button id="renzuSearchClear" class="renzu-search-clear ${state.renzuQuery.trim() ? '' : 'hidden'}" type="button" data-renzu-search-clear="1">✕</button>
            </div>
            <div class="renzu-toc-list" id="renzuTocList">
              ${buildRenzuTocHtml(episodes, chapters)}
            </div>
          </aside>

          <article class="renzu-reader theme-${state.renzuTheme}" id="renzuReaderArticle">
            <div class="reader-toolbar">
              <div class="reader-toolbar-group">
                <button class="gold-btn" type="button" data-renzu-mode="full">完整正文 (${episodes.length}篇)</button>
                <button class="ghost-btn" type="button" data-renzu-mode="guide">五章寓言精讲</button>
              </div>
              <div class="reader-toolbar-group">
                <button class="ghost-btn renzu-mobile-toc-btn" type="button" data-renzu-toc-toggle="1">${state.renzuTocOpen ? '收起目录' : `全篇目录 (${ep.episodeNo}/${episodes.length})`}</button>
                <button class="ghost-btn" type="button" data-renzu-theme="1">${state.renzuTheme === 'ink' ? '宣纸护眼' : '玄墨暗夜'}</button>
                <button class="ghost-btn" type="button" data-renzu-font="1">字号 ${state.renzuFont}px</button>
              </div>
            </div>

            <div class="reader-meta-line">
              <span>${curChap ? esc(curChap.title) : `第 ${ep.chapterNo} 章`}</span>
              <span>·</span>
              <span>第 ${ep.episodeNo} 篇 / 共 ${episodes.length} 篇</span>
              <span>·</span>
              <span>约 ${ep.wordCount} 字</span>
            </div>
            <h2 class="reader-title">${esc(ep.title)}</h2>
            <div class="reader-tip">正文中虚线高亮的蛊虫与人物可直接点击查阅典藏卷宗</div>

            ${(ep.mentionedGu.length || ep.mentionedCharacters.length) ? `
              <div class="chip-list" style="margin-bottom:20px">
                ${ep.mentionedGu.map((g) => `<span class="entity-chip chip-gu" data-open-entity="gu:${esc(g.id)}">${esc(g.name)}</span>`).join('')}
                ${ep.mentionedCharacters.map((c) => `<span class="entity-chip chip-character" data-open-entity="character:${esc(c.id)}">${esc(c.name)}</span>`).join('')}
              </div>
            ` : ''}

            <div class="reader-body" style="font-size:${state.renzuFont}px">
              ${ep.paragraphs.map((p) => `<p class="reader-para">${renderAnnotatedParagraph(p)}</p>`).join('')}
            </div>

            ${isFinalEp ? `
              <div class="renzu-colophon">
                ※ 典籍注：《人祖传》原著连载至此篇（第五章第三十八节止，全三十八篇）。
              </div>
            ` : ''}

            <div class="reader-pager">
              <button class="ghost-btn reader-pager-btn" type="button" data-renzu-ep="${safeIdx - 1}" ${!prevEp ? 'disabled' : ''}>
                ${prevEp ? `← 上一篇：${esc(shortEpisodeLabel(prevEp))}` : '← 已是开篇'}
              </button>
              <button class="gold-btn reader-pager-btn" type="button" data-renzu-ep="${safeIdx + 1}" ${!nextEp ? 'disabled' : ''}>
                ${nextEp ? `下一篇：${esc(shortEpisodeLabel(nextEp))} →` : '已是终篇（全 38 篇）'}
              </button>
            </div>
          </article>
        </div>
      `;

      const renzuInput = document.getElementById('renzuSearchInput');
      if (renzuInput) {
        renzuInput.addEventListener('input', () => {
          state.renzuQuery = renzuInput.value;
          updateRenzuTocOnly();
        });
      }
    } else {
      const chap = chapters[Math.max(0, Math.min(chapters.length - 1, state.renzuGuideChapIdx))];
      const chapEps = (chap && chap.episodes) || [];
      const firstEp = chapEps[0] || null;
      const lastEp = chapEps[chapEps.length - 1] || null;
      el.innerHTML = `
        <div class="renzu-layout renzu-layout-guide">
          <aside class="renzu-sidebar">
            <div class="renzu-side-head">
              <div>
                <div>五章寓言精讲</div>
                <div class="renzu-side-sub">结构化导读 · 共 5 章 21 节</div>
              </div>
            </div>
            <div class="renzu-toc-list">
              ${chapters.map((c, idx) => `
                <button class="renzu-toc-item ${idx === state.renzuGuideChapIdx ? 'active' : ''}" data-renzu-chap="${idx}" type="button">
                  <span class="renzu-toc-name">${esc(c.title)}</span>
                  ${c.episodes && c.episodes.length ? `<span class="renzu-toc-wc">${c.episodes.length}篇</span>` : ''}
                </button>
              `).join('')}
            </div>
          </aside>

          <article class="renzu-reader theme-${state.renzuTheme}" id="renzuReaderArticle">
            <div class="reader-toolbar">
              <div class="reader-toolbar-group">
                ${hasFull ? `<button class="ghost-btn" type="button" data-renzu-mode="full">完整正文 (${episodes.length}篇)</button>` : ''}
                <button class="gold-btn" type="button" data-renzu-mode="guide">五章寓言精讲</button>
              </div>
              <button class="ghost-btn" type="button" data-renzu-theme="1">${state.renzuTheme === 'ink' ? '宣纸护眼' : '玄墨暗夜'}</button>
            </div>
            <h2 class="reader-title">${esc(chap.title)}</h2>
            <div class="quote-box">${esc(chap.theme)}</div>
            ${firstEp ? `
              <div class="renzu-guide-jump">
                <button class="gold-btn" type="button" data-renzu-ep="${firstEp.index}">
                  直读本章完整正文（第 ${firstEp.episodeNo}–${lastEp.episodeNo} 篇 · 共 ${chapEps.length} 篇）→
                </button>
              </div>
            ` : ''}
            ${chap.sections.map((sec) => `
              <div class="dossier-sec">
                <div class="dossier-sec-h guide-sec-h">${esc(sec.title)}</div>
                <div class="dossier-sec-p">${esc(sec.allegory)}</div>
                <div class="renzu-takeaway">【典籍批注】${esc(sec.takeaway)}</div>
                <div class="chip-list">
                  ${sec.guList.map((g) => `<span class="entity-chip chip-gu" data-open-entity="gu:${esc(g.id)}">${esc(g.name)}</span>`).join('')}
                  ${sec.characters.map((c) => `<span class="entity-chip chip-character" data-open-entity="character:${esc(c.id)}">${esc(c.name)}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </article>
        </div>
      `;
    }
  }

  // ==================== 统一卷宗弹窗 ====================
  function openDossier(type, id, pushHistory = true) {
    const detail = store.getEntityDetail(type, id);
    if (!detail) return;
    const modal = document.getElementById('dossierModal');
    const wasHidden = modal.classList.contains('hidden');
    if (wasHidden && document.activeElement instanceof HTMLElement) {
      lastFocusBeforeModal = document.activeElement;
    }
    if (pushHistory) state.modalStack.push({ type, id });

    const backBtn = document.getElementById('modalBackBtn');
    const kindLabel = document.getElementById('modalKindLabel');
    const body = document.getElementById('modalBody');

    backBtn.classList.toggle('hidden', state.modalStack.length <= 1);
    kindLabel.textContent = type === 'gu'
      ? (detail.categoryName ? `万蛊详录 · ${detail.categoryName}` : '万蛊详录')
      : type === 'character' ? '人物卷宗' : '纪事全卷';

    if (type === 'gu') {
      const visualHtml = renderVisualSlot(detail, detail.path, 80, 'dossier-art-frame', {
        entityType: 'gu',
        zoomMode: 'dossier'
      });
      body.innerHTML = `
        <div class="dossier-head-row">
          <div class="dossier-visual">${visualHtml}</div>
          <div class="dossier-head-info">
            <div class="dossier-title">${esc(detail.name)}</div>
            <div class="chip-list dossier-badge-list">
              ${renderCategoryPill(detail, 'cat-pill-lg')}
              ${renderOriginPill(detail, false, 'origin-pill-lg')}
              <span class="seal-badge" style="color:${detail.rankColor};border-color:${detail.rankBorder}">${esc(detail.rankLabel)}</span>
              <span class="seal-badge" style="color:${detail.pathColor};border-color:${detail.pathColor}">${esc(detail.pathName)}</span>
            </div>
          </div>
        </div>
        <div class="quote-box">「${esc(detail.epithet)}」</div>
        <div class="dossier-sec"><div class="dossier-sec-h">核心效用</div><div class="dossier-sec-p">${esc(detail.effect)}</div></div>
        <div class="dossier-sec"><div class="dossier-sec-h">形貌特征</div><div class="dossier-sec-p">${esc(detail.appearance)}</div></div>
        ${(detail.recipe || detail.originName) ? `
          <div class="dossier-sec dossier-recipe-sec">
            <div class="dossier-sec-h-row">
              <span class="dossier-sec-h">来源与蛊方 / 炼制方式</span>
              ${renderOriginPill(detail, false, 'origin-pill-lg')}
            </div>
            <div class="dossier-sec-p">${esc(detail.recipe || detail.refinement)}</div>
          </div>
        ` : ''}
        <div class="dossier-sec"><div class="dossier-sec-h">食粮消耗</div><div class="dossier-sec-p">${esc(detail.food)}</div></div>
        <div class="dossier-sec"><div class="dossier-sec-h">历史渊源与典故</div><div class="dossier-sec-p">${esc(detail.refinement)}</div></div>
        ${detail.owners.length ? `<div class="dossier-sec"><div class="dossier-sec-h">关联持有者</div><div class="chip-list">${detail.owners.map((c) => `<span class="entity-chip chip-character" data-open-entity="character:${esc(c.id)}">${esc(c.name)} · ${esc(c.rankLabel)}</span>`).join('')}</div></div>` : ''}
        ${detail.events.length ? `<div class="dossier-sec"><div class="dossier-sec-h">关联重大事件</div><div class="chip-list">${detail.events.map((e) => `<span class="entity-chip chip-event" data-open-entity="event:${esc(e.id)}">${esc(e.title)}</span>`).join('')}</div></div>` : ''}
        ${detail.renzuSections.length ? `<div class="dossier-sec"><div class="dossier-sec-h">《人祖传》典故出处</div>${detail.renzuSections.map((s) => `<div class="dossier-renzu-ref">${esc(s.chapterTitle)} · ${esc(s.title)}</div><div class="dossier-sec-p">${esc(s.allegory)}</div>`).join('')}</div>` : ''}
      `;
    } else if (type === 'character') {
      const visualHtml = renderVisualSlot(detail, detail.primaryPath, 80, 'dossier-art-frame', {
        entityType: 'character',
        zoomMode: 'dossier'
      });
      body.innerHTML = `
        <div class="dossier-head-row">
          <div class="dossier-visual">${visualHtml}</div>
          <div class="dossier-head-info">
            <div class="dossier-title">${esc(detail.name)}</div>
            ${detail.aliases.length ? `<div class="dossier-aliases">${esc(detail.aliases.join(' / '))}</div>` : ''}
            <div class="chip-list dossier-badge-list">
              <span class="seal-badge" style="color:${detail.rankColor};border-color:${detail.rankBorder}">${esc(detail.rankLabel)}</span>
              <span class="seal-badge" style="color:${detail.regionColor};border-color:${detail.regionColor}">${esc(detail.regionName)}</span>
              <span class="seal-badge seal-badge-neutral">${esc(detail.faction)}</span>
            </div>
          </div>
          <button class="gold-btn dossier-graph-btn" type="button" data-focus-graph="${esc(detail.id)}">星图定位</button>
        </div>
        ${detail.quote ? `<div class="quote-box">「${esc(detail.quote)}」</div>` : ''}
        <div class="dossier-sec"><div class="dossier-sec-h">流派与境界造诣</div><div class="dossier-sec-p">${esc(detail.attainment)}（主修：${esc(detail.mainPathNames.join('、'))}）</div></div>
        <div class="dossier-sec"><div class="dossier-sec-h">生平简传</div><div class="dossier-sec-p">${esc(detail.biography)}</div></div>
        <div class="dossier-sec"><div class="dossier-sec-h">时代与去向</div><div class="dossier-sec-p">${esc(detail.era)} · ${esc(detail.status)}</div></div>
        ${detail.signatureGu.length ? `<div class="dossier-sec"><div class="dossier-sec-h">本命蛊与标志蛊虫 · 仙蛊屋 · 杀招</div><div class="chip-list">${detail.signatureGu.map((g) => `<span class="entity-chip chip-gu" data-open-entity="gu:${esc(g.id)}"><span class="chip-cat-dot" style="background:${g.categoryColor || '#E8D5A8'}"></span>${esc(g.name)}<span class="chip-cat-tag" style="color:${g.categoryColor || '#E8D5A8'}">${esc(g.guKindLabel || g.categoryName)}</span></span>`).join('')}</div></div>` : ''}
        ${detail.relations.length ? `<div class="dossier-sec"><div class="dossier-sec-h">宿命羁绊（${detail.relations.length}）</div>${detail.relations.map((r) => `<div class="rel-row-card" data-open-entity="character:${esc(r.peer.id)}"><div class="rel-row-head"><strong>${esc(r.peer.name)}</strong><span class="rel-row-label" style="color:${r.color}">${esc(r.label)}</span></div><div class="rel-row-desc">${esc(r.description)}</div></div>`).join('')}</div>` : ''}
        ${detail.events.length ? `<div class="dossier-sec"><div class="dossier-sec-h">亲历重大事件</div><div class="chip-list">${detail.events.map((e) => `<span class="entity-chip chip-event" data-open-entity="event:${esc(e.id)}">${esc(e.title)}</span>`).join('')}</div></div>` : ''}
      `;
    } else if (type === 'event') {
      body.innerHTML = `
        <div class="dossier-event-meta">${esc(detail.volumeName)} · ${esc(detail.chapterRange)} · ${esc(detail.regionName)}</div>
        <div class="dossier-title dossier-event-title">${esc(detail.title)}</div>
        ${detail.quote ? `<div class="quote-box">「${esc(detail.quote)}」</div>` : ''}
        <div class="dossier-sec"><div class="dossier-sec-h">事件始末</div><div class="dossier-sec-p">${esc(detail.summary)}</div></div>
        <div class="dossier-sec"><div class="dossier-sec-h">破局与高光转折</div><div class="dossier-sec-p">${esc(detail.turningPoint)}</div></div>
        <div class="dossier-sec"><div class="dossier-sec-h">深远影响</div><div class="dossier-sec-p">${esc(detail.aftermath)}</div></div>
        ${detail.characters.length ? `<div class="dossier-sec"><div class="dossier-sec-h">关键人物</div><div class="chip-list">${detail.characters.map((c) => `<span class="entity-chip chip-character" data-open-entity="character:${esc(c.id)}">${esc(c.name)}（${esc(c.rankLabel)}）</span>`).join('')}</div></div>` : ''}
        ${detail.guList.length ? `<div class="dossier-sec"><div class="dossier-sec-h">核心登场蛊虫 · 仙蛊屋 · 杀招</div><div class="chip-list">${detail.guList.map((g) => `<span class="entity-chip chip-gu" data-open-entity="gu:${esc(g.id)}"><span class="chip-cat-dot" style="background:${g.categoryColor || '#E8D5A8'}"></span>${esc(g.name)}<span class="chip-cat-tag" style="color:${g.categoryColor || '#E8D5A8'}">${esc(g.guKindLabel || g.categoryName)}</span></span>`).join('')}</div></div>` : ''}
      `;
    }

    body.scrollTop = 0;
    modal.classList.remove('hidden');
    syncBodyModalLock();
    const closeBtn = document.getElementById('modalCloseBtn');
    if (closeBtn) closeBtn.focus();
  }

  function closeDossier(restoreFocus = true) {
    state.modalStack = [];
    const modal = document.getElementById('dossierModal');
    if (modal) modal.classList.add('hidden');
    syncBodyModalLock();
    if (restoreFocus && lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
      if (document.body.contains(lastFocusBeforeModal)) {
        lastFocusBeforeModal.focus();
      }
    }
    lastFocusBeforeModal = null;
  }

  // ==================== 全屏原画查看大图灯箱 ====================
  function openImageLightbox(type, id) {
    const detail = store.getEntityDetail(type, id);
    if (!detail || !detail.image) return;

    const lb = document.getElementById('imageLightbox');
    const img = document.getElementById('lightboxImg');
    const shell = document.getElementById('lightboxArtShell');
    const titleEl = document.getElementById('lightboxTitle');
    const badgesEl = document.getElementById('lightboxBadges');
    const epithetEl = document.getElementById('lightboxEpithet');
    const appearanceEl = document.getElementById('lightboxAppearance');
    if (!lb || !img) return;

    if (lb.classList.contains('hidden') && document.activeElement instanceof HTMLElement) {
      lastFocusBeforeLightbox = document.activeElement;
    }

    img.src = resolveAssetUrl(detail.image);
    img.alt = detail.name || detail.title || '';
    if (shell) shell.style.borderColor = detail.rankBorder || '#D9B66B';
    if (titleEl) titleEl.textContent = detail.name || detail.title || '';

    if (badgesEl) {
      if (type === 'gu') {
        badgesEl.innerHTML = `
          ${renderCategoryPill(detail, 'cat-pill-lg')}
          ${renderOriginPill(detail, false, 'origin-pill-lg')}
          <span class="seal-badge" style="color:${detail.rankColor};border-color:${detail.rankBorder}">${esc(detail.rankLabel)}</span>
          <span class="seal-badge" style="color:${detail.pathColor};border-color:${detail.pathColor}">${esc(detail.pathName)}</span>
        `;
      } else {
        badgesEl.innerHTML = `
          ${detail.rankLabel ? `<span class="seal-badge" style="color:${detail.rankColor};border-color:${detail.rankBorder}">${esc(detail.rankLabel)}</span>` : ''}
          ${detail.regionName ? `<span class="seal-badge" style="color:${detail.regionColor};border-color:${detail.regionColor}">${esc(detail.regionName)}</span>` : ''}
          ${detail.faction ? `<span class="seal-badge seal-badge-neutral">${esc(detail.faction)}</span>` : ''}
        `;
      }
    }

    const quoteText = detail.epithet || detail.quote || '';
    if (epithetEl) {
      epithetEl.textContent = quoteText ? `「${quoteText}」` : '';
      epithetEl.classList.toggle('hidden', !quoteText);
    }

    const descText = detail.appearance
      ? `形貌：${detail.appearance}`
      : (detail.biography || '');
    if (appearanceEl) {
      appearanceEl.textContent = descText;
      appearanceEl.classList.toggle('hidden', !descText);
    }

    lb.classList.remove('hidden');
    syncBodyModalLock();
    const closeBtn = document.getElementById('lightboxCloseBtn');
    if (closeBtn) closeBtn.focus();
  }

  function closeImageLightbox() {
    const lb = document.getElementById('imageLightbox');
    if (lb) lb.classList.add('hidden');
    syncBodyModalLock();
    if (lastFocusBeforeLightbox && typeof lastFocusBeforeLightbox.focus === 'function') {
      if (document.body.contains(lastFocusBeforeLightbox)) {
        lastFocusBeforeLightbox.focus();
      }
    }
    lastFocusBeforeLightbox = null;
  }

  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${tab}`);
    });
    renderActiveTab();
  }

  function renderActiveTab() {
    if (state.activeTab === 'gu') renderGuPanel();
    else if (state.activeTab === 'character') renderCharacterPanel();
    else if (state.activeTab === 'event') renderEventPanel();
    else if (state.activeTab === 'graph') renderGraphPanel();
    else if (state.activeTab === 'renzu') renderRenzuPanel();
  }

  // ==================== 全局事件委托 ====================
  document.addEventListener('click', (e) => {
    const zoomEl = e.target.closest('[data-zoom-image]');
    if (zoomEl) {
      e.stopPropagation();
      const [type, id] = zoomEl.dataset.zoomImage.split(':');
      openImageLightbox(type, id);
      return;
    }

    const openEl = e.target.closest('[data-open-entity]');
    if (openEl) {
      e.stopPropagation();
      const [type, id] = openEl.dataset.openEntity.split(':');
      openDossier(type, id, true);
      return;
    }

    const clearGraphEl = e.target.closest('[data-clear-graph-selection]');
    if (clearGraphEl) {
      e.stopPropagation();
      graphSelectedNode = null;
      graphSelectedEdge = null;
      if (graphEngine) {
        graphEngine.selectedNodeId = null;
        graphEngine.selectedEdgeId = null;
        graphEngine.render();
      }
      renderGraphOverlay();
      return;
    }

    const focusGraphEl = e.target.closest('[data-focus-graph]');
    if (focusGraphEl) {
      e.stopPropagation();
      closeDossier(false);
      focusCharacterInGraph(focusGraphEl.dataset.focusGraph);
      return;
    }

    const flipCard = e.target.closest('[data-flip-card]');
    if (flipCard) {
      flipCard.classList.toggle('is-flipped');
      return;
    }

    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      switchTab(tabBtn.dataset.tab);
      return;
    }

    if (e.target.closest('[data-gu-tier]')) {
      state.guTier = e.target.closest('[data-gu-tier]').dataset.guTier;
      renderGuPanel();
      return;
    }
    if (e.target.closest('[data-gu-path]')) {
      state.guPath = e.target.closest('[data-gu-path]').dataset.guPath;
      renderGuPanel();
      return;
    }
    if (e.target.closest('[data-char-tier]')) {
      state.charTier = e.target.closest('[data-char-tier]').dataset.charTier;
      renderCharacterPanel();
      return;
    }
    if (e.target.closest('[data-char-region]')) {
      state.charRegion = e.target.closest('[data-char-region]').dataset.charRegion;
      renderCharacterPanel();
      return;
    }
    if (e.target.closest('[data-ev-vol]')) {
      state.eventVolume = e.target.closest('[data-ev-vol]').dataset.evVol;
      renderEventPanel();
      return;
    }
    if (e.target.closest('[data-graph-preset]')) {
      state.graphPreset = e.target.closest('[data-graph-preset]').dataset.graphPreset;
      renderGraphPanel();
      return;
    }
    if (e.target.closest('[data-graph-rel]')) {
      state.graphRelType = e.target.closest('[data-graph-rel]').dataset.graphRel;
      renderGraphPanel();
      return;
    }
    if (e.target.closest('[data-renzu-ep]')) {
      const btn = e.target.closest('[data-renzu-ep]');
      if (btn.disabled) return;
      selectRenzuEpisode(Number(btn.dataset.renzuEp), true);
      return;
    }
    if (e.target.closest('[data-renzu-toggle-ch]')) {
      const chNo = Number(e.target.closest('[data-renzu-toggle-ch]').dataset.renzuToggleCh);
      if (state.renzuExpandedChaps.has(chNo)) {
        state.renzuExpandedChaps.delete(chNo);
      } else {
        state.renzuExpandedChaps.add(chNo);
      }
      updateRenzuTocOnly();
      return;
    }
    if (e.target.closest('[data-renzu-toc-toggle]')) {
      state.renzuTocOpen = !state.renzuTocOpen;
      renderRenzuPanel();
      return;
    }
    if (e.target.closest('[data-renzu-search-clear]')) {
      state.renzuQuery = '';
      const renzuInput = document.getElementById('renzuSearchInput');
      if (renzuInput) {
        renzuInput.value = '';
        renzuInput.focus();
      }
      updateRenzuTocOnly();
      return;
    }
    if (e.target.closest('[data-renzu-chap]')) {
      state.renzuGuideChapIdx = Number(e.target.closest('[data-renzu-chap]').dataset.renzuChap);
      renderRenzuPanel();
      return;
    }
    if (e.target.closest('[data-renzu-mode]')) {
      state.renzuMode = e.target.closest('[data-renzu-mode]').dataset.renzuMode;
      state.renzuTocOpen = false;
      saveRenzuPrefs();
      renderRenzuPanel();
      return;
    }
    if (e.target.closest('[data-renzu-theme]')) {
      state.renzuTheme = state.renzuTheme === 'ink' ? 'paper' : 'ink';
      saveRenzuPrefs();
      renderRenzuPanel();
      return;
    }
    if (e.target.closest('[data-renzu-font]')) {
      state.renzuFont = state.renzuFont === 15 ? 17 : state.renzuFont === 17 ? 19 : 15;
      saveRenzuPrefs();
      renderRenzuPanel();
      return;
    }
  });

  // 搜索框、视窗模式与弹窗控制
  const searchInput = document.getElementById('globalSearchInput');
  const searchClear = document.getElementById('globalSearchClear');
  searchInput.addEventListener('input', () => {
    state.keyword = searchInput.value.trim();
    searchClear.classList.toggle('hidden', !state.keyword);
    if (['gu', 'character', 'event'].includes(state.activeTab)) {
      renderActiveTab();
    }
  });
  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    state.keyword = '';
    searchClear.classList.add('hidden');
    renderActiveTab();
  });

  const viewportBtn = document.getElementById('viewportToggleBtn');
  viewportBtn.addEventListener('click', () => {
    state.phoneMode = !state.phoneMode;
    document.getElementById('stageRoot').classList.toggle('phone-mode', state.phoneMode);
    viewportBtn.textContent = state.phoneMode ? '切换桌面宽屏' : '切换手机视窗';
    if (state.activeTab === 'graph') {
      setTimeout(() => mountGraphCanvas(true), 60);
    }
  });

  const dossierModalEl = document.getElementById('dossierModal');
  const dossierDialogEl = document.getElementById('dossierDialog');
  document.getElementById('modalCloseBtn').onclick = () => closeDossier(true);
  document.getElementById('modalBackBtn').onclick = () => {
    if (state.modalStack.length <= 1) return;
    state.modalStack.pop();
    const prev = state.modalStack[state.modalStack.length - 1];
    openDossier(prev.type, prev.id, false);
  };
  dossierModalEl.addEventListener('click', (e) => {
    if (e.target.id === 'dossierModal') closeDossier(true);
  });

  const lightboxEl = document.getElementById('imageLightbox');
  const lightboxStageEl = document.getElementById('lightboxStage');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  if (lightboxCloseBtn) lightboxCloseBtn.onclick = closeImageLightbox;
  if (lightboxEl) {
    lightboxEl.addEventListener('click', (e) => {
      if (e.target.id === 'imageLightbox') closeImageLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    const lightboxOpen = Boolean(lightboxEl && !lightboxEl.classList.contains('hidden'));
    const modalOpen = Boolean(dossierModalEl && !dossierModalEl.classList.contains('hidden'));

    if (e.key === 'Tab') {
      if (lightboxOpen) {
        trapFocusInContainer(e, lightboxStageEl || lightboxEl);
        return;
      }
      if (modalOpen) {
        trapFocusInContainer(e, dossierDialogEl || dossierModalEl);
        return;
      }
    }

    if (e.key === 'Escape') {
      if (lightboxOpen) {
        e.preventDefault();
        closeImageLightbox();
      } else if (modalOpen || state.modalStack.length > 0) {
        e.preventDefault();
        closeDossier(true);
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches('[data-zoom-image]')) {
      e.preventDefault();
      const [type, id] = e.target.dataset.zoomImage.split(':');
      openImageLightbox(type, id);
    }
  });

  window.addEventListener('resize', () => {
    if (state.activeTab !== 'graph') return;
    const canvas = document.getElementById('previewGraphCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(340, Math.floor(rect.height));
    if (Math.abs(w - lastCanvasSize.w) > 4 || Math.abs(h - lastCanvasSize.h) > 4) {
      mountGraphCanvas(true);
    }
  });

  // 启动首屏
  updateGlobalStats();
  renderGuPanel();
})();
