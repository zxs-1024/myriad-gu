#!/usr/bin/env node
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
];

const COPY_IMG_DIRS = [
  'assets/gu',
  'subpackages/art-immortal/img',
  'subpackages/art-mortal/img',
  'subpackages/art-moves/img',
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
    '<title>蛊界典籍 · 万蛊图录（微信小程序同源预览）</title>',
    '<title>蛊界典籍 · 万蛊图录</title>\n  <meta name="description" content="《蛊真人》主题玄墨金箔典藏图鉴：万蛊图录（98录全原画与蛊方）、五域群像、编年纪事、宿命星图与《人祖传》寓言导读。" />'
  );
  // 公开版剔除本地 PDF 导入的版权全文脚本，优雅降级展示内置五章 21 节结构化寓言导读
  html = html.replace(
    /\s*<!-- 本地导入的《人祖传》38篇完整正文[\s\S]*?<script src="\.\/web\/renzu-full\.local\.js"[^>]*><\/script>\n?/,
    '\n  <script>window.__renzuLocalMissing=true;</script>\n'
  );
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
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
  let imgCount = 0;
  for (const dir of COPY_IMG_DIRS) {
    imgCount += copyImageDir(dir);
  }

  const stats = totalSize(OUT_DIR);
  console.log(
    `[build-web] 输出目录: ${OUT_DIR}\n[build-web] 文件总数: ${stats.files}（含原画 ${imgCount} 张），总计 ${(stats.bytes / 1024 / 1024).toFixed(2)} MB`
  );
}

main();
