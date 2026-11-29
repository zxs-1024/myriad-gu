(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexDataRenzuMeta = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RENZU_CHAPTERS = [
    {
      id: 'rz-ch1',
      chapterNo: 1,
      title: '第一章：人祖出世与奇蛊初逢',
      subtitle: '希望开窍 · 智与力 · 规矩方圆 · 态度为面具',
      theme: '初生凡躯如何在残酷天地间存活？从借力、借智到立规矩、戴态度，奠定蛊界生存铁律。',
      sections: [
        {
          id: 'rz-1-1',
          title: '一、希望蛊驱散三大困境',
          guIds: ['hope-gu'],
          characterIds: ['ren-zu'],
          allegory: '太古天地猛兽横行，人祖困于绝境面对三大困境束手无策；唯有将心托付给温暖微小的「希望蛊」，困境方才退避。这正是蛊师踏上修行之路、借希望蛊撞开空窍的源头寓言。',
          takeaway: '绝望最易摧毁心志，守住一缕希望方有破局的起点。'
        },
        {
          id: 'rz-1-2',
          title: '二、青春换力量，暮年求智慧',
          guIds: ['strength-gu', 'wisdom-gu', 'cognition-gu'],
          characterIds: ['ren-zu'],
          allegory: '人祖分别献出青壮年华与垂暮之年换取力量蛊与智慧蛊的助力，方知仅有蛮力易折、仅有智谋难行，唯有智与力相辅相成，方能与险恶环境抗衡。',
          takeaway: '年轻时凭血气拼力，年长后靠阅历修智，二者皆需代价。'
        },
        {
          id: 'rz-1-3',
          title: '三、规矩蛊擒拿智与力',
          guIds: ['rules-and-regulation-gu', 'strength-gu', 'wisdom-gu'],
          characterIds: ['ren-zu'],
          allegory: '智慧蛊与力量蛊高傲难驯，人祖却寻得「规矩蛊」，以规矩方圆之势一举将二者尽数擒获纳入掌中，首次领悟“无规矩不成方圆、借体制驭强者”的大道。',
          takeaway: '单打独斗不如立规借势，秩序与制度乃统御力量与智慧的钥匙。'
        },
        {
          id: 'rz-1-4',
          title: '四、态度蛊与心之面具',
          guIds: ['attitude-gu', 'self-gu'],
          characterIds: ['ren-zu'],
          allegory: '面对猛兽与异族的窥伺，人祖戴上态度蛊幻化的面具，懂得隐藏真实意图与情绪。也由此引出「态度乃是心之面具」的名言，成为后世八转态度蛊与见面曾相识的源典。',
          takeaway: '喜怒不形于色，学会在不同处境中展露恰当的姿态。'
        },
        {
          id: 'rz-1-5',
          title: '五、太日阳莽与神游定仙',
          guIds: ['divine-travel-gu', 'fixed-immortal-travel', 'freedom-gu'],
          characterIds: ['ren-zu', 'verdant-great-sun'],
          allegory: '人祖长子太日阳莽豪放不羁，饮天下四大美酒得「神游蛊」，乘太古九天光辉炼化出「定仙游」的线索深藏此节；却也因放纵傲慢与贪慕虚荣埋下坠落悲剧。',
          takeaway: '方源在三王传承绝境中正是悟透此节典故，以凡人之躯当场炼成定仙游。'
        }
      ]
    },
    {
      id: 'rz-ch2',
      chapterNo: 2,
      title: '第二章：生死门与宿命之网',
      subtitle: '太日坠落 · 古月救父 · 生死门 · 宿命与恋爱',
      theme: '生死既定、宿命如蛛网，人祖与子女直面天地最森严的法则，见证爱、勇气与自我觉醒。',
      sections: [
        {
          id: 'rz-2-1',
          title: '一、太日阳莽陨落生死门',
          guIds: ['fate-gu', 'reputation-gu'],
          characterIds: ['ren-zu', 'verdant-great-sun'],
          allegory: '长子太日阳莽沉醉于名声与追捧，步入九天却因虚荣失足坠入生死门，生机断绝。人祖悲痛欲绝，决意闯入生死门寻找复活长子之路。',
          takeaway: '虚名如烈酒，沉醉其中往往令人失去警觉、堕入深渊。'
        },
        {
          id: 'rz-2-2',
          title: '二、古月阴荒与宿命蛊现身',
          guIds: ['fate-gu', 'courage-gu', 'cognition-gu'],
          characterIds: ['ren-zu', 'desolate-ancient-moon'],
          allegory: '次女古月阴荒为救父亲勇闯绝险，直面高高在上、编织万物命运丝线的九转「宿命蛊」。宿命宣称死去之人绝不可生还，凡世一切皆有定轨。',
          takeaway: '揭示天道“损有余而补不足”与宿命不可逆的冰冷铁律。'
        },
        {
          id: 'rz-2-3',
          title: '三、荡魂山、落魄谷与胆识',
          guIds: ['guts-gu', 'cleanse-soul-gu'],
          characterIds: ['ren-zu', 'desolate-ancient-moon', 'northern-dark-ice-soul'],
          allegory: '生死门内矗立着荡魂山与落魄谷两大天地秘境，磨砺魂魄至极致；唯凭「胆识蛊」方能壮魂稳心、穿越绝谷，亦为后世幽魂魔尊开创魂道与方源经营荡魂山埋下伏笔。',
          takeaway: '真正的强大不仅在于肉身，更在于历经磨砺而不碎的魂魄与胆识。'
        },
        {
          id: 'rz-2-4',
          title: '四、恋爱蛊与自我蛊咬破宿命',
          guIds: ['love-gu', 'self-gu', 'fate-gu'],
          characterIds: ['ren-zu', 'desolate-ancient-moon'],
          allegory: '面对无解的宿命蛛网，「恋爱蛊」展露不受理智与宿命约束的奇迹之力，而「自我蛊」咬破宿命丝线的一瞬，为红莲魔尊与五域众生播下反抗宿命的种子。',
          takeaway: '宿命虽强，但爱与自我觉醒能撕开命运铁幕的第一道裂口。'
        }
      ]
    },
    {
      id: 'rz-ch3',
      chapterNo: 3,
      title: '第三章：逆流河、坚持与普通深渊',
      subtitle: '光阴长河 · 逆流而上 · 坚持蛊 · 脱离平庸',
      theme: '人生如逆水行舟，何以脱离平庸深渊、何以在逆流河中不沉没？全书最燃精神内核所在。',
      sections: [
        {
          id: 'rz-3-1',
          title: '一、误陷普通深渊与飞翔之志',
          guIds: ['faith-gu', 'freedom-gu', 'hope-gu'],
          characterIds: ['ren-zu', 'boundless-forest-samsara'],
          allegory: '人祖与子女跌入「普通深渊」，周遭满是安于现状、互相拉扯的泥沼。想要飞出普通深渊，必须抛弃随波逐流，凭信念与双翼独自挣扎向上。',
          takeaway: '脱离平庸的过程必然孤独且饱受拉扯，唯有坚定信念方可冲破重力。'
        },
        {
          id: 'rz-3-2',
          title: '二、踏入逆流河，独战命运洪流',
          guIds: ['perseverance-gu', 'faith-gu'],
          characterIds: ['ren-zu', 'great-strength-true-martial'],
          allegory: '逆流河中万蛊失效，一切外力尽归虚无，行者唯凭自身步伐逆着奔腾河水一步步向前。只要停下便会瞬间倒退，唯有永不言弃的「坚持蛊」能护人抵达彼岸。',
          takeaway: '第五卷方源正是凭此意境在逆流河封神，炼化坚持蛊、创出逆流护身印。'
        },
        {
          id: 'rz-3-3',
          title: '三、光阴长河与乾坤晶壁',
          guIds: ['spring-autumn-cicada', 'cognition-gu'],
          characterIds: ['ren-zu', 'desolate-ancient-moon', 'carefree-wisdom-heart'],
          allegory: '人祖窥见奔流不息的光阴长河与记录天地万象的乾坤晶壁，洞悉过往不可追却留痕、真理浩瀚如海却难寻永生之境。',
          takeaway: '呼应红莲石莲岛、无极疯魔窟与全书对“光阴”与“真理”的深层探索。'
        },
        {
          id: 'rz-3-4',
          title: '四、十绝体相继出世与力智之辨',
          guIds: ['strength-gu', 'wisdom-gu', 'self-strength-gu'],
          characterIds: ['ren-zu', 'great-strength-true-martial', 'carefree-wisdom-heart', 'blazing-glory-lightning-brilliance'],
          allegory: '大力真武、逍遥智心、炎煌雷泽等子女各具极致禀赋，却也因天赋过盛反成“十绝体”隐忧——过刚易折，唯有平衡与掌控方得长久。',
          takeaway: '极致的天赋往往伴随极致的反噬，正如白凝冰与黑楼兰的十绝体命运。'
        }
      ]
    },
    {
      id: 'rz-ch4',
      chapterNo: 4,
      title: '第四章：羽民、名利场与蓝海风云',
      subtitle: '财富蛊 · 名声蛊 · 自由的代价 · 人心博弈',
      theme: '走出荒野步入群体社会，财富、名声与自由交织成更复杂的牢笼，直指蛊界正魔博弈本质。',
      sections: [
        {
          id: 'rz-4-1',
          title: '一、财富蛊与无底欲壑',
          guIds: ['wealth-gu', 'rules-and-regulation-gu'],
          characterIds: ['ren-zu', 'myriad-gold-wondrous-essence'],
          allegory: '人祖与万金妙华寻得可化生万物的「财富蛊」，却发现贪婪没有尽头：当人成为财富的奴隶，反被利益牵着鼻子跌入算计与争斗之中。',
          takeaway: '资源是修行的工具而非目的，驾驭利益而非被利益吞噬。'
        },
        {
          id: 'rz-4-2',
          title: '二、名声蛊与众口铄金',
          guIds: ['reputation-gu', 'attitude-gu'],
          characterIds: ['ren-zu', 'myriad-gold-wondrous-essence'],
          allegory: '「名声蛊」赠人华美羽衣令世人仰望，却也引来嫉妒与苛责。方源一生弃正道虚名如敝履、又在大时代自封「大爱仙尊」，正是将名声彻底工具化的极致演绎。',
          takeaway: '名声既是武器也是枷锁，看透名利虚妄方能进退自如。'
        },
        {
          id: 'rz-4-3',
          title: '三、羽民与自由蛊的抉择',
          guIds: ['freedom-gu', 'fate-gu'],
          characterIds: ['ren-zu', 'verdant-great-sun'],
          allegory: '生来向往天空的羽民宁死不愿沦为奴隶，誓死追随「自由蛊」。这一段深刻映照了太古异人与人族、宿命与自由之间永无止境的冲突。',
          takeaway: '绝对的自由往往伴随孤绝的代价，却仍是生灵灵魂深处不灭的火光。'
        },
        {
          id: 'rz-4-4',
          title: '四、重返太古蓝海与迷惘之雾',
          guIds: ['cognition-gu', 'self-gu'],
          characterIds: ['ren-zu', 'carefree-wisdom-heart'],
          allegory: '历尽沧桑的人祖重回诞生之地太古蓝海，在层层迷雾中重新审视自我与天地万道的关系，意识到单凭个体之力终有极限。',
          takeaway: '见天地、见众生、最终见自己。'
        }
      ]
    },
    {
      id: 'rz-ch5',
      chapterNo: 5,
      title: '第五章：人海、衍生与众生万象',
      subtitle: '衍生蛊 · 化生万民 · 永恒追问 · 人道终章',
      theme: '人祖走完孤绝传奇的一生，以身投衍生蛊化作万千凡人，留下超越个体的浩瀚人道与永生悬念。',
      sections: [
        {
          id: 'rz-5-1',
          title: '一、十绝体凋零与人祖暮年',
          guIds: ['lifespan-gu', 'fate-gu'],
          characterIds: ['ren-zu', 'great-strength-true-martial', 'carefree-wisdom-heart', 'boundless-forest-samsara'],
          allegory: '纵使十位子女天资绝代，终究在天地灾劫与宿命流转中相继走向尽头。人祖历经白发人送黑发人的极致孤寂，体悟到连寿蛊也无法赋予真正永恒的残酷现实。',
          takeaway: '天道无情，万灵皆有尽时，这也是后世十尊皆难逃的终极命题。'
        },
        {
          id: 'rz-5-2',
          title: '二、人山人海与人道宏图',
          guIds: ['man-triumphing-heaven-gu', 'hope-gu', 'faith-gu'],
          characterIds: ['ren-zu'],
          allegory: '汇聚众生之力而成「人山人海」，一滴水易干涸，汇入人海则掀翻天威。这一意象直指《蛊真人》后期「人道」崛起、对抗天道宿命的核心主题。',
          takeaway: '众生虽弱，人道大兴之际却足以与天道分庭抗礼。'
        },
        {
          id: 'rz-5-3',
          title: '三、投身衍生蛊，化作五域万民',
          guIds: ['derivation-gu', 'self-gu'],
          characterIds: ['ren-zu'],
          allegory: '终章之中，人祖携十子遗骸与无尽感悟投入九转「衍生蛊」，化生出无数资质平庸却数量无穷的凡人——从此人族遍布五域，取代孤零零的十绝体开创漫长人族纪元。',
          takeaway: '衍生蛊既是人族诞生之炉，亦成为百万年后无极疯魔窟推演永生的阵眼。'
        },
        {
          id: 'rz-5-4',
          title: '四、永恒蛊之问与未完的征途',
          guIds: ['eternal-gu', 'perseverance-gu'],
          characterIds: ['ren-zu', 'fang-yuan'],
          allegory: '《人祖传》落幕之际，世间仍无永恒蛊现世，但人祖留下的勇气、希望、自我与坚持，在百万年后于古月方源与诸尊身上继续燃烧。',
          takeaway: '永生或许是虚妄，但追寻永生的过程本身，便是生命最璀璨的意义。'
        }
      ]
    }
  ];

  return { RENZU_CHAPTERS };
});
