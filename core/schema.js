(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexSchema = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PATHS = {
    time: { id: 'time', name: '宙道', short: '宙', color: '#B8CCE0', glow: 'rgba(184,204,224,0.28)', sigil: 'hourglass', desc: '执掌光阴长河，回溯、加速与时序演化。' },
    space: { id: 'space', name: '宇道', short: '宇', color: '#8C72D8', glow: 'rgba(140,114,216,0.28)', sigil: 'portal', desc: '统御空间尺度，挪移、虚空与窍域拓展。' },
    refinement: { id: 'refinement', name: '炼道', short: '炼', color: '#E0893D', glow: 'rgba(224,137,61,0.30)', sigil: 'crucible', desc: '炼化万蛊之源，以天地为炉、万材为薪。' },
    wisdom: { id: 'wisdom', name: '智道', short: '智', color: '#5BA9D6', glow: 'rgba(91,169,214,0.28)', sigil: 'eye', desc: '念、意、情三元并举，推演天机与布局算计。' },
    strength: { id: 'strength', name: '力道', short: '力', color: '#C46A3B', glow: 'rgba(196,106,59,0.28)', sigil: 'fist', desc: '古拙霸道，以万钧气力碾碎一切虚妄。' },
    blood: { id: 'blood', name: '血道', short: '血', color: '#C9404A', glow: 'rgba(201,64,74,0.30)', sigil: 'drop', desc: '速成凶戾、威能惊世，为正道严令禁绝。' },
    soul: { id: 'soul', name: '魂道', short: '魂', color: '#4CB8A8', glow: 'rgba(76,184,168,0.28)', sigil: 'wisp', desc: '淬炼魂魄、奴役幽冥，涉足生死之境。' },
    human: { id: 'human', name: '人道', short: '人', color: '#E8BE5A', glow: 'rgba(232,190,90,0.30)', sigil: 'crown', desc: '源于《人祖传》，以众生百态破天道桎梏。' },
    heaven: { id: 'heaven', name: '天道', short: '天', color: '#F0DFAA', glow: 'rgba(240,223,170,0.30)', sigil: 'halo', desc: '损有余而补不足，维系五域两天的至高法则。' },
    dream: { id: 'dream', name: '梦道', short: '梦', color: '#B979CC', glow: 'rgba(185,121,204,0.28)', sigil: 'crescent', desc: '大时代兴起的新道，虚实相生、直抵境界。' },
    luck: { id: 'luck', name: '运道', short: '运', color: '#E5C96B', glow: 'rgba(229,201,107,0.28)', sigil: 'wheel', desc: '气运流转、化险为夷，巨阳仙尊创道绝学。' },
    theft: { id: 'theft', name: '盗道', short: '盗', color: '#8398AD', glow: 'rgba(131,152,173,0.28)', sigil: 'key', desc: '鬼手摘星、窃取道痕，天外之魔独门奇道。' },
    sword: { id: 'sword', name: '剑道', short: '剑', color: '#DCE6F0', glow: 'rgba(220,230,240,0.28)', sigil: 'blade', desc: '锋芒绝世、一剑破万法，杀伐冠绝诸道。' },
    enslavement: { id: 'enslavement', name: '奴道', short: '奴', color: '#9D8563', glow: 'rgba(157,133,99,0.28)', sigil: 'chain', desc: '一人成军、御兽统众，最重底蕴与魂魄。' },
    transformation: { id: 'transformation', name: '变化道', short: '变', color: '#78B67A', glow: 'rgba(120,182,122,0.28)', sigil: 'spiral', desc: '囊括万道之形，化兽成禽、包容万象。' },
    rule: { id: 'rule', name: '律道', short: '律', color: '#D1A76C', glow: 'rgba(209,167,108,0.28)', sigil: 'scale', desc: '规矩方圆、虚实增减，天地基础秩序之道。' },
    qi: { id: 'qi', name: '气道', short: '气', color: '#7CC6C9', glow: 'rgba(124,198,201,0.28)', sigil: 'cloud', desc: '太古兴盛之正统，呼吸吐纳、浩瀚绵长。' },
    ice: { id: 'ice', name: '冰雪道', short: '冰', color: '#85D1F0', glow: 'rgba(133,209,240,0.28)', sigil: 'crystal', desc: '极寒霜雪，封冻万物与生机。' },
    wood: { id: 'wood', name: '木道', short: '木', color: '#6FB37D', glow: 'rgba(111,179,125,0.28)', sigil: 'leaf', desc: '生生不息、愈合绵长，元莲仙尊本命大道。' },
    sound: { id: 'sound', name: '音道', short: '音', color: '#D98CA8', glow: 'rgba(217,140,168,0.28)', sigil: 'wave', desc: '声律化兵、歌声撼世，凤九歌以此扬名五域。' },
    formation: { id: 'formation', name: '阵道', short: '阵', color: '#94A3D4', glow: 'rgba(148,163,212,0.28)', sigil: 'hex', desc: '勾连众蛊成大阵，以少胜多、借势天地。' },
    light: { id: 'light', name: '光道', short: '光', color: '#F2DE9B', glow: 'rgba(242,222,155,0.28)', sigil: 'sun', desc: '流光溢彩、炽烈疾速，照破幽暗。' },
    dark: { id: 'dark', name: '暗道', short: '暗', color: '#7C7294', glow: 'rgba(124,114,148,0.28)', sigil: 'eclipse', desc: '隐匿遮蔽、暗影潜行，克制推算与感知。' },
    fire: { id: 'fire', name: '炎道', short: '炎', color: '#E06046', glow: 'rgba(224,96,70,0.28)', sigil: 'flame', desc: '炽炎焚天，攻伐炽烈。' },
    earth: { id: 'earth', name: '土道', short: '土', color: '#B58D5B', glow: 'rgba(181,141,91,0.28)', sigil: 'mountain', desc: '厚德载物、山岳稳固，乐土仙尊主修之道。' },
    painting: { id: 'painting', name: '画道', short: '画', color: '#C49A84', glow: 'rgba(196,154,132,0.28)', sigil: 'brush', desc: '丹青造化、绘境成真，元莲隐秘绝学。' },
    pill: { id: 'pill', name: '丹道', short: '丹', color: '#D4A054', glow: 'rgba(212,160,84,0.28)', sigil: 'orb', desc: '药石成丹，衍生医道与长生之法。' },
    food: { id: 'food', name: '食道', short: '食', color: '#C28D64', glow: 'rgba(194,141,100,0.28)', sigil: 'bowl', desc: '吞噬消化、节粮养蛊，秘传稀缺流派。' },
    phantom: { id: 'phantom', name: '虚道', short: '虚', color: '#97A8B8', glow: 'rgba(151,168,184,0.28)', sigil: 'ring', desc: '化实为虚、免疫攻伐，诡谲难测。' },
    water: { id: 'water', name: '水道', short: '水', color: '#5A9BD4', glow: 'rgba(90,155,212,0.28)', sigil: 'wave', desc: '柔韧绵延、沧溟浩荡，东海大兴之道。' },
    poison: { id: 'poison', name: '毒道', short: '毒', color: '#78A85A', glow: 'rgba(120,168,90,0.28)', sigil: 'drop', desc: '蚀骨销魂、无孔不入。' },
    bone: { id: 'bone', name: '骨道', short: '骨', color: '#D4CCB8', glow: 'rgba(212,204,184,0.28)', sigil: 'crystal', desc: '白骨森森，攻防兼备之古派。' },
    wind: { id: 'wind', name: '风道', short: '风', color: '#7AC4A8', glow: 'rgba(122,196,168,0.28)', sigil: 'spiral', desc: '疾风迅雷、扶摇万里，武庸以此执掌南疆。' }
  };

  const RANKS = {
    1: { rank: 1, label: '一转', tier: 'mortal', tierLabel: '凡蛊', color: '#A39A8B', border: '#575046' },
    2: { rank: 2, label: '二转', tier: 'mortal', tierLabel: '凡蛊', color: '#9BB09D', border: '#4E6352' },
    3: { rank: 3, label: '三转', tier: 'mortal', tierLabel: '凡蛊', color: '#8BB2C9', border: '#476578' },
    4: { rank: 4, label: '四转', tier: 'mortal', tierLabel: '凡蛊', color: '#AE97C9', border: '#64527A' },
    5: { rank: 5, label: '五转', tier: 'mortal', tierLabel: '凡巅', color: '#CFA36A', border: '#87653A' },
    6: { rank: 6, label: '六转', tier: 'immortal', tierLabel: '仙蛊', color: '#D9B66B', border: '#A8823A' },
    7: { rank: 7, label: '七转', tier: 'immortal', tierLabel: '仙蛊', color: '#E3BD6D', border: '#BA8F3E' },
    8: { rank: 8, label: '八转', tier: 'immortal', tierLabel: '仙蛊', color: '#EDCA76', border: '#CC9D42' },
    9: { rank: 9, label: '九转', tier: 'venerable', tierLabel: '尊阶', color: '#F7DF94', border: '#E8BD56' }
  };

  const GU_CATEGORIES = {
    gu: { id: 'gu', name: '蛊虫', short: '蛊虫', color: '#E8D5A8', bg: 'rgba(217,182,107,0.14)', border: 'rgba(217,182,107,0.42)' },
    gu_house: { id: 'gu_house', name: '仙蛊屋', short: '仙蛊屋', color: '#E5B85B', bg: 'rgba(229,184,91,0.16)', border: 'rgba(229,184,91,0.48)' },
    immortal_killer_move: { id: 'immortal_killer_move', name: '仙道杀招', short: '仙道杀招', color: '#C69CF2', bg: 'rgba(180,130,224,0.16)', border: 'rgba(180,130,224,0.48)' },
    refinement_killer_move: { id: 'refinement_killer_move', name: '炼道杀招', short: '炼道杀招', color: '#F0A45D', bg: 'rgba(224,137,61,0.16)', border: 'rgba(224,137,61,0.50)' },
    mortal_killer_move: { id: 'mortal_killer_move', name: '凡道杀招', short: '凡道杀招', color: '#8CC9A4', bg: 'rgba(120,182,122,0.16)', border: 'rgba(120,182,122,0.45)' }
  };

  const ORIGIN_TYPES = {
    natural: { id: 'natural', name: '天地天生', short: '天生', color: '#8ED1B2', bg: 'rgba(142,209,178,0.14)', border: 'rgba(142,209,178,0.42)' },
    recipe: { id: 'recipe', name: '蛊方炼制', short: '蛊方', color: '#F0B66A', bg: 'rgba(240,182,106,0.14)', border: 'rgba(240,182,106,0.42)' },
    hybrid: { id: 'hybrid', name: '天生/可炼', short: '天生/可炼', color: '#9AC8EB', bg: 'rgba(154,200,235,0.14)', border: 'rgba(154,200,235,0.42)' },
    move_compose: { id: 'move_compose', name: '群蛊构筑', short: '杀招构筑', color: '#C69CF2', bg: 'rgba(180,130,224,0.14)', border: 'rgba(180,130,224,0.42)' },
    gu_house_build: { id: 'gu_house_build', name: '仙蛊屋筑造', short: '屋构', color: '#E8C468', bg: 'rgba(232,196,104,0.14)', border: 'rgba(232,196,104,0.45)' },
    legend: { id: 'legend', name: '太古秘传', short: '秘传', color: '#D4A8E0', bg: 'rgba(212,168,224,0.14)', border: 'rgba(212,168,224,0.42)' }
  };

  const REGIONS = {
    southern: { id: 'southern', name: '南疆', color: '#78A87A' },
    northern: { id: 'northern', name: '北原', color: '#D49A5A' },
    central: { id: 'central', name: '中洲', color: '#D9B66B' },
    eastern: { id: 'eastern', name: '东海', color: '#5BA9D6' },
    western: { id: 'western', name: '西漠', color: '#C98C5B' },
    heavenly_court: { id: 'heavenly_court', name: '天庭', color: '#F2DE9B' },
    primordial: { id: 'primordial', name: '人祖时代', color: '#E8BE5A' },
    five_regions: { id: 'five_regions', name: '五域两天', color: '#C2A2E0' }
  };

  const VOLUMES = [
    { id: 'era_primordial', order: 0, name: '太古·尊者纪元', short: '远古纪' },
    { id: 'vol1', order: 1, name: '第一卷：魔性不改', short: '第一卷' },
    { id: 'vol2', order: 2, name: '第二卷：魔子出山', short: '第二卷' },
    { id: 'vol3', order: 3, name: '第三卷：魔头乱世', short: '第三卷' },
    { id: 'vol4', order: 4, name: '第四卷：魔君纵横', short: '第四卷' },
    { id: 'vol5', order: 5, name: '第五卷：魔王雄霸', short: '第五卷' },
    { id: 'vol6', order: 6, name: '第六卷：魔尊永生', short: '第六卷' }
  ];

  const RELATION_TYPES = {
    enemy: { id: 'enemy', name: '死敌博弈', color: '#D44D55', dash: [] },
    rival: { id: 'rival', name: '亦敌亦友', color: '#B482E0', dash: [6, 4] },
    ally: { id: 'ally', name: '盟友合作', color: '#E2BA64', dash: [] },
    kin: { id: 'kin', name: '血亲分身', color: '#E08E45', dash: [] },
    mentor: { id: 'mentor', name: '传承师徒', color: '#5FAFD9', dash: [4, 4] },
    subordinate: { id: 'subordinate', name: '隶属护道', color: '#8F9BA8', dash: [2, 3] }
  };

  const RECIPE_TYPES = {
    multi_gu: {
      id: 'multi_gu',
      name: '多蛊合炼',
      short: '多蛊合炼',
      color: '#E8BE5A',
      bg: 'rgba(232,190,90,0.16)',
      border: 'rgba(232,190,90,0.46)'
    },
    rank_up: {
      id: 'rank_up',
      name: '同系升炼',
      short: '同系升炼',
      color: '#78B67A',
      bg: 'rgba(120,182,122,0.16)',
      border: 'rgba(120,182,122,0.45)'
    },
    special_ritual: {
      id: 'special_ritual',
      name: '绝世秘炼',
      short: '绝世秘炼',
      color: '#C69CF2',
      bg: 'rgba(198,156,242,0.16)',
      border: 'rgba(198,156,242,0.48)'
    }
  };

  const POEM_CATEGORIES = {
    fangyuan: {
      id: 'fangyuan',
      name: '方源心志',
      color: '#E0893D',
      desc: '古月方源五百载魔心独白与求道诗篇'
    },
    venerable_hero: {
      id: 'venerable_hero',
      name: '尊者豪杰',
      color: '#D9B66B',
      desc: '历代九转尊者与五域枭雄绝唱诗号'
    },
    sound_song: {
      id: 'sound_song',
      name: '音道名歌',
      color: '#D98CA8',
      desc: '凤九歌音道名曲与蛊界传世长歌'
    },
    codex_maxim: {
      id: 'codex_maxim',
      name: '蛊界箴谣',
      color: '#8ED1B2',
      desc: '《人祖传》寓言箴言与天地大道铁律'
    }
  };

  function getPathMeta(pathId) {
    return PATHS[pathId] || { id: pathId || 'unknown', name: pathId || '秘道', short: '秘', color: '#B7AA96', glow: 'rgba(183,170,150,0.2)', sigil: 'orb', desc: '蛊界诸道之一。' };
  }

  function getRankMeta(rank) {
    const num = Number(rank);
    return RANKS[num] || { rank: 0, label: String(rank || '未知'), tier: 'mortal', tierLabel: '异阶', color: '#B7AA96', border: '#575046' };
  }

  function getRegionMeta(regionId) {
    return REGIONS[regionId] || { id: regionId || 'five_regions', name: regionId || '五域', color: '#B7AA96' };
  }

  function getVolumeMeta(volumeId) {
    return VOLUMES.find((v) => v.id === volumeId) || { id: volumeId, order: 99, name: volumeId || '未知卷', short: volumeId || '未知' };
  }

  function getCategoryMeta(categoryId) {
    return GU_CATEGORIES[categoryId] || GU_CATEGORIES.gu;
  }

  function getOriginMeta(originType) {
    return ORIGIN_TYPES[originType] || ORIGIN_TYPES.hybrid;
  }

  function getRelationMeta(typeId) {
    return RELATION_TYPES[typeId] || RELATION_TYPES.ally;
  }

  function getRecipeTypeMeta(typeId) {
    return RECIPE_TYPES[typeId] || RECIPE_TYPES.multi_gu;
  }

  function getPoemCategoryMeta(categoryId) {
    return POEM_CATEGORIES[categoryId] || {
      id: categoryId || 'other',
      name: categoryId || '典籍诗篇',
      color: '#B7AA96',
      desc: '蛊界典籍收录诗篇。'
    };
  }

  function validateDataset(dataset) {
    const errors = [];
    const warnings = [];
    const gu = Array.isArray(dataset && dataset.gu) ? dataset.gu : [];
    const characters = Array.isArray(dataset && dataset.characters) ? dataset.characters : [];
    const events = Array.isArray(dataset && dataset.events) ? dataset.events : [];
    const relations = Array.isArray(dataset && dataset.relations) ? dataset.relations : [];
    const presets = Array.isArray(dataset && dataset.presets) ? dataset.presets : [];
    const renzuMeta = Array.isArray(dataset && dataset.renzuMeta) ? dataset.renzuMeta : [];
    const poems = Array.isArray(dataset && dataset.poems) ? dataset.poems : [];
    const recipes = Array.isArray(dataset && dataset.recipes) ? dataset.recipes : [];
    const refinementChains = Array.isArray(dataset && dataset.refinementChains) ? dataset.refinementChains : [];

    const validPoemCatIds = new Set(Object.keys(POEM_CATEGORIES));
    if (Array.isArray(dataset && dataset.poemCategories)) {
      dataset.poemCategories.forEach((cat) => {
        if (cat && cat.id) validPoemCatIds.add(cat.id);
      });
    } else if (dataset && dataset.poemCategories && typeof dataset.poemCategories === 'object') {
      Object.keys(dataset.poemCategories).forEach((k) => validPoemCatIds.add(k));
    }

    const volumeIds = new Set(VOLUMES.map((v) => v.id));

    const guIds = new Set();
    const charIds = new Set();
    const eventIds = new Set();

    gu.forEach((item, idx) => {
      if (!item || !item.id || !item.name) {
        errors.push(`gu[${idx}] 缺少 id 或 name`);
        return;
      }
      if (guIds.has(item.id)) errors.push(`gu 重复 id: ${item.id}`);
      guIds.add(item.id);
      if (!item.category || !GU_CATEGORIES[item.category]) {
        errors.push(`gu[${item.id}] 使用了未登记分类: ${item.category}`);
      }
      if (!item.originType || !ORIGIN_TYPES[item.originType]) {
        errors.push(`gu[${item.id}] 缺少或使用了未登记来源类型: ${item.originType}`);
      }
      if (!item.recipe || !String(item.recipe).trim()) {
        errors.push(`gu[${item.id}] 缺少 recipe`);
      }
      if (!PATHS[item.path]) warnings.push(`gu[${item.id}] 使用了未登记流派: ${item.path}`);
      if (!item.effect) errors.push(`gu[${item.id}] 缺少 effect`);
    });

    characters.forEach((item, idx) => {
      if (!item || !item.id || !item.name) {
        errors.push(`characters[${idx}] 缺少 id 或 name`);
        return;
      }
      if (charIds.has(item.id)) errors.push(`characters 重复 id: ${item.id}`);
      charIds.add(item.id);
      if (!REGIONS[item.region]) warnings.push(`characters[${item.id}] 未知地域: ${item.region}`);
      if (!item.biography) errors.push(`characters[${item.id}] 缺少 biography`);
    });

    events.forEach((item, idx) => {
      if (!item || !item.id || !item.title) {
        errors.push(`events[${idx}] 缺少 id 或 title`);
        return;
      }
      if (eventIds.has(item.id)) errors.push(`events 重复 id: ${item.id}`);
      eventIds.add(item.id);
      if (!item.summary) errors.push(`events[${item.id}] 缺少 summary`);
    });

    // 外键引用闭环校验
    gu.forEach((item) => {
      (item.ownerIds || []).forEach((cid) => {
        if (!charIds.has(cid)) errors.push(`gu[${item.id}] 引用了不存在的 ownerId: ${cid}`);
      });
      (item.eventIds || []).forEach((eid) => {
        if (!eventIds.has(eid)) errors.push(`gu[${item.id}] 引用了不存在的 eventId: ${eid}`);
      });
    });

    characters.forEach((item) => {
      if (item.vitalGuId && !guIds.has(item.vitalGuId)) {
        errors.push(`characters[${item.id}] 引用了不存在的 vitalGuId: ${item.vitalGuId}`);
      }
      (item.signatureGuIds || []).forEach((gid) => {
        if (!guIds.has(gid)) errors.push(`characters[${item.id}] 引用了不存在的 signatureGuId: ${gid}`);
      });
      (item.eventIds || []).forEach((eid) => {
        if (!eventIds.has(eid)) errors.push(`characters[${item.id}] 引用了不存在的 eventId: ${eid}`);
      });
    });

    events.forEach((item) => {
      (item.characterIds || []).forEach((cid) => {
        if (!charIds.has(cid)) errors.push(`events[${item.id}] 引用了不存在的 characterId: ${cid}`);
      });
      (item.guIds || []).forEach((gid) => {
        if (!guIds.has(gid)) errors.push(`events[${item.id}] 引用了不存在的 guId: ${gid}`);
      });
    });

    const relIds = new Set();
    relations.forEach((edge, idx) => {
      if (!edge || !edge.id || !edge.source || !edge.target) {
        errors.push(`relations[${idx}] 缺少 id/source/target`);
        return;
      }
      if (relIds.has(edge.id)) errors.push(`relations 重复 id: ${edge.id}`);
      relIds.add(edge.id);
      if (!charIds.has(edge.source)) errors.push(`relations[${edge.id}] source 不存在: ${edge.source}`);
      if (!charIds.has(edge.target)) errors.push(`relations[${edge.id}] target 不存在: ${edge.target}`);
      if (edge.source === edge.target) errors.push(`relations[${edge.id}] 存在自环: ${edge.source}`);
      if (!RELATION_TYPES[edge.type]) errors.push(`relations[${edge.id}] 未知关系类型: ${edge.type}`);
      (edge.eventIds || []).forEach((eid) => {
        if (!eventIds.has(eid)) errors.push(`relations[${edge.id}] 引用了不存在的 eventId: ${eid}`);
      });
    });

    presets.forEach((preset, idx) => {
      if (!preset || !preset.id || !preset.name) {
        errors.push(`presets[${idx}] 缺少 id 或 name`);
        return;
      }
      (preset.characterIds || []).forEach((cid) => {
        if (!charIds.has(cid)) errors.push(`presets[${preset.id}] 引用了不存在的 characterId: ${cid}`);
      });
    });

    renzuMeta.forEach((chapter, idx) => {
      if (!chapter || !chapter.id || !chapter.title) {
        errors.push(`renzuMeta[${idx}] 缺少 id 或 title`);
        return;
      }
      (chapter.sections || []).forEach((sec, sIdx) => {
        if (!sec.id || !sec.title) errors.push(`renzuMeta[${chapter.id}].sections[${sIdx}] 缺少 id 或 title`);
        (sec.guIds || []).forEach((gid) => {
          if (!guIds.has(gid)) errors.push(`renzu[${sec.id}] 引用了不存在的 guId: ${gid}`);
        });
        (sec.characterIds || []).forEach((cid) => {
          if (!charIds.has(cid)) errors.push(`renzu[${sec.id}] 引用了不存在的 characterId: ${cid}`);
        });
      });
    });

    // 原著诗词校验
    const poemIds = new Set();
    poems.forEach((poem, idx) => {
      if (!poem || !poem.id || !poem.title) {
        errors.push(`poems[${idx}] 缺少 id 或 title`);
        return;
      }
      if (poemIds.has(poem.id)) errors.push(`poems 重复 id: ${poem.id}`);
      poemIds.add(poem.id);
      if (!poem.category || !String(poem.category).trim()) {
        errors.push(`poems[${poem.id}] 缺少 category`);
      } else if (!validPoemCatIds.has(poem.category)) {
        errors.push(`poems[${poem.id}] 使用了未登记诗词分类: ${poem.category}`);
      }
      if (!poem.author || !String(poem.author).trim()) {
        errors.push(`poems[${poem.id}] 缺少 author`);
      }
      if (!Array.isArray(poem.lines) || poem.lines.filter((line) => String(line || '').trim()).length === 0) {
        errors.push(`poems[${poem.id}] 缺少非空 lines 诗句数组`);
      }
      if (poem.volume && !volumeIds.has(poem.volume)) {
        warnings.push(`poems[${poem.id}] 使用了未登记卷目: ${poem.volume}`);
      }
      (poem.characterIds || []).forEach((cid) => {
        if (!charIds.has(cid)) errors.push(`poems[${poem.id}] 引用了不存在的 characterId: ${cid}`);
      });
      (poem.guIds || []).forEach((gid) => {
        if (!guIds.has(gid)) errors.push(`poems[${poem.id}] 引用了不存在的 guId: ${gid}`);
      });
      (poem.eventIds || []).forEach((eid) => {
        if (!eventIds.has(eid)) errors.push(`poems[${poem.id}] 引用了不存在的 eventId: ${eid}`);
      });
    });

    // 升炼脉络首轮校验（收集 chainIds）
    const chainIds = new Set();
    refinementChains.forEach((chain, idx) => {
      if (!chain || !chain.id || !chain.name) {
        errors.push(`refinementChains[${idx}] 缺少 id 或 name`);
        return;
      }
      if (chainIds.has(chain.id)) errors.push(`refinementChains 重复 id: ${chain.id}`);
      chainIds.add(chain.id);
      if (!chain.path || !String(chain.path).trim()) {
        errors.push(`refinementChains[${chain.id}] 缺少 path`);
      } else if (!PATHS[chain.path]) {
        warnings.push(`refinementChains[${chain.id}] 使用了未登记流派: ${chain.path}`);
      }
      if (!Array.isArray(chain.stages) || chain.stages.length === 0) {
        errors.push(`refinementChains[${chain.id}] 缺少非空 stages 数组`);
      }
    });

    // 蛊方校验
    const recipeIds = new Set();
    recipes.forEach((recipe, idx) => {
      if (!recipe || !recipe.id || !recipe.name) {
        errors.push(`recipes[${idx}] 缺少 id 或 name`);
        return;
      }
      if (recipeIds.has(recipe.id)) errors.push(`recipes 重复 id: ${recipe.id}`);
      recipeIds.add(recipe.id);
      if (!recipe.resultGuId || !String(recipe.resultGuId).trim()) {
        errors.push(`recipes[${recipe.id}] 缺少 resultGuId`);
      } else if (!guIds.has(recipe.resultGuId)) {
        errors.push(`recipes[${recipe.id}] 引用了不存在的 resultGuId: ${recipe.resultGuId}`);
      }
      const rankNum = Number(recipe.resultRank);
      if (!Number.isInteger(rankNum) || rankNum < 1 || rankNum > 9) {
        errors.push(`recipes[${recipe.id}] resultRank 非法（需为 1..9 整数）: ${recipe.resultRank}`);
      }
      if (!recipe.path || !String(recipe.path).trim()) {
        errors.push(`recipes[${recipe.id}] 缺少 path`);
      } else if (!PATHS[recipe.path]) {
        warnings.push(`recipes[${recipe.id}] 使用了未登记流派: ${recipe.path}`);
      }
      if (recipe.recipeType && !RECIPE_TYPES[recipe.recipeType]) {
        errors.push(`recipes[${recipe.id}] 使用了未登记蛊方类型: ${recipe.recipeType}`);
      }
      if (!Array.isArray(recipe.mainGu) || recipe.mainGu.length === 0) {
        errors.push(`recipes[${recipe.id}] 缺少非空 mainGu 数组`);
      } else {
        recipe.mainGu.forEach((entry, mIdx) => {
          if (!entry || !entry.name) {
            errors.push(`recipes[${recipe.id}].mainGu[${mIdx}] 缺少 name`);
            return;
          }
          if (entry.guId && !guIds.has(entry.guId)) {
            errors.push(`recipes[${recipe.id}].mainGu[${mIdx}] 引用了不存在的 guId: ${entry.guId}`);
          }
        });
      }
      if (!Array.isArray(recipe.auxGu)) {
        errors.push(`recipes[${recipe.id}] 缺少 auxGu 数组`);
      } else {
        recipe.auxGu.forEach((entry, aIdx) => {
          if (!entry || !entry.name) {
            errors.push(`recipes[${recipe.id}].auxGu[${aIdx}] 缺少 name`);
            return;
          }
          if (entry.guId && !guIds.has(entry.guId)) {
            errors.push(`recipes[${recipe.id}].auxGu[${aIdx}] 引用了不存在的 guId: ${entry.guId}`);
          }
        });
      }
      if (!Array.isArray(recipe.materials)) {
        errors.push(`recipes[${recipe.id}] 缺少 materials 数组`);
      }
      if (recipe.chainId && !chainIds.has(recipe.chainId)) {
        errors.push(`recipes[${recipe.id}] 引用了不存在的 chainId: ${recipe.chainId}`);
      }
      (recipe.characterIds || []).forEach((cid) => {
        if (!charIds.has(cid)) errors.push(`recipes[${recipe.id}] 引用了不存在的 characterId: ${cid}`);
      });
      (recipe.eventIds || []).forEach((eid) => {
        if (!eventIds.has(eid)) errors.push(`recipes[${recipe.id}] 引用了不存在的 eventId: ${eid}`);
      });
    });

    // 升炼脉络次轮校验（stages[].guId 与 stages[].recipeId 引用闭环）
    refinementChains.forEach((chain) => {
      if (!chain || !chain.id || !Array.isArray(chain.stages)) return;
      chain.stages.forEach((stage, sIdx) => {
        if (!stage || !stage.name) {
          errors.push(`refinementChains[${chain.id}].stages[${sIdx}] 缺少 name`);
          return;
        }
        if (stage.guId && !guIds.has(stage.guId)) {
          errors.push(`refinementChains[${chain.id}].stages[${sIdx}] 引用了不存在的 guId: ${stage.guId}`);
        }
        if (stage.recipeId && !recipeIds.has(stage.recipeId)) {
          errors.push(`refinementChains[${chain.id}].stages[${sIdx}] 引用了不存在的 recipeId: ${stage.recipeId}`);
        }
      });
    });

    return {
      ok: errors.length === 0,
      errors,
      warnings,
      stats: {
        guCount: gu.length,
        characterCount: characters.length,
        eventCount: events.length,
        relationCount: relations.length,
        presetCount: presets.length,
        renzuChapterCount: renzuMeta.length,
        renzuSectionCount: renzuMeta.reduce((acc, c) => acc + (c.sections ? c.sections.length : 0), 0),
        poemCount: poems.length,
        recipeCount: recipes.length,
        chainCount: refinementChains.length
      }
    };
  }

  return {
    PATHS,
    RANKS,
    GU_CATEGORIES,
    ORIGIN_TYPES,
    REGIONS,
    VOLUMES,
    RELATION_TYPES,
    RECIPE_TYPES,
    POEM_CATEGORIES,
    getPathMeta,
    getRankMeta,
    getRegionMeta,
    getVolumeMeta,
    getCategoryMeta,
    getOriginMeta,
    getRelationMeta,
    getRecipeTypeMeta,
    getPoemCategoryMeta,
    validateDataset
  };
});
