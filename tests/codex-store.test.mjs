import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const Schema = require(path.join(ROOT, 'core/schema.js'));
const { CodexStore } = require(path.join(ROOT, 'core/codex-store.js'));

const FIXTURE = {
  gu: [
    {
      id: 'spring-autumn-cicada',
      name: '春秋蝉',
      rank: 6,
      path: 'time',
      category: 'gu',
      originType: 'recipe',
      recipe: '红莲真传宙道仙蛊方：以光阴长河河水与珍稀宙道仙材合炼而成。',
      epithet: '光阴逆流，重开天地。',
      effect: '携宿主意志沿光阴长河逆流而上，重生回到过去。',
      ownerIds: ['fang-yuan'],
      eventIds: ['qingmao-fall']
    },
    {
      id: 'hope-gu',
      name: '希望蛊',
      rank: 1,
      path: 'human',
      category: 'gu',
      originType: 'natural',
      recipe: '天地自然滋生于众生心火，开窍大典以花海引聚野生希望蛊。',
      epithet: '走出绝境的微光，开窍之源。',
      effect: '赋予凡人开启空窍的契机，亦是人祖抵抗三难之凭依。',
      ownerIds: [],
      eventIds: []
    }
  ],
  characters: [
    {
      id: 'fang-yuan',
      name: '古月方源',
      aliases: ['炼天魔尊', '大爱仙尊'],
      rank: 9,
      region: 'southern',
      faction: '天地一家大爱盟',
      mainPaths: ['refinement', 'time'],
      vitalGuId: 'spring-autumn-cicada',
      signatureGuIds: ['spring-autumn-cicada'],
      biography: '五百年重生魔头，一路登临九转炼道尊者。'
    },
    {
      id: 'ren-zu',
      name: '人祖',
      aliases: ['第一位人族'],
      rank: 9,
      region: 'primordial',
      faction: '太古人族',
      mainPaths: ['human'],
      biography: '诞于太古蓝海，《人祖传》主角与人道之源。'
    }
  ],
  events: [
    {
      id: 'qingmao-fall',
      title: '青茅山覆灭',
      volume: 'vol1',
      eraOrder: 10,
      region: 'southern',
      impactLevel: '转折级',
      summary: '血颅屠族，白凝冰自爆十绝体，方源借定局远遁南疆。',
      characterIds: ['fang-yuan'],
      guIds: ['spring-autumn-cicada']
    }
  ],
  relations: [
    {
      id: 'rel-fy-rz',
      source: 'fang-yuan',
      target: 'ren-zu',
      type: 'mentor',
      label: '人道启发',
      description: '方源深研《人祖传》并从中悟出诸多破局之道。',
      eventIds: ['qingmao-fall']
    }
  ],
  presets: [
    {
      id: 'all-core',
      name: '核心全景',
      focalCharacterId: 'fang-yuan',
      characterIds: ['fang-yuan', 'ren-zu']
    }
  ],
  renzuMeta: [
    {
      id: 'rz-c1',
      chapterNo: 1,
      title: '第一章：人祖出世',
      sections: [
        {
          id: 'rz-1-1',
          title: '第一节：希望蛊与三大困境',
          guIds: ['hope-gu'],
          characterIds: ['ren-zu'],
          summary: '人祖直面困境，以心寄希望蛊驱散绝望。'
        }
      ]
    }
  ]
};

test('schema.validateDataset 通过合法数据、校验 5 大分类并拦截断链引用', () => {
  const okRes = Schema.validateDataset(FIXTURE);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.errors.length, 0);

  const broken = structuredClone(FIXTURE);
  broken.events[0].guIds.push('non-existent-gu');
  const badRes = Schema.validateDataset(broken);
  assert.equal(badRes.ok, false);
  assert.ok(badRes.errors.some((e) => e.includes('non-existent-gu')));

  // 废弃分类（如旧 killer_move）必须被拦截
  const legacyCategory = structuredClone(FIXTURE);
  legacyCategory.gu[0].category = 'killer_move';
  const legacyRes = Schema.validateDataset(legacyCategory);
  assert.equal(legacyRes.ok, false);
  assert.ok(legacyRes.errors.some((e) => e.includes('killer_move')));

  // 非法 originType 与空 recipe 必须被拦截
  const badOrigin = structuredClone(FIXTURE);
  badOrigin.gu[0].originType = 'unknown_origin';
  badOrigin.gu[1].recipe = '   ';
  const badOriginRes = Schema.validateDataset(badOrigin);
  assert.equal(badOriginRes.ok, false);
  assert.ok(badOriginRes.errors.some((e) => e.includes('unknown_origin')));
  assert.ok(badOriginRes.errors.some((e) => e.includes('recipe')));
});

test('CodexStore 丰富 5 大分类元信息与真图字段（image / hasRealImage）', () => {
  const fixture = structuredClone(FIXTURE);
  fixture.gu[0].image = 'assets/gu/spring-autumn-cicada.png';
  fixture.gu.push({
    id: 'test-mortal-move',
    name: '测试凡招',
    rank: 4,
    path: 'strength',
    category: 'mortal_killer_move',
    image: 'subpackages/art-moves/img/test-mortal-move.jpg',
    epithet: '凡道杀招测试。',
    effect: '凡阶爆发。',
    ownerIds: ['fang-yuan'],
    eventIds: []
  });

  const store = new CodexStore(fixture);
  const cicada = store.getEntityDetail('gu', 'spring-autumn-cicada');
  assert.equal(cicada.categoryName, '蛊虫');
  assert.equal(cicada.categoryShort, '蛊虫');
  assert.equal(cicada.guKindLabel, '仙蛊');
  assert.equal(cicada.isKillerMove, false);
  assert.equal(cicada.image, '/assets/gu/spring-autumn-cicada.png');
  assert.equal(cicada.hasRealImage, true);

  const hope = store.getEntityDetail('gu', 'hope-gu');
  assert.equal(hope.guKindLabel, '凡蛊');
  assert.equal(hope.image, '');
  assert.equal(hope.hasRealImage, false);

  const mortalMove = store.getEntityDetail('gu', 'test-mortal-move');
  assert.equal(mortalMove.categoryName, '凡道杀招');
  assert.equal(mortalMove.guKindLabel, '凡道杀招');
  assert.equal(mortalMove.isKillerMove, true);
  assert.equal(mortalMove.categoryColor, '#8CC9A4');
  assert.equal(mortalMove.image, '/subpackages/art-moves/img/test-mortal-move.jpg');
  assert.equal(mortalMove.hasRealImage, true);
  assert.equal(store.queryGu({ category: 'mortal_killer_move' }).length, 1);
});

test('CodexStore 自动构建双向索引、支持检索与正文实体高亮', () => {
  const store = new CodexStore(FIXTURE);
  const stats = store.getStats();
  assert.equal(stats.guCount, 2);
  assert.equal(stats.venerableCount, 2);

  // 反向关联校验：希望蛊自动挂上《人祖传》章节
  const hopeDetail = store.getEntityDetail('gu', 'hope-gu');
  assert.equal(hopeDetail.renzuSections.length, 1);
  assert.equal(hopeDetail.renzuSections[0].id, 'rz-1-1');

  // 人物详情反查事件与关系
  const fyDetail = store.getEntityDetail('character', 'fang-yuan');
  assert.equal(fyDetail.events.length, 1);
  assert.equal(fyDetail.relations.length, 1);
  assert.equal(fyDetail.relations[0].peer.id, 'ren-zu');

  // 全文模糊搜索
  assert.equal(store.queryCharacters({ keyword: '炼天魔尊' }).length, 1);
  assert.equal(store.queryGu({ path: 'time' }).length, 1);

  // 正文蛊虫与人物高亮切分
  const segments = store.annotateTextSegments('人祖握紧希望蛊，思索古月方源与春秋蝉的奥秘。');
  const entities = segments.filter((s) => s.entity).map((s) => `${s.entity.type}:${s.entity.id}`);
  assert.deepEqual(entities, ['character:ren-zu', 'gu:hope-gu', 'character:fang-yuan', 'gu:spring-autumn-cicada']);

  // 向后兼容：未传 poems / recipes / refinementChains 时默认为 0 与空数组
  assert.equal(stats.poemCount, 0);
  assert.equal(stats.recipeCount, 0);
  assert.equal(stats.chainCount, 0);
  assert.deepEqual(store.getPoems(), []);
  assert.deepEqual(store.getRecipes(), []);
  assert.deepEqual(store.getRefinementChains(), []);
  assert.deepEqual(store.getRefinementForGu('hope-gu'), { craftedBy: [], usedIn: [], chains: [] });
});

test('schema.validateDataset 严格校验 poems、recipes、refinementChains 与断链拦截', () => {
  const richFixture = structuredClone(FIXTURE);
  richFixture.gu.push({
    id: 'divine-travel-gu',
    name: '神游蛊',
    rank: 6,
    path: 'space',
    category: 'gu',
    originType: 'hybrid',
    recipe: '宇道仙蛊，合炼定仙游之主蛊。',
    epithet: '游历四方，醉饮青天。',
    effect: '饮下四绝好酒后随机挪移至心念所想之处。',
    ownerIds: ['fang-yuan'],
    eventIds: []
  });
  richFixture.poems = [
    {
      id: 'poem-test-1',
      title: '青茅独吟',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol1',
      lines: ['青山落日，秋月春风。', '是非成败转头空。'],
      context: '测试背景',
      commentary: '测试赏析',
      characterIds: ['fang-yuan'],
      guIds: ['spring-autumn-cicada'],
      eventIds: ['qingmao-fall'],
      tags: ['魔道心志']
    }
  ];
  richFixture.refinementChains = [
    {
      id: 'chain-test-time',
      name: '春秋蝉升炼脉络',
      path: 'time',
      minRank: 6,
      maxRank: 7,
      summary: '测试脉络',
      stages: [
        { rank: 6, guId: 'spring-autumn-cicada', name: '春秋蝉（六转）', recipeId: 'recipe-test-cicada' }
      ]
    }
  ];
  richFixture.recipes = [
    {
      id: 'recipe-test-cicada',
      name: '春秋蝉 · 合炼测试方',
      resultGuId: 'spring-autumn-cicada',
      resultName: '春秋蝉',
      resultRank: 6,
      path: 'time',
      chainId: 'chain-test-time',
      recipeType: 'multi_gu',
      mainGu: [{ guId: 'divine-travel-gu', name: '神游蛊', rank: 6, count: 1, note: '主蛊测试' }],
      auxGu: [{ guId: 'hope-gu', name: '希望蛊', rank: 1, count: 2, note: '辅蛊测试' }],
      materials: ['光阴河水'],
      characterIds: ['fang-yuan'],
      eventIds: ['qingmao-fall']
    }
  ];

  const okRes = Schema.validateDataset(richFixture);
  assert.equal(okRes.ok, true, `合法扩展数据校验失败: ${okRes.errors.join('; ')}`);
  assert.equal(okRes.stats.poemCount, 1);
  assert.equal(okRes.stats.recipeCount, 1);
  assert.equal(okRes.stats.chainCount, 1);

  // 诗词断链、空 lines、重复 id 拦截
  const badPoem = structuredClone(richFixture);
  badPoem.poems.push({
    id: 'poem-test-1',
    title: '重复诗词',
    category: 'unknown_cat',
    author: '',
    lines: [],
    characterIds: ['missing-char'],
    guIds: ['missing-gu'],
    eventIds: ['missing-ev']
  });
  const badPoemRes = Schema.validateDataset(badPoem);
  assert.equal(badPoemRes.ok, false);
  assert.ok(badPoemRes.errors.some((e) => e.includes('poems 重复 id')));
  assert.ok(badPoemRes.errors.some((e) => e.includes('unknown_cat')));
  assert.ok(badPoemRes.errors.some((e) => e.includes('author')));
  assert.ok(badPoemRes.errors.some((e) => e.includes('lines')));
  assert.ok(badPoemRes.errors.some((e) => e.includes('missing-char')));
  assert.ok(badPoemRes.errors.some((e) => e.includes('missing-gu')));
  assert.ok(badPoemRes.errors.some((e) => e.includes('missing-ev')));

  // 蛊方断链、非法转阶、未知类型、脉络断链拦截
  const badRecipe = structuredClone(richFixture);
  badRecipe.recipes[0].resultGuId = 'ghost-gu';
  badRecipe.recipes[0].resultRank = 10;
  badRecipe.recipes[0].chainId = 'missing-chain';
  badRecipe.recipes[0].recipeType = 'invalid_type';
  badRecipe.recipes[0].mainGu[0].guId = 'ghost-main';
  badRecipe.recipes[0].auxGu[0].guId = 'ghost-aux';
  badRecipe.refinementChains[0].stages.push({ rank: 7, guId: 'ghost-stage-gu', name: '断链阶', recipeId: 'ghost-recipe' });
  const badRecipeRes = Schema.validateDataset(badRecipe);
  assert.equal(badRecipeRes.ok, false);
  assert.ok(badRecipeRes.errors.some((e) => e.includes('ghost-gu')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('resultRank')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('missing-chain')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('invalid_type')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('ghost-main')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('ghost-aux')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('ghost-stage-gu')));
  assert.ok(badRecipeRes.errors.some((e) => e.includes('ghost-recipe')));
});

test('CodexStore 支持诗词检索、蛊方正倒排、多蛊合炼双向索引与详情联动', () => {
  const fixture = structuredClone(FIXTURE);
  fixture.gu.push(
    {
      id: 'moonlight-gu',
      name: '月光蛊',
      rank: 1,
      path: 'light',
      category: 'gu',
      originType: 'recipe',
      recipe: '古月族基础月道凡蛊方。',
      epithet: '清冷月刃。',
      effect: '释放弯月光刃。',
      ownerIds: ['fang-yuan'],
      eventIds: []
    },
    {
      id: 'moonglow-gu',
      name: '月芒蛊',
      rank: 2,
      path: 'light',
      category: 'gu',
      originType: 'recipe',
      recipe: '以月光蛊为主蛊合炼而成。',
      epithet: '寒芒破甲。',
      effect: '锋锐倍增的二转月刃。',
      ownerIds: ['fang-yuan'],
      eventIds: []
    },
    {
      id: 'fate-gu',
      name: '宿命蛊',
      rank: 9,
      path: 'heaven',
      category: 'gu',
      originType: 'natural',
      recipe: '九转天道仙蛊，天庭以人道秘法修复。',
      epithet: '众生定数。',
      effect: '约束万物轨迹。',
      ownerIds: [],
      eventIds: []
    }
  );
  fixture.poemCategories = [
    { id: 'fangyuan', name: '方源心志', color: '#E0893D', desc: '方源心志诗' },
    { id: 'codex_maxim', name: '蛊界箴谣', color: '#8ED1B2', desc: '蛊界箴言' }
  ];
  fixture.poems = [
    {
      id: 'poem-a',
      title: '秋月春风叹',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol1',
      chapterHint: '第一卷',
      lines: ['青山落日，秋月春风。'],
      context: '重生前夕',
      commentary: '魔心不改',
      characterIds: ['fang-yuan'],
      guIds: ['spring-autumn-cicada'],
      eventIds: ['qingmao-fall'],
      tags: ['重生']
    },
    {
      id: 'poem-b',
      title: '万物之灵箴言',
      category: 'codex_maxim',
      author: '蛊界古谚',
      volume: 'era_primordial',
      chapterHint: '人祖传',
      lines: ['人是万物之灵，蛊是天地真精。'],
      context: '流传五域',
      commentary: '蛊界总纲',
      characterIds: ['ren-zu'],
      guIds: ['hope-gu'],
      eventIds: [],
      tags: ['总纲']
    }
  ];
  fixture.refinementChains = [
    {
      id: 'chain-moon',
      name: '月道升炼脉络',
      path: 'light',
      minRank: 1,
      maxRank: 2,
      summary: '一转至二转月道进阶',
      stages: [
        { rank: 1, guId: 'moonlight-gu', name: '月光蛊', recipeId: 'recipe-r1-moon' },
        { rank: 2, guId: 'moonglow-gu', name: '月芒蛊', recipeId: 'recipe-r2-moonglow' }
      ]
    }
  ];
  fixture.recipes = [
    {
      id: 'recipe-r9-fate',
      name: '宿命蛊 · 九转修复方',
      resultGuId: 'fate-gu',
      resultName: '宿命蛊',
      resultRank: 9,
      path: 'heaven',
      chainId: '',
      recipeType: 'special_ritual',
      mainGu: [{ guId: 'fate-gu', name: '破损宿命蛊', rank: 9, count: 1, note: '残缺本体' }],
      auxGu: [{ guId: 'hope-gu', name: '希望蛊', rank: 1, count: 1, note: '人道火种' }],
      materials: ['成功道痕'],
      method: '中洲炼蛊大会',
      difficulty: '绝难',
      loreNote: '以人道修天道。',
      characterIds: ['fang-yuan'],
      eventIds: ['qingmao-fall']
    },
    {
      id: 'recipe-r2-moonglow',
      name: '月芒蛊 · 多蛊合炼方',
      resultGuId: 'moonglow-gu',
      resultName: '月芒蛊',
      resultRank: 2,
      path: 'light',
      chainId: 'chain-moon',
      recipeType: 'multi_gu',
      mainGu: [{ guId: 'moonlight-gu', name: '月光蛊', rank: 1, count: 1, note: '核心主蛊' }],
      auxGu: [
        { guId: 'hope-gu', name: '希望蛊', rank: 1, count: 1, note: '凝意辅蛊' },
        { guId: '', name: '小光蛊', rank: 1, count: 1, note: '未入典藏凡蛊' }
      ],
      materials: ['月兰花瓣'],
      method: '常规凡炼',
      difficulty: '中等',
      loreNote: '一转升二转典型多蛊合炼。',
      characterIds: ['fang-yuan'],
      eventIds: []
    },
    {
      id: 'recipe-r1-moon',
      name: '月光蛊 · 初阶方',
      resultGuId: 'moonlight-gu',
      resultName: '月光蛊',
      resultRank: 1,
      path: 'light',
      chainId: 'chain-moon',
      recipeType: 'rank_up',
      mainGu: [{ guId: '', name: '微月幼蛊', rank: 1, count: 1, note: '初生幼坯' }],
      auxGu: [],
      materials: ['清泉露'],
      method: '古月族凡炼',
      difficulty: '容易',
      loreNote: '基础月道起点。',
      characterIds: ['fang-yuan'],
      eventIds: []
    }
  ];

  const store = new CodexStore(fixture);
  const stats = store.getStats();
  assert.equal(stats.poemCount, 2);
  assert.equal(stats.recipeCount, 3);
  assert.equal(stats.chainCount, 1);

  // 诗词查询与分类统计
  const cats = store.getPoemCategories();
  assert.equal(cats.length, 2);
  assert.equal(cats[0].count, 1);
  assert.equal(store.queryPoems({ category: 'fangyuan' }).length, 1);
  assert.equal(store.queryPoems({ keyword: '万物之灵' })[0].id, 'poem-b');
  assert.equal(store.getPoemsForEntity('gu', 'spring-autumn-cicada')[0].id, 'poem-a');
  assert.equal(store.getPoemsForEntity('character', 'ren-zu')[0].id, 'poem-b');
  assert.equal(store.getPoemsForEntity('event', 'qingmao-fall')[0].id, 'poem-a');

  // 蛊方正排 (1→9) 与倒排 (9→1)
  const asc = store.queryRecipes({ sortOrder: 'asc' });
  assert.deepEqual(asc.map((r) => r.resultRank), [1, 2, 9]);
  const desc = store.queryRecipes({ sortOrder: 'desc' });
  assert.deepEqual(desc.map((r) => r.resultRank), [9, 2, 1]);
  assert.equal(store.queryRecipes({ rank: 2, path: 'light', recipeType: 'multi_gu', chainId: 'chain-moon' }).length, 1);
  assert.equal(store.queryRecipes({ keyword: '成功道痕' })[0].id, 'recipe-r9-fate');

  // 多蛊合炼反向引用 + guMeta 补全 + 同蛊升阶不重复出现在 usedIn
  const moonRef = store.getRefinementForGu('moonlight-gu');
  assert.deepEqual(moonRef.craftedBy.map((r) => r.id), ['recipe-r1-moon']);
  assert.deepEqual(moonRef.usedIn.map((r) => r.id), ['recipe-r2-moonglow']);
  assert.deepEqual(moonRef.chains.map((c) => c.id), ['chain-moon']);
  assert.equal(moonRef.usedIn[0].mainGu[0].guMeta.id, 'moonlight-gu');
  assert.equal(moonRef.usedIn[0].auxGu[0].guMeta.id, 'hope-gu');
  assert.equal(moonRef.usedIn[0].auxGu[1].guMeta, null);

  const hopeRef = store.getRefinementForGu('hope-gu');
  assert.deepEqual(hopeRef.usedIn.map((r) => r.id), ['recipe-r2-moonglow', 'recipe-r9-fate']);

  const fateRef = store.getRefinementForGu('fate-gu');
  assert.deepEqual(fateRef.craftedBy.map((r) => r.id), ['recipe-r9-fate']);
  assert.equal(fateRef.usedIn.length, 0, '同蛊升阶/修复方不应在 usedIn 中重复出现');

  // getEntityDetail 自动挂载 refinementInfo 与 poems，且无循环引用可安全 JSON 序列化
  const moonDetail = store.getEntityDetail('gu', 'moonlight-gu');
  assert.equal(moonDetail.refinementInfo.usedIn.length, 1);
  assert.equal(Array.isArray(moonDetail.poems), true);
  assert.doesNotThrow(() => JSON.stringify(moonDetail));

  const fyDetail = store.getEntityDetail('character', 'fang-yuan');
  assert.equal(fyDetail.poems.length, 1);
  assert.equal(fyDetail.poems[0].id, 'poem-a');
  assert.doesNotThrow(() => JSON.stringify(fyDetail));

  const evDetail = store.getEntityDetail('event', 'qingmao-fall');
  assert.equal(evDetail.poems.length, 1);
  assert.equal(evDetail.poems[0].id, 'poem-a');
  assert.doesNotThrow(() => JSON.stringify(evDetail));
});

test('若正式数据集已存在，则完整通过引用闭环与规模校验', () => {
  const guPath = path.join(ROOT, 'data/gu.js');
  if (!fs.existsSync(guPath)) return;

  const guData = require(guPath);
  const charData = require(path.join(ROOT, 'data/characters.js'));
  const eventData = require(path.join(ROOT, 'data/events.js'));
  const relData = require(path.join(ROOT, 'data/relations.js'));
  const renzuMeta = require(path.join(ROOT, 'data/renzu-meta.js'));
  const poemData = require(path.join(ROOT, 'data/poems.js'));
  const recipeData = require(path.join(ROOT, 'data/recipes.js'));

  const dataset = {
    gu: guData.GU_LIST,
    characters: charData.CHARACTER_LIST,
    events: eventData.EVENT_LIST,
    relations: relData.RELATION_LIST,
    presets: relData.GRAPH_PRESETS,
    renzuMeta: renzuMeta.RENZU_CHAPTERS,
    poems: poemData.POEM_LIST,
    poemCategories: poemData.POEM_CATEGORIES,
    recipes: recipeData.RECIPE_LIST,
    refinementChains: recipeData.REFINEMENT_CHAINS
  };

  const report = Schema.validateDataset(dataset);
  assert.equal(report.ok, true, `数据集校验失败:\n${report.errors.join('\n')}`);
  assert.ok(report.stats.guCount >= 120, `蛊虫数量应 >= 120，当前 ${report.stats.guCount}`);
  assert.ok(report.stats.characterCount >= 45, `人物数量应 >= 45，当前 ${report.stats.characterCount}`);
  assert.ok(report.stats.eventCount >= 25, `重大事件数量应 >= 25，当前 ${report.stats.eventCount}`);
  assert.ok(report.stats.relationCount >= 70, `关系边数量应 >= 70，当前 ${report.stats.relationCount}`);
  assert.equal(report.stats.renzuChapterCount, 5, '《人祖传》应完整覆盖 5 章');
  assert.ok(report.stats.poemCount >= 15, `原著诗词数量应 >= 15，当前 ${report.stats.poemCount}`);
  assert.ok(report.stats.recipeCount >= 25, `升炼蛊方数量应 >= 25，当前 ${report.stats.recipeCount}`);
  assert.ok(report.stats.chainCount >= 6, `升炼脉络数量应 >= 6，当前 ${report.stats.chainCount}`);

  // 校验 5 大规范分类：零残留旧 killer_move，所有 5 类均有典藏条目
  const canonicalCategories = [
    'gu',
    'gu_house',
    'immortal_killer_move',
    'refinement_killer_move',
    'mortal_killer_move'
  ];
  assert.deepEqual(Object.keys(Schema.GU_CATEGORIES), canonicalCategories);
  assert.equal(
    dataset.gu.filter((item) => item.category === 'killer_move').length,
    0,
    '正式数据集中不得残留旧分类 killer_move'
  );

  const prodStore = new CodexStore(dataset);
  for (const cat of canonicalCategories) {
    const matched = prodStore.queryGu({ category: cat });
    assert.ok(matched.length > 0, `分类 ${cat} 应至少包含 1 条典藏记录`);
  }

  // 虚荣蛊必存在
  const vanityGu = prodStore.getEntityDetail('gu', 'vanity-gu');
  assert.ok(vanityGu, '正式数据集应包含虚荣蛊 (vanity-gu)');
  assert.equal(vanityGu.name, '虚荣蛊');

  // 1转~9转每个转阶均至少存在 1 条升炼蛊方，且正排/倒排严格有序
  for (let r = 1; r <= 9; r++) {
    const hits = prodStore.queryRecipes({ rank: r });
    assert.ok(hits.length >= 1, `第 ${r} 转应至少包含 1 条升炼蛊方`);
  }
  const ascRecipes = prodStore.queryRecipes({ sortOrder: 'asc' });
  const descRecipes = prodStore.queryRecipes({ sortOrder: 'desc' });
  assert.equal(ascRecipes[0].resultRank, 1);
  assert.equal(ascRecipes.at(-1).resultRank, 9);
  assert.equal(descRecipes[0].resultRank, 9);
  assert.equal(descRecipes.at(-1).resultRank, 1);
  for (let i = 1; i < ascRecipes.length; i++) {
    assert.ok(ascRecipes[i].resultRank >= ascRecipes[i - 1].resultRank);
    assert.ok(descRecipes[i].resultRank <= descRecipes[i - 1].resultRank);
  }

  // 真实多蛊合炼双向联动验证：神游蛊 -> 定仙游，春秋蝉详情挂载升炼与诗词
  const divineTravelRef = prodStore.getRefinementForGu('divine-travel-gu');
  assert.ok(
    divineTravelRef.usedIn.some((r) => r.resultGuId === 'fixed-immortal-travel'),
    '神游蛊应在 usedIn 中反向关联到定仙游蛊方'
  );
  const fitDetail = prodStore.getEntityDetail('gu', 'fixed-immortal-travel');
  assert.ok(fitDetail.refinementInfo.craftedBy.length >= 1, '定仙游详情应附带炼制蛊方');
  assert.ok(
    fitDetail.refinementInfo.craftedBy[0].mainGu.some((m) => m.guMeta && m.guMeta.id === 'divine-travel-gu'),
    '定仙游主蛊应补全神游蛊 guMeta'
  );
  const cicadaDetail = prodStore.getEntityDetail('gu', 'spring-autumn-cicada');
  assert.ok(cicadaDetail.refinementInfo.craftedBy.length >= 2, '春秋蝉应包含六转与七转升炼蛊方');
  assert.ok(cicadaDetail.poems.length >= 1, '春秋蝉详情应附带关联原著诗词');
  assert.doesNotThrow(() => JSON.stringify(cicadaDetail));

  // 命运歌必须明确归类为仙道杀招
  const destinySong = prodStore.getEntityDetail('gu', 'destiny-song');
  assert.ok(destinySong, '应存在命运歌词条');
  assert.equal(destinySong.category, 'immortal_killer_move');
  assert.equal(destinySong.categoryName, '仙道杀招');
  assert.equal(destinySong.guKindLabel, '仙道杀招');
  assert.equal(destinySong.isKillerMove, true);

  // 6 张旗舰 Scheme D 实图典藏校验（hasRealImage === true 且磁盘文件存在且非空）
  const flagshipArtIds = [
    'wisdom-gu',
    'fate-gu',
    'sovereign-immortal-fetus-gu',
    'heavenly-essence-treasure-imperial-lotus',
    'spring-autumn-cicada',
    'fixed-immortal-travel'
  ];
  for (const id of flagshipArtIds) {
    const entry = prodStore.getEntityDetail('gu', id);
    assert.ok(entry, `应存在旗舰词条 ${id}`);
    assert.equal(entry.hasRealImage, true, `${id} 应已绑定真实插画`);
    assert.equal(entry.image, `/assets/gu/${id}.jpg`, `${id} image 路径应规范化为根路径`);
    const diskPath = path.join(ROOT, entry.image.replace(/^\/+/, ''));
    assert.equal(fs.existsSync(diskPath), true, `${id} 实图文件应存在: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 0, `${id} 实图文件应非空`);
  }

  // 九转尊蛊与全量实图/符印回退校验（保留原有 98 张实图零破坏，新补典藏默认使用符印 SVG）
  const wisdomGu = prodStore.getEntityDetail('gu', 'wisdom-gu');
  assert.equal(wisdomGu.guKindLabel, '九转尊蛊');

  const hopeGu = prodStore.getEntityDetail('gu', 'hope-gu');
  assert.equal(hopeGu.hasRealImage, true);
  assert.equal(hopeGu.image, '/subpackages/art-mortal/img/hope-gu.jpg');
  let realImageCount = 0;
  for (const item of prodStore.guList) {
    if (item.hasRealImage) {
      realImageCount++;
      const diskPath = path.join(ROOT, item.image.replace(/^\/+/, ''));
      assert.equal(fs.existsSync(diskPath), true, `${item.id} 实图文件应存在: ${diskPath}`);
      assert.ok(fs.statSync(diskPath).size > 0, `${item.id} 实图文件应非空`);
    } else {
      assert.equal(item.image, '');
      assert.ok(typeof item.sigilUri === 'string' && item.sigilUri.startsWith('data:image/svg+xml'), `${item.id} 无实图时应具备有效符印 SVG`);
    }
  }
  assert.ok(realImageCount >= 98, `应至少保留全部 98 张既有实图插画，当前 ${realImageCount}`);

  const zombieKing = prodStore.getEntityDetail('gu', 'six-arm-heavenly-zombie-king');
  assert.ok(zombieKing, '应存在六臂天尸王凡道杀招');
  assert.equal(zombieKing.category, 'mortal_killer_move');
  assert.equal(zombieKing.categoryName, '凡道杀招');
  assert.equal(zombieKing.rankTier, 'mortal');

  const iceRefine = prodStore.getEntityDetail('gu', 'ice-refinement-method');
  assert.ok(iceRefine, '应存在冰炼法炼道杀招');
  assert.equal(iceRefine.category, 'refinement_killer_move');
  assert.equal(iceRefine.categoryName, '炼道杀招');
  assert.equal(iceRefine.originType, 'move_compose');
  assert.equal(iceRefine.originName, '群蛊构筑');

  // 校验全部 98 条典藏均具备合法 originType 与非空 recipe，且支持按来源与蛊方关键词检索
  const canonicalOrigins = ['natural', 'recipe', 'hybrid', 'move_compose', 'gu_house_build', 'legend'];
  assert.deepEqual(Object.keys(Schema.ORIGIN_TYPES), canonicalOrigins);
  for (const item of prodStore.guList) {
    assert.ok(Schema.ORIGIN_TYPES[item.originType], `词条 ${item.id} 缺少合法 originType`);
    assert.ok(item.originName && item.originShort && item.originColor, `词条 ${item.id} 缺少来源展示元信息`);
    assert.ok(item.recipe && item.recipe.length >= 20, `词条 ${item.id} recipe 过短或为空`);
  }
  const naturalHits = prodStore.queryGu({ keyword: '天地自然' });
  assert.ok(naturalHits.some((g) => g.id === 'fate-gu'), '按「天地自然」检索应命中宿命蛊');
  assert.ok(naturalHits.some((g) => g.id === 'wisdom-gu'), '按「天地自然」检索应命中智慧蛊');
  const fitHits = prodStore.queryGu({ keyword: '太古光辉' });
  assert.ok(fitHits.some((g) => g.id === 'fixed-immortal-travel'), '按「太古光辉」检索应命中定仙游');

  // 校验正式内置《人祖传》全 38 篇典藏数据、原著五章分界、零水印与全文检索
  const renzuFullPath = path.join(ROOT, 'subpackages/renzu/data/renzu-full.js');
  assert.equal(fs.existsSync(renzuFullPath), true, '正式内置《人祖传》全本文件应存在');
  dataset.renzuFull = require(renzuFullPath);
  const fullStore = new CodexStore(dataset);
  assert.equal(fullStore.hasFullRenzu(), true);
  const episodes = fullStore.getRenzuEpisodes();
  assert.equal(episodes.length, 38, `《人祖传》应完整包含 38 篇，当前 ${episodes.length}`);
  assert.deepEqual(
    episodes.map((e) => e.episodeNo),
    Array.from({ length: 38 }, (_, i) => i + 1),
    '《人祖传》篇号应为 1~38 连续无缺漏'
  );
  const chapters = fullStore.getRenzuChapters();
  assert.deepEqual(
    chapters.map((c) => c.episodes.length),
    [6, 6, 10, 8, 8],
    '《人祖传》五章篇数分布应符合原著分界（6/6/10/8/8）'
  );
  const noiseRe = /抖音|快手|无足鸟|博主|牟利|未完！|封杀断更/;
  for (const ep of episodes) {
    assert.ok(ep.paragraphs.length > 0, `第 ${ep.episodeNo} 篇段落不应为空`);
    for (const p of ep.paragraphs) {
      assert.equal(noiseRe.test(p), false, `第 ${ep.episodeNo} 篇残留水印或杂文: ${p.slice(0, 40)}`);
    }
  }
  assert.ok(episodes[0].paragraphs.at(-1).includes('面对困境，就把心交给希望'), '第 1 篇原著金句应完整保留');
  assert.ok(episodes[37].paragraphs.at(-1).includes('单个的自己蛊本来就是很渺小'), '第 38 篇结尾应干净停在原著断更处');

  const segs = fullStore.annotateTextSegments(episodes[0].paragraphs[0]);
  assert.ok(Array.isArray(segs) && segs.length > 0);

  const searchHits = fullStore.searchRenzuEpisodes('逆流河');
  assert.ok(searchHits.length >= 2, '检索「逆流河」应命中多篇正文');
  assert.ok(searchHits.some((h) => h.episodeNo === 26), '检索「逆流河」应命中第 26 篇《坚持》');
  assert.ok(searchHits.every((h) => typeof h.matchSnippet === 'string' && h.matchSnippet.includes('逆流河')));
  assert.equal(fullStore.searchRenzuEpisodes('不存在的测试词xyz').length, 0);
});
