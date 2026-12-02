(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexDataPoems = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const POEM_CATEGORIES = [
    { id: 'fangyuan', name: '方源心志', color: '#E0893D', desc: '古月方源五百载魔心独白与求道诗篇' },
    { id: 'venerable_hero', name: '尊者豪杰', color: '#D9B66B', desc: '历代九转尊者与五域枭雄绝唱诗号' },
    { id: 'sound_song', name: '音道名歌', color: '#D98CA8', desc: '凤九歌音道名曲与蛊界传世长歌' },
    { id: 'codex_maxim', name: '蛊界箴谣', color: '#8ED1B2', desc: '《人祖传》寓言箴言与天地大道铁律' }
  ];

  const POEM_LIST = [
    // ==================== 一、方源心志（8篇） ====================
    {
      id: 'poem-fy-autumn-moon',
      title: '纵身亡，魔心仍不悔',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol1',
      chapterHint: '第一卷 · 第一节《纵身亡，魔心仍不悔》',
      lines: [
        '青山落日，秋月春风。',
        '当真是朝如青丝暮成雪，',
        '是非成败转头空。'
      ],
      context: '五百年血道魔头古月方源遭中洲正道群雄围杀于山巅，临绝境自爆催动六转春秋蝉、沿光阴长河逆流重生前的最后一声轻叹（化用李白《将进酒》与杨慎《临江仙》）。',
      commentary: '开篇仅三句便定下全书苍凉孤绝的魔道基调。生死关头方源不见惶恐哀求，只以看尽浮华的冷眼回望五百载荣辱，纵使身陨成灰，向死而生、唯求永生的魔心仍丝毫未改。',
      characterIds: ['fang-yuan'],
      guIds: ['spring-autumn-cicada'],
      eventIds: ['ev-fangyuan-rebirth'],
      tags: ['开篇定调', '春秋蝉重生', '魔道心志']
    },
    {
      id: 'poem-fy-turbid-wine',
      title: '浊酒越雄关',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol1',
      chapterHint: '第一卷 · 第九节《渐行渐远》',
      lines: [
        '雄关漫道真如铁，',
        '而今跨步重新越。',
        '雨打风吹几重重，',
        '不敌一口浊酒液。'
      ],
      context: '重生回五百年前南疆青茅山，方源虽仅开出丙等资质、处处受同族冷眼与胞弟压制，却于山寨酒肆买下青竹酒、暗寻花酒行者酒虫线索途中低声自吟（前两句化用《忆秦娥·娄山关》）。',
      commentary: '从六转魔头跌回一转丙等少年，寻常人早已被落差击垮，方源却把漫长重修之路化作一口入喉浊酒的洒脱。此诗既写青茅山蛰伏破局之始，亦见其笑迎万重风雨的雄浑气魄。',
      characterIds: ['fang-yuan', 'fang-zheng'],
      guIds: ['liquor-worm', 'hope-gu'],
      eventIds: ['ev-fangyuan-rebirth'],
      tags: ['青茅山酒馆', '破局之始', '化用名篇']
    },
    {
      id: 'poem-fy-lone-snow',
      title: '白雪独行吟',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol1',
      chapterHint: '第一卷 · 第一百二十三节《天地我在独行》',
      lines: [
        '白雪尽皑皑，',
        '天地我独行。',
        '独行无牵挂，',
        '孤影任去来。'
      ],
      context: '青茅山电狼潮将至、古月山寨高层暗流涌动之际，方源彻底看淡家族血脉与世俗牵绊，于漫天素雪中独行山野时写照内心。',
      commentary: '全诗仅二十字，白描极简却寒气逼人。“无牵挂”既是无情，亦是无畏——唯有斩断外物累赘，方能在吃人的修真体制里来去自如，活出最纯粹的孤狼本色。',
      characterIds: ['fang-yuan'],
      guIds: ['moonlight-gu'],
      eventIds: ['ev-qingmao-wolf-tide'],
      tags: ['青茅山篇', '天地独行', '孤绝心境']
    },
    {
      id: 'poem-fy-mortal-vortex',
      title: '魔道独舟叹',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol1',
      chapterHint: '第一卷 · 第一百七十四节《小神捕》',
      lines: [
        '红尘漩涡不由己，',
        '何朝散发弄扁舟？',
        '乘风破浪三万里，',
        '方是我辈魔道人！'
      ],
      context: '南疆神捕铁血冷携女铁若男登上青茅山追查命案，族中联姻与派系角力步步紧逼，方源原定抽身之策受阻，仰首望月后生出冲破樊笼之志。',
      commentary: '前两句叹体制如网、身不由己，后两句骤然拔起，以“乘风破浪三万里”的魔道孤勇劈开沉闷压抑。正是这份不甘困守山寨的野心，推动方源在青茅山终局借血颅蛊逆天改命。',
      characterIds: ['fang-yuan', 'tie-ruonan'],
      guIds: ['blood-skull-gu'],
      eventIds: ['ev-qingmao-wolf-tide', 'ev-qingmao-destruction'],
      tags: ['魔道宣言', '打破樊笼', '青茅山篇']
    },
    {
      id: 'poem-fy-fixed-immortal-travel',
      title: '展翼登仙歌',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol2',
      chapterHint: '第二卷 · 第二百零六节《今日暂且展翼去，明朝登仙笞凤凰》',
      lines: [
        '千古地仙随风逝，昔日三王归青冢。',
        '阳莽憾陨谁无败？卷土重来再称王。',
        '天河一挂淘龙鱼，逆天独行顾八荒。',
        '今日暂且展翼去，明朝登仙笞凤凰！'
      ],
      context: '三王传承死局之中，方源遭白凝冰背刺与铁家群雄合围，绝境再催春秋蝉重开一局，巧借《人祖传》太日阳莽典故以凡人之躯当场炼成六转仙蛊「定仙游」，大笑凌空而去。',
      commentary: '第二卷封神名场面的最高潮长吟。以三王与太日阳莽的败亡反衬自身“卷土重来”的狂傲，末句直指中洲狐仙福地与凤金煌，正式宣告魔子振翼出南疆、剑指五域天骄。',
      characterIds: ['fang-yuan', 'bai-ningbing', 'tie-ruonan', 'verdant-great-sun', 'feng-jinhuang'],
      guIds: ['fixed-immortal-travel', 'divine-travel-gu', 'spring-autumn-cicada', 'hundred-battles-gu'],
      eventIds: ['ev-three-kings-inheritance', 'ev-hu-immortal-blessed-land'],
      tags: ['三王传承', '以凡炼仙', '定仙游名场面']
    },
    {
      id: 'poem-fy-double-demons',
      title: '双魔得智吟',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol3',
      chapterHint: '第三卷 · 第二百四十四节《双魔》',
      lines: [
        '明枪暗箭交织网，阳谋诡计做算盘。',
        '厄运当头心异变，惊险挣得一线天。',
        '仙僵半死已无寿，万我一身也无徨。',
        '枯骨万堆双魔会，从此玄机用不尽！'
      ],
      context: '北原八十八角真阳楼崩塌之夜，方源与黑楼兰在巨阳意志追杀下死里逃生，虽被迫化为无法自产仙元的六转力道仙僵，却因不耗寿元之躯意外收服九转智慧蛊，大笑抒怀。',
      commentary: '“祸兮福所倚”的极致魔道注解。旁人沦为仙僵便觉前途断绝，方源却在枯骨死局里反手拥抱智慧光晕、推演「万我」杀招，字里行间尽显绝境翻盘的凌厉与机锋。',
      characterIds: ['fang-yuan', 'hei-loulan', 'giant-sun'],
      guIds: ['wisdom-gu', 'eighty-eight-true-yang', 'myriad-self'],
      eventIds: ['ev-true-yang-collapse'],
      tags: ['真阳楼崩塌', '仙僵得智', '北原篇']
    },
    {
      id: 'poem-fy-perseverance',
      title: '逆流河 · 小人物的坚持',
      category: 'fangyuan',
      author: '古月方源',
      volume: 'vol5',
      chapterHint: '第五卷 · 第1285章《方源的坚持》',
      lines: [
        '我曾经呐喊过，渐渐地我发不出声音。',
        '我曾经哭泣过，渐渐地我不再流泪。',
        '我曾经悲伤过，渐渐地我能承受一切。',
        '我曾经喜悦过，渐渐地我看淡世间。',
        '而如今，我只剩下面无表情，',
        '我的目光如磐石般坚硬，我的心中剩下坚持。',
        '这就是我，一个小人物，方源的——坚持！'
      ],
      context: '大雪山崩变后，北原与中洲群仙齐坠万蛊失效的天地秘境「逆流河」；雪胡、赵怜云等皆凭责任、仇恨或爱情苦撑，唯有方源不借外情、纯以如铁意志逆水登顶，引动七转坚持蛊当场认主。',
      commentary: '全书精神图腾级的灵魂独白。四句排比褪尽凡人喜怒哀乐，将五百载孤苦淬炼为无悲无喜的绝对磐石；正因为自视“小人物”却仍敢逆天而行，这份坚持才令逆流河臣服、令五域震撼。',
      characterIds: ['fang-yuan', 'old-ancestor-xue-hu', 'zhao-lianyun', 'ma-hongyun'],
      guIds: ['perseverance-gu', 'reverse-flow-protection-seal', 'love-gu'],
      eventIds: ['ev-reverse-flow-river'],
      tags: ['逆流河封神', '坚持蛊', '全书灵魂']
    },
    {
      id: 'poem-fy-refine-heaven',
      title: '炼蛊炼人还炼天',
      category: 'fangyuan',
      author: '古月方源（炼天魔尊）',
      volume: 'vol6',
      chapterHint: '第六卷 · 第二百四十六节《炼蛊炼人还炼天》',
      lines: [
        '早岁已知世事艰，仍许飞鸿荡云间。',
        '一路寒风身如絮，命海沉浮客独行。',
        '千磨万击心铸铁，殚精竭虑铸一剑。',
        '今朝剑指叠云处，炼蛊炼人还炼天！'
      ],
      context: '疯魔窟第九层终局决战，方源悍然击杀乐土、吞尽天地真浮冰，在星宿仙尊与巨阳仙尊环伺之下强行渡劫成尊，登临九转炼道无上大宗师之位时剑指长空长吟。',
      commentary: '方源毕生求道史诗的集大成之作。前半写尽漂泊命海的孤寂与沧桑，后半笔锋陡转如利剑出鞘，“炼蛊炼人还炼天”七字不仅点题炼天魔尊道号，更将全书逆天求永生的宏大气魄推向绝巅。',
      characterIds: ['fang-yuan', 'star-constellation', 'giant-sun', 'paradise-earth'],
      guIds: ['advance-refinement-gu', 'sovereign-immortal-fetus-gu', 'heavenly-essence-treasure-imperial-lotus'],
      eventIds: ['ev-crazed-demon-cave-war', 'ev-great-love-venerable'],
      tags: ['炼天魔尊', '成尊绝唱', '五域名篇']
    },

    // ==================== 二、尊者豪杰（8篇） ====================
    {
      id: 'poem-hero-star-constellation',
      title: '三相挽天倾 · 星宿归来',
      category: 'venerable_hero',
      author: '星宿仙尊（明皓、毓秀、丰雅三相齐吟）',
      volume: 'vol6',
      chapterHint: '第六卷 · 第二百一十七节《星宿仙尊》',
      lines: [
        '一生不利己，忧济在元元。',
        '捐躯赴难死，星光照人间。',
        '重活物人非，五洲大不同。',
        '丹心唯一一，三相挽天倾！'
      ],
      context: '疯魔窟大战风云剧变之际，星宿仙尊布局三百万载留下的明皓、毓秀、丰雅三位分身齐声吟咏、融汇归一，古往今来智道第一尊者正式复活重掌天庭（前两句化用陈子昂《感遇》）。',
      commentary: '全书正道大义最厚重的挽歌。星宿仙尊以女子之身合道三百万年，算尽无极、狂蛮、红莲三代魔尊，纵使重活世间物是人非、宿命已碎，护持人族与天庭的赤诚丹心依旧未变。',
      characterIds: ['star-constellation', 'primordial-origin'],
      guIds: ['star-constellation-chessboard', 'star-thought-gu', 'wisdom-gu'],
      eventIds: ['ev-star-assimilation', 'ev-crazed-demon-cave-war'],
      tags: ['星宿仙尊', '天庭正道', '三尊并世']
    },
    {
      id: 'poem-hero-red-lotus',
      title: '光阴长河种红莲',
      category: 'venerable_hero',
      author: '红莲魔尊',
      volume: 'vol5',
      chapterHint: '第五卷 · 第九百四十六节《毁了又如何》',
      lines: [
        '当时年少掷春光，花马踏蹄酒溅香。',
        '爱恨情仇随浪来，夏蝉歌醒夜未央。',
        '光阴长河种红莲，韶光重回泪已干。',
        '今刻沧桑登舞榭，万灵且待命无缰！'
      ],
      context: '第二次宿命大战决胜关头，方源挥剑劈碎宿命蛊，光阴长河虚影挣脱束缚奔涌而出，百万年前便布下七座石莲岛的红莲魔尊踏浪现身，纵声高歌。',
      commentary: '四联写尽红莲从鲜衣怒马的天庭骄子到泣血轮回的宙道魔尊之蜕变。“夏蝉歌醒”暗点春秋蝉万次重生之痛，“万灵且待命无缰”则宣告三百万年宿命枷锁就此终结，悲怆而豪迈。',
      characterIds: ['red-lotus', 'duke-long', 'fang-yuan'],
      guIds: ['spring-autumn-cicada', 'fate-gu', 'self-gu', 'love-gu'],
      eventIds: ['ev-red-lotus-damages-fate', 'ev-second-fate-war'],
      tags: ['红莲魔尊', '宿命大战', '宙道名篇']
    },
    {
      id: 'poem-hero-limitless',
      title: '疯魔道痴永生问',
      category: 'venerable_hero',
      author: '无极魔尊',
      volume: 'vol6',
      chapterHint: '第六卷 · 第二百四十一节（无极现身疯魔窟）',
      lines: [
        '从来是疯魔道痴，',
        '俯仰问阴阳乾坤。',
        '百万年筹谋积蓄，',
        '待今朝无极永生！'
      ],
      context: '无极魔尊以疯魔窟九层大阵与九转衍生蛊耗百万年推演天地真理浮冰，终在疯魔窟大战重临尘寰，长吟此诗后孤身踏入天外混沌，亲身验证永生之境真伪。',
      commentary: '在争权夺利、尔虞我诈的蛊界，无极是最纯粹的求道疯子。全诗不涉恩怨霸业，唯余朝闻道夕死可矣的炽热执念，其含笑崩解于混沌的一幕令星宿、巨阳与方源皆为之动容。',
      characterIds: ['limitless', 'star-constellation', 'fang-yuan'],
      guIds: ['derivation-gu', 'eternal-gu', 'rules-and-regulation-gu'],
      eventIds: ['ev-limitless-crazed-cave', 'ev-crazed-demon-cave-war'],
      tags: ['无极魔尊', '疯魔窟', '求道精神']
    },
    {
      id: 'poem-hero-paradise-earth',
      title: '沉沦黄土十万年',
      category: 'venerable_hero',
      author: '乐土仙尊',
      volume: 'vol6',
      chapterHint: '第六卷 · 第二百二十九节（乐土复苏）',
      lines: [
        '沉沦黄土十万年，',
        '今再扬尘拂行衣。',
        '只愿苍生共平等，',
        '万千生灵竞相揖。'
      ],
      context: '距今最近的十尊之末乐土仙尊于疯魔窟借仙墓后手转修天道复苏，面对群魔乱舞的大时代战场，依然从容拂衣吟出毕生慈悲宏愿。',
      commentary: '在遍地杀伐算计的五域之中，唯有蘑菇人混血出身的乐土敢立“苍生平等”之誓。诗风温厚沉静如大地载物，与旋即而来的方源背刺形成惊心反差，更添几分悲悯苍凉。',
      characterIds: ['paradise-earth', 'lu-weiyin'],
      guIds: ['immortal-gruel-mud'],
      eventIds: ['ev-crazed-demon-cave-war'],
      tags: ['乐土仙尊', '慈悲宏愿', '疯魔窟']
    },
    {
      id: 'poem-hero-wu-yong',
      title: '非到末路不甘休',
      category: 'venerable_hero',
      author: '武庸',
      volume: 'vol6',
      chapterHint: '第六卷 · 第一百节《非到末路不甘休》',
      lines: [
        '永生缥缈非我求，长生无为老愧羞。',
        '界壁消散乱世起，宿命一去竞自由。',
        '鹰击长空鲸霸海，不试怎知龙与蚯？',
        '凡夫俗子岂识我，非到末路不甘休！'
      ],
      context: '宿命蛊崩毁、五域界壁消散后，南疆第一大族武家太上大长老兼南盟盟主武庸登高远望大时代风云，纵情抒发角逐五域霸权、冲击九转风道尊位的枭雄野望。',
      commentary: '全书非尊者人物中最具帝王气概的雄心壮语。武庸清醒地将虚无缥缈的永生置于一旁，只求在乱世中以铁血手腕一试龙蚯高低，那股“宁负天下人，莫负手中权”的霸烈跃然纸上。',
      characterIds: ['wu-yong'],
      guIds: ['clear-jade-dripping-wind-bamboo', 'fate-gu'],
      eventIds: ['ev-second-fate-war'],
      tags: ['南疆枭雄', '武庸诗号', '大时代']
    },
    {
      id: 'poem-hero-bai-ningbing',
      title: '水中明月 · 冰魄绝唱',
      category: 'venerable_hero',
      author: '白凝冰',
      volume: 'vol1',
      chapterHint: '第一卷 · 第一百九十五节《那就让我成魔》',
      lines: [
        '万丈红尘缤纷彩，',
        '天涯云水路遥长。',
        '此刻风流归天地，',
        '不胜水中明月光。'
      ],
      context: '青茅山三族混战至终局，身负十绝体「北冥冰魄体」的白凝冰再难压制空窍自爆，面对步步紧逼的生死绝境非但不惧，反为见证生命最炽烈的精彩而纵情吟咏。',
      commentary: '白凝冰清冷孤傲灵魂的完美写照。于她而言，平庸长生不如刹那璀璨，冰雪葬山寨的一瞬正如“水中明月光”般澄澈决绝，也由此开启了她与方源横跨数卷的危险羁绊。',
      characterIds: ['bai-ningbing', 'fang-yuan'],
      guIds: ['bone-flesh-unity-gu'],
      eventIds: ['ev-qingmao-destruction'],
      tags: ['北冥冰魄体', '青茅山覆灭', '绝唱']
    },
    {
      id: 'poem-hero-purple-mountain',
      title: '紫陨 · 半生清醒半疯癫',
      category: 'venerable_hero',
      author: '紫山真君',
      volume: 'vol5',
      chapterHint: '第五卷 · 第三百五十二节《紫陨》',
      lines: [
        '人间沧桑十万年，',
        '半生清醒半疯癫。',
        '直望苍天不躬身，',
        '临终遗赠成乱源。'
      ],
      context: '幽魂魔尊首分身紫山真君为帮影宗对抗天庭与天意，十万年来饱受同化疯癫折磨；于南疆梦境之战燃尽最后清醒神智，临终将影宗全盘遗产与毁灭宿命的重任托付给大敌方源。',
      commentary: '四句写尽一位幕后智道谋主的苍凉一生。紫山真君明知方源冷血无情，却因洞察唯有完整天外之魔方能击碎宿命而果断托孤，“直望苍天不躬身”之傲骨令人动容。',
      characterIds: ['purple-mountain', 'spectral-soul', 'fang-yuan', 'ying-wuxie'],
      guIds: ['cleanse-soul-gu', 'fate-gu', 'unravel-mystery-gu'],
      eventIds: ['ev-spectral-soul-shadow-sect', 'ev-shadow-sect-inheritance'],
      tags: ['影宗托孤', '紫山真君', '抗衡天意']
    },
    {
      id: 'poem-hero-bo-qing',
      title: '仙路情思 · 墨瑶思薄青',
      category: 'venerable_hero',
      author: '墨瑶（悼剑仙薄青）',
      volume: 'vol3',
      chapterHint: '第三卷 · 第一百六十二节《人生为何早有悟》',
      lines: [
        '仙路阻且长，相逢于天涯。',
        '岁月忽已晚，情仇已绵长。',
        '君思仙尽头，我思君安危。',
        '生死两茫茫，为君梦还乡。'
      ],
      context: '原著前节评剑仙薄青「剑劈五域亚仙尊，为情所系幸苍生」；薄青冲击九转尊劫陨落落魄谷，灵缘斋仙子墨瑶以身相殉、留残意于近水楼台，写下这段荡气回肠的绝恋情诗。',
      commentary: '在极度冰冷残酷的蛊界里，这段“君思仙尽头，我思君安危”的柔情格外刺眼而动人。一边是问鼎九转的绝世剑锋，一边是甘愿赴死的执念痴情，成就了全书最意难平的副线悲歌。',
      characterIds: ['bo-qing', 'bai-qing'],
      guIds: ['flying-sword-gu', 'sword-eyebrow-gu', 'sword-escape-gu', 'water-pavilion'],
      eventIds: ['ev-spectral-soul-shadow-sect', 'ev-true-yang-collapse'],
      tags: ['剑仙薄青', '近水楼台', '绝恋悲歌']
    },

    // ==================== 三、音道名歌（4篇） ====================
    {
      id: 'poem-song-feng-jiuge',
      title: '这便是凤九歌',
      category: 'sound_song',
      author: '凤九歌',
      volume: 'vol5',
      chapterHint: '第五卷 · 第三百六十八节《这便是凤九歌！》',
      lines: [
        '魔不魔，正不正，',
        '天地自有凤九歌。',
        '走不走，留不留，',
        '死生皆在我心头。'
      ],
      context: '中洲音道奇才凤九歌以散修之身横压中洲十大古派，终身立愿创作九首歌唱尽自己、众生与天地；于南疆与武庸、方源周旋之际，以一曲离歌退八转，尽显洒脱风采。',
      commentary: '寥寥四句如大珠小珠落玉盘，勾勒出全书最具独立人格的音道大能。他既不为正道名教所缚，亦不堕魔道极端，凭本心高歌、凭实力定生死，无愧“大时代弄潮儿”之名。',
      characterIds: ['feng-jiuge', 'bai-qing', 'feng-jinhuang', 'wu-yong'],
      guIds: ['destiny-song', 'fixed-immortal-travel'],
      eventIds: ['ev-lang-ya-defense', 'ev-second-fate-war'],
      tags: ['凤九歌', '音道传奇', '非魔非正']
    },
    {
      id: 'poem-song-destiny',
      title: '命运歌 · 曲境原记',
      category: 'sound_song',
      author: '凤九歌',
      volume: 'vol5',
      chapterHint: '第五卷 · 第七百一十节《命运歌》 / 第九百五十一节《大时代！》',
      lines: [
        '歌声缥缈又沉重，',
        '虚虚实实，高高低低。',
        '时而意气飞扬，时而颠沛流离。',
        '时而弓背弯腰，时而展翅翱翔。',
        '这是我新创的——命运歌！'
      ],
      context: '凤九歌一生所创碧玉歌、天地歌、俯首歌、离歌、得宝歌、向天歌、仙魔歌、大风歌皆以无字天音震慑战场；直至受红莲点化创出压轴第九曲《命运歌》，于宿命大战高歌改写众生轨迹。',
      commentary: '原著并未为音道九歌强填俗词，而是以起伏跌宕的韵律意象写尽苍生命运的无常。一曲《命运歌》既能令战火停歇、诸仙动容，更在监天塔顶将宿命蛊炼作众生共有的命运道痕。',
      characterIds: ['feng-jiuge', 'red-lotus', 'duke-long', 'fang-yuan'],
      guIds: ['destiny-song', 'fate-gu', 'heaven-overseeing-tower'],
      eventIds: ['ev-second-fate-war'],
      tags: ['命运歌', '音道九歌', '宿命决胜曲']
    },
    {
      id: 'poem-song-star-dream',
      title: '星宿梦中歌',
      category: 'sound_song',
      author: '星宿天意（繁星梦境）',
      volume: 'vol4',
      chapterHint: '第四卷 · 第三百三十六节《离奇梦神秘歌》',
      lines: [
        '歌声寥落，英雄落魄，难挡命途多舛。',
        '折剑沉沙，千古兴亡，不尽天河滚荡。',
        '幽夜漫漫魂梦长，问何处安乡？',
        '物换心移几春秋，唯天意苍茫。'
      ],
      context: '方源二度探索繁星洞天梦境之际，星宿仙尊以身合道三百万年后残留的一缕天意在苍茫夜色中响起空灵悲歌，既是警世叹惋，亦暗藏星道梦境指引。',
      commentary: '全书文辞最典雅苍凉的一曲长短句歌谣。上阕写英雄折戟、千古兴亡皆难逃命运长河，下阕一声“问何处安乡”道出星宿合道三百万载的寂寞，余韵绵长直击人心。',
      characterIds: ['star-constellation', 'fang-yuan'],
      guIds: ['star-thought-gu', 'star-constellation-chessboard', 'wisdom-gu'],
      eventIds: ['ev-star-assimilation'],
      tags: ['梦境歌声', '星宿天意', '千古苍凉']
    },
    {
      id: 'poem-song-qin-dingling',
      title: '奉正殉道歌',
      category: 'sound_song',
      author: '秦鼎陵',
      volume: 'vol5',
      chapterHint: '第五卷 · 第八百零二节《天庭的正义》',
      lines: [
        '一点灵性金中藏，',
        '三十万载蕴神光。',
        '今朝运来重见天，',
        '奉正殉道血玄黄。'
      ],
      context: '昔日巨阳仙尊爱妃秦鼎陵因道念之争改投天庭并沉睡仙墓三十万年，于宿命大战烽火燃起之际缓缓高歌苏醒，执掌运道手段力抗长生天与方源。',
      commentary: '全诗铿锵刚烈，毫无柔弱之态。天庭诸仙虽常立于主角对立面，却同样有着舍身殉道、捐躯仙墓的铁血信仰，正是这种势均力敌的意志交锋成就了宿命大战的史诗质感。',
      characterIds: ['qin-dingling', 'giant-sun', 'duke-long'],
      guIds: ['luck-inspection-gu', 'fate-gu'],
      eventIds: ['ev-second-fate-war'],
      tags: ['天庭战歌', '秦鼎陵', '奉正殉道']
    },

    // ==================== 四、蛊界箴谣（4篇） ====================
    {
      id: 'poem-maxim-man-and-gu',
      title: '蛊界总纲 · 万物之灵',
      category: 'codex_maxim',
      author: '《蛊真人》卷首总纲 / 蛊界铁律',
      volume: 'era_primordial',
      chapterHint: '全书总纲 · 第一卷第一百六十节《满堂叫好》',
      lines: [
        '人是万物之灵，',
        '蛊是天地真精。',
        '大自然是平衡的，',
        '没有最强的蛊虫，只有强弱一体。'
      ],
      context: '贯穿整部《蛊真人》世界观与《人祖传》的最高总纲，奠定养蛊、用蛊、炼蛊的底层法则；后两句为方源在青茅山实战感悟出的蛊界平衡铁律。',
      commentary: '短短数语便将奇幻体系与哲学内核融为一体。蛊虫不过大道碎片，强弱利弊彼此共生，真正决定胜负高下的始终是驾驭万物真精的人心、算计与境界。',
      characterIds: ['ren-zu', 'fang-yuan'],
      guIds: ['hope-gu', 'spring-autumn-cicada', 'fate-gu'],
      eventIds: ['ev-renzu-birth', 'ev-fangyuan-rebirth'],
      tags: ['世界观总纲', '蛊界铁律', '人祖传']
    },
    {
      id: 'poem-maxim-heaven-human-dao',
      title: '天道与人道箴言',
      category: 'codex_maxim',
      author: '陆畏因释道 · 蛊界大道古训',
      volume: 'vol6',
      chapterHint: '第六卷 · 第2101章《成尊的四个条件》',
      lines: [
        '天之道，损有余而补不足。',
        '人之道，损不足而补有余。',
        '木秀于林风必摧之，堆出于岸流必湍之；',
        '吞噬弱小，取长补短，增益己能。'
      ],
      context: '疯魔窟大战前夕，南疆乐土传人陆畏因向方源详述成尊四条件，引用并阐发天地两道截然相反的底层运转法则（前两句源出《道德经·第七十七章》）。',
      commentary: '这四句堪称解开《蛊真人》后期宏大叙事的钥匙：天道降灾劫、立宿命以维系五域均衡，人道则逆势争渡、聚沙成塔以破天道桎梏，尊者之争归根结底正是天人与群己之辩。',
      characterIds: ['lu-weiyin', 'fang-yuan', 'paradise-earth'],
      guIds: ['fate-gu', 'man-triumphing-heaven-gu'],
      eventIds: ['ev-crazed-demon-cave-war'],
      tags: ['天道人道', '成尊之理', '大道箴言']
    },
    {
      id: 'poem-maxim-renzu-hope-road',
      title: '《人祖传》· 希望与己路',
      category: 'codex_maxim',
      author: '《人祖传》· 希望蛊与自己蛊',
      volume: 'era_primordial',
      chapterHint: '《人祖传》第一章 / 第十七节《自己的路》',
      lines: [
        '面对困境，就把心交给希望。',
        '人啊，不要犹豫，',
        '你要走自己的路，就要靠自己的脚。',
        '你的脚踩在路面上，不要怕肮脏。'
      ],
      context: '太古第一位人族「人祖」先以希望蛊击退猛兽困境、开启修行之门，后又在落魄谷与逆流河绝境聆听自己蛊箴言，领悟踏出独属己路之真谛。',
      commentary: '《人祖传》虽以寓言传世，实乃人道最高真传。希望赋予凡人迈出第一步的微光，而“不要怕肮脏”则赤裸揭示了走上独立之路必然伴随的代价与泥泞，与方源一生遥相呼应。',
      characterIds: ['ren-zu', 'fang-yuan'],
      guIds: ['hope-gu', 'self-gu', 'perseverance-gu'],
      eventIds: ['ev-renzu-birth', 'ev-reverse-flow-river'],
      tags: ['人祖传', '希望蛊', '走自己的路']
    },
    {
      id: 'poem-maxim-renzu-freedom-strength',
      title: '《人祖传》· 自由与力量',
      category: 'codex_maxim',
      author: '《人祖传》· 自己蛊与羽民箴言',
      volume: 'era_primordial',
      chapterHint: '《人祖传》第二十节《羽民的自由》 / 第二十五节《爱情》',
      lines: [
        '只有自己的力量，才是最可靠的。',
        '而没有力量的自由，都是虚假的。',
        '人如果没有了自由，就好像是鸟儿失去了翅膀。',
        '追求爱情的过程，便是自由丧失的过程。'
      ],
      context: '人祖与天生向往蓝天的羽民相遇，历经自己蛊啃噬力量蛊、羽民宁死不屈以及爱情蛊与自由蛊的冲突后，留给后世五域众生的冷峻箴言。',
      commentary: '四句层层递进，既歌颂自由如双翼般珍贵，又毫不留情地戳破空谈自由的幻象：无力自保则自由必为宿命所制，耽于情爱亦难免自缚双翼，冷酷中饱含洞穿世事的锐利。',
      characterIds: ['ren-zu', 'verdant-great-sun'],
      guIds: ['freedom-gu', 'strength-gu', 'self-gu', 'love-gu'],
      eventIds: ['ev-renzu-birth'],
      tags: ['人祖传', '自由蛊', '羽民寓言']
    }
  ];

  return {
    POEM_CATEGORIES,
    POEM_LIST
  };
});
