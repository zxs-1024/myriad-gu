#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT_DIR = path.join(ROOT, 'dist-web');

const COPY_FILES = [
  'web/preview.css',
  'web/preview-app.js',
  'core/schema.js',
  'core/sigil-renderer.js',
  'core/codex-store.js',
  'core/graph-engine.js',
  'data/gu.js',
  'data/characters.js',
  'data/events.js',
  'data/relations.js',
  'data/renzu-meta.js',
  'data/poems.js',
  'data/recipes.js',
  'subpackages/renzu/data/renzu-full.js',
];

const COPY_IMG_DIRS = [
  'web/icons',
  'assets/gu',
  'subpackages/art-immortal/img',
  'subpackages/art-mortal/img',
  'subpackages/art-moves/img',
];

const ROOT_PWA_FILES = [
  { src: 'web/manifest.webmanifest', dst: 'manifest.webmanifest' },
  { src: 'web/_headers', dst: '_headers' },
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(rel) {
  const src = path.join(ROOT, rel);
  const dst = path.join(OUT_DIR, rel);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing source file: ${rel}`);
  }
  ensureDir(path.dirname(dst));
  fs.copyFileSync(src, dst);
}

function copyImageDir(relDir) {
  const srcDir = path.join(ROOT, relDir);
  if (!fs.existsSync(srcDir)) return 0;
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (!/\.(jpg|jpeg|png|webp|svg)$/i.test(entry.name)) continue;
    copyFile(path.join(relDir, entry.name));
    count++;
  }
  return count;
}

function buildIndexHtml() {
  let html = fs.readFileSync(path.join(ROOT, 'preview.html'), 'utf8');
  html = html.replace(
    '<link rel="manifest" href="./web/manifest.webmanifest" />',
    '<link rel="manifest" href="./manifest.webmanifest" />'
  );
  html = html.replace(
    '<title>蛊界典籍 · 万蛊图录（微信小程序同源预览）</title>',
    '<title>蛊界典籍 · 万蛊图录</title>\n  <meta name="description" content="《蛊真人》主题玄墨金箔典藏图鉴：万蛊图录（98录全原画与蛊方）、五域群像、编年纪事、宿命星图与《人祖传》全38篇完整阅读器。" />'
  );
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
}

function computeBuildVersion() {
  const hash = crypto.createHash('sha256');
  const inputs = ['index.html', 'manifest.webmanifest', ...COPY_FILES];
  for (const rel of inputs) {
    const full = path.join(OUT_DIR, rel);
    if (fs.existsSync(full)) {
      hash.update(rel);
      hash.update(fs.readFileSync(full));
    }
  }
  return hash.digest('hex').slice(0, 10);
}

function buildServiceWorker(version) {
  const src = path.join(ROOT, 'web/sw.js');
  if (!fs.existsSync(src)) {
    throw new Error('Missing source file: web/sw.js');
  }
  const code = fs.readFileSync(src, 'utf8').replace('__BUILD_VERSION__', version);
  fs.writeFileSync(path.join(OUT_DIR, 'sw.js'), code, 'utf8');
}

function verifyPwaOutputs() {
  const manifestPath = path.join(OUT_DIR, 'manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const requiredAssets = new Set();

  for (const icon of manifest.icons || []) {
    requiredAssets.add(icon.src);
  }
  for (const sc of manifest.shortcuts || []) {
    for (const icon of sc.icons || []) {
      requiredAssets.add(icon.src);
    }
  }

  const swCode = fs.readFileSync(path.join(OUT_DIR, 'sw.js'), 'utf8');
  const precacheMatch = swCode.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  if (!precacheMatch) {
    throw new Error('sw.js missing PRECACHE_URLS');
  }
  for (const m of precacheMatch[1].matchAll(/'([^']+)'/g)) {
    const url = m[1];
    if (url === '/') continue;
    requiredAssets.add(url);
  }

  for (const assetUrl of requiredAssets) {
    const rel = assetUrl.replace(/^\/+/, '');
    const full = path.join(OUT_DIR, rel);
    if (!fs.existsSync(full) || fs.statSync(full).size <= 0) {
      throw new Error(`PWA 引用的资源缺失或为空: ${assetUrl}`);
    }
  }
}

function totalSize(dir) {
  let bytes = 0;
  let files = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = totalSize(full);
      bytes += sub.bytes;
      files += sub.files;
    } else {
      bytes += fs.statSync(full).size;
      files += 1;
    }
  }
  return { bytes, files };
}

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  ensureDir(OUT_DIR);

  buildIndexHtml();
  for (const rel of COPY_FILES) {
    copyFile(rel);
  }
  for (const item of ROOT_PWA_FILES) {
    const src = path.join(ROOT, item.src);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing source file: ${item.src}`);
    }
    fs.copyFileSync(src, path.join(OUT_DIR, item.dst));
  }
  let imgCount = 0;
  for (const dir of COPY_IMG_DIRS) {
    imgCount += copyImageDir(dir);
  }

  const buildVersion = computeBuildVersion();
  buildServiceWorker(buildVersion);
  verifyPwaOutputs();

  const stats = totalSize(OUT_DIR);
  console.log(
    `[build-web] 输出目录: ${OUT_DIR}\n[build-web] PWA 缓存版本: ${buildVersion}\n[build-web] 文件总数: ${stats.files}（含图标与原画 ${imgCount} 张），总计 ${(stats.bytes / 1024 / 1024).toFixed(2)} MB`
  );
}

main();
