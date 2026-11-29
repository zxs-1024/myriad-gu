# 蛊界典籍 · 视觉风格圣经（Style Bible）

> **定调方案**：**方案 C · 暗黑仙侠 · 典藏卡牌原画风**（Scheme C: Eastern Dark Xianxia Collectible TCG Splash Art）
> **标杆基准图**：`gu-zhen-ren-codex/assets/concepts/wisdom-gu/scheme-c-cardart.png`（智慧蛊）
> **适用范围**：`gu-zhen-ren-codex` 全量 98 条（及后续扩充）蛊虫、仙蛊屋、仙道杀招、炼道杀招、凡道杀招实体卡面原画与全屏「查看大图」高清典藏展示。

---

## 1. 锁定视觉公式（Scheme C Core Formula）

### 1.1 核心画风与光影语言
全图鉴统一采用**「顶级东方暗黑奇幻集换卡牌（TCG）原画质感」**——以浓墨重彩的厚涂笔触、极具戏剧张力的明暗对比（chiaroscuro）与九转仙道神辉，还原《蛊真人》波澜壮阔、幽邃凌厉的蛊界美学，同时天然兼容蛊虫、仙蛊屋与各类大杀招的跨品类表现：

1. **笔触与材质表现（Painterly Dark Xianxia Concept Art）**：
   - 高完成度厚涂数码原画风格（非二次元赛璐璐平涂、非廉价塑料 3D），强调古铜鎏金甲壳、晶莹玉骨、沧桑仙楼、幽冥灵雾与炽烈道痕流光的真实体积与手工笔触层次。
2. **核心戏剧光影（Dramatic Chiaroscuro & Rim Lighting）**：
   - 强逆光/侧逆光勾勒主体锐利轮廓（crisp golden or path-tinted rim light），主体暗部沉稳压暗、亮部聚焦于核心道纹与神辉发光源，确保缩略图一眼吸睛、点开大图细节经得起推敲。
3. **道痕光效体系（Luminous Dao-Mark Halos & Sparks）**：
   - 以同心流光星环、细密星芒丝线（starlight filaments）、暗调灵雾（dark spiritual mist）与漂浮星火微尘（floating sparks/embers）营造「悬浮于虚空中的绝世奇珍」史诗氛围。
4. **背景与边缘融合锁死**：
   - **背景**：深邃午夜玄墨虚空（`#0D0C0A` 过渡至中心微弱暗夜幽光 `#141210`～`#1B1611`）。
   - **边缘**：四边必须自然淡入 `#0D0C0A` 纯暗玄墨，无硬边界、无高亮贴边截断，无缝契合玄墨鎏金卡片圆角框与全屏灯箱。
5. **构图与硬性禁区（Zero-Tolerance Negatives）**：
   - **1:1 正方满画幅构图**，视觉主体居中且四周保留 **12%–15% 暗色呼吸留白**（外围星芒与流雾可自然延展，核心主体不被 `4:3` 列表卡裁切）。
   - **严禁**：任何文字、汉字、字母、数字、书法铭文、红印章、卡牌 UI 边框、画框、属性图标、水印签名。

---

### 1.2 全流派光影、氛围与特效映射表（Per-Path Lighting & VFX Palette）

严格对齐 `core/schema.js` 中 33 个流派定义（标 `★` 为当前 98 条数据集已启用流派）：

| 流派 ID | 流派名 | 对应色值 | 主体材质与色调基底 | 核心光效与道痕异象 | 暗调氛围背景点缀 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `wisdom` ★ | 智道 | `#5BA9D6` | 鎏金古铜 / 暗琥珀星壳 | 璀璨金色智慧光环、星轨念头流丝（推演系可融冷星青光） | 深墨星海、飘散金尘 |
| `human` ★ | 人道 | `#E8BE5A` | 晶莹灵玉 / 辉金神躯 | 浩瀚金白人道神辉、众生微光星潮 | 暗金霞雾、微暖圣光尘 |
| `heaven` ★ | 天道 | `#F0DFAA` | 霜白圣玉 / 淡金天纹 | 宏大淡金天轨巨环、冷峻法则射线 | 苍茫玄夜、高寒星穹 |
| `time` ★ | 宙道 | `#B8CCE0` | 枯木鎏金 / 银蓝时晶 | 银蓝光阴长河波纹、残影时轮刻度环 | 幽暗时雾、流动银沙 |
| `space` ★ | 宇道 | `#8C72D8` | 幽紫玄晶 / 银星羽纹 | 紫银虚空裂隙、星图折跃环 | 深邃星云、扭曲微光 |
| `refinement` ★ | 炼道 | `#E0893D` | 灼暗青铜 / 熔金矿石 | 熔橙炉火流纹、赤金法则锁链与淬炼火星 | 焦黑玄烟、炽热火星 |
| `strength` ★ | 力道 | `#C46A3B` | 重铠古铜 / 裂纹赤岩 | 霸道古铜冲击气浪、赤金蛮力脉动 | 沉郁暗褐尘暴、暗金余烬 |
| `blood` ★ | 血道 | `#C9404A` | 暗红血晶 / 乌黑骨甲 | 凶戾深绯血气漩涡、鲜红道痕电弧 | 浓暗血雾、猩红火星 |
| `soul` ★ | 魂道 | `#4CB8A8` | 墨绿玄骨 / 幽冥黑甲 | 幽碧青色魂火流烟、噬魂符环 | 阴冷幽冥黑雾、碧青鬼火 |
| `luck` ★ | 运道 | `#E5C96B` | 流金琥珀 / 耀金瑞纹 | 绚丽流金鸿运星轮、祥云光带 | 暗金虚空、璀璨金屑 |
| `rule` ★ | 律道 | `#D1A76C` | 庄严鎏铜 / 古玉矩尺 | 极对称暖金几何法阵、秩序光棱 | 幽暗玄底、精确金色微粒 |
| `transformation` ★ | 变化道 | `#78B67A` | 翠鳞玄甲 / 幻彩灵羽 | 翠绿与暖金交织的螺旋蜕变光带 | 暗幽丛林雾气、翠色星尘 |
| `theft` ★ | 盗道 | `#8398AD` | 乌银玄铁 / 幽影烟晶 | 鬼魅银灰丝线、无声窃光暗芒 | 漆黑夜幕、冷银微尘 |
| `sword` ★ | 剑道 | `#DCE6F0` | 寒霜陨铁 / 霜白剑晶 | 撕裂虚空的银白剑气弧光、凛冽锋芒 | 墨黑夜空、飞溅冷白星花 |
| `dream` ★ | 梦道 | `#B979CC` | 霓虹紫晶 / 幻月薄纱 | 朦胧紫粉梦幻星环、虚实折射光晕 | 幽紫梦境迷雾、七彩微尘 |
| `wood` ★ | 木道 | `#6FB37D` | 苍翠神木 / 翡翠莲瓣 | 盎然碧绿生机光流、飘落灵叶金尘 | 深翠暗夜、萤火绿芒 |
| `qi` ★ | 气道 | `#7CC6C9` | 青玉灵躯 / 苍白流云 | 浩瀚青白气浪漩涡、太古灵息长带 | 玄墨云海、清冷气雾 |
| `earth` ★ | 土道 | `#B58D5B` | 厚重赭岩 / 鎏金古玉 | 沉稳土金地脉光纹、山岳浮石碎尘 | 深褐玄夜、浮空金砂 |
| `dark` ★ | 暗道 | `#7C7294` | 哑光黑曜 / 暗紫玄鳞 | 蚀月暗紫微晕、吞噬光线的阴影流丝 | 极黑深渊、微弱紫灰星点 |
| `light` ★ | 光道 | `#F2DE9B` | 耀金白晶 / 炽白羽甲 | 炽烈圣金光芒射线、耀眼日轮光环 | 暗墨对比背景、金白光斑 |
| `water` ★ | 水道 | `#5A9BD4` | 沧蓝琉璃 / 深海玄鳞 | 奔涌海蓝水幕漩涡、晶莹水珠逆光 | 深海墨蓝暗底、飞沫银光 |
| `bone` ★ | 骨道 | `#D4CCB8` | 象牙森骨 / 暗银骨刺 | 苍白冷玉灵辉、森寒骨刺寒芒 | 幽黑骨雾、灰白骨尘 |
| `food` ★ | 食道 | `#C28D64` | 琥珀饕餮 / 暖棕灵甲 | 吞噬旋涡暖赭金流光、奇异灵韵波纹 | 暗棕幽底、暖金微粒 |
| `enslavement` ★ | 奴道 | `#9D8563` | 暗铜锁甲 / 褐金兽纹 | 暗金御魂锁链光纹、统御波纹环 | 深褐暗雾、沉金火星 |
| `wind` ★ | 风道 | `#7AC4A8` | 碧青疾羽 / 苍翠风刃 | 凌厉青碧疾风龙卷、弧形风刃流光 | 暗青夜幕、飞旋流光丝 |
| `sound` ★ | 音道 | `#D98CA8` | 鎏金玉磬 / 绯金灵羽 | 璀璨玫金同心音波环、律动光弦 | 暗夜玄墨、跳跃金红音尘 |
| `fire` ★ | 炎道 | `#E06046` | 熔岩赤甲 / 灼黑焦铜 | 狂暴赤橙仙火光焰、爆裂火星环 | 烟黑焦夜、飞扬赤金火星 |
| `ice` | 冰雪道 | `#85D1F0` | 极寒冰晶 / 霜蓝玄甲 | 凌冽冰蓝霜花星阵、寒雾冰棱 | 极夜玄黑、飘零冰晶碎屑 |
| `formation` | 阵道 | `#94A3D4` | 靛青星石 / 鎏金铜枢 | 精密多层靛蓝星阵几何线、节点光柱 | 深靛暗夜、规则星点 |
| `painting` | 画道 | `#C49A84` | 丹青卷轴 / 墨金灵体 | 飞白水墨与烫金颜料交融的写意灵流 | 玄墨宣雾、点金墨花 |
| `pill` | 丹道 | `#D4A054` | 鎏金仙丹 / 朱砂玉壳 | 温润丹金宝光、氤氲灵药祥烟 | 深墨幽底、柔和金烟 |
| `phantom` | 虚道 | `#97A8B8` | 半透烟灵 / 银灰虚影 | 虚实难辨的银雾叠影、幽微穿透环 | 漆黑虚空、冷灰薄雾 |
| `poison` | 毒道 | `#78A85A` | 幽绿毒甲 / 紫黑棘刺 | 诡谲碧绿毒雾流丝、腐蚀微光泡影 | 墨绿暗雾、幽毒萤火 |

---

### 1.3 转数画面气场分级（Rank Tier Intensity Control）

为避免高密特效在两列图鉴列表中互相抢眼，严格按 `core/schema.js` 的三档 `tier` 控制光环密度与最高亮度：

- **凡蛊 / 凡阶（1–5 转，`mortal`）**：
  - **克制聚焦**：无满屏爆裂光环；以单层柔和侧逆光 + 少量细碎微尘烘托神秘感，主体体积清晰、暗调比重更高（暗区占画幅 ~65%）。
- **仙蛊 / 仙阶（6–8 转，`immortal`）**：
  - **凌厉华贵**：加入清晰可辨的流派道痕流丝或单/双层光环、明显高光反差与飘浮灵雾，形成强烈的「珍稀典藏卡」焦点感。
- **九转尊蛊（9 转，`venerable`）**：
  - **史诗压迫感**：多层交错星轨/神辉光环、极致明暗对比与漫天星火粒子，一眼树立「至高九转尊阶」的视觉巅峰（严格对齐标杆图 `scheme-c-cardart.png`）。

---

## 2. 高清大图输出规范与微信包体策略（Zoom-Ready Spec）

为全面支持小程序 `wx.previewImage` 与网页版 `#imageLightbox` 全屏**查看大图**体验，原画输出规格升级为高清 640 档：

### 2.1 生产输出与命名规范
- **存放路径**：`gu-zhen-ren-codex/assets/gu/<id>.jpg`（与 `data/gu.js` 的 `item.id` 严格一致）。
- **分辨率**：**`640 × 640 px`**（1:1 正方形；满足手机端全屏放大查看与桌面端灯箱预览的锐利细节要求，不再出现 384px 放大模糊）。
- **编码与画质**：**JPEG，Quality `85`**（不透明 `#0D0C0A` 暗底图使用渐进式/优化 JPEG，色彩过渡平滑、无暗部色带）。
- **单图目标体积**：**`65 KB – 95 KB` / 张**（硬上限 `110 KB`；若单张特效极密导致超过 110 KB，可微调至 Quality `82` 并确认放大后无明显压缩块）。
- **标准转换与压缩命令**：
  ```bash
  # 方式 1：macOS 原生 sips
  sips -Z 640 -s format jpeg -s formatOptions 85 input.png --out gu-zhen-ren-codex/assets/gu/<id>.jpg

  # 方式 2：Python Pillow（推荐批量产出，优化霍夫曼表与渐进加载）
  python3 -c "from PIL import Image; im=Image.open('input.png').convert('RGB').resize((640,640), Image.LANCZOS); im.save('out.jpg','JPEG',quality=85,optimize=True,progressive=True)"
  ```

### 2.2 微信小游戏 `< 2048 KB` 包体扩展策略（缩放至 98 张卡）
`scripts/verify-project.mjs` 强制校验主包与单分包均 `< 2048 KB`（当前基础代码+数据约 `~342 KB`）：

| 规模阶段 | 实图数量 | 640px 预估总体积 | 推荐落地方案 | 主包体积控制 |
| :--- | :---: | :---: | :--- | :--- |
| **首批旗舰典藏（当前）** | 6–15 张（九转核心 + 人气名蛊/杀招） | ~0.5–1.3 MB | 直接内置主包 `assets/gu/`，零网络依赖、开屏秒开 | 主包 ~0.85–1.65 MB（安全 `< 2048 KB`） |
| **中规模离线图库** | 25–45 张 | ~2.0–3.8 MB | 拆入 **独立图片分包**（如 `subpackages/gu-art-1/`、`subpackages/gu-art-2/`，每分包独享 2048 KB 限额，按需加载） | 主包维持 ~342 KB |
| **全量 98 张（正式上线推荐）** | 98+ 张 | ~6.5–9.0 MB | **微信云存储 / 对象存储 CDN**（HTTPS 加速），`data/gu.js` 中 `image` 指向 CDN 地址（或保留 Top 10 热门卡在本地、其余走 CDN）；断网/加载失败时自动无缝降级为内置 SVG 道痕徽记 | 主包 < 1.1 MB，总包体无上限，支持 640px 甚至 1024px 高清大图预览 |

> **打包防超限红线**：`project.config.json` 的 `packOptions.ignore` 与 `scripts/verify-project.mjs` 已排除 `assets/concepts` 与 `assets/gu/STYLE_BIBLE.md`，严禁将未压缩的 1024px PNG 原图放入主包目录。

---

## 3. 五维品类原画区分规范（5-Category Splash Art Differentiation）

配合五维分类体系（`gu` / `gu_house` / `immortal_killer_move` / `refinement_killer_move` / `mortal_killer_move`），每类条目拥有截然不同的**构图视角、视觉主体与能量表达**，确保用户一眼区分品类：

### 3.1 蛊虫（`gu` — 74 条）
- **原画定位**：**「悬浮于幽暗虚空的灵性异虫 / 神物圣体」**（Heroic Levitating Mythical Gu Entity）。
- **构图与细节**：
  - 优先采用 **3/4 俯视英雄角或斜向飞腾构图**，严格还原原著 `appearance` 特征（甲壳、蝉翼、玉莲、水晶婴胎、七彩蚕、星眸蝶等）。
  - 重点刻画生物甲壳/羽翼/晶体的强逆光金属或玉石质感，周围环绕流派光环与漂浮星火。

### 3.2 仙蛊屋（`gu_house` — 8 条）
- **原画定位**：**「镇压天地的浮空暗黑仙侠圣殿 / 鎏金飞楼」**（Monumental Floating Immortal Fortress / Sky Pavilion）。
- **构图与细节**：
  - 采用 **仰视或 3/4 宏大鸟瞰视角**，展现八角真阳楼、天庭监天塔、白玉仙宫、虚空巨舟等建筑体量感。
  - 深色飞檐斗拱与殿基浮现发光阵纹，殿宇下方翻涌幽暗仙雾与金色流云，窗户与穹顶透出威严仙光。
  - **严禁在牌匾、旗幡或柱子上出现任何文字或乱码汉字！**

### 3.3 仙道杀招（`immortal_killer_move` — 6 条，标识色 `#C69CF2`）
- **原画定位**：**「震撼天地的仙道异象 / 宏大法术器象爆裂」**（Epic Cosmic Spell Manifestation & Grand Dao Phenomenon）。
- **构图与细节**：
  - 画面无单一“活虫”或“静态建筑”，改为**视觉冲击极强的宏大法术异象**——如旋转的天穹音律光环（《命运歌》）、倒卷九天的玄水漩涡与护身神印（《逆流护身印》）、亿万金色虚影奔涌（《万我》）、紫黑幽魂遮蔽星海（《鬼不觉》）。
  - 在流派主色调基础上，允许融入一抹**仙道杀招专属星紫金辉（`#C69CF2` 过渡至暖金）**作为高位杀招识别锚点。

### 3.4 炼道杀招（`refinement_killer_move` — 5 条，标识色 `#F0A45D`）
- **原画定位**：**「以天地为炉的炼蛊大阵 / 熔金淬炼奇观」**（Dramatic Alchemical Transmutation Vortex & Dao-Refining Crucible）。
- **构图与细节**：
  - 以**悬浮炼蛊光阵、玄黑星火古炉或阴阳天地隔绝球界**为视觉中心，呈现万材化光、凝练仙蛊的炽烈瞬间。
  - 按具体法门强化元素碰撞：极寒冰晶淬炼（《冰炼法》）、青风赤火双龙盘绕（《风火炼蛊法》）、猩红血涡炼化（《血炼法》）、多重鎏金天球封禁天地（《隔绝天地炼蛊法》）。
  - 焦光核心凸显**炼道熔金橙辉（`#F0A45D`）**，与仙道杀招的星紫神辉明确区分。

### 3.5 凡道杀招（`mortal_killer_move` — 5 条，标识色 `#8CC9A4`）
- **原画定位**：**「凛冽凶悍的近战法身 / 具象战甲战具杀气」**（Focused Ferocious Combat Aura & Tangible Martial Manifestation）。
- **构图与细节**：
  - 刻意与六转以上仙道杀招拉开“神域 vs 实战”的量级差：**收紧镜头焦距，聚焦近战杀器、战甲或魔躯法身**（如暗黑六臂天尸魔影《六臂天尸王》、森寒磷火驱动的《白骨战车》、幽碧鬼火缠绕的《鬼火衣》、错金玉甲流光的《金缕玉衣》、三心熔炼魂火的《三心合魂》）。
  - 光环克制，以锐利边光与具象煞气/火焰为主，可点缀冷雅的**碧玉青芒（`#8CC9A4`）**或本流派微光，沉稳硬朗且绝不喧宾夺主。

---

## 4. 批量生图 Prompt 标准模板（Scheme C Production Template）

```text
Top-tier Eastern dark xianxia fantasy collectible card game (TCG) splash art of [ENTRY_ENGLISH_CONCEPT],
painterly high-craft digital illustration with dramatic chiaroscuro lighting and crisp rim highlights,
centered against a deep midnight Xuan-ink cosmos background (#0D0C0A).

Category form: [CATEGORY_FORM_BLOCK — e.g. heroic levitating mythical Gu creature / monumental floating dark-xianxia immortal pavilion emerging from spiritual clouds / epic cosmic immortal killer-move spell manifestation / dramatic alchemical Gu-refinement vortex and glowing Dao furnace / fierce close-quarters mortal martial manifestation or phantom battle relic].
Canonical appearance: [TRANSLATION OF data/gu.js appearance & key lore imagery].
Lighting, material & VFX: [PATH_MATERIAL_AND_VFX_FROM_TABLE_1.2], [RANK_INTENSITY_FROM_1.3], luminous swirling Dao-mark energy rings, starlight filaments, dark spiritual mist, and floating sparks.
Composition: 1:1 square full-bleed artwork, single strong focal subject centered with 12-15% dark #0D0C0A perimeter margin so outer edges blend seamlessly into #0D0C0A.

Strictly NO text, NO Chinese characters, NO letters, NO numbers, NO calligraphy, NO red seal stamps, NO UI or card frame borders, NO watermark.
```

---

## 5. 入库质检清单（5-Point Zoomable-Art QA Checklist）

每张生成图写入 `assets/gu/<id>.jpg` 前须逐项通过：
1. **无字纯净**：零汉字、零英文字母/伪文字牌匾、零印章、零卡牌边框、零水印。
2. **暗底无缝**：四周边缘平滑沉入 `#0D0C0A` 暗玄墨底，在列表卡与全屏灯箱中均无突兀灰框或生硬裁切。
3. **风格统一**：鲜明的暗黑仙侠 TCG 原画厚涂与戏剧光影（对齐 `scheme-c-cardart.png`），不混入扁平二次元、写实标本摄影或静态玉雕展品风。
4. **品类辨识**：蛊虫 / 仙蛊屋 / 仙道杀招 / 炼道杀招 / 凡道杀招五类视觉语言清晰可辨，且凡阶不抢九转风头。
5. **高清且达标**：`640 × 640` JPEG Quality `85`，单图 `65–95 KB`（≤ `110 KB`），在 `100%` 放大查看时暗部无明显块状噪点、高光星芒清晰锐利。
