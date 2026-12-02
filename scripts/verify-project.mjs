#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const IGNORE_ROOT_DIRS = new Set(['node_modules', '.git', 'tests', 'scripts', 'web', 'docs', 'dist-web']);
const IGNORE_ROOT_FILES = new Set(['preview.html', 'README.md', 'LICENSE', '.gitignore', 'dist-web.zip']);
const IGNORE_REL_DIRS = new Set(['assets/concepts']);
const IGNORE_REL_FILES = new Set(['assets/gu/STYLE_BIBLE.md']);

function walkFiles(dir, skipSubpackages = false) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (IGNORE_ROOT_DIRS.has(entry.name) && path.dirname(full) === ROOT) continue;
      if (IGNORE_REL_DIRS.has(rel)) continue;
      if (skipSubpackages && rel === 'subpackages') continue;
      results.push(...walkFiles(full, skipSubpackages));
    } else {
      if (path.dirname(full) === ROOT && IGNORE_ROOT_FILES.has(entry.name)) continue;
      if (IGNORE_REL_FILES.has(rel)) continue;
      results.push(full);
    }
  }
  return results;
}

function tryRequire(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  return require(full);
}

function main() {
  const errors = [];
  const warnings = [];

  // 1. 校验核心数据完整性（若 data/ 已落盘）
  const Schema = require(path.join(ROOT, 'core/schema.js'));
  const guData = tryRequire('data/gu.js');
  const charData = tryRequire('data/characters.js');
  const eventData = tryRequire('data/events.js');
  const relData = tryRequire('data/relations.js');
  const renzuMeta = tryRequire('data/renzu-meta.js');
  const poemData = tryRequire('data/poems.js');
  const recipeData = tryRequire('data/recipes.js');

  if (guData && charData && eventData && relData) {
    const guList = guData.GU_LIST || guData;
    const poemList = poemData ? (poemData.POEM_LIST || []) : [];
    const poemCategories = poemData ? (poemData.POEM_CATEGORIES || []) : [];
    const recipeList = recipeData ? (recipeData.RECIPE_LIST || []) : [];
    const refinementChains = recipeData ? (recipeData.REFINEMENT_CHAINS || []) : [];

    if (!poemData) {
      errors.push('缺失原著诗词数据包: data/poems.js');
    }
    if (!recipeData) {
      errors.push('缺失升炼蛊方数据包: data/recipes.js');
    }

    const report = Schema.validateDataset({
      gu: guList,
      characters: charData.CHARACTER_LIST || charData,
      events: eventData.EVENT_LIST || eventData,
      relations: relData.RELATION_LIST || [],
      presets: relData.GRAPH_PRESETS || [],
      renzuMeta: renzuMeta ? (renzuMeta.RENZU_CHAPTERS || renzuMeta) : [],
      poems: poemList,
      poemCategories,
      recipes: recipeList,
      refinementChains
    });

    // 专项断言：虚荣蛊、1~9转全覆盖升炼蛊方、诗词数量 >= 15
    const vanityGu = guList.find((item) => item && item.id === 'vanity-gu');
    if (!vanityGu || vanityGu.name !== '虚荣蛊') {
      errors.push('缺失必需蛊虫词条: 虚荣蛊 (vanity-gu)');
    }

    const rankCounts = {};
    for (let r = 1; r <= 9; r++) rankCounts[r] = 0;
    for (const rec of recipeList) {
      const r = Number(rec && rec.resultRank);
      if (r >= 1 && r <= 9) rankCounts[r]++;
    }
    for (let r = 1; r <= 9; r++) {
      if (rankCounts[r] < 1) {
        errors.push(`升炼蛊方缺少 ${r} 转条目（要求 1~9 转每转至少 1 条）`);
      }
    }

    if (poemList.length < 15) {
      errors.push(`原著诗词数量不足：当前 ${poemList.length} 首，要求 >= 15 首`);
    }

    let realImageCount = 0;
    for (const item of guList) {
      const img = typeof item.image === 'string' ? item.image.trim() : '';
      if (!img) continue;
      realImageCount++;
      if (/^(https?:|data:|blob:)/i.test(img)) continue;
      const relImg = img.replace(/^\/+/, '');
      const fullImg = path.join(ROOT, relImg);
      if (!fs.existsSync(fullImg)) {
        errors.push(`gu[${item.id}] 引用的实图文件不存在: ${img}`);
      } else if (fs.statSync(fullImg).size <= 0) {
        errors.push(`gu[${item.id}] 引用的实图文件为空: ${img}`);
      }
    }
    const rankSummary = Object.keys(rankCounts)
      .map((r) => `${r}转:${rankCounts[r]}`)
      .join(' ');
    console.log(
      `[数据统计] 蛊虫 ${report.stats.guCount}（实图 ${realImageCount}） | 人物 ${report.stats.characterCount} | 事件 ${report.stats.eventCount} | 关系 ${report.stats.relationCount} | 图谱预设 ${report.stats.presetCount} | 人祖传 ${report.stats.renzuChapterCount}章/${report.stats.renzuSectionCount}节 | 诗词 ${report.stats.poemCount} 首 | 蛊方 ${report.stats.recipeCount} 条 | 升炼脉络 ${report.stats.chainCount} 条`
    );
    console.log(`[升炼转阶] ${rankSummary}`);
    report.warnings.forEach((w) => warnings.push(w));
    report.errors.forEach((e) => errors.push(e));
  } else {
    warnings.push('data/ 典藏数据集尚未全部落盘（处于阶段二之前）');
  }

  // 1.5 校验正式内置《人祖传》全 38 篇数据包与零水印
  const renzuFull = tryRequire('subpackages/renzu/data/renzu-full.js');
  if (!renzuFull || !Array.isArray(renzuFull.episodes)) {
    errors.push('缺失正式《人祖传》全本数据包: subpackages/renzu/data/renzu-full.js');
  } else {
    const eps = renzuFull.episodes;
    if (eps.length !== 38) {
      errors.push(`《人祖传》篇数应为 38 篇，当前为 ${eps.length} 篇`);
    }
    const noiseRe = /抖音|快手|无足鸟|博主|牟利|未完！|封杀断更/;
    for (let i = 0; i < eps.length; i++) {
      const ep = eps[i];
      if (ep.episodeNo !== i + 1) {
        errors.push(`《人祖传》篇号不连续：第 ${i + 1} 项为 episodeNo=${ep.episodeNo}`);
      }
      for (const p of ep.paragraphs || []) {
        if (noiseRe.test(p)) {
          errors.push(`《人祖传》第 ${ep.episodeNo} 篇残留水印或非正文杂文`);
          break;
        }
      }
    }
    console.log(`[人祖全本] 全 ${eps.length} 篇 · ${renzuFull.totalWordCount} 字 · 零水印校验通过`);
  }

  // 2. 校验原生微信小程序页面、分包与组件四件套（若 app.json 已创建）
  const appJsonPath = path.join(ROOT, 'app.json');
  let appJson = null;
  if (fs.existsSync(appJsonPath)) {
    appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
    const allPages = [];
    for (const p of appJson.pages || []) allPages.push(p);
    for (const sub of appJson.subpackages || appJson.subPackages || []) {
      for (const p of sub.pages || []) {
        allPages.push(path.join(sub.root, p));
      }
    }
    for (const pagePath of allPages) {
      for (const ext of ['.js', '.json', '.wxml', '.wxss']) {
        const target = path.join(ROOT, `${pagePath}${ext}`);
        if (!fs.existsSync(target)) {
          errors.push(`缺失页面文件: ${pagePath}${ext}`);
        }
      }
    }
    const compDir = path.join(ROOT, 'components');
    if (fs.existsSync(compDir)) {
      for (const name of fs.readdirSync(compDir)) {
        const dir = path.join(compDir, name);
        if (!fs.statSync(dir).isDirectory()) continue;
        for (const ext of ['.js', '.json', '.wxml', '.wxss']) {
          const target = path.join(dir, `index${ext}`);
          if (!fs.existsSync(target)) {
            errors.push(`缺失组件文件: components/${name}/index${ext}`);
          }
        }
      }
    }
  } else {
    warnings.push('app.json 尚未创建（处于阶段四之前）');
  }

  // 3. 计算主包与所有分包体积
  const mainFiles = walkFiles(ROOT, true);
  const mainBytes = mainFiles.reduce((acc, f) => acc + fs.statSync(f).size, 0);
  const mainKB = Number((mainBytes / 1024).toFixed(1));
  const limitKB = 2048;
  console.log(`[主包体积] ${mainFiles.length} 个文件，合计 ${mainKB} KB / ${limitKB} KB (${((mainKB / limitKB) * 100).toFixed(1)}%)`);
  if (mainKB >= limitKB) {
    errors.push(`主包体积超限: ${mainKB} KB >= ${limitKB} KB`);
  }

  const declaredSubpackages = appJson ? (appJson.subpackages || appJson.subPackages || []) : [];
  let totalBytes = mainBytes;
  for (const sub of declaredSubpackages) {
    const subName = sub.name || sub.root;
    const subDir = path.join(ROOT, sub.root);
    if (!fs.existsSync(subDir)) {
      errors.push(`声明的分包目录不存在: ${sub.root}`);
      continue;
    }
    const subFiles = walkFiles(subDir, false);
    const subBytes = subFiles.reduce((acc, f) => acc + fs.statSync(f).size, 0);
    totalBytes += subBytes;
    const subKB = Number((subBytes / 1024).toFixed(1));
    console.log(`[分包 ${subName}] ${subFiles.length} 个文件，合计 ${subKB} KB / ${limitKB} KB (${((subKB / limitKB) * 100).toFixed(1)}%)`);
    if (subKB >= limitKB) {
      errors.push(`分包 ${subName} 体积超限: ${subKB} KB >= ${limitKB} KB`);
    }
  }
  const totalKB = Number((totalBytes / 1024).toFixed(1));
  const totalLimitKB = 20480;
  console.log(`[总包体积] 合计 ${totalKB} KB / ${totalLimitKB} KB (${((totalKB / totalLimitKB) * 100).toFixed(1)}%)`);
  if (totalKB >= totalLimitKB) {
    errors.push(`总包体积超限: ${totalKB} KB >= ${totalLimitKB} KB`);
  }

  warnings.forEach((w) => console.log(`[提示] ${w}`));
  if (errors.length > 0) {
    console.error(`[校验失败] 共 ${errors.length} 项错误:`);
    errors.forEach((e) => console.error('  -', e));
    process.exit(1);
  }
  console.log('[校验通过] 工程结构、引用闭环与包体预算全部达标！');
}

main();
