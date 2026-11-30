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
});

test('若正式数据集已存在，则完整通过引用闭环与规模校验', () => {
  const guPath = path.join(ROOT, 'data/gu.js');
  if (!fs.existsSync(guPath)) return;

  const guData = require(guPath);
  const charData = require(path.join(ROOT, 'data/characters.js'));
  const eventData = require(path.join(ROOT, 'data/events.js'));
  const relData = require(path.join(ROOT, 'data/relations.js'));
  const renzuMeta = require(path.join(ROOT, 'data/renzu-meta.js'));

  const dataset = {
    gu: guData.GU_LIST,
    characters: charData.CHARACTER_LIST,
    events: eventData.EVENT_LIST,
    relations: relData.RELATION_LIST,
    presets: relData.GRAPH_PRESETS,
    renzuMeta: renzuMeta.RENZU_CHAPTERS
  };

  const report = Schema.validateDataset(dataset);
  assert.equal(report.ok, true, `数据集校验失败:\n${report.errors.join('\n')}`);
  assert.ok(report.stats.guCount >= 80, `蛊虫数量应 >= 80，当前 ${report.stats.guCount}`);
  assert.ok(report.stats.characterCount >= 45, `人物数量应 >= 45，当前 ${report.stats.characterCount}`);
  assert.ok(report.stats.eventCount >= 25, `重大事件数量应 >= 25，当前 ${report.stats.eventCount}`);
  assert.ok(report.stats.relationCount >= 70, `关系边数量应 >= 70，当前 ${report.stats.relationCount}`);
  assert.equal(report.stats.renzuChapterCount, 5, '《人祖传》应完整覆盖 5 章');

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

  // 九转尊蛊与全量 98/98 实图典藏校验（每个词条均已绑定真实插画且磁盘文件非空）
  const wisdomGu = prodStore.getEntityDetail('gu', 'wisdom-gu');
  assert.equal(wisdomGu.guKindLabel, '九转尊蛊');

  const hopeGu = prodStore.getEntityDetail('gu', 'hope-gu');
  assert.equal(hopeGu.hasRealImage, true);
  assert.equal(hopeGu.image, '/subpackages/art-mortal/img/hope-gu.jpg');
  for (const item of prodStore.guList) {
    assert.equal(item.hasRealImage, true, `${item.id} 应已绑定真实插画（98/98 全量实图）`);
    const diskPath = path.join(ROOT, item.image.replace(/^\/+/, ''));
    assert.equal(fs.existsSync(diskPath), true, `${item.id} 实图文件应存在: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 0, `${item.id} 实图文件应非空`);
  }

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
