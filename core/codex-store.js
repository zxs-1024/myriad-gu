(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./schema'), require('./sigil-renderer'));
  } else {
    root.GuCodexStore = factory(root.GuCodexSchema, root.GuCodexSigil);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Schema, Sigil) {
  'use strict';

  function uniqueIds(list) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const id = list[i];
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
    return out;
  }

  function normalizeText(str) {
    return String(str || '').trim().toLowerCase();
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function compareRecipes(a, b, sortOrder) {
    const dir = sortOrder === 'desc' ? -1 : 1;
    const rankDiff = (Number(a.resultRank) - Number(b.resultRank)) * dir;
    if (rankDiff !== 0) return rankDiff;
    const nameDiff = String(a.name || '').localeCompare(String(b.name || ''), 'zh-Hans-CN');
    if (nameDiff !== 0) return nameDiff;
    return String(a.id || '').localeCompare(String(b.id || ''));
  }

  function buildGuMeta(guObj) {
    if (!guObj) return null;
    return {
      id: guObj.id,
      name: guObj.name,
      rank: Number(guObj.rank) || 0,
      rankLabel: guObj.rankLabel,
      rankTier: guObj.rankTier,
      rankColor: guObj.rankColor,
      rankBorder: guObj.rankBorder,
      path: guObj.path,
      pathName: guObj.pathName,
      pathShort: guObj.pathShort,
      pathColor: guObj.pathColor,
      category: guObj.category,
      categoryName: guObj.categoryName,
      image: guObj.image,
      hasRealImage: guObj.hasRealImage,
      sigilUri: guObj.sigilUri
    };
  }

  class CodexStore {
    constructor(dataset) {
      this.raw = dataset || {};
      this.guList = [];
      this.characterList = [];
      this.eventList = [];
      this.relations = [];
      this.presets = [];
      this.renzuMeta = [];
      this.renzuFull = null;
      this.poemCategories = [];
      this.poemList = [];
      this.chainList = [];
      this.recipeList = [];

      this.guById = new Map();
      this.charById = new Map();
      this.eventById = new Map();
      this.relationById = new Map();
      this.renzuSectionById = new Map();
      this.poemCategoryById = new Map();
      this.poemById = new Map();
      this.poemsByGuId = new Map();
      this.poemsByCharId = new Map();
      this.poemsByEventId = new Map();
      this.chainById = new Map();
      this.recipeById = new Map();
      this.recipesCraftedByGuId = new Map();
      this.recipesUsedInGuId = new Map();
      this.chainsByGuId = new Map();

      this._entityTerms = [];
      this._entityRegex = null;

      this._hydrate();
    }

    _hydrate() {
      const rawGu = Array.isArray(this.raw.gu) ? this.raw.gu : [];
      const rawChars = Array.isArray(this.raw.characters) ? this.raw.characters : [];
      const rawEvents = Array.isArray(this.raw.events) ? this.raw.events : [];
      const rawRelations = Array.isArray(this.raw.relations) ? this.raw.relations : [];
      const rawPresets = Array.isArray(this.raw.presets) ? this.raw.presets : [];
      const rawRenzuMeta = Array.isArray(this.raw.renzuMeta) ? this.raw.renzuMeta : [];
      const rawPoems = Array.isArray(this.raw.poems) ? this.raw.poems : [];
      const rawRecipes = Array.isArray(this.raw.recipes) ? this.raw.recipes : [];
      const rawChains = Array.isArray(this.raw.refinementChains) ? this.raw.refinementChains : [];

      this.renzuFull = this.raw.renzuFull || null;

      // 1. 预处理蛊虫、仙蛊屋与诸道杀招
      this.guList = rawGu.map((item) => {
        const pathMeta = Schema.getPathMeta(item.path);
        const rankMeta = Schema.getRankMeta(item.rank);
        const category = item.category || 'gu';
        const categoryMeta = Schema.GU_CATEGORIES[category] || Schema.GU_CATEGORIES.gu;
        const rankTier = item.rankTier || rankMeta.tier;
        const isKillerMove = category.endsWith('_killer_move');
        const guKindLabel = category === 'gu'
          ? (rankTier === 'venerable' ? '九转尊蛊' : (rankTier === 'immortal' ? '仙蛊' : '凡蛊'))
          : categoryMeta.name;
        const rawImage = typeof item.image === 'string' ? item.image.trim() : '';
        const image = rawImage
          ? (/^(\/|https?:|data:|blob:|\.\.?\/)/i.test(rawImage) ? rawImage : `/${rawImage}`)
          : '';
        const originType = item.originType || (category === 'gu_house' ? 'gu_house_build' : (isKillerMove ? 'move_compose' : 'hybrid'));
        const originMeta = Schema.getOriginMeta ? Schema.getOriginMeta(originType) : (Schema.ORIGIN_TYPES && Schema.ORIGIN_TYPES[originType]) || { id: originType, name: '天生/可炼', short: '天生/可炼', color: '#9AC8EB', bg: 'rgba(154,200,235,0.14)', border: 'rgba(154,200,235,0.42)' };
        const recipe = typeof item.recipe === 'string' ? item.recipe.trim() : '';
        const enriched = Object.assign({}, item, {
          category,
          categoryName: categoryMeta.name,
          categoryShort: categoryMeta.short || categoryMeta.name,
          categoryColor: categoryMeta.color,
          categoryBg: categoryMeta.bg,
          categoryBorder: categoryMeta.border,
          originType: originMeta.id,
          originName: originMeta.name,
          originShort: originMeta.short,
          originColor: originMeta.color,
          originBg: originMeta.bg,
          originBorder: originMeta.border,
          recipe,
          isKillerMove,
          guKindLabel,
          image,
          hasRealImage: Boolean(image),
          pathName: pathMeta.name,
          pathShort: pathMeta.short,
          pathColor: pathMeta.color,
          pathGlow: pathMeta.glow,
          rankLabel: item.rankLabel || rankMeta.label,
          rankTier,
          rankTierLabel: rankMeta.tierLabel,
          rankColor: rankMeta.color,
          rankBorder: rankMeta.border,
          sigilUri: Sigil.renderSigilDataUri(item.path, item.rank, 64),
          ownerIds: uniqueIds(item.ownerIds || []),
          eventIds: uniqueIds(item.eventIds || []),
          renzuSectionIds: uniqueIds(item.renzuSectionIds || []),
          tags: Array.isArray(item.tags) ? item.tags : []
        });
        this.guById.set(enriched.id, enriched);
        return enriched;
      });

      // 2. 预处理人物
      this.characterList = rawChars.map((item) => {
        const mainPathId = (item.mainPaths && item.mainPaths[0]) || 'human';
        const pathMeta = Schema.getPathMeta(mainPathId);
        const rankMeta = Schema.getRankMeta(item.rank);
        const regionMeta = Schema.getRegionMeta(item.region);
        const enriched = Object.assign({}, item, {
          aliases: Array.isArray(item.aliases) ? item.aliases : [],
          mainPaths: Array.isArray(item.mainPaths) ? item.mainPaths : [mainPathId],
          mainPathNames: (Array.isArray(item.mainPaths) ? item.mainPaths : [mainPathId]).map((p) => Schema.getPathMeta(p).name),
          primaryPath: mainPathId,
          pathColor: pathMeta.color,
          pathGlow: pathMeta.glow,
          pathShort: pathMeta.short,
          rankLabel: item.rankLabel || rankMeta.label,
          rankTier: item.rankTier || rankMeta.tier,
          rankColor: rankMeta.color,
          rankBorder: rankMeta.border,
          regionName: regionMeta.name,
          regionColor: regionMeta.color,
          sigilUri: Sigil.renderSigilDataUri(mainPathId, item.rank, 64),
          signatureGuIds: uniqueIds([item.vitalGuId].concat(item.signatureGuIds || [])),
          eventIds: uniqueIds(item.eventIds || [])
        });
        this.charById.set(enriched.id, enriched);
        return enriched;
      });

      // 3. 预处理事件（按时间线顺序排序）
      this.eventList = rawEvents
        .map((item) => {
          const volMeta = Schema.getVolumeMeta(item.volume);
          const regionMeta = Schema.getRegionMeta(item.region);
          const enriched = Object.assign({}, item, {
            volumeName: volMeta.name,
            volumeShort: volMeta.short,
            volumeOrder: volMeta.order,
            regionName: regionMeta.name,
            regionColor: regionMeta.color,
            characterIds: uniqueIds(item.characterIds || []),
            guIds: uniqueIds(item.guIds || [])
          });
          this.eventById.set(enriched.id, enriched);
          return enriched;
        })
        .sort((a, b) => (a.eraOrder || 0) - (b.eraOrder || 0));

      // 4. 预处理关系与图谱预设
      this.relations = rawRelations.map((edge) => {
        const typeMeta = Schema.getRelationMeta(edge.type);
        const enriched = Object.assign({}, edge, {
          typeName: typeMeta.name,
          color: typeMeta.color,
          dash: typeMeta.dash,
          eventIds: uniqueIds(edge.eventIds || [])
        });
        this.relationById.set(enriched.id, enriched);
        return enriched;
      });
      this.presets = rawPresets.slice();

      // 5. 预处理《人祖传》目录并构建反向关联
      this.renzuMeta = rawRenzuMeta.map((chap) => {
        const sections = (chap.sections || []).map((sec) => {
          const cloned = Object.assign({}, sec, {
            chapterId: chap.id,
            chapterTitle: chap.title,
            guIds: uniqueIds(sec.guIds || []),
            characterIds: uniqueIds(sec.characterIds || [])
          });
          this.renzuSectionById.set(cloned.id, cloned);
          return cloned;
        });
        return Object.assign({}, chap, { sections });
      });

      // 6. 自动构建双向交叉索引（防止数据孤岛）
      this.characterList.forEach((ch) => {
        ch.signatureGuIds.forEach((gid) => {
          const gu = this.guById.get(gid);
          if (gu && !gu.ownerIds.includes(ch.id)) {
            gu.ownerIds.push(ch.id);
          }
        });
      });

      this.guList.forEach((gu) => {
        gu.ownerIds.forEach((cid) => {
          const ch = this.charById.get(cid);
          if (ch && !ch.signatureGuIds.includes(gu.id)) {
            ch.signatureGuIds.push(gu.id);
          }
        });
        gu.eventIds.forEach((eid) => {
          const ev = this.eventById.get(eid);
          if (ev && !ev.guIds.includes(gu.id)) {
            ev.guIds.push(gu.id);
          }
        });
      });

      this.eventList.forEach((ev) => {
        ev.characterIds.forEach((cid) => {
          const ch = this.charById.get(cid);
          if (ch && !ch.eventIds.includes(ev.id)) {
            ch.eventIds.push(ev.id);
          }
        });
        ev.guIds.forEach((gid) => {
          const gu = this.guById.get(gid);
          if (gu && !gu.eventIds.includes(ev.id)) {
            gu.eventIds.push(ev.id);
          }
        });
      });

      this.renzuSectionById.forEach((sec) => {
        sec.guIds.forEach((gid) => {
          const gu = this.guById.get(gid);
          if (gu && !gu.renzuSectionIds.includes(sec.id)) {
            gu.renzuSectionIds.push(sec.id);
          }
        });
      });

      // 7. 预处理原著诗词并构建实体反向关联
      const rawPoemCats = Array.isArray(this.raw.poemCategories) && this.raw.poemCategories.length > 0
        ? this.raw.poemCategories
        : (this.raw.poemCategories && typeof this.raw.poemCategories === 'object' && Object.keys(this.raw.poemCategories).length > 0
          ? Object.values(this.raw.poemCategories)
          : (Schema.POEM_CATEGORIES ? Object.values(Schema.POEM_CATEGORIES) : []));

      this.poemCategories = rawPoemCats.map((cat) => {
        const cloned = Object.assign({ desc: '' }, cat, { count: 0 });
        this.poemCategoryById.set(cloned.id, cloned);
        return cloned;
      });

      this.poemList = rawPoems.map((item) => {
        const catMeta = this.poemCategoryById.get(item.category) ||
          (Schema.getPoemCategoryMeta ? Schema.getPoemCategoryMeta(item.category) : { id: item.category, name: item.category || '典籍诗篇', color: '#B7AA96', desc: '' });
        const volMeta = item.volume ? Schema.getVolumeMeta(item.volume) : null;
        const characterIds = uniqueIds(item.characterIds || []);
        const guIds = uniqueIds(item.guIds || []);
        const eventIds = uniqueIds(item.eventIds || []);
        const enriched = Object.assign({}, item, {
          categoryName: catMeta.name,
          categoryColor: catMeta.color,
          categoryDesc: catMeta.desc || '',
          volumeName: volMeta ? volMeta.name : '',
          volumeShort: volMeta ? volMeta.short : '',
          volumeOrder: volMeta ? volMeta.order : 99,
          lines: Array.isArray(item.lines) ? item.lines.slice() : [],
          tags: Array.isArray(item.tags) ? item.tags.slice() : [],
          characterIds,
          guIds,
          eventIds
        });
        this.poemById.set(enriched.id, enriched);
        if (this.poemCategoryById.has(enriched.category)) {
          this.poemCategoryById.get(enriched.category).count += 1;
        }
        guIds.forEach((gid) => {
          if (!this.poemsByGuId.has(gid)) this.poemsByGuId.set(gid, []);
          this.poemsByGuId.get(gid).push(enriched);
        });
        characterIds.forEach((cid) => {
          if (!this.poemsByCharId.has(cid)) this.poemsByCharId.set(cid, []);
          this.poemsByCharId.get(cid).push(enriched);
        });
        eventIds.forEach((eid) => {
          if (!this.poemsByEventId.has(eid)) this.poemsByEventId.set(eid, []);
          this.poemsByEventId.get(eid).push(enriched);
        });
        return enriched;
      });

      // 8. 预处理升炼脉络与多蛊合炼蛊方并构建双向索引
      const rawChainLookup = new Map();
      rawChains.forEach((c) => {
        if (c && c.id) rawChainLookup.set(c.id, c);
      });

      const hydrateIngredient = (entry) => {
        const guId = (entry && entry.guId) ? String(entry.guId).trim() : '';
        const guObj = guId ? (this.guById.get(guId) || null) : null;
        const rankNum = Number(entry && entry.rank) || (guObj ? Number(guObj.rank) : 0);
        const rankMeta = Schema.getRankMeta(rankNum);
        return Object.assign({}, entry, {
          guId,
          name: (entry && entry.name) || (guObj ? guObj.name : ''),
          rank: rankNum,
          rankLabel: rankMeta.label,
          rankTier: rankMeta.tier,
          rankColor: rankMeta.color,
          count: Number(entry && entry.count) || 1,
          note: (entry && entry.note) || '',
          guMeta: buildGuMeta(guObj)
        });
      };

      this.recipeList = rawRecipes
        .map((item) => {
          const resultRank = Number(item.resultRank) || 1;
          const rankMeta = Schema.getRankMeta(resultRank);
          const pathMeta = Schema.getPathMeta(item.path);
          const recipeType = item.recipeType || 'multi_gu';
          const typeMeta = Schema.getRecipeTypeMeta
            ? Schema.getRecipeTypeMeta(recipeType)
            : (Schema.RECIPE_TYPES && Schema.RECIPE_TYPES[recipeType]) || {
              id: recipeType,
              name: '多蛊合炼',
              short: '多蛊合炼',
              color: '#E8BE5A',
              bg: 'rgba(232,190,90,0.16)',
              border: 'rgba(232,190,90,0.46)'
            };
          const resultGuObj = item.resultGuId ? (this.guById.get(item.resultGuId) || null) : null;
          const chainRaw = item.chainId ? (rawChainLookup.get(item.chainId) || null) : null;
          const mainGu = (Array.isArray(item.mainGu) ? item.mainGu : []).map(hydrateIngredient);
          const auxGu = (Array.isArray(item.auxGu) ? item.auxGu : []).map(hydrateIngredient);
          const characterIds = uniqueIds(item.characterIds || []);
          const eventIds = uniqueIds(item.eventIds || []);
          const enriched = Object.assign({}, item, {
            resultName: item.resultName || (resultGuObj ? resultGuObj.name : ''),
            resultRank,
            resultRankLabel: rankMeta.label,
            resultRankTier: rankMeta.tier,
            resultRankColor: rankMeta.color,
            resultRankBorder: rankMeta.border,
            resultGuMeta: buildGuMeta(resultGuObj),
            pathName: pathMeta.name,
            pathShort: pathMeta.short,
            pathColor: pathMeta.color,
            pathGlow: pathMeta.glow,
            chainId: item.chainId || '',
            chainName: chainRaw ? chainRaw.name : '',
            recipeType: typeMeta.id,
            recipeTypeName: typeMeta.name,
            recipeTypeShort: typeMeta.short || typeMeta.name,
            recipeTypeColor: typeMeta.color,
            recipeTypeBg: typeMeta.bg,
            recipeTypeBorder: typeMeta.border,
            mainGu,
            auxGu,
            materials: Array.isArray(item.materials) ? item.materials.slice() : [],
            characterIds,
            eventIds
          });
          this.recipeById.set(enriched.id, enriched);
          return enriched;
        })
        .sort((a, b) => compareRecipes(a, b, 'asc'));

      this.recipeList.forEach((rec) => {
        if (rec.resultGuId) {
          if (!this.recipesCraftedByGuId.has(rec.resultGuId)) {
            this.recipesCraftedByGuId.set(rec.resultGuId, []);
          }
          this.recipesCraftedByGuId.get(rec.resultGuId).push(rec);
        }
        const usedGuIds = new Set();
        rec.mainGu.concat(rec.auxGu).forEach((ing) => {
          if (ing.guId && ing.guId !== rec.resultGuId) {
            usedGuIds.add(ing.guId);
          }
        });
        usedGuIds.forEach((gid) => {
          if (!this.recipesUsedInGuId.has(gid)) {
            this.recipesUsedInGuId.set(gid, []);
          }
          this.recipesUsedInGuId.get(gid).push(rec);
        });
      });

      this.chainList = rawChains.map((chain) => {
        const pathMeta = Schema.getPathMeta(chain.path);
        const stages = (Array.isArray(chain.stages) ? chain.stages : []).map((st) => {
          const rankNum = Number(st.rank) || 0;
          const rankMeta = Schema.getRankMeta(rankNum);
          const guObj = st.guId ? (this.guById.get(st.guId) || null) : null;
          const recObj = st.recipeId ? (this.recipeById.get(st.recipeId) || null) : null;
          return Object.assign({}, st, {
            rank: rankNum,
            rankLabel: rankMeta.label,
            rankTier: rankMeta.tier,
            rankColor: rankMeta.color,
            guId: st.guId || '',
            recipeId: st.recipeId || '',
            guMeta: buildGuMeta(guObj),
            recipeName: recObj ? recObj.name : '',
            hasRecipe: Boolean(recObj)
          });
        });
        const stageRanks = stages.map((s) => s.rank).filter((r) => r >= 1 && r <= 9);
        const minRank = Number(chain.minRank) || (stageRanks.length ? Math.min(...stageRanks) : 1);
        const maxRank = Number(chain.maxRank) || (stageRanks.length ? Math.max(...stageRanks) : minRank);
        const enriched = Object.assign({}, chain, {
          pathName: pathMeta.name,
          pathShort: pathMeta.short,
          pathColor: pathMeta.color,
          pathGlow: pathMeta.glow,
          minRank,
          maxRank,
          minRankLabel: Schema.getRankMeta(minRank).label,
          maxRankLabel: Schema.getRankMeta(maxRank).label,
          stages
        });
        this.chainById.set(enriched.id, enriched);
        return enriched;
      });

      this.chainList.forEach((chain) => {
        const linkedGuIds = new Set();
        chain.stages.forEach((st) => {
          if (st.guId) linkedGuIds.add(st.guId);
        });
        this.recipeList.forEach((rec) => {
          if (rec.chainId === chain.id && rec.resultGuId) {
            linkedGuIds.add(rec.resultGuId);
          }
        });
        linkedGuIds.forEach((gid) => {
          if (!this.chainsByGuId.has(gid)) this.chainsByGuId.set(gid, []);
          this.chainsByGuId.get(gid).push(chain);
        });
      });

      this._buildEntityHighlighter();
    }

    _buildEntityHighlighter() {
      const terms = [];
      const seen = new Set();
      this.guList.forEach((g) => {
        if (g.name && g.name.length >= 2 && !seen.has(g.name)) {
          seen.add(g.name);
          terms.push({ name: g.name, type: 'gu', id: g.id });
        }
      });
      this.characterList.forEach((c) => {
        if (c.name && c.name.length >= 2 && !seen.has(c.name)) {
          seen.add(c.name);
          terms.push({ name: c.name, type: 'character', id: c.id });
        }
      });
      terms.sort((a, b) => b.name.length - a.name.length);
      this._entityTerms = terms;
      this._entityMap = new Map(terms.map((t) => [t.name, t]));
      if (terms.length > 0) {
        this._entityRegex = new RegExp(`(${terms.map((t) => escapeRegex(t.name)).join('|')})`, 'g');
      } else {
        this._entityRegex = null;
      }
    }

    setRenzuFull(renzuFull) {
      this.renzuFull = renzuFull || null;
    }

    hasFullRenzu() {
      return Boolean(
        this.renzuFull &&
          ((Array.isArray(this.renzuFull.episodes) && this.renzuFull.episodes.length > 0) ||
            (Array.isArray(this.renzuFull.chapters) && this.renzuFull.chapters.length > 0))
      );
    }

    getStats() {
      const venerableCount = this.characterList.filter((c) => Number(c.rank) === 9).length;
      const immortalGuCount = this.guList.filter((g) => Number(g.rank) >= 6).length;
      return {
        guCount: this.guList.length,
        immortalGuCount,
        characterCount: this.characterList.length,
        venerableCount,
        eventCount: this.eventList.length,
        relationCount: this.relations.length,
        renzuChapterCount: this.renzuMeta.length,
        renzuSectionCount: this.renzuSectionById.size,
        poemCount: this.poemList.length,
        recipeCount: this.recipeList.length,
        chainCount: this.chainList.length,
        hasFullRenzu: this.hasFullRenzu()
      };
    }

    _hydratePoemView(poem) {
      return Object.assign({}, poem, {
        characters: poem.characterIds.map((cid) => this.charById.get(cid)).filter(Boolean),
        guList: poem.guIds.map((gid) => this.guById.get(gid)).filter(Boolean),
        events: poem.eventIds.map((eid) => this.eventById.get(eid)).filter(Boolean)
      });
    }

    getPoems() {
      return this.poemList.map((p) => this._hydratePoemView(p));
    }

    getPoemCategories() {
      return this.poemCategories.map((c) => Object.assign({}, c));
    }

    queryPoems(filters) {
      const f = filters || {};
      const kw = normalizeText(f.keyword);
      return this.poemList
        .filter((item) => {
          if (f.category && f.category !== 'all' && item.category !== f.category) return false;
          if (f.volume && f.volume !== 'all' && item.volume !== f.volume) return false;
          if (kw) {
            const charNames = item.characterIds.map((id) => (this.charById.get(id) || {}).name || '').join(' ');
            const guNames = item.guIds.map((id) => (this.guById.get(id) || {}).name || '').join(' ');
            const hay = normalizeText([
              item.title,
              item.author,
              item.categoryName,
              item.volumeName,
              item.chapterHint,
              item.lines.join(' '),
              item.context,
              item.commentary,
              item.tags.join(' '),
              charNames,
              guNames
            ].join(' '));
            if (!hay.includes(kw)) return false;
          }
          return true;
        })
        .map((p) => this._hydratePoemView(p));
    }

    getPoemsForEntity(type, id) {
      if (!id) return [];
      let list = [];
      if (type === 'gu') {
        list = this.poemsByGuId.get(id) || [];
      } else if (type === 'character') {
        list = this.poemsByCharId.get(id) || [];
      } else if (type === 'event') {
        list = this.poemsByEventId.get(id) || [];
      }
      return list.map((p) => this._hydratePoemView(p));
    }

    _hydrateRecipeView(rec) {
      return Object.assign({}, rec, {
        characters: rec.characterIds.map((cid) => this.charById.get(cid)).filter(Boolean),
        events: rec.eventIds.map((eid) => this.eventById.get(eid)).filter(Boolean)
      });
    }

    getRefinementChains() {
      return this.chainList.map((c) => Object.assign({}, c, {
        stages: c.stages.map((s) => Object.assign({}, s))
      }));
    }

    getRecipes() {
      return this.recipeList.map((r) => this._hydrateRecipeView(r));
    }

    queryRecipes(filters) {
      const f = filters || {};
      const kw = normalizeText(f.keyword);
      const sortOrder = f.sortOrder === 'desc' ? 'desc' : 'asc';
      return this.recipeList
        .filter((item) => {
          if (f.rank !== undefined && f.rank !== null && f.rank !== '' && f.rank !== 'all') {
            if (Number(item.resultRank) !== Number(f.rank)) return false;
          }
          if (f.path && f.path !== 'all' && item.path !== f.path) return false;
          if (f.recipeType && f.recipeType !== 'all' && item.recipeType !== f.recipeType) return false;
          if (f.chainId && f.chainId !== 'all' && item.chainId !== f.chainId) return false;
          if (kw) {
            const ingText = item.mainGu
              .concat(item.auxGu)
              .map((ing) => `${ing.name} ${ing.note}`)
              .join(' ');
            const charNames = item.characterIds.map((id) => (this.charById.get(id) || {}).name || '').join(' ');
            const eventTitles = item.eventIds.map((id) => (this.eventById.get(id) || {}).title || '').join(' ');
            const hay = normalizeText([
              item.name,
              item.resultName,
              item.resultRankLabel,
              item.pathName,
              item.recipeTypeName,
              item.chainName,
              ingText,
              item.materials.join(' '),
              item.method,
              item.difficulty,
              item.loreNote,
              charNames,
              eventTitles
            ].join(' '));
            if (!hay.includes(kw)) return false;
          }
          return true;
        })
        .sort((a, b) => compareRecipes(a, b, sortOrder))
        .map((r) => this._hydrateRecipeView(r));
    }

    getRefinementForGu(guId) {
      if (!guId) {
        return { craftedBy: [], usedIn: [], chains: [] };
      }
      const craftedBy = (this.recipesCraftedByGuId.get(guId) || [])
        .map((r) => this._hydrateRecipeView(r));
      const usedIn = (this.recipesUsedInGuId.get(guId) || [])
        .map((r) => this._hydrateRecipeView(r));
      const chains = (this.chainsByGuId.get(guId) || []).map((c) => Object.assign({}, c, {
        stages: c.stages.map((s) => Object.assign({}, s))
      }));
      return { craftedBy, usedIn, chains };
    }

    queryGu(filters) {
      const f = filters || {};
      const kw = normalizeText(f.keyword);
      return this.guList.filter((item) => {
        if (f.path && f.path !== 'all' && item.path !== f.path) return false;
        if (f.category && f.category !== 'all' && item.category !== f.category) return false;
        if (f.rankTier && f.rankTier !== 'all' && item.rankTier !== f.rankTier) return false;
        if (f.rank && f.rank !== 'all' && Number(item.rank) !== Number(f.rank)) return false;
        if (kw) {
          const hay = normalizeText([
            item.name,
            item.categoryName,
            item.guKindLabel,
            item.originName,
            item.recipe,
            item.pathName,
            item.rankLabel,
            item.epithet,
            item.effect,
            (item.tags || []).join(' ')
          ].join(' '));
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
    }

    queryCharacters(filters) {
      const f = filters || {};
      const kw = normalizeText(f.keyword);
      return this.characterList.filter((item) => {
        if (f.region && f.region !== 'all' && item.region !== f.region) return false;
        if (f.rankTier && f.rankTier !== 'all') {
          if (f.rankTier === 'venerable' && Number(item.rank) !== 9) return false;
          if (f.rankTier === 'immortal' && (Number(item.rank) < 6 || Number(item.rank) >= 9)) return false;
          if (f.rankTier === 'mortal' && Number(item.rank) >= 6) return false;
        }
        if (f.path && f.path !== 'all' && !(item.mainPaths || []).includes(f.path)) return false;
        if (kw) {
          const hay = normalizeText([
            item.name,
            (item.aliases || []).join(' '),
            item.faction,
            item.regionName,
            item.rankLabel,
            item.mainPathNames.join(' '),
            item.quote,
            item.biography
          ].join(' '));
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
    }

    queryEvents(filters) {
      const f = filters || {};
      const kw = normalizeText(f.keyword);
      return this.eventList.filter((item) => {
        if (f.volume && f.volume !== 'all' && item.volume !== f.volume) return false;
        if (f.region && f.region !== 'all' && item.region !== f.region) return false;
        if (f.impactLevel && f.impactLevel !== 'all' && item.impactLevel !== f.impactLevel) return false;
        if (kw) {
          const charNames = item.characterIds.map((id) => (this.charById.get(id) || {}).name || '').join(' ');
          const guNames = item.guIds.map((id) => (this.guById.get(id) || {}).name || '').join(' ');
          const hay = normalizeText([
            item.title,
            item.volumeName,
            item.regionName,
            item.summary,
            item.turningPoint,
            charNames,
            guNames
          ].join(' '));
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
    }

    searchAll(keyword) {
      return {
        gu: this.queryGu({ keyword }),
        characters: this.queryCharacters({ keyword }),
        events: this.queryEvents({ keyword }),
        poems: this.queryPoems({ keyword }),
        recipes: this.queryRecipes({ keyword })
      };
    }

    getEntityDetail(type, id) {
      if (type === 'gu') {
        const gu = this.guById.get(id);
        if (!gu) return null;
        return Object.assign({}, gu, {
          entityType: 'gu',
          owners: gu.ownerIds.map((cid) => this.charById.get(cid)).filter(Boolean),
          events: gu.eventIds.map((eid) => this.eventById.get(eid)).filter(Boolean),
          renzuSections: gu.renzuSectionIds.map((sid) => this.renzuSectionById.get(sid)).filter(Boolean),
          refinementInfo: this.getRefinementForGu(gu.id),
          poems: this.getPoemsForEntity('gu', gu.id)
        });
      }

      if (type === 'character') {
        const ch = this.charById.get(id);
        if (!ch) return null;
        const vitalGu = ch.vitalGuId ? this.guById.get(ch.vitalGuId) : null;
        const signatureGu = ch.signatureGuIds.map((gid) => this.guById.get(gid)).filter(Boolean);
        const events = ch.eventIds.map((eid) => this.eventById.get(eid)).filter(Boolean);
        const relations = this.relations
          .filter((r) => r.source === ch.id || r.target === ch.id)
          .map((r) => {
            const peerId = r.source === ch.id ? r.target : r.source;
            return Object.assign({}, r, {
              direction: r.source === ch.id ? 'out' : 'in',
              peer: this.charById.get(peerId) || null
            });
          })
          .filter((r) => r.peer);
        return Object.assign({}, ch, {
          entityType: 'character',
          vitalGu,
          signatureGu,
          events,
          relations,
          poems: this.getPoemsForEntity('character', ch.id)
        });
      }

      if (type === 'event') {
        const ev = this.eventById.get(id);
        if (!ev) return null;
        return Object.assign({}, ev, {
          entityType: 'event',
          characters: ev.characterIds.map((cid) => this.charById.get(cid)).filter(Boolean),
          guList: ev.guIds.map((gid) => this.guById.get(gid)).filter(Boolean),
          poems: this.getPoemsForEntity('event', ev.id)
        });
      }

      return null;
    }

    getGraphPresets() {
      return this.presets;
    }

    getGraphData(presetId, options) {
      const opts = options || {};
      const preset = this.presets.find((p) => p.id === presetId) || this.presets[0] || null;
      const allowedChars = preset && Array.isArray(preset.characterIds) && preset.characterIds.length > 0
        ? new Set(preset.characterIds)
        : new Set(this.characterList.map((c) => c.id));

      const allowedTypes = Array.isArray(opts.relationTypes) && opts.relationTypes.length > 0
        ? new Set(opts.relationTypes)
        : null;

      const edges = this.relations
        .filter((e) => allowedChars.has(e.source) && allowedChars.has(e.target))
        .filter((e) => !allowedTypes || allowedTypes.has(e.type))
        .map((e) => Object.assign({}, e, {
          sourceName: (this.charById.get(e.source) || {}).name || e.source,
          targetName: (this.charById.get(e.target) || {}).name || e.target,
          events: e.eventIds.map((eid) => this.eventById.get(eid)).filter(Boolean)
        }));

      const nodes = Array.from(allowedChars)
        .map((cid) => this.charById.get(cid))
        .filter(Boolean)
        .map((ch) => ({
          id: ch.id,
          name: ch.name,
          subtitle: ch.aliases[0] || ch.rankLabel,
          rank: Number(ch.rank) || 5,
          rankLabel: ch.rankLabel,
          region: ch.region,
          regionName: ch.regionName,
          faction: ch.faction,
          pathColor: ch.pathColor,
          rankColor: ch.rankColor,
          isFocal: preset && preset.focalCharacterId === ch.id
        }));

      return { preset, nodes, edges };
    }

    getRenzuEpisodes() {
      if (!this.renzuFull || !Array.isArray(this.renzuFull.episodes)) return [];
      return this.renzuFull.episodes.map((ep, index) => Object.assign({}, ep, {
        index,
        mentionedGu: (ep.mentionedGuIds || []).map((gid) => this.guById.get(gid)).filter(Boolean),
        mentionedCharacters: (ep.mentionedCharacterIds || []).map((cid) => this.charById.get(cid)).filter(Boolean)
      }));
    }

    searchRenzuEpisodes(keyword) {
      const episodes = this.getRenzuEpisodes();
      const kw = normalizeText(keyword);
      if (!kw) {
        return episodes.map((ep) => Object.assign({}, ep, { matchSnippet: '' }));
      }
      const results = [];
      for (let i = 0; i < episodes.length; i++) {
        const ep = episodes[i];
        const metaHay = normalizeText([
          ep.title,
          `第${ep.episodeNo}篇`,
          `第${ep.chapterNo}章`,
          ep.mentionedGu.map((g) => g.name).join(' '),
          ep.mentionedCharacters.map((c) => c.name).join(' ')
        ].join(' '));
        let matchSnippet = '';
        let matched = metaHay.includes(kw);
        const paras = Array.isArray(ep.paragraphs) ? ep.paragraphs : [];
        for (let j = 0; j < paras.length; j++) {
          const para = paras[j];
          const pos = normalizeText(para).indexOf(kw);
          if (pos !== -1) {
            matched = true;
            const start = Math.max(0, pos - 14);
            const end = Math.min(para.length, pos + kw.length + 28);
            matchSnippet = (start > 0 ? '…' : '') + para.slice(start, end) + (end < para.length ? '…' : '');
            break;
          }
        }
        if (matched) {
          results.push(Object.assign({}, ep, { matchSnippet }));
        }
      }
      return results;
    }

    getRenzuChapters() {
      const episodesByChapter = new Map();
      const allEpisodes = this.getRenzuEpisodes();
      allEpisodes.forEach((ep) => {
        if (!episodesByChapter.has(ep.chapterNo)) episodesByChapter.set(ep.chapterNo, []);
        episodesByChapter.get(ep.chapterNo).push(ep);
      });

      const fullByChapter = new Map();
      if (this.renzuFull && Array.isArray(this.renzuFull.chapters)) {
        this.renzuFull.chapters.forEach((fc) => {
          fullByChapter.set(fc.chapterNo, fc);
        });
      }

      return this.renzuMeta.map((chap) => {
        const matchedFull = fullByChapter.get(chap.chapterNo) || null;
        const episodes = episodesByChapter.get(chap.chapterNo) || [];
        const sections = chap.sections.map((sec) => Object.assign({}, sec, {
          guList: sec.guIds.map((gid) => this.guById.get(gid)).filter(Boolean),
          characters: sec.characterIds.map((cid) => this.charById.get(cid)).filter(Boolean)
        }));
        const fullWordCount = matchedFull
          ? matchedFull.wordCount
          : episodes.reduce((acc, e) => acc + (e.wordCount || 0), 0);
        return Object.assign({}, chap, {
          sections,
          episodes,
          hasFullText: episodes.length > 0 || Boolean(matchedFull && Array.isArray(matchedFull.paragraphs) && matchedFull.paragraphs.length > 0),
          fullParagraphs: matchedFull && Array.isArray(matchedFull.paragraphs) ? matchedFull.paragraphs : [],
          fullWordCount
        });
      });
    }

    annotateTextSegments(text) {
      const str = String(text || '');
      if (!str || !this._entityRegex) {
        return [{ text: str, entity: null }];
      }
      const segments = [];
      let lastIndex = 0;
      this._entityRegex.lastIndex = 0;
      let match;
      while ((match = this._entityRegex.exec(str)) !== null) {
        if (match.index > lastIndex) {
          segments.push({ text: str.slice(lastIndex, match.index), entity: null });
        }
        const hit = this._entityMap.get(match[0]) || null;
        segments.push({ text: match[0], entity: hit });
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex < str.length) {
        segments.push({ text: str.slice(lastIndex), entity: null });
      }
      return segments;
    }

    getAvailablePaths() {
      const counts = new Map();
      this.guList.forEach((g) => counts.set(g.path, (counts.get(g.path) || 0) + 1));
      return Array.from(counts.entries())
        .map(([pathId, count]) => Object.assign({}, Schema.getPathMeta(pathId), { count }))
        .sort((a, b) => b.count - a.count);
    }
  }

  return {
    CodexStore
  };
});
