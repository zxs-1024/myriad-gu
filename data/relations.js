(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexDataRelations = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RELATION_LIST = [
    // ==================== 方源核心羁绊网 ====================
    { id: 'r-fy-bnb', source: 'fang-yuan', target: 'bai-ningbing', type: 'rival', label: '亦敌亦友', description: '自青茅山自爆同行至商量山、三王传承背刺，再到影宗重聚，二人既互相算计又欣赏彼此的极致心性。', eventIds: ['ev-qingmao-destruction', 'ev-three-kings-inheritance', 'ev-shadow-sect-inheritance'] },
    { id: 'r-fy-fz', source: 'fang-yuan', target: 'fang-zheng', type: 'kin', label: '孪生兄弟·陌路宿敌', description: '一母同胞的双生兄弟，自青茅山决裂后走上正魔殊途；方正被天庭执掌诛魔榜培养为反制方源的利刃。', eventIds: ['ev-fangyuan-rebirth', 'ev-second-fate-war'] },
    { id: 'r-fy-sxc', source: 'fang-yuan', target: 'shang-xinci', type: 'ally', label: '救护扶持', description: '方源在南疆护送商心慈入商量山并助其登上族长之位；商心慈亦始终感念黑土哥哥的恩情。', eventIds: ['ev-shang-clan-city'] },
    { id: 'r-fy-trn', source: 'fang-yuan', target: 'tie-ruonan', type: 'enemy', label: '追捕死敌', description: '青茅山丧父后铁若男誓擒方源，三王传承联手白凝冰围杀未果，成为南疆正道追魔象征。', eventIds: ['ev-qingmao-destruction', 'ev-three-kings-inheritance'] },
    { id: 'r-fy-tbys', source: 'fang-yuan', target: 'tai-bai-yunsheng', type: 'ally', label: '利用与追随', description: '方源借恩威与话术拉拢太白云生，凭人如故与江山如故屡次化险为夷，终在影宗一役缘尽。', eventIds: ['ev-northern-plains-imperial-court', 'ev-true-yang-collapse'] },
    { id: 'r-fy-hll', source: 'fang-yuan', target: 'hei-loulan', type: 'rival', label: '利益同盟·分道扬镳', description: '北原王庭一役深度合作并各自图谋，后随影宗与长生天局势演变而分属不同阵营。', eventIds: ['ev-northern-plains-imperial-court', 'ev-true-yang-collapse'] },
    { id: 'r-fy-langya', source: 'fang-yuan', target: 'lang-ya-land-spirit', type: 'ally', label: '炼道盟友·并入仙窍', description: '从早期交易胆识蛊到加入琅琊派，最终琅琊福地整体并入方源至尊仙窍，成就方源炼道根基。', eventIds: ['ev-lang-ya-defense', 'ev-first-fate-war'] },
    { id: 'r-fy-ywx', source: 'fang-yuan', target: 'ying-wuxie', type: 'subordinate', label: '由敌转臣', description: '义天山换魂死敌，紫山真君临终托孤后归附方源麾下效力。', eventIds: ['ev-yi-tian-mountain', 'ev-shadow-sect-inheritance'] },
    { id: 'r-fy-pm', source: 'fang-yuan', target: 'purple-mountain', type: 'mentor', label: '托孤传宗', description: '紫山真君舍弃门户之见，在生命最后时刻将影宗衣钵与毁灭宿命的重任托付方源。', eventIds: ['ev-shadow-sect-inheritance'] },
    { id: 'r-fy-wy', source: 'fang-yuan', target: 'wu-yong', type: 'enemy', label: '权谋对手', description: '方源冒充武遗海潜入武家、屡次坑杀南盟大能，与野心勃勃的南疆盟主武庸多次巅峰斗智。', eventIds: ['ev-shadow-sect-inheritance', 'ev-second-fate-war'] },
    { id: 'r-fy-fjg', source: 'fang-yuan', target: 'feng-jiuge', type: 'rival', label: '大时代双雄', description: '从琅琊交锋、逆流河外追杀到第二次宿命大战中命运歌的关键变数，二人互为极度敬畏的对手。', eventIds: ['ev-lang-ya-defense', 'ev-second-fate-war'] },
    { id: 'r-fy-fjh', source: 'fang-yuan', target: 'feng-jinhuang', type: 'rival', label: '狐仙福地之争', description: '方源横空出世夺走本该属于凤金煌的狐仙福地，随后又以连运蛊暗连其气运。', eventIds: ['ev-hu-immortal-blessed-land'] },
    { id: 'r-fy-dl', source: 'fang-yuan', target: 'duke-long', type: 'enemy', label: '宿命决战死敌', description: '龙公是天庭最坚固的盾，方源是破灭宿命的矛，两次宿命大战的铁血碰撞震撼五域。', eventIds: ['ev-first-fate-war', 'ev-second-fate-war'] },
    { id: 'r-fy-zw', source: 'fang-yuan', target: 'fairy-zi-wei', type: 'enemy', label: '智道围猎', description: '紫薇仙子执掌星宿棋盘长期推演追杀方源，却屡被暗度蛊与红莲后手反制。', eventIds: ['ev-lang-ya-defense', 'ev-first-fate-war'] },
    { id: 'r-fy-qdl', source: 'fang-yuan', target: 'qin-dingling', type: 'enemy', label: '运道压制', description: '秦鼎陵苏醒后多次以运道手段针对方源气运，助力天庭围堵大爱盟。', eventIds: ['ev-second-fate-war', 'ev-crazed-demon-cave-war'] },
    { id: 'r-fy-qisa', source: 'fang-yuan', target: 'qi-sea-ancestor', type: 'kin', label: '气道分身', description: '方源以见面曾相识布局演化出的主力气道分身，执掌东海正气盟与天庭周旋。', eventIds: ['ev-east-sea-qi-sea', 'ev-great-love-venerable'] },
    { id: 'r-fy-zbd', source: 'fang-yuan', target: 'zhan-budu', type: 'kin', label: '变化道分身', description: '方源在兽灾洞天孕育的热血英雄分身，修成自由无瑕变并屡战强敌。', eventIds: ['ev-crazed-demon-cave-war', 'ev-great-love-venerable'] },
    { id: 'r-fy-ws', source: 'fang-yuan', target: 'wu-shuai', type: 'kin', label: '奴道分身', description: '承继龙人领袖吴帅梦境与龙宫的奴道分身，为方源统御异人联盟。', eventIds: ['ev-second-fate-war', 'ev-east-sea-qi-sea'] },
    { id: 'r-fy-fdc', source: 'fang-yuan', target: 'fang-dichang', type: 'kin', label: '智道分身', description: '方源夺舍西漠房家智囊所化分身，作为深入西漠与神帝城布局的棋子。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-fy-lwy', source: 'fang-yuan', target: 'lu-weiyin', type: 'subordinate', label: '疯魔窟归降', description: '乐土陨落后，陆畏因率蘑菇人一脉归附天地一家大爱盟，成为方源麾下亚尊战力。', eventIds: ['ev-crazed-demon-cave-war', 'ev-great-love-venerable'] },
    { id: 'r-fy-sshang', source: 'fang-yuan', target: 'shen-shang', type: 'ally', label: '人道助力', description: '东海人道亚尊沈伤在化解天道道痕与大爱盟建设中给予方源极大助力。', eventIds: ['ev-east-sea-qi-sea', 'ev-crazed-demon-cave-war'] },
    { id: 'r-fy-zly', source: 'fang-yuan', target: 'zhao-lianyun', type: 'enemy', label: '夺命之仇', description: '方源于逆流河杀害马鸿运并拘其魂魄，与赵怜云结下不共戴天之仇。', eventIds: ['ev-reverse-flow-river'] },
    { id: 'r-fy-xh', source: 'fang-yuan', target: 'old-ancestor-xue-hu', type: 'enemy', label: '逆流河夺宝', description: '逆流河一战方源硬撼雪胡老祖并抢走逆流河与马鸿运，令大雪山满盘皆输。', eventIds: ['ev-northern-snowy-mountain', 'ev-reverse-flow-river'] },
    { id: 'r-fy-fg1', source: 'fang-yuan', target: 'first-gen-gu-yue', type: 'enemy', label: '血脉先祖·夺蛊反杀', description: '古月一代欲屠族养血颅蛊，却被方源借势反夺血颅蛊实现资质跃迁。', eventIds: ['ev-qingmao-wolf-tide', 'ev-qingmao-destruction'] },

    // ==================== 尊者间与方源的跨时代博弈 ====================
    { id: 'r-fy-rl', source: 'red-lotus', target: 'fang-yuan', type: 'mentor', label: '跨世棋子与传人', description: '红莲魔尊布七座石莲岛助方源摧毁宿命蛊，既合作又互相算计。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-fy-th', source: 'thieving-heaven', target: 'fang-yuan', type: 'mentor', label: '天外之魔传承', description: '同为天外之魔，盗天魔尊留下鬼不觉、天盗蛊与见面曾相识等神技助方源破局。', eventIds: ['ev-thieving-heaven-inheritance', 'ev-lang-ya-defense'] },
    { id: 'r-fy-sc', source: 'fang-yuan', target: 'star-constellation', type: 'enemy', label: '三尊智斗死敌', description: '大时代三尊并世，方源与星宿仙尊围绕天庭、衍生大阵与五域格局展开顶级博弈。', eventIds: ['ev-crazed-demon-cave-war', 'ev-great-love-venerable'] },
    { id: 'r-fy-gs', source: 'fang-yuan', target: 'giant-sun', type: 'rival', label: '三尊合纵连横', description: '方源曾毁其真阳楼，大时代三尊鼎立时二人既联手抗衡星宿，又暗中互挖墙脚。', eventIds: ['ev-true-yang-collapse', 'ev-crazed-demon-cave-war', 'ev-great-love-venerable'] },
    { id: 'r-fy-ss', source: 'fang-yuan', target: 'spectral-soul', type: 'enemy', label: '义天山截胡之仇', description: '方源在义天山截胡幽魂十万年心血至尊仙胎蛊，后又接收其影宗遗产并多次交锋。', eventIds: ['ev-yi-tian-mountain', 'ev-crazed-demon-cave-war'] },
    { id: 'r-fy-pe', source: 'fang-yuan', target: 'paradise-earth', type: 'enemy', label: '先合后杀', description: '乐土曾欲助方源成长并联合抗敌，但在疯魔窟即将成就天道尊者之际惨遭方源冷血背刺陨落。', eventIds: ['ev-crazed-demon-cave-war'] },
    { id: 'r-fy-lim', source: 'limitless', target: 'fang-yuan', type: 'mentor', label: '求道共鸣', description: '无极魔尊追寻永生的纯粹执念与疯魔窟浮冰遗产，深深触动并成就了方源成尊。', eventIds: ['ev-crazed-demon-cave-war'] },

    // ==================== 十大尊者跨时代关系网 ====================
    { id: 'r-po-sc', source: 'primordial-origin', target: 'star-constellation', type: 'mentor', label: '师徒·天庭双柱', description: '元始仙尊一手教导星宿成尊，共铸天庭三百万年人族霸业。', eventIds: ['ev-heavenly-court-founded', 'ev-star-assimilation'] },
    { id: 'r-sc-lim', source: 'star-constellation', target: 'limitless', type: 'rival', label: '天庭对弈·疯魔赌局', description: '无极曾杀上天庭与星宿意志落子对弈，二人共同构筑了跨越百万年的疯魔窟棋局。', eventIds: ['ev-star-assimilation', 'ev-limitless-crazed-cave', 'ev-crazed-demon-cave-war'] },
    { id: 'r-sc-rs', source: 'star-constellation', target: 'reckless-savage', type: 'enemy', label: '合道阻魔', description: '狂蛮魔尊横扫天庭之际，星宿以合道天意暗中布局化解灭顶之灾。', eventIds: ['ev-star-assimilation'] },
    { id: 'r-sc-rl', source: 'star-constellation', target: 'red-lotus', type: 'enemy', label: '宿命棋盘对决', description: '红莲以百万次轮回破损宿命蛊，是星宿三百万年合道布局中最棘手的变数。', eventIds: ['ev-star-assimilation', 'ev-red-lotus-damages-fate'] },
    { id: 'r-sc-gl', source: 'star-constellation', target: 'genesis-lotus', type: 'ally', label: '天庭三代仙尊', description: '同属天庭正统仙尊，在宿命大战与神帝城布局中遥相呼应。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-sc-gs', source: 'star-constellation', target: 'giant-sun', type: 'enemy', label: '天庭与长生天之争', description: '疯魔窟复活后，星宿与巨阳围绕中洲与北原主导权激烈对峙。', eventIds: ['ev-crazed-demon-cave-war', 'ev-great-love-venerable'] },
    { id: 'r-sc-ss', source: 'star-constellation', target: 'spectral-soul', type: 'enemy', label: '镇压与操控', description: '幽魂本体一度被囚天庭，疯魔窟战后神智混乱更沦为星宿暗中算计利用的棋子。', eventIds: ['ev-crazed-demon-cave-war'] },
    { id: 'r-ss-pe', source: 'spectral-soul', target: 'paradise-earth', type: 'enemy', label: '杀戮与救赎', description: '乐土仙尊毕生都在清除幽魂魔尊留下的杀劫与血海祸患，一正一魔针锋相对。', eventIds: ['ev-spectral-soul-shadow-sect'] },
    { id: 'r-gs-lha', source: 'giant-sun', target: 'long-hair-ancestor', type: 'ally', label: '礼聘筑真阳楼', description: '巨阳仙尊三次登门请动长毛老祖，联手铸就威震北原的八十八角真阳楼。', eventIds: ['ev-giant-sun-true-yang'] },
    { id: 'r-th-lha', source: 'thieving-heaven', target: 'long-hair-ancestor', type: 'ally', label: '炼道知己', description: '盗天魔尊与长毛老祖相交甚笃，曾托其炼制诸多盗道与宇道奇蛊。', eventIds: ['ev-thieving-heaven-inheritance'] },
    { id: 'r-rs-lim', source: 'reckless-savage', target: 'limitless', type: 'ally', label: '疯魔窟留皮', description: '狂蛮魔尊与无极存在隐秘约定，在疯魔窟留下珍贵变化道遗产。', eventIds: ['ev-crazed-demon-cave-war'] },
    { id: 'r-gs-pe', source: 'giant-sun', target: 'paradise-earth', type: 'rival', label: '疯魔窟交锋', description: '疯魔窟第八层大战中巨阳对乐土的慈悲与天道筹谋始终高度戒备。', eventIds: ['ev-crazed-demon-cave-war'] },

    // ==================== 天庭、长生天与影宗阵营网 ====================
    { id: 'r-dl-rl', source: 'duke-long', target: 'red-lotus', type: 'mentor', label: '恩师与叛徒', description: '龙公一手将红莲抚育为天庭希望，却因宿命铁律迫使爱徒反目成仇，成为龙公毕生心痛。', eventIds: ['ev-red-lotus-damages-fate'] },
    { id: 'r-dl-fjh', source: 'duke-long', target: 'feng-jinhuang', type: 'mentor', label: '大梦护道师徒', description: '龙公将凤金煌收为关门弟子，倾力护持未来大梦仙尊成长。', eventIds: ['ev-first-fate-war'] },
    { id: 'r-dl-ws', source: 'duke-long', target: 'wu-shuai', type: 'enemy', label: '灭族之仇', description: '龙公虽为龙人始祖，但为护人族正统亲手覆灭龙人一脉，与吴帅结下跨越百万年的血海深仇。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-dl-zw', source: 'duke-long', target: 'fairy-zi-wei', type: 'ally', label: '天庭双擎', description: '宿命大战前夕一武一智共同支撑天庭大局。', eventIds: ['ev-first-fate-war'] },
    { id: 'r-dl-cy', source: 'duke-long', target: 'chen-yi', type: 'ally', label: '天庭同袍', description: '并肩死守天庭，共抗五域联军。', eventIds: ['ev-first-fate-war', 'ev-second-fate-war'] },
    { id: 'r-sc-zw', source: 'star-constellation', target: 'fairy-zi-wei', type: 'mentor', label: '智道衣钵', description: '紫薇仙子执掌星宿棋盘，承继天庭智道体系，后却遭幽魂暗手反叛。', eventIds: ['ev-first-fate-war', 'ev-second-fate-war'] },
    { id: 'r-gl-cy', source: 'genesis-lotus', target: 'chen-yi', type: 'mentor', label: '元莲传人', description: '陈衣出自天莲派，执掌元莲仙尊因果神树与画道后手。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-gs-qdl', source: 'giant-sun', target: 'qin-dingling', type: 'enemy', label: '昔日妃子·反目入天庭', description: '秦鼎陵原为巨阳爱妃，因道念分歧转投天庭，成为天庭克制长生天运道的重要王牌。', eventIds: ['ev-second-fate-war', 'ev-crazed-demon-cave-war'] },
    { id: 'r-gs-bsc', source: 'giant-sun', target: 'bing-saichuan', type: 'subordinate', label: '长生天忠臣', description: '冰塞川沉睡三十万年，大时代率长生天劲旅奇袭天庭并迎回巨阳复活。', eventIds: ['ev-first-fate-war', 'ev-second-fate-war', 'ev-crazed-demon-cave-war'] },
    { id: 'r-gs-hll', source: 'giant-sun', target: 'hei-loulan', type: 'subordinate', label: '黄金血脉后裔', description: '黑楼兰携大力真武体投入长生天，受巨阳仙尊器重培养。', eventIds: ['ev-crazed-demon-cave-war'] },
    { id: 'r-ss-pm', source: 'spectral-soul', target: 'purple-mountain', type: 'kin', label: '幽魂首分身', description: '紫山真君为幽魂七大分身之首，以身入局替影宗谋划十万年。', eventIds: ['ev-spectral-soul-shadow-sect', 'ev-shadow-sect-inheritance'] },
    { id: 'r-ss-bq', source: 'spectral-soul', target: 'bo-qing', type: 'kin', label: '剑道伪尊分身', description: '幽魂最惊艳的分身，差一步成就九转剑道尊者。', eventIds: ['ev-spectral-soul-shadow-sect'] },
    { id: 'r-ss-ywx', source: 'spectral-soul', target: 'ying-wuxie', type: 'kin', label: '纯梦分身', description: '幽魂为义天山炼胎专门准备的纯梦求真体分身。', eventIds: ['ev-yi-tian-mountain'] },
    { id: 'r-ss-zw', source: 'spectral-soul', target: 'fairy-zi-wei', type: 'subordinate', label: '暗手魂奴', description: '紫薇长期搜魂幽魂本体反遭潜移默化种下魂道暗手，宿命大战末段倒戈追随幽魂。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-pe-lwy', source: 'paradise-earth', target: 'lu-weiyin', type: 'mentor', label: '南疆传人', description: '陆畏因继承乐土仙尊遗志，守护南疆蘑菇人乐土直至疯魔窟之战。', eventIds: ['ev-crazed-demon-cave-war'] },
    { id: 'r-pe-sshang', source: 'paradise-earth', target: 'shen-shang', type: 'mentor', label: '封印度化', description: '乐土曾以慈悲手段帮沈伤压制狂暴黑火，使沈伤心怀感念。', eventIds: ['ev-east-sea-qi-sea'] },
    { id: 'r-lha-langya', source: 'long-hair-ancestor', target: 'lang-ya-land-spirit', type: 'kin', label: '执念化灵', description: '长毛老祖陨落后执念化为琅琊地灵，守望毛民崛起与天下炼道真传。', eventIds: ['ev-lang-ya-defense'] },
    { id: 'r-rl-fjg', source: 'red-lotus', target: 'feng-jiuge', type: 'mentor', label: '点化命运歌', description: '红莲魔尊提前将命运歌关键奥义交予凤九歌，造就宿命大战最震撼的逆转一幕。', eventIds: ['ev-second-fate-war'] },

    // ==================== 中洲与北原情感/家族线 ====================
    { id: 'r-fjg-bq', source: 'feng-jiuge', target: 'bai-qing', type: 'kin', label: '正魔佳偶', description: '凤九歌以魔道之姿力压十大古派，终与灵缘斋白晴仙子结为道侣。', eventIds: ['ev-hu-immortal-blessed-land'] },
    { id: 'r-fjg-fjh', source: 'feng-jiuge', target: 'feng-jinhuang', type: 'kin', label: '父女', description: '凤九歌爱女如命，凤金煌亦以绝世父亲为骄傲。', eventIds: ['ev-hu-immortal-blessed-land'] },
    { id: 'r-bq-fjh', source: 'bai-qing', target: 'feng-jinhuang', type: 'kin', label: '母女', description: '白晴仙子倾力护持女儿凤金煌踏上梦道之路。', eventIds: ['ev-hu-immortal-blessed-land'] },
    { id: 'r-zly-mhy', source: 'zhao-lianyun', target: 'ma-hongyun', type: 'kin', label: '生死挚爱', description: '北原患难定情，赵怜云为救马鸿运甘愿涉险九死一生，感召九转恋爱蛊认主。', eventIds: ['ev-northern-snowy-mountain', 'ev-reverse-flow-river'] },
    { id: 'r-xh-mhy', source: 'old-ancestor-xue-hu', target: 'ma-hongyun', type: 'enemy', label: '抓捕炼蛊', description: '雪胡老祖擒获马鸿运作为炼制鸿运齐天蛊的主材，引发大雪山与逆流河大战。', eventIds: ['ev-northern-snowy-mountain', 'ev-reverse-flow-river'] },
    { id: 'r-bnb-trn', source: 'bai-ningbing', target: 'tie-ruonan', type: 'ally', label: '三王临时联手', description: '白凝冰在三王传承暗中联络铁若男设局围杀方源，险些改写全书走向。', eventIds: ['ev-three-kings-inheritance'] },
    { id: 'r-bnb-ywx', source: 'bai-ningbing', target: 'ying-wuxie', type: 'ally', label: '影宗同盟', description: '白凝冰借影宗交易化作龙人之躯并曾协助影无邪对抗方源。', eventIds: ['ev-shadow-sect-inheritance'] },
    { id: 'r-fz-dl', source: 'fang-zheng', target: 'duke-long', type: 'subordinate', label: '天庭提携', description: '方正在天庭受龙公与秦鼎陵器重，执掌诛魔榜对抗胞兄方源。', eventIds: ['ev-second-fate-war'] },
    { id: 'r-fz-qdl', source: 'fang-zheng', target: 'qin-dingling', type: 'subordinate', label: '天庭栽培', description: '秦鼎陵主持天庭期间重点培养方正作为血道与诛魔榜核心。', eventIds: ['ev-second-fate-war'] },

    // ==================== 《人祖传》人祖十绝体谱系 ====================
    { id: 'r-rz-vgs', source: 'ren-zu', target: 'verdant-great-sun', type: 'kin', label: '父与长子', description: '人祖长子太日阳莽，豪放逐自由，因饮酒得神游蛊却最终折翼生死门。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-dam', source: 'ren-zu', target: 'desolate-ancient-moon', type: 'kin', label: '父与次女', description: '人祖次女古月阴荒，为解救父亲深入光阴长河与生死门，至孝坚韧。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-ndis', source: 'ren-zu', target: 'northern-dark-ice-soul', type: 'kin', label: '父与三子', description: '人祖第三子，开创北冥冰魄绝体之源。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-bfs', source: 'ren-zu', target: 'boundless-forest-samsara', type: 'kin', label: '父与四女', description: '人祖第四女，森海轮回绝体之源。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-bglb', source: 'ren-zu', target: 'blazing-glory-lightning-brilliance', type: 'kin', label: '父与五子', description: '人祖第五子，炎煌雷泽绝体之源。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-mgwe', source: 'ren-zu', target: 'myriad-gold-wondrous-essence', type: 'kin', label: '父与六女', description: '人祖第六女，万金妙华绝体之源。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-gstm', source: 'ren-zu', target: 'great-strength-true-martial', type: 'kin', label: '父与七子', description: '人祖第七子，大力真武绝体之源。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-rz-cwh', source: 'ren-zu', target: 'carefree-wisdom-heart', type: 'kin', label: '父与八女', description: '人祖第八女，逍遥智心绝体之源，智道灵秀。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-vgs-dam', source: 'verdant-great-sun', target: 'desolate-ancient-moon', type: 'kin', label: '兄妹相寻', description: '古月阴荒曾步入生死门营救兄长太日阳莽与父亲人祖。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-gstm-cwh', source: 'great-strength-true-martial', target: 'carefree-wisdom-heart', type: 'kin', label: '力与智并行', description: '《人祖传》中力道与智道两脉绝体子女的鲜明对照。', eventIds: ['ev-renzu-birth'] },
    { id: 'r-ndis-bnb', source: 'northern-dark-ice-soul', target: 'bai-ningbing', type: 'mentor', label: '绝体血脉渊源', description: '白凝冰身负后世十绝体之一的「北冥冰魄体」，源出人祖三子。', eventIds: ['ev-qingmao-destruction'] },
    { id: 'r-gstm-hll', source: 'great-strength-true-martial', target: 'hei-loulan', type: 'mentor', label: '绝体血脉渊源', description: '黑楼兰身负「大力真武体」，承袭人祖七子力道极致天赋。', eventIds: ['ev-northern-plains-imperial-court'] }
  ];

  const GRAPH_PRESETS = [
    {
      id: 'all-core',
      name: '核心全景',
      desc: '贯穿五域与尊者时代的 24 位最核心人物关系星图',
      focalCharacterId: 'fang-yuan',
      characterIds: [
        'fang-yuan', 'star-constellation', 'giant-sun', 'spectral-soul', 'red-lotus',
        'thieving-heaven', 'limitless', 'paradise-earth', 'duke-long', 'feng-jiuge',
        'bai-ningbing', 'wu-yong', 'purple-mountain', 'ying-wuxie', 'fairy-zi-wei',
        'bing-saichuan', 'qi-sea-ancestor', 'wu-shuai', 'fang-zheng', 'lang-ya-land-spirit',
        'hei-loulan', 'zhao-lianyun', 'ma-hongyun', 'lu-weiyin'
      ]
    },
    {
      id: 'venerables',
      name: '十尊博弈',
      desc: '古往今来十位九转尊者与炼天魔尊方源的跨时代棋局',
      focalCharacterId: 'fang-yuan',
      characterIds: [
        'fang-yuan', 'primordial-origin', 'star-constellation', 'limitless', 'reckless-savage',
        'red-lotus', 'genesis-lotus', 'thieving-heaven', 'giant-sun', 'spectral-soul',
        'paradise-earth', 'duke-long', 'long-hair-ancestor'
      ]
    },
    {
      id: 'fangyuan-web',
      name: '方源羁绊',
      desc: '方源从青茅山走向九转尊者之路上的分身、盟友、红颜与死敌',
      focalCharacterId: 'fang-yuan',
      characterIds: [
        'fang-yuan', 'bai-ningbing', 'fang-zheng', 'shang-xinci', 'tie-ruonan',
        'tai-bai-yunsheng', 'hei-loulan', 'lang-ya-land-spirit', 'first-gen-gu-yue',
        'qi-sea-ancestor', 'zhan-budu', 'wu-shuai', 'fang-dichang', 'ying-wuxie',
        'purple-mountain', 'wu-yong', 'lu-weiyin', 'shen-shang', 'old-ancestor-xue-hu'
      ]
    },
    {
      id: 'fate-war',
      name: '宿命大战',
      desc: '天庭、长生天、影宗与五域联军围绕宿命蛊爆发的终极阵营对决',
      focalCharacterId: 'duke-long',
      characterIds: [
        'duke-long', 'fang-yuan', 'red-lotus', 'star-constellation', 'genesis-lotus',
        'fairy-zi-wei', 'chen-yi', 'qin-dingling', 'feng-jiuge', 'feng-jinhuang',
        'bai-qing', 'bing-saichuan', 'giant-sun', 'wu-yong', 'wu-shuai',
        'fang-zheng', 'spectral-soul', 'purple-mountain', 'bo-qing', 'ying-wuxie'
      ]
    },
    {
      id: 'renzu-lineage',
      name: '人祖十子',
      desc: '《人祖传》人祖、八大知名绝体子女与后世十绝体传人谱系',
      focalCharacterId: 'ren-zu',
      characterIds: [
        'ren-zu', 'verdant-great-sun', 'desolate-ancient-moon', 'northern-dark-ice-soul',
        'boundless-forest-samsara', 'blazing-glory-lightning-brilliance', 'myriad-gold-wondrous-essence',
        'great-strength-true-martial', 'carefree-wisdom-heart', 'bai-ningbing', 'hei-loulan'
      ]
    }
  ];

  return { RELATION_LIST, GRAPH_PRESETS };
});
