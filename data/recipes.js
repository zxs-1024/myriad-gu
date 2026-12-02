(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexDataRecipes = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const REFINEMENT_CHAINS = [
    {
      id: 'chain-moon',
      name: '月道分支升炼脉络',
      path: 'light',
      minRank: 1,
      maxRank: 3,
      summary: '古月山寨正统与异道兼修典范：由一转月光蛊起手，经多蛊合炼分化出二转月芒、霜月及三转血月、金月等多元攻伐路线。',
      stages: [
        { rank: 1, guId: 'moonlight-gu', name: '月光蛊', recipeId: 'recipe-moonlight-gu' },
        { rank: 2, guId: 'moonglow-gu', name: '月芒蛊', recipeId: 'recipe-moonglow-gu' },
        { rank: 2, guId: 'frost-moon-gu', name: '霜月蛊', recipeId: 'recipe-frost-moon-gu' },
        { rank: 3, guId: 'blood-moon-gu', name: '血月蛊', recipeId: 'recipe-blood-moon-gu' },
        { rank: 3, guId: 'golden-moon-gu', name: '金月蛊', recipeId: 'recipe-golden-moon-gu' }
      ]
    },
    {
      id: 'chain-liquor',
      name: '酒虫真元提纯升炼脉络',
      path: 'food',
      minRank: 1,
      maxRank: 4,
      summary: '食道经典同系多蛊进阶链：自青茅山一转双酒虫合炼四味酒虫起步，依次升炼三转七香与四转九目酒虫，步步拔高真元成色。',
      stages: [
        { rank: 1, guId: 'liquor-worm', name: '酒虫', recipeId: 'recipe-liquor-worm' },
        { rank: 2, guId: 'four-flavors-liquor-worm', name: '四味酒虫', recipeId: 'recipe-four-flavors-liquor-worm' },
        { rank: 3, guId: 'seven-fragrances-liquor-worm', name: '七香酒虫', recipeId: 'recipe-seven-fragrances-liquor-worm' },
        { rank: 4, guId: 'nine-eye-liquor-worm', name: '九目酒虫', recipeId: 'recipe-nine-eye-liquor-worm' }
      ]
    },
    {
      id: 'chain-strength-body',
      name: '力道兽力升炼脉络',
      path: 'strength',
      minRank: 1,
      maxRank: 6,
      summary: '上古力道自凡入仙之实战谱系：由一转白豕、黑豕筑基融炼二转花豕，经四转全力以赴与五转力量蛊，终登六转力气、拔山仙阶。',
      stages: [
        { rank: 1, guId: 'white-boar-gu', name: '白豕蛊', recipeId: 'recipe-white-boar-gu' },
        { rank: 2, guId: 'spotted-boar-gu', name: '花豕蛊', recipeId: 'recipe-spotted-boar-gu' },
        { rank: 4, guId: 'all-out-effort-gu', name: '全力以赴蛊', recipeId: 'recipe-all-out-effort-gu' },
        { rank: 5, guId: 'strength-gu', name: '力量蛊', recipeId: 'recipe-strength-gu' },
        { rank: 6, guId: 'strength-qi-gu', name: '力气蛊', recipeId: 'recipe-strength-qi-gu' },
        { rank: 6, guId: 'pulling-mountain-gu', name: '拔山蛊', recipeId: 'recipe-pulling-mountain-gu' }
      ]
    },
    {
      id: 'chain-lotus',
      name: '天元宝莲尊阶升炼脉络',
      path: 'wood',
      minRank: 3,
      maxRank: 9,
      summary: '元莲仙尊开创、炼天魔尊终极圆满的跨凡入尊续航神脉：由三转凡莲历经五转宝王、六转宝帝、七至八转淬炼，直登九转天元宝皇莲。',
      stages: [
        { rank: 3, guId: 'heavenly-essence-treasure-lotus', name: '天元宝莲', recipeId: 'recipe-heavenly-lotus-r3' },
        { rank: 5, guId: 'heavenly-essence-treasure-monarch-lotus', name: '天元宝王莲', recipeId: 'recipe-heavenly-lotus-r5' },
        { rank: 6, guId: 'heavenly-essence-treasure-emperor-lotus', name: '天元宝帝莲', recipeId: 'recipe-heavenly-lotus-r6' },
        { rank: 7, guId: 'heavenly-essence-treasure-imperial-lotus', name: '天元宝皇莲（七至八转）', recipeId: 'recipe-heavenly-lotus-r7' },
        { rank: 9, guId: 'heavenly-essence-treasure-imperial-lotus', name: '天元宝皇莲（九转）', recipeId: 'recipe-heavenly-lotus-r9' }
      ]
    },
    {
      id: 'chain-space-travel',
      name: '宇道跨洲与辟窍合炼脉络',
      path: 'space',
      minRank: 5,
      maxRank: 6,
      summary: '打破五域界壁与空窍定数的宇道奇方：从五转成对星门蛊跨洲通商，直抵六转第二空窍蛊与三王福地绝境合炼的六转定仙游。',
      stages: [
        { rank: 5, guId: 'stargate-gu', name: '星门蛊', recipeId: 'recipe-stargate-gu' },
        { rank: 6, guId: 'second-aperture-gu', name: '第二空窍蛊', recipeId: 'recipe-second-aperture-gu' },
        { rank: 6, guId: 'fixed-immortal-travel', name: '定仙游', recipeId: 'recipe-fixed-immortal-travel-r6' }
      ]
    },
    {
      id: 'chain-luck-fortune',
      name: '巨阳运道·狗屎运至鸿运齐天脉络',
      path: 'luck',
      minRank: 6,
      maxRank: 8,
      summary: '巨阳仙尊己运与众生运双脉巅峰：由六转狗屎运蛊奠定己运根基，上攀八转众生运鸿运齐天蛊，终以众运仙蛊构筑八转仙蛊屋炼运鼎。',
      stages: [
        { rank: 6, guId: 'dog-shit-luck-gu', name: '狗屎运蛊（六转）', recipeId: 'recipe-dog-shit-luck-r6' },
        { rank: 8, guId: 'fortune-rivalling-heaven-gu', name: '鸿运齐天蛊', recipeId: 'recipe-fortune-rivalling-heaven-gu' },
        { rank: 8, guId: 'cooking-luck-pot', name: '炼运鼎', recipeId: 'recipe-cooking-luck-pot' }
      ]
    },
    {
      id: 'chain-time-cicada',
      name: '红莲宙道·春秋蝉升炼脉络',
      path: 'time',
      minRank: 6,
      maxRank: 7,
      summary: '红莲魔尊逆流光阴长河的本命脉络：方源前世血魔强炼六转春秋蝉重启人生，今生借红莲真传与炼道底蕴将其升炼至七转并祛除天意隐患。',
      stages: [
        { rank: 6, guId: 'spring-autumn-cicada', name: '春秋蝉（六转）', recipeId: 'recipe-spring-autumn-cicada-r6' },
        { rank: 7, guId: 'spring-autumn-cicada', name: '春秋蝉（七转）', recipeId: 'recipe-spring-autumn-cicada-r7' }
      ]
    },
    {
      id: 'chain-human-apex',
      name: '天人破境与九转尊阶秘炼脉络',
      path: 'human',
      minRank: 5,
      maxRank: 9,
      summary: '横跨凡巅破境与九转尊阶的绝世秘炼谱系：自五转紫晶舍利凝珠叩关，直抵十绝体九转至尊仙胎、天庭九转宿命修复与东海炼海九转升炼蛊。',
      stages: [
        { rank: 5, guId: 'purple-crystal-relic-gu', name: '紫晶舍利蛊', recipeId: 'recipe-purple-crystal-relic-gu' },
        { rank: 9, guId: 'sovereign-immortal-fetus-gu', name: '至尊仙胎蛊', recipeId: 'recipe-sovereign-immortal-fetus-gu' },
        { rank: 9, guId: 'fate-gu', name: '宿命蛊（修复）', recipeId: 'recipe-fate-gu-repair' },
        { rank: 9, guId: 'advance-refinement-gu', name: '升炼蛊', recipeId: 'recipe-advance-refinement-gu' }
      ]
    }
  ];

  const RECIPE_LIST = [
    // ==================== 一转（Rank 1） ====================
    {
      id: 'recipe-moonlight-gu',
      name: '月光蛊 · 古月山寨量产合炼方',
      resultGuId: 'moonlight-gu',
      resultName: '月光蛊',
      resultRank: 1,
      path: 'light',
      chainId: 'chain-moon',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: '', name: '微月幼蛊', rank: 1, count: 1, note: '栖于月兰花海的初生光道幼坯' },
        { guId: '', name: '小光蛊', rank: 1, count: 1, note: '汇聚清冷光辉的同阶主辅蛊' }
      ],
      auxGu: [
        { guId: '', name: '凝刃虫', rank: 1, count: 1, note: '定型弯月光刃弧度' }
      ],
      materials: ['月兰花瓣三十片', '清泉朝露', '青铜元石碎粉'],
      method: '南疆古月族正统凡炼法 · 温养合炼',
      difficulty: '容易（古月山寨开窍弟子标配基础方，成率极高）',
      loreNote: '古月一族世代相传的一转招牌本命蛊方，借月兰花海灵韵批量合炼，既是方源与方正踏入蛊师之路的起点，也是整个月道升炼链的根基。',
      eventIds: ['ev-fangyuan-rebirth', 'ev-qingmao-wolf-tide'],
      characterIds: ['fang-yuan', 'fang-zheng', 'first-gen-gu-yue']
    },
    {
      id: 'recipe-liquor-worm',
      name: '酒虫 · 醇酿诱炼食道方',
      resultGuId: 'liquor-worm',
      resultName: '酒虫',
      resultRank: 1,
      path: 'food',
      chainId: 'chain-liquor',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: '', name: '白蚕幼蛊', rank: 1, count: 1, note: '纯净食道幼虫本体' }
      ],
      auxGu: [
        { guId: '', name: '酿香虫', rank: 1, count: 2, note: '引酒气入体、赋予提纯真元之效' }
      ],
      materials: ['百年绿竹美酒', '陈年酒曲', '灵泉甘露'],
      method: '酒坛封酿法 · 慢火醉炼',
      difficulty: '中等（需精准控制酒气烈度，稍过则醉死幼蛊）',
      loreNote: '除酒窖偶有野生外，食道蛊师常借百年佳酿与酿香虫合炼酒虫；方源重生青茅山后精准截胡酒虫，凭其提炼真元之能一举破除丙等资质桎梏。',
      eventIds: ['ev-fangyuan-rebirth'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-white-boar-gu',
      name: '白豕蛊 · 兽力筑基合炼方',
      resultGuId: 'white-boar-gu',
      resultName: '白豕蛊',
      resultRank: 1,
      path: 'strength',
      chainId: 'chain-strength-body',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: '', name: '野豚力坯蛊', rank: 1, count: 1, note: '力道兽类基础幼蛊' }
      ],
      auxGu: [
        { guId: '', name: '白牙虫', rank: 1, count: 1, note: '强化野猪冲撞爆发之劲' },
        { guId: '', name: '厚皮蛊', rank: 1, count: 1, note: '兼顾肉身筋膜韧性' }
      ],
      materials: ['成年白豕精肉', '山林野猪脊髓', '赤根补气草'],
      method: '南疆平民力道粗炼法 · 血肉滋养',
      difficulty: '容易（材料廉价易得，最适合散修前期肉身筑基）',
      loreNote: '南疆坊市极为实惠的一转力道凡蛊，常与黑豕蛊成对温养以永久增添一猪之力，亦可作为二转花豕蛊与跨道名蛊白玉蛊的关键主蛊。',
      eventIds: ['ev-fangyuan-rebirth'],
      characterIds: ['fang-yuan']
    },

    // ==================== 二转（Rank 2） ====================
    {
      id: 'recipe-moonglow-gu',
      name: '月芒蛊 · 月道正统升炼方',
      resultGuId: 'moonglow-gu',
      resultName: '月芒蛊',
      resultRank: 2,
      path: 'light',
      chainId: 'chain-moon',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'moonlight-gu', name: '月光蛊', rank: 1, count: 1, note: '一转月道本源主蛊' }
      ],
      auxGu: [
        { guId: '', name: '小光蛊', rank: 1, count: 2, note: '叠加双倍光道锋芒以破阶升转' }
      ],
      materials: ['月兰花精', '凝光晨露', '精磨细银砂'],
      method: '古月族正统升炼法 · 双光融月',
      difficulty: '普通（古月二转家老最熟悉的升炼方，成率约七成）',
      loreNote: '一转月光蛊最主流的二转正统晋阶方，成蛊后月刃射程与斩切锐度双双跃升，更是后续合炼三转血月蛊、金月蛊的必经中继节点。',
      eventIds: ['ev-fangyuan-rebirth', 'ev-qingmao-wolf-tide'],
      characterIds: ['fang-yuan', 'fang-zheng']
    },
    {
      id: 'recipe-frost-moon-gu',
      name: '霜月蛊 · 月冰跨道合炼方',
      resultGuId: 'frost-moon-gu',
      resultName: '霜月蛊',
      resultRank: 2,
      path: 'ice',
      chainId: 'chain-moon',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'moonlight-gu', name: '月光蛊', rank: 1, count: 1, note: '保留弯月远程斩击形态' },
        { guId: '', name: '寒霜蛊', rank: 1, count: 1, note: '注入冰雪寒气与迟滞道痕' }
      ],
      auxGu: [
        { guId: '', name: '冰棱虫', rank: 1, count: 1, note: '稳定月刃边缘凝霜结晶' }
      ],
      materials: ['霜凝草汁', '寒泉碎冰晶', '霜月兰花瓣'],
      method: '寒雾凝炼法 · 冰光相济',
      difficulty: '中等（光道与冰雪道微有排斥，须以霜凝草调和）',
      loreNote: '古月山寨秘藏月道异脉分支之一，将一转月光蛊与冰雪道凡蛊合炼为二转霜月蛊，月刃过处寒霜封创、迟滞强敌气血。',
      eventIds: ['ev-qingmao-wolf-tide'],
      characterIds: ['first-gen-gu-yue']
    },
    {
      id: 'recipe-four-flavors-liquor-worm',
      name: '四味酒虫 · 双酒虫合炼升转方',
      resultGuId: 'four-flavors-liquor-worm',
      resultName: '四味酒虫',
      resultRank: 2,
      path: 'food',
      chainId: 'chain-liquor',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'liquor-worm', name: '酒虫', rank: 1, count: 2, note: '两只一转酒虫首尾相融，缺一不可' }
      ],
      auxGu: [
        { guId: '', name: '百味调和虫', rank: 1, count: 1, note: '平衡辣苦酸甜四重酒性不致爆裂' }
      ],
      materials: ['烈火辣酒', '青藤苦酒', '山果酸酒', '百花甜酒'],
      method: '四味轮浸法 · 同系双蛊并炼',
      difficulty: '偏难（需寻得第二只稀缺酒虫，且四味投酒顺序分毫不差）',
      loreNote: '方源青茅山二转时期的关键合炼壮举：以两只一转酒虫依次融入辣、苦、酸、甜四味佳酿炼就二转四味酒虫，将赤铁真元强提一个小境界。',
      eventIds: ['ev-fangyuan-rebirth', 'ev-qingmao-wolf-tide'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-spotted-boar-gu',
      name: '花豕蛊 · 黑白双豕交融合炼方',
      resultGuId: 'spotted-boar-gu',
      resultName: '花豕蛊',
      resultRank: 2,
      path: 'strength',
      chainId: 'chain-strength-body',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'white-boar-gu', name: '白豕蛊', rank: 1, count: 1, note: '提供爆发力道底蕴' },
        { guId: 'black-boar-gu', name: '黑豕蛊', rank: 1, count: 1, note: '赋予皮糙肉厚与耐力韧性' }
      ],
      auxGu: [
        { guId: '', name: '韧筋虫', rank: 1, count: 1, note: '延长兽力持续呼吸时间' }
      ],
      materials: ['花斑巨豕筋骨', '黑铁草汁', '青茅山灵土'],
      method: '阴阳兽力并炼法 · 温火淬合',
      difficulty: '普通（双豕同源相合顺畅，力道蛊师常用二转过渡方）',
      loreNote: '融合一转白豕蛊与黑豕蛊之长而成二转花豕蛊，催动一次便可维持十息浑厚野猪巨力，承接青茅山早期筑基与后续商量山上古力道脉络。',
      eventIds: ['ev-fangyuan-rebirth', 'ev-qingmao-wolf-tide'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-white-jade-gu',
      name: '白玉蛊 · 豕玉跨道多蛊合炼方',
      resultGuId: 'white-jade-gu',
      resultName: '白玉蛊',
      resultRank: 2,
      path: 'earth',
      chainId: '',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'white-boar-gu', name: '白豕蛊', rank: 1, count: 1, note: '以刚猛兽力淬炼白玉致密抗击度' },
        { guId: 'jade-skin-gu', name: '玉皮蛊', rank: 2, count: 1, note: '奠定温润白玉护体本体' }
      ],
      auxGu: [
        { guId: '', name: '凝石蛊', rank: 1, count: 1, note: '粘合力土双道防甲裂纹' }
      ],
      materials: ['羊脂白玉石髓', '细磨白玉粉浆', '赤铁真元引'],
      method: '力土跨道融炼法 · 玉浆封坯',
      difficulty: '偏难（跨力、土两道合炼，极考验真元输出平稳度）',
      loreNote: '青茅山篇极具代表性的跨道多蛊合炼名方：方源果断以白豕蛊配玉皮蛊合炼出二转白玉蛊，护体玉光足以硬扛石猴扑杀与月刃斩击，亦为三转天蓬蛊前身。',
      eventIds: ['ev-qingmao-wolf-tide'],
      characterIds: ['fang-yuan']
    },

    // ==================== 三转（Rank 3） ====================
    {
      id: 'recipe-blood-moon-gu',
      name: '血月蛊 · 月血双道多蛊合炼方',
      resultGuId: 'blood-moon-gu',
      resultName: '血月蛊',
      resultRank: 3,
      path: 'blood',
      chainId: 'chain-moon',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'moonglow-gu', name: '月芒蛊', rank: 2, count: 1, note: '承接二转月刃锋芒结构' },
        { guId: 'blood-qi-gu', name: '血气蛊', rank: 2, count: 1, note: '注入凶戾血煞与止愈流血特性' }
      ],
      auxGu: [
        { guId: '', name: '血丝蛊', rank: 2, count: 1, note: '勾连月光与血气避免炸炉' }
      ],
      materials: ['月兰花瓣二十片', '山魈王鲜活心脏', '滚烫异兽精血'],
      method: '血炼法雏形 · 以血融光',
      difficulty: '偏难（月光清冷而血气暴烈，须以山魈王心镇压排斥）',
      loreNote: '青茅山狼潮决战前夕方源亲手合炼的三转主力本命蛊：既具脸盆大血红月刃的恐怖杀伤与破防流血特效，又仅以寻常鲜血为食，性价比冠绝同转。',
      eventIds: ['ev-qingmao-wolf-tide', 'ev-qingmao-destruction'],
      characterIds: ['fang-yuan', 'first-gen-gu-yue']
    },
    {
      id: 'recipe-golden-moon-gu',
      name: '金月蛊 · 正统月芒淬金升炼方',
      resultGuId: 'golden-moon-gu',
      resultName: '金月蛊',
      resultRank: 3,
      path: 'light',
      chainId: 'chain-moon',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'moonglow-gu', name: '月芒蛊', rank: 2, count: 1, note: '二转月道正统核心主坯' }
      ],
      auxGu: [
        { guId: '', name: '锐金蛊', rank: 2, count: 1, note: '赋予破甲穿坚的炽烈金锋' },
        { guId: '', name: '聚光蛊', rank: 2, count: 1, note: '凝实黄金月刃威能不散' }
      ],
      materials: ['百炼赤金精砂', '金瓣月兰', '雪银真元灵液'],
      method: '古月族长老正统淬炼法 · 烈火融金',
      difficulty: '中等（耗费精金较昂贵，需三转雪银真元稳控炉温）',
      loreNote: '与血月、霜月分庭抗礼的古月山寨正统三转月道巅峰分支，黄金月刃破甲锐度惊人，是家族长老与甲等苗子梦寐以求的攻伐重器。',
      eventIds: ['ev-qingmao-wolf-tide'],
      characterIds: ['first-gen-gu-yue', 'fang-zheng']
    },
    {
      id: 'recipe-seven-fragrances-liquor-worm',
      name: '七香酒虫 · 四味进阶三转升炼方',
      resultGuId: 'seven-fragrances-liquor-worm',
      resultName: '七香酒虫',
      resultRank: 3,
      path: 'food',
      chainId: 'chain-liquor',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'four-flavors-liquor-worm', name: '四味酒虫', rank: 2, count: 1, note: '二转四味真元提纯母坯' }
      ],
      auxGu: [
        { guId: '', name: '香草灵蛊', rank: 2, count: 2, note: '锁住七重名酒灵韵香气' },
        { guId: '', name: '酒酿蛊', rank: 2, count: 1, note: '倍增酒虫空窍淬元效率' }
      ],
      materials: ['七种南疆奇香名酒', '百花灵蜜', '玉酿酒曲'],
      method: '七香蒸酿法 · 层层叠香',
      difficulty: '偏难（七种奇香名酒须按君臣佐使依次渗入，忌香气相冲）',
      loreNote: '酒虫升炼链承上启下的三转核心节点，可将三转雪银真元提炼一个小境界，极大提升三转蛊师在商量山演武与野外鏖战中的续航底蕴。',
      eventIds: ['ev-shang-clan-city'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-heavenly-lotus-r3',
      name: '天元宝莲 · 枯竭元泉奇炼方',
      resultGuId: 'heavenly-essence-treasure-lotus',
      resultName: '天元宝莲',
      resultRank: 3,
      path: 'wood',
      chainId: 'chain-lotus',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: '', name: '木灵玉莲蛊', rank: 2, count: 1, note: '承载元气生生不息的木道莲胎' }
      ],
      auxGu: [
        { guId: '', name: '聚元蛊', rank: 2, count: 2, note: '鲸吞整口天然元泉灵气' },
        { guId: '', name: '清露蛊', rank: 2, count: 1, note: '化气为露凝结蓝白宝莲瓣' }
      ],
      materials: ['整口丰沛天然元泉之本源', '百年莲心玉髓', '三千块上等元石'],
      method: '元莲秘传汲泉法 · 泉枯莲生',
      difficulty: '极难（代价惨重，必须献祭整口天然元泉方能孕育一朵）',
      loreNote: '元莲仙尊开创的跨凡入尊续航神脉起点：方源于花酒行者青茅山地下秘洞截得此莲，从此随身自带“移动元泉”，彻底摆脱元石与低资质束缚。',
      eventIds: ['ev-qingmao-wolf-tide', 'ev-shang-clan-city'],
      characterIds: ['genesis-lotus', 'fang-yuan']
    },

    // ==================== 四转（Rank 4） ====================
    {
      id: 'recipe-nine-eye-liquor-worm',
      name: '九目酒虫 · 七香登阶四转升炼方',
      resultGuId: 'nine-eye-liquor-worm',
      resultName: '九目酒虫',
      resultRank: 4,
      path: 'food',
      chainId: 'chain-liquor',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'seven-fragrances-liquor-worm', name: '七香酒虫', rank: 3, count: 1, note: '三转酒虫进阶母体' }
      ],
      auxGu: [
        { guId: '', name: '醉眼蛊', rank: 3, count: 3, note: '化生体侧九枚琥珀酒眼以蓄醇气' },
        { guId: '', name: '食气蛊', rank: 3, count: 1, note: '催化四转黄金真元凝缩' }
      ],
      materials: ['九酿陈年灵酒', '酒眼石精', '琥珀灵酿髓'],
      method: '九重窖藏温炼法 · 黄金淬元',
      difficulty: '困难（四转食道稀缺古方，九目同步开启之际极易炸毁前坯）',
      loreNote: '酒虫升炼脉络中极为罕见的四转高阶形态，专克四转黄金真元消耗过巨之痛点，在南疆商量山等高阶坊市往往有价无市。',
      eventIds: ['ev-shang-clan-city'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-all-out-effort-gu',
      name: '全力以赴蛊 · 上古兽影合炼方',
      resultGuId: 'all-out-effort-gu',
      resultName: '全力以赴蛊',
      resultRank: 4,
      path: 'strength',
      chainId: 'chain-strength-body',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'spotted-boar-gu', name: '花豕蛊', rank: 2, count: 1, note: '承接早期兽力筑基道韵' },
        { guId: '', name: '兽影力蛊', rank: 3, count: 2, note: '具现化猛兽虚影核心胚体' }
      ],
      auxGu: [
        { guId: 'iron-bone-gu', name: '铁骨蛊', rank: 3, count: 1, note: '稳固四转狂暴力道反震负荷' },
        { guId: '', name: '横冲直撞蛊', rank: 3, count: 1, note: '放大兽影扑杀冲击势能' }
      ],
      materials: ['四转异兽精魄', '赤铜兽骨髓', '百年狂力草'],
      method: '上古力道百兽熔炉法 · 聚影凝壳',
      difficulty: '困难（上古力道早已式微，此方近乎绝传，成率不足三成）',
      loreNote: '商量山演武台令“小兽王”方源横扫群雄的四转核心王牌，能将体内积攒的诸般兽力虚影尽数具现轰杀，乃上古力道凡阶中流砥柱。',
      eventIds: ['ev-shang-clan-city', 'ev-three-kings-inheritance'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-blood-skull-gu',
      name: '血颅蛊 · 血亲祭炼四转魔方',
      resultGuId: 'blood-skull-gu',
      resultName: '血颅蛊',
      resultRank: 4,
      path: 'blood',
      chainId: '',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: 'blood-moon-gu', name: '血月蛊', rank: 3, count: 1, note: '引动同脉血道凶煞威势' },
        { guId: '', name: '阴煞骷髅蛊', rank: 3, count: 1, note: '提供水晶颅骨容器雏形' }
      ],
      auxGu: [
        { guId: 'blood-qi-gu', name: '血气蛊', rank: 2, count: 2, note: '沸腾血湖煞气、萃炼血脉精华' }
      ],
      materials: ['同族血亲鲜血', '万年阴玉骷髅坯', '青茅山血湖煞水'],
      method: '血魔献祭秘炼法 · 屠亲饲颅',
      difficulty: '极难（惨绝人寰、遭正道严厉剿杀，极易引动同源血煞反噬）',
      loreNote: '古月一代筹谋千年的血道魔方：须以同源血亲鲜血祭炼方可发挥提资奇效；青茅山覆灭之际方源截得此蛊屠族抬资，一举由丙等跃升甲等！',
      eventIds: ['ev-qingmao-wolf-tide', 'ev-qingmao-destruction'],
      characterIds: ['first-gen-gu-yue', 'fang-yuan']
    },
    {
      id: 'recipe-bone-flesh-unity-gu',
      name: '骨肉团圆蛊 · 灰骨阴阳双镯合炼方',
      resultGuId: 'bone-flesh-unity-gu',
      resultName: '骨肉团圆蛊',
      resultRank: 4,
      path: 'bone',
      chainId: '',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'iron-bone-gu', name: '铁骨蛊', rank: 3, count: 1, note: '奠定骨镯坚不可摧之胎基' },
        { guId: '', name: '阴阳骨镯坯蛊', rank: 3, count: 2, note: '一黑一白双镯对生胚体' }
      ],
      auxGu: [
        { guId: '', name: '血肉相融蛊', rank: 3, count: 1, note: '构筑两位蛊师互传真元之桥梁' }
      ],
      materials: ['双修绑定者心头精血', '万年白骨玉髓', '黑白阴阳温玉'],
      method: '白骨山灰骨秘传法 · 血骨交融',
      difficulty: '困难（必须两心相契或互以秘血立誓，稍有异心即双镯齐碎）',
      loreNote: '灰骨学者白骨山正统秘传四转骨道至宝，方源与白凝冰借此阴阳骨镯互哺真元修为突飞猛进，亦成为二人商量山至三王传承危险羁绊的象征。',
      eventIds: ['ev-shang-clan-city'],
      characterIds: ['fang-yuan', 'bai-ningbing']
    },

    // ==================== 五转（Rank 5） ====================
    {
      id: 'recipe-heavenly-lotus-r5',
      name: '天元宝王莲 · 元莲凡巅五转升炼方',
      resultGuId: 'heavenly-essence-treasure-monarch-lotus',
      resultName: '天元宝王莲',
      resultRank: 5,
      path: 'wood',
      chainId: 'chain-lotus',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'heavenly-essence-treasure-lotus', name: '天元宝莲', rank: 3, count: 1, note: '经四转天元宝君莲逐阶升炼为基' }
      ],
      auxGu: [
        { guId: '', name: '吞元莲心蛊', rank: 4, count: 1, note: '开辟直接吐纳外界游离天地元气之妙' },
        { guId: '', name: '木髓生机蛊', rank: 4, count: 1, note: '稳固五瓣碧蓝鎏金莲身' }
      ],
      materials: ['三口大型天然元泉精魄', '五转千年碧莲根', '十万块上等元石'],
      method: '元莲秘传吐纳升炼法 · 万石聚莲',
      difficulty: '极难（元石与元泉耗费惊人，非五转巅峰底蕴难承其重）',
      loreNote: '元莲续航脉络的凡间绝巅形态：不再局限于空窍内产元，而是能直接汲取外界天地元气疾速补充五转紫晶真元，系升炼六转宝帝莲的必经踏板。',
      eventIds: ['ev-three-kings-inheritance', 'ev-northern-plains-imperial-court'],
      characterIds: ['genesis-lotus', 'fang-yuan']
    },
    {
      id: 'recipe-stargate-gu',
      name: '星门蛊 · 跨洲双门多蛊合炼方',
      resultGuId: 'stargate-gu',
      resultName: '星门蛊',
      resultRank: 5,
      path: 'space',
      chainId: 'chain-space-travel',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'starlight-firefly-gu', name: '星萤蛊', rank: 3, count: 100, note: '百只星萤群聚构筑跨界星辉门扉' }
      ],
      auxGu: [
        { guId: 'spirit-light-gu', name: '灵光蛊', rank: 4, count: 1, note: '牵引星辉精准锁定两地空间坐标' },
        { guId: '', name: '空间锚定蛊', rank: 4, count: 2, note: '一主一从成双成对维系门户稳固' }
      ],
      materials: ['虚空界石', '天外星辰铁精', '北原星湖玄水'],
      method: '星宇成双并炼法 · 隔空共鸣',
      difficulty: '困难（必须一炉双成、主从同频，毁其一则另一扇星门同步废弛）',
      loreNote: '方源入主狐仙福地后的核心物流神方：耗海量星萤蛊点燃蓝光星门，令凡人之躯亦可跨越五域界壁畅通中洲狐仙福地与北原琅琊福地。',
      eventIds: ['ev-hu-immortal-blessed-land', 'ev-northern-plains-imperial-court'],
      characterIds: ['fang-yuan', 'lang-ya-land-spirit']
    },
    {
      id: 'recipe-strength-gu',
      name: '力量蛊 · 五转上古力道合炼方',
      resultGuId: 'strength-gu',
      resultName: '力量蛊',
      resultRank: 5,
      path: 'strength',
      chainId: 'chain-strength-body',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'all-out-effort-gu', name: '全力以赴蛊', rank: 4, count: 1, note: '凝聚百兽奔腾之势' },
        { guId: 'bitter-strength-gu', name: '苦力蛊', rank: 4, count: 1, note: '化伤势与绝境为沛然巨力' }
      ],
      auxGu: [
        { guId: 'iron-bone-gu', name: '铁骨蛊', rank: 3, count: 1, note: '铸牢古铜厚壳甲身承载万钧道痕' }
      ],
      materials: ['万兽力道道痕石', '荒兽龙象筋脉', '重钧玄铜精'],
      method: '力道重锤百锻法 · 刚猛归源',
      difficulty: '困难（两只四转稀缺上古力蛊并炼，需强横体魄硬抗炉火反震）',
      loreNote: '呼应《人祖传》力量本源之五转凡巅力蛊方：融汇全力以赴与苦力两大上古凶蛊，既撑起「六臂天尸王」凡道巅峰，亦是叩开六转力气、拔山仙门的总纲。',
      eventIds: ['ev-renzu-birth', 'ev-northern-plains-imperial-court'],
      characterIds: ['ren-zu', 'great-strength-true-martial', 'fang-yuan']
    },
    {
      id: 'recipe-purple-crystal-relic-gu',
      name: '紫晶舍利蛊 · 舍利五阶秘凝方',
      resultGuId: 'purple-crystal-relic-gu',
      resultName: '紫晶舍利蛊',
      resultRank: 5,
      path: 'human',
      chainId: 'chain-human-apex',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: 'relic-gu', name: '舍利蛊（黄金舍利）', rank: 4, count: 2, note: '两枚四转黄金舍利融萃破境愿力' }
      ],
      auxGu: [
        { guId: 'green-copper-relic-gu', name: '青铜舍利蛊', rank: 1, count: 1, note: '自青铜至紫晶引动完整五阶舍利共鸣' },
        { guId: 'faith-gu', name: '信念蛊', rank: 5, count: 1, note: '镇守凡巅冲关时躁动人道灵韵' }
      ],
      materials: ['紫晶灵脉心核', '太古人族祭坛灵砂', '五转紫晶真元髓'],
      method: '人道凝珠秘炼法 · 聚愿化晶',
      difficulty: '极难（舍利蛊本以古战场与灵脉天生为主，人工合炼成率不足半成）',
      loreNote: '完整呈现青铜→赤铁→白银→黄金→紫晶五阶舍利蛊体系的凡巅秘凝残方：一珠无副作用直推五转一个小境界，乃冲击六转升仙前的无价硬通货。',
      eventIds: ['ev-shang-clan-city', 'ev-three-kings-inheritance'],
      characterIds: ['fang-yuan', 'shang-xinci']
    },

    // ==================== 六转（Rank 6） ====================
    {
      id: 'recipe-fixed-immortal-travel-r6',
      name: '定仙游 · 三王福地绝境合炼仙蛊方',
      resultGuId: 'fixed-immortal-travel',
      resultName: '定仙游',
      resultRank: 6,
      path: 'space',
      chainId: 'chain-space-travel',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'divine-travel-gu', name: '神游蛊', rank: 6, count: 1, note: '《人祖传》核心母蛊，赋无视禁制跨界游历之能' }
      ],
      auxGu: [
        { guId: 'azure-sky-gu', name: '碧空蛊', rank: 5, count: 1, note: '呼应太古青天碧空玉竹，定方位空间不迷失' },
        { guId: 'spirit-light-gu', name: '灵光蛊', rank: 4, count: 1, note: '汇聚牵引太古光辉化为翠绿蝶翼星斑' },
        { guId: 'hundred-battles-gu', name: '百战百胜蛊', rank: 5, count: 1, note: '绝境稳固凡炼仙成率，力挽炸炉危机' }
      ],
      materials: ['太古光辉碎片', '光阴长河之水', '碧空青晶', '三王福地海量天地二气'],
      method: '人族隔绝法 · 三王福地绝境临阵改炼',
      difficulty: '极难（以凡躯强炼六转唯一仙蛊，分秒差池即粉身碎骨）',
      loreNote: '《蛊真人》公认封神名场面！方源于三王传承群敌环伺的死局中，灵机一动援引《人祖传》典故弃第二空窍而改炼六转定仙游，一步横跨南疆直夺中洲狐仙福地。',
      eventIds: ['ev-three-kings-inheritance', 'ev-hu-immortal-blessed-land'],
      characterIds: ['fang-yuan', 'bai-ningbing', 'tie-ruonan']
    },
    {
      id: 'recipe-second-aperture-gu',
      name: '第二空窍蛊 · 六转双窍开辟仙蛊方',
      resultGuId: 'second-aperture-gu',
      resultName: '第二空窍蛊',
      resultRank: 6,
      path: 'space',
      chainId: 'chain-space-travel',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'divine-travel-gu', name: '神游蛊', rank: 6, count: 1, note: '借宇道挪移伟力于体内开辟独立新窍' }
      ],
      auxGu: [
        { guId: 'lifespan-gu', name: '寿蛊', rank: 5, count: 1, note: '灌注天道生机令第二空窍持久稳固' },
        { guId: 'hundred-battles-gu', name: '百战百胜蛊', rank: 5, count: 1, note: '镇压仙蛊雏形反噬、提升合炼成率' }
      ],
      materials: ['三王传承空窍秘材', '虚空琥珀玉髓', '福地天地二气'],
      method: '人族隔绝法 · 三王秘传辟窍大炼',
      difficulty: '极难（消耗稀世寿蛊与神游蛊，且空窍法则极度脆弱）',
      loreNote: '打破古往今来“一人唯有一窍”铁律的逆天六转仙蛊方：方源在三王传承原定炼制此蛊却因白凝冰背刺改炼定仙游，后在狐仙福地借琅琊地灵终偿夙愿。',
      eventIds: ['ev-three-kings-inheritance', 'ev-hu-immortal-blessed-land'],
      characterIds: ['fang-yuan', 'lang-ya-land-spirit']
    },
    {
      id: 'recipe-heavenly-lotus-r6',
      name: '天元宝帝莲 · 六转脱凡登仙升炼方',
      resultGuId: 'heavenly-essence-treasure-emperor-lotus',
      resultName: '天元宝帝莲',
      resultRank: 6,
      path: 'wood',
      chainId: 'chain-lotus',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'heavenly-essence-treasure-monarch-lotus', name: '天元宝王莲', rank: 5, count: 1, note: '五转凡巅圣莲脱胎换骨之主坯' }
      ],
      auxGu: [
        { guId: '', name: '青莲聚露凡蛊', rank: 5, count: 3, note: '引导凡人真元向青提仙元质变' },
        { guId: '', name: '木韵生息蛊', rank: 5, count: 2, note: '护持仙莲六瓣翠玉鎏金成形' }
      ],
      materials: ['福地大元泉地脉', '万年青木仙髓', '六转木道仙材翡翠甘露'],
      method: '天地自然炼蛊法 · 仙凡跃迁',
      difficulty: '极难（跨越仙凡天堑，须承受仙蛊唯一性与海量仙材熔融冲击）',
      loreNote: '天元宝莲脉络踏入仙阶的首座丰碑：一旦炼成六转天元宝帝莲，便能自行源源不断凝结青提仙元，令六转蛊仙拥有碾压同阶的持久战底气。',
      eventIds: ['ev-great-love-venerable'],
      characterIds: ['genesis-lotus', 'fang-yuan']
    },
    {
      id: 'recipe-strength-qi-gu',
      name: '力气蛊 · 六转力气交融仙蛊方',
      resultGuId: 'strength-qi-gu',
      resultName: '力气蛊',
      resultRank: 6,
      path: 'strength',
      chainId: 'chain-strength-body',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'strength-gu', name: '力量蛊', rank: 5, count: 1, note: '五转上古力道本源主蛊' }
      ],
      auxGu: [
        { guId: 'bitter-strength-gu', name: '苦力蛊', rank: 4, count: 1, note: '锤炼爆发力劲' },
        { guId: '', name: '风气逆炼凡坯', rank: 5, count: 2, note: '以气载力、令刚猛兽力化作无形力气' }
      ],
      materials: ['荒兽巨力精魄', '九天罡气仙材', '大力真武精血'],
      method: '风火炼蛊法 · 力气相融登仙',
      difficulty: '极难（融合力道与气道异种道痕，稍失平衡便气散炉炸）',
      loreNote: '原属黑楼兰大力真武体核心力道仙蛊，流转至方源手中后既能托举「万我」仙招与远程兽影轰击，又能大规模配合炼制气囊蛊支撑胆识蛊垄断贸易。',
      eventIds: ['ev-true-yang-collapse', 'ev-lang-ya-defense'],
      characterIds: ['hei-loulan', 'fang-yuan']
    },
    {
      id: 'recipe-pulling-mountain-gu',
      name: '拔山蛊 · 六转搬山力道仙蛊方',
      resultGuId: 'pulling-mountain-gu',
      resultName: '拔山蛊',
      resultRank: 6,
      path: 'strength',
      chainId: 'chain-strength-body',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'strength-gu', name: '力量蛊', rank: 5, count: 1, note: '提供沛然力道主脉' },
        { guId: '', name: '搬山凡蛊', rank: 5, count: 3, note: '专克山岳重土的凡阶先导胚体' }
      ],
      auxGu: [
        { guId: 'sky-canopy-gu', name: '天蓬蛊', rank: 3, count: 1, note: '护持炉壁承受山精重压' },
        { guId: 'iron-bone-gu', name: '铁骨蛊', rank: 3, count: 1, note: '凝实独角甲壳山岳暗纹' }
      ],
      materials: ['千年山精石乳', '厚土玄山核', '荒兽独角犀筋'],
      method: '重土镇炉法 · 聚岳成蛊',
      difficulty: '极难（山精石乳沉重异常，须以雄浑力道仙元持续托举熔炼）',
      loreNote: '与东海六转挽澜蛊并称力道“搬山挽澜”双搬运奇蛊：方源凭此生生拔起整座天地秘境荡魂山收入仙窍，堪称中期最实用的战略级力道仙蛊。',
      eventIds: ['ev-true-yang-collapse'],
      characterIds: ['fang-yuan']
    },
    {
      id: 'recipe-dog-shit-luck-r6',
      name: '狗屎运蛊 · 巨阳己运六转初炼方',
      resultGuId: 'dog-shit-luck-gu',
      resultName: '狗屎运蛊',
      resultRank: 6,
      path: 'luck',
      chainId: 'chain-luck-fortune',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: '', name: '五转转运凡蛊', rank: 5, count: 2, note: '化厄为福、偏转巧合的运道主坯' }
      ],
      auxGu: [
        { guId: 'luck-inspection-gu', name: '察运蛊', rank: 6, count: 1, note: '实时观测炉内无形气运盈亏走势' },
        { guId: 'connect-luck-gu', name: '连运蛊', rank: 6, count: 1, note: '牵引外界吉运汇入成蛊胚胎' }
      ],
      materials: ['千年白玉髓', '狗宝运石', '北原鸿运金砂'],
      method: '毛民天地自然炼蛊法 · 借运化胚',
      difficulty: '极难（运道无形无相，炉内气运反噬极易招致连环厄运）',
      loreNote: '巨阳仙尊己运真传的成道根基，名字虽俗却效用逆天；方源于王庭福地与琅琊福地承接此脉后由六转一路升炼至八转，最终构筑八转仙蛊屋炼运鼎。',
      eventIds: ['ev-true-yang-collapse', 'ev-lang-ya-defense'],
      characterIds: ['giant-sun', 'fang-yuan', 'lang-ya-land-spirit']
    },
    {
      id: 'recipe-spring-autumn-cicada-r6',
      name: '春秋蝉 · 红莲真传六转血炼初成方',
      resultGuId: 'spring-autumn-cicada',
      resultName: '春秋蝉',
      resultRank: 6,
      path: 'time',
      chainId: 'chain-time-cicada',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: '', name: '光阴幼蝉蛊', rank: 5, count: 1, note: '宙道时间蝉坯，承载逆流岁月的壳体' }
      ],
      auxGu: [
        { guId: 'lifespan-gu', name: '寿蛊', rank: 5, count: 1, note: '以天道寿元稳固逆行光阴的时空负荷' },
        { guId: '', name: '枯荣岁月虫', rank: 5, count: 2, note: '凝成春木躯干与秋叶双翼' }
      ],
      materials: ['光阴长河支流河水', '千年枯荣木心', '海量血道精血与魔道祭品'],
      method: '血炼法 · 绝境强炼红莲真传方',
      difficulty: '极难（六转宙道顶级秘方，极易引动天意注视与光阴反噬）',
      loreNote: '红莲魔尊本命宙道奇蛊之六转原方：方源前世五百年血海浮沉，倾尽魔道积蓄强炼六转春秋蝉，遭正道围杀之际果断自爆重生回青茅山，拉开全书大幕。',
      eventIds: ['ev-red-lotus-damages-fate', 'ev-fangyuan-rebirth'],
      characterIds: ['red-lotus', 'fang-yuan']
    },

    // ==================== 七转（Rank 7） ====================
    {
      id: 'recipe-spring-autumn-cicada-r7',
      name: '春秋蝉 · 七转升炼祛隐患方',
      resultGuId: 'spring-autumn-cicada',
      resultName: '春秋蝉',
      resultRank: 7,
      path: 'time',
      chainId: 'chain-time-cicada',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'spring-autumn-cicada', name: '春秋蝉（六转）', rank: 6, count: 1, note: '六转本命春秋蝉本体升阶' }
      ],
      auxGu: [
        { guId: 'success-gu', name: '成功蛊（不败道痕）', rank: 7, count: 1, note: '稳固七转宙道升炼成率并镇压炸炉' },
        { guId: 'years-flow-like-water', name: '岁月如水蛊（年蛊余韵）', rank: 8, count: 1, note: '提供沛然光阴支流精华与年蛊辅引' }
      ],
      materials: ['光阴长河主河精华', '七转宙道玉髓', '红莲石莲岛宙道真意'],
      method: '隔绝天地炼蛊法 · 斩断天意暗手',
      difficulty: '绝难（须彻底隔绝天意窥探，稍有疏漏便前功尽弃、蝉毁人伤）',
      loreNote: '方源识破六转春秋蝉暗藏天意算计后，借红莲石莲岛真传与宙道底蕴将其升炼至七转，大幅抬升逆流光阴成功率，奠定第二次宿命大战翻盘之局。',
      eventIds: ['ev-first-fate-war', 'ev-second-fate-war'],
      characterIds: ['red-lotus', 'fang-yuan']
    },
    {
      id: 'recipe-lead-soul-into-dream',
      name: '引魂入梦蛊 · 七转梦魂合炼仙蛊方',
      resultGuId: 'lead-soul-into-dream',
      resultName: '引魂入梦蛊',
      resultRank: 7,
      path: 'dream',
      chainId: '',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: '', name: '六转引魂入梦坯', rank: 6, count: 1, note: '影宗梦道前沿六转仙坯' },
        { guId: '', name: '五转入梦凡蛊群', rank: 5, count: 8, note: '编织强行拖魂入梦的幻雾通道' }
      ],
      auxGu: [
        { guId: 'guts-gu', name: '胆识蛊', rank: 5, count: 10, note: '壮大魂魄底蕴，防止梦境反噬崩魂' },
        { guId: 'unravel-mystery-gu', name: '解谜蛊', rank: 6, count: 1, note: '辅助拆解梦魂双道排斥机理' },
        { guId: 'change-soul-gu', name: '换魂蛊', rank: 7, count: 1, note: '借影宗魂道秘法牵引魂魄离体共鸣' }
      ],
      materials: ['梦蝶花粉', '落魄谷浓郁魂雾', '纯梦求真之气'],
      method: '影宗魂梦合炼法 · 幻雾融魂',
      difficulty: '极难（大时代梦道方兴未艾，梦道仙材极度稀缺且极易令炼蛊者沉沦梦魇）',
      loreNote: '大时代梦道尚未普及之际近乎无解的越阶绝杀仙蛊方：影无邪与方源凭此七转奇蛊屡次强拖八转大能入梦，在逆流河与宿命大战中创造惊世战绩。',
      eventIds: ['ev-reverse-flow-river', 'ev-shadow-sect-inheritance', 'ev-first-fate-war'],
      characterIds: ['ying-wuxie', 'fang-yuan']
    },
    {
      id: 'recipe-heavenly-lotus-r7',
      name: '天元宝皇莲 · 七至八转高阶升炼方',
      resultGuId: 'heavenly-essence-treasure-imperial-lotus',
      resultName: '天元宝皇莲',
      resultRank: 7,
      path: 'wood',
      chainId: 'chain-lotus',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'heavenly-essence-treasure-emperor-lotus', name: '天元宝帝莲', rank: 6, count: 1, note: '六转宝帝莲跨入七、八转宝皇莲之核心母体' }
      ],
      auxGu: [
        { guId: '', name: '红枣聚元木蛊', rank: 6, count: 2, note: '牵引七转红枣仙元与八转白荔仙元演化' },
        { guId: 'success-gu', name: '成功蛊（不败道痕）', rank: 7, count: 1, note: '削减高转升炼炸炉反噬' }
      ],
      materials: ['太古木道灵髓', '洞天级元泉主脉', '八转木道仙材青帝甘露'],
      method: '元莲秘传升炼法 · 天地自然融炼',
      difficulty: '绝难（仙蛊自六转越升七、八转耗费巨量洞天资源，历代少有人成）',
      loreNote: '承接六转天元宝帝莲与九转尊阶天元宝皇莲之间的核心仙阶过渡方：先后突破红枣、白荔两重仙元壁垒，为方源称尊前后的持久大战提供澎湃底气。',
      eventIds: ['ev-great-love-venerable'],
      characterIds: ['genesis-lotus', 'fang-yuan']
    },

    // ==================== 八转（Rank 8） ====================
    {
      id: 'recipe-fortune-rivalling-heaven-gu',
      name: '鸿运齐天蛊 · 八转众生运绝世合炼方',
      resultGuId: 'fortune-rivalling-heaven-gu',
      resultName: '鸿运齐天蛊',
      resultRank: 8,
      path: 'luck',
      chainId: 'chain-luck-fortune',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: 'dog-shit-luck-gu', name: '狗屎运蛊（八转升炼共鸣）', rank: 8, count: 1, note: '以巨阳己运至极引发众生运天地共鸣' }
      ],
      auxGu: [
        { guId: 'connect-luck-gu', name: '连运蛊', rank: 6, count: 1, note: '勾连五域苍生气运汇入大雪山炼阵' },
        { guId: 'luck-inspection-gu', name: '察运蛊', rank: 6, count: 1, note: '校准八转金虹华盖凝形火候' }
      ],
      materials: ['八转运道仙材天运金虹', '海量北原黄金血脉气运', '大雪山十万冰雪仙材'],
      method: '冰炼法 · 大雪山众生运逆天大阵',
      difficulty: '绝难（雪胡老祖倾尽大雪山魔道全族底蕴强炼仍功败垂成，引动四方八转血战）',
      loreNote: '巨阳仙尊众生运真传巅峰之作，由六转狗屎运一路演进至八转气运极致；真阳楼崩塌时择主马鸿运，后引发雪胡老祖强炼此蛊与震撼五域的逆流河大战。',
      eventIds: ['ev-true-yang-collapse', 'ev-northern-snowy-mountain', 'ev-reverse-flow-river'],
      characterIds: ['giant-sun', 'old-ancestor-xue-hu', 'ma-hongyun', 'fang-yuan']
    },
    {
      id: 'recipe-wisdom-sword-gu',
      name: '智慧剑蛊 · 八转剑智合炼绝杀方',
      resultGuId: 'wisdom-sword-gu',
      resultName: '智慧剑蛊',
      resultRank: 8,
      path: 'sword',
      chainId: '',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'flying-sword-gu', name: '飞剑蛊', rank: 7, count: 1, note: '奠定极速琉璃光剑本体剑骨' },
        { guId: 'sword-eyebrow-gu', name: '剑眉蛊', rank: 7, count: 1, note: '凝聚斩意斩魂的无双剑意' }
      ],
      auxGu: [
        { guId: 'sword-escape-gu', name: '剑遁蛊', rank: 7, count: 1, note: '赋剑光破空斩念之疾速锋芒' },
        { guId: 'star-thought-gu', name: '星念蛊', rank: 6, count: 1, note: '融入高纯智道念力，铸成专斩念头之奇效' }
      ],
      materials: ['八转剑道仙材太古锐金髓', '智道念晶', '落魄谷魂剑寒铁'],
      method: '剑意淬火法 · 剑智双道熔炉',
      difficulty: '绝难（跨剑、智两道升炼八转，剑锋极易反斩炼蛊者自身念头）',
      loreNote: '中洲伪尊剑仙薄青耗尽心血独创的八转压箱底杀伐仙蛊方，一剑挥出专斩念头、意志与情感，令智道大能亦为之胆寒，薄青陨落后遗留落魄谷引爆各方争夺。',
      eventIds: ['ev-yi-tian-mountain', 'ev-second-fate-war'],
      characterIds: ['bo-qing', 'fang-yuan']
    },
    {
      id: 'recipe-attitude-gu',
      name: '态度蛊 · 八转心神秘炼推演方',
      resultGuId: 'attitude-gu',
      resultName: '态度蛊',
      resultRank: 8,
      path: 'wisdom',
      chainId: '',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: 'thought-gu', name: '思想蛊（本源共鸣）', rank: 8, count: 1, note: '《人祖传》智慧之母，催生百态心念面具' }
      ],
      auxGu: [
        { guId: 'lie-gu', name: '谎言蛊', rank: 7, count: 1, note: '赋予喜怒哀乐以假乱真的无瑕伪装' },
        { guId: 'cognition-gu', name: '认知蛊', rank: 5, count: 1, note: '洞察旁观者心镜，化作天然熟悉之态' }
      ],
      materials: ['太古心意白玉', '八转智道仙材千面灵髓', '纯澈心神念晶'],
      method: '心神祭炼秘法 · 智道逆推重炼残方',
      difficulty: '绝难（此蛊本为《人祖传》天地天生八转奇蛊，唯无上智道与炼道大能方敢推演重炼）',
      loreNote: '全书最传奇的八转奇蛊之一：仅凭心神即可催动而无视仙元门槛，既是《人祖传》赐予人祖的「心之面具」，更是盗天八转杀招「见面曾相识」的绝对核心。',
      eventIds: ['ev-renzu-birth', 'ev-northern-snowy-mountain', 'ev-shadow-sect-inheritance'],
      characterIds: ['ren-zu', 'fang-yuan', 'thieving-heaven']
    },
    {
      id: 'recipe-cooking-luck-pot',
      name: '炼运鼎 · 八转运道仙蛊屋构筑方',
      resultGuId: 'cooking-luck-pot',
      resultName: '炼运鼎',
      resultRank: 8,
      path: 'luck',
      chainId: 'chain-luck-fortune',
      recipeType: 'multi_gu',
      mainGu: [
        { guId: 'dog-shit-luck-gu', name: '狗屎运蛊（八转）', rank: 8, count: 1, note: '仙蛊屋八转核心主阵眼，统御己运烹炼' }
      ],
      auxGu: [
        { guId: 'luck-inspection-gu', name: '察运蛊', rank: 6, count: 1, note: '赋予仙蛊屋长程察运与洞悉祸福之能' },
        { guId: 'connect-luck-gu', name: '连运蛊', rank: 6, count: 1, note: '调理宿主与盟友气运流转与掩护' },
        { guId: '', name: '运道鼎纹凡蛊群', rank: 5, count: 30000, note: '数万运道凡蛊拼合三足青铜方鼎屋体' }
      ],
      materials: ['八转运道仙材鼎运青铜', '巨阳己运真传阵图', '东海炼海气运仙元'],
      method: '仙蛊屋统筹筑造法 · 阵炼合一',
      difficulty: '绝难（须同时统筹多只六至八转运道仙蛊与数万凡蛊道痕零冲突嵌合）',
      loreNote: '方源将巨阳运道真传发扬光大的八转标志性仙蛊屋：以八转狗屎运蛊为核、察运与连运为翼，既是疯魔窟与尊者博弈中的气运防线压舱石，亦展露仙蛊屋多蛊构筑之极诣。',
      eventIds: ['ev-crazed-demon-cave-war', 'ev-great-love-venerable'],
      characterIds: ['fang-yuan', 'giant-sun']
    },

    // ==================== 九转（Rank 9） ====================
    {
      id: 'recipe-heavenly-lotus-r9',
      name: '天元宝皇莲 · 九转尊阶升炼方',
      resultGuId: 'heavenly-essence-treasure-imperial-lotus',
      resultName: '天元宝皇莲',
      resultRank: 9,
      path: 'wood',
      chainId: 'chain-lotus',
      recipeType: 'rank_up',
      mainGu: [
        { guId: 'heavenly-essence-treasure-imperial-lotus', name: '天元宝皇莲（八转）', rank: 8, count: 1, note: '由三转一路升炼而来的八转仙莲本体' }
      ],
      auxGu: [
        { guId: 'advance-refinement-gu', name: '升炼蛊', rank: 9, count: 1, note: '炼道尊者九转核心加持，大幅抬升尊阶升炼成率' },
        { guId: 'heavenly-secret-gu', name: '天机蛊', rank: 9, count: 1, note: '配合天机混淆遮掩九转仙蛊炼成天象' }
      ],
      materials: ['九转木道仙材青帝神髓', '四海炼海本源炼水', '海量九转黄杏仙元'],
      method: '四海炼海 · 炼道无上大宗师天地人合炼法',
      difficulty: '至难（九转尊阶升炼举世唯尊者可为，一着不慎即惊动双尊围剿）',
      loreNote: '横跨三转凡蛊至九转尊蛊的终极圆满！方源登临炼道尊者后于四海炼海暗度陈仓，借九转升炼蛊与天机混淆将元莲本命宝莲铸至九转，仙元续航冠绝三尊。',
      eventIds: ['ev-great-love-venerable'],
      characterIds: ['fang-yuan', 'genesis-lotus']
    },
    {
      id: 'recipe-fate-gu-repair',
      name: '宿命蛊 · 九转天道修复绝世秘方',
      resultGuId: 'fate-gu',
      resultName: '宿命蛊',
      resultRank: 9,
      path: 'heaven',
      chainId: 'chain-human-apex',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: 'fate-gu', name: '破损宿命蛊', rank: 9, count: 1, note: '百万年前遭红莲魔尊重创之九转天道至宝本体' }
      ],
      auxGu: [
        { guId: 'heaven-overseeing-tower', name: '监天塔', rank: 9, count: 1, note: '唯一可承载并镇压宿命蛊的九转仙蛊屋阵眼' },
        { guId: 'success-gu', name: '成功蛊（不败传承道痕）', rank: 7, count: 1, note: '汇聚中洲炼蛊大会成功道痕逐寸弥合宿命裂痕' },
        { guId: 'man-triumphing-heaven-gu', name: '人定胜天蛊（天人对冲）', rank: 5, count: 1, note: '借中洲万民人道炼火与天道平衡修复最后缺口' }
      ],
      materials: ['百万年天庭积蓄天道仙材', '中洲炼蛊大会不败福地成功道痕', '天庭历代仙墓无尽仙元'],
      method: '中洲炼蛊大会 · 天道人道合炉修复大典',
      difficulty: '至难（天庭耗费百万载筹备、历经两次宿命大战血火考验方逼近圆满）',
      loreNote: '天庭三百万年正统秩序的终极筹码：以监天塔为炉、中洲炼蛊大会成功道痕为薪修复九转宿命蛊，终在第二次宿命大战中遭方源劈碎并被凤九歌命运歌化归苍生。',
      eventIds: ['ev-red-lotus-damages-fate', 'ev-first-fate-war', 'ev-second-fate-war'],
      characterIds: ['duke-long', 'star-constellation', 'fairy-zi-wei', 'fang-yuan']
    },
    {
      id: 'recipe-sovereign-immortal-fetus-gu',
      name: '至尊仙胎蛊 · 十绝体九转人道逆天方',
      resultGuId: 'sovereign-immortal-fetus-gu',
      resultName: '至尊仙胎蛊',
      resultRank: 9,
      path: 'human',
      chainId: 'chain-human-apex',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: 'eat-soul-gu', name: '吃魂蛊', rank: 8, count: 1, note: '幽魂魔尊魂道主轴，汇聚十万年古今强者底蕴' },
        { guId: 'cleanse-soul-gu', name: '净魂蛊', rank: 8, count: 1, note: '荡涤十绝体与全流派仙材间的剧烈道痕排斥' }
      ],
      auxGu: [
        { guId: 'change-soul-gu', name: '换魂蛊', rank: 7, count: 1, note: '预留夺舍仙胎、魂入新躯之通道' },
        { guId: 'dream-armor-gu', name: '梦甲蛊', rank: 7, count: 1, note: '结合纯梦求真体补齐十绝体最后拼图' },
        { guId: 'man-triumphing-heaven-gu', name: '人定胜天蛊', rank: 5, count: 1, note: '以人道逆天抗衡监天塔与无尽浩劫' }
      ],
      materials: ['十绝体僵尸大阵本源', '全流派海量八至九转仙材', '影宗十万年天地二气积蓄'],
      method: '十绝体人道逆天大阵 · 硬撼浩劫强炼',
      difficulty: '至难（耗幽魂魔尊十万年心血、招来天庭监天塔与连环万劫轰击）',
      loreNote: '古往今来最惊世骇俗的九转人道逆天蛊方：幽魂魔尊倾影宗十万年之力硬撼浩劫终成九转准品，却在义天山最后一刻被方源惊天截胡，造就全道痕互不排斥的至尊仙体！',
      eventIds: ['ev-spectral-soul-shadow-sect', 'ev-yi-tian-mountain', 'ev-great-love-venerable'],
      characterIds: ['spectral-soul', 'fang-yuan', 'ying-wuxie', 'purple-mountain']
    },
    {
      id: 'recipe-advance-refinement-gu',
      name: '升炼蛊 · 四海炼海九转炼道尊方',
      resultGuId: 'advance-refinement-gu',
      resultName: '升炼蛊',
      resultRank: 9,
      path: 'refinement',
      chainId: 'chain-human-apex',
      recipeType: 'special_ritual',
      mainGu: [
        { guId: '', name: '八转升炼仙蛊', rank: 8, count: 1, note: '八转炼道本源主坯，登临九转之根基' }
      ],
      auxGu: [
        { guId: 'success-gu', name: '成功蛊（不败道痕）', rank: 7, count: 1, note: '融汇成功道痕奠定九转升炼必成奇效' },
        { guId: 'heaven-earth-isolation-refinement', name: '隔绝天地炼蛊法', rank: 8, count: 1, note: '人族隔绝流最高法门，封锁天意与双尊推算' },
        { guId: 'heaven-earth-natural-refinement', name: '天地自然炼蛊法', rank: 8, count: 1, note: '毛民自然流无上法门，引动四海炼海大道共鸣' }
      ],
      materials: ['东海四海炼海本源炼水', '九转天地炼火仙材', '琅琊福地毛民全宗炼道底蕴'],
      method: '四海炼海 · 人族隔绝流与毛民自然流合道至法',
      difficulty: '至难（唯炼道无上大宗师成尊后方可炼就，成蛊即执掌五域万蛊升炼权柄）',
      loreNote: '方源成尊后奠定“炼天魔尊 / 大爱仙尊”霸业的第一块九转基石：统筹人族隔绝与毛民自然两大炼道体系，坐镇东海炼海铸成九转升炼蛊，从此得以批量铸造八、九转仙蛊。',
      eventIds: ['ev-lang-ya-defense', 'ev-great-love-venerable'],
      characterIds: ['fang-yuan', 'long-hair-ancestor', 'lang-ya-land-spirit']
    }
  ];

  return {
    REFINEMENT_CHAINS,
    RECIPE_LIST
  };
});
