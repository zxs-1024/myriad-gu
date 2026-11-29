#!/usr/bin/env node
/**
 * 社区设定库增量扩容脚本（适配 sgswzglwlx/gu-zhenren-lore 等 Markdown/JSON 设定文档）
 *
 * 用法示例：
 *   node gu-zhen-ren-codex/scripts/import-lore.mjs --input /path/to/gu-list.json --dry-run
 *   node gu-zhen-ren-codex/scripts/import-lore.mjs --input /path/to/gu-wiki.md --out data/gu-extra.local.js
 *
 * 功能：
 * 1. 支持 JSON 数组与标准 Markdown 二级/三级标题词条解析（例如 `### 某蛊虫` + `- 转数/流派/效用`）；
 * 2. 自动按中文名与 ID 与现有 data/gu.js 去重，不覆盖已精编卡片；
 * 3. 调用 core/schema.js 校验流派与字段规范，输出可直接挂载到 CodexStore 的扩展模块。
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const Schema = require(path.join(ROOT, 'core/schema.js'));
const { GU_LIST } = require(path.join(ROOT, 'data/gu.js'));

const PATH_NAME_TO_ID = Object.fromEntries(
  Object.values(Schema.PATHS).map((p) => [p.name, p.id])
);

const CN_RANK = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

function slugifyId(name, fallbackIdx) {
  const ascii = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (ascii.length >= 3) return ascii;
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  return `gu-ext-${Math.abs(hash).toString(36)}-${fallbackIdx}`;
}

function detectRank(text) {
  const m = String(text || '').match(/([一二三四五六七八九1-9])转/);
  if (!m) return 5;
  return CN_RANK[m[1]] || Number(m[1]) || 5;
}

function detectPath(text) {
  const str = String(text || '');
  for (const [name, id] of Object.entries(PATH_NAME_TO_ID)) {
    if (str.includes(name)) return id;
  }
  return 'human';
}

function detectCategory(rawName, body, rank, explicitCategory) {
  if (explicitCategory && Schema.GU_CATEGORIES[explicitCategory]) {
    return explicitCategory;
  }
  const combined = `${rawName || ''} ${body || ''}`;
  if (combined.includes('仙蛊屋') || /[屋楼塔宫阁亭车鼎殿盘]$/.test(String(rawName || ''))) {
    return 'gu_house';
  }
  if (combined.includes('炼道杀招') || combined.includes('炼蛊法') || /炼法$/.test(String(rawName || ''))) {
    return 'refinement_killer_move';
  }
  if (combined.includes('仙道杀招')) {
    return 'immortal_killer_move';
  }
  if (combined.includes('凡道杀招')) {
    return 'mortal_killer_move';
  }
  if (combined.includes('杀招')) {
    return Number(rank) >= 6 ? 'immortal_killer_move' : 'mortal_killer_move';
  }
  return 'gu';
}

function inferOriginType(category, explicitOrigin) {
  if (explicitOrigin && Schema.ORIGIN_TYPES && Schema.ORIGIN_TYPES[explicitOrigin]) {
    return explicitOrigin;
  }
  if (category === 'gu_house') return 'gu_house_build';
  if (String(category || '').endsWith('_killer_move')) return 'move_compose';
  return 'hybrid';
}

function parseMarkdownEntries(mdText) {
  const blocks = mdText.split(/\n(?=###?\s+)/);
  const items = [];
  for (const block of blocks) {
    const headerMatch = block.match(/^###?\s+(.+?)\s*\n([\s\S]*)$/);
    if (!headerMatch) continue;
    const rawName = headerMatch[1].replace(/[*`#]/g, '').trim();
    const body = headerMatch[2].trim();
    if (!rawName || !body || rawName.length > 24) continue;

    const firstSentence = body.split(/[。\n]/).map((s) => s.trim()).find(Boolean) || body.slice(0, 60);
    const rank = detectRank(block);
    const category = detectCategory(rawName, body, rank);
    items.push({
      name: rawName,
      rank,
      path: detectPath(block),
      category,
      originType: inferOriginType(category),
      recipe: '野生孕育或依流派蛊方合炼，具体配方待考据补充。',
      epithet: firstSentence.slice(0, 42),
      appearance: '出自社区设定库整理，待补充形貌考据。',
      effect: body.replace(/\s+/g, ' ').slice(0, 220),
      food: '详见原著考据',
      refinement: '社区设定库增量导入词条',
      ownerIds: [],
      eventIds: [],
      tags: ['社区扩容']
    });
  }
  return items;
}

function parseArgs(argv) {
  const args = { input: '', out: '', dryRun: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--input' && argv[i + 1]) args.input = argv[++i];
    else if (argv[i] === '--out' && argv[i + 1]) args.out = argv[++i];
    else if (argv[i] === '--dry-run') args.dryRun = true;
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.input) {
    console.log('用法: node gu-zhen-ren-codex/scripts/import-lore.mjs --input <file.json|file.md> [--out <path>] [--dry-run]');
    process.exit(0);
  }

  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`错误: 找不到输入文件 ${inputPath}`);
    process.exit(1);
  }

  const rawText = fs.readFileSync(inputPath, 'utf8');
  const rawList = inputPath.endsWith('.json')
    ? JSON.parse(rawText)
    : parseMarkdownEntries(rawText);

  const existingNames = new Set(GU_LIST.map((g) => g.name));
  const existingIds = new Set(GU_LIST.map((g) => g.id));
  const accepted = [];
  let skipped = 0;

  rawList.forEach((entry, idx) => {
    const name = String(entry.name || '').trim();
    if (!name || existingNames.has(name)) {
      skipped++;
      return;
    }
    const id = entry.id && !existingIds.has(entry.id) ? entry.id : slugifyId(name, idx);
    existingNames.add(name);
    existingIds.add(id);

    const rank = Number(entry.rank) || detectRank(entry.effect || name);
    const category = detectCategory(name, entry.effect || entry.epithet, rank, entry.category);
    accepted.push({
      id,
      name,
      rank,
      path: Schema.PATHS[entry.path] ? entry.path : detectPath(entry.path || entry.effect),
      category,
      originType: inferOriginType(category, entry.originType),
      recipe: entry.recipe || '野生孕育或依流派蛊方合炼，具体配方待考据补充。',
      image: typeof entry.image === 'string' ? entry.image.trim() : '',
      epithet: entry.epithet || `${name}——蛊界秘藏奇蛊。`,
      appearance: entry.appearance || '待补充形貌描写。',
      effect: entry.effect || '待补充效用说明。',
      food: entry.food || '待考据',
      refinement: entry.refinement || '社区设定库导入',
      ownerIds: [],
      eventIds: [],
      tags: Array.isArray(entry.tags) ? entry.tags : ['社区扩容']
    });
  });

  console.log(`[解析完成] 读取 ${rawList.length} 条，去重跳过 ${skipped} 条，可增量导入 ${accepted.length} 条`);

  if (args.dryRun || !args.out) {
    console.log('[预览模式] 前 3 条示例:', JSON.stringify(accepted.slice(0, 3), null, 2));
    return;
  }

  const outPath = path.resolve(ROOT, args.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const jsOut = `(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GuCodexDataGuExtra = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return { GU_EXTRA_LIST: ${JSON.stringify(accepted, null, 2)} };
});
`;
  fs.writeFileSync(outPath, jsOut, 'utf8');
  console.log(`[写入成功] ${path.relative(ROOT, outPath)} (${(Buffer.byteLength(jsOut) / 1024).toFixed(1)} KB)`);
}

main();
