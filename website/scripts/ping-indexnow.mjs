#!/usr/bin/env node
// 将 website/dist/sitemap.xml 里的 URL 批量推送到 IndexNow（Bing / ChatGPT Search / Yandex）。
// 用法：
//   node website/scripts/ping-indexnow.mjs --dry-run
//   node website/scripts/ping-indexnow.mjs

import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(import.meta.dirname, '..', 'dist');
const sitemapPath = path.join(distDir, 'sitemap.xml');
const KEY = '829683f76e0718bd44d5f6506de805aa';
const dryRun = process.argv.includes('--dry-run');

if (!fs.existsSync(sitemapPath)) {
  console.error('缺少 website/dist/sitemap.xml，请先运行 npm --prefix website run build');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
if (!urls.length) {
  console.error('sitemap.xml 中没有找到任何 <loc>');
  process.exit(1);
}

const host = new URL(urls[0]).host;
const origin = new URL(urls[0]).origin;
const payload = {
  host,
  key: KEY,
  keyLocation: `${origin}/${KEY}.txt`,
  urlList: urls,
};

if (dryRun) {
  console.log(JSON.stringify({ dryRun: true, host, count: urls.length, sample: urls.slice(0, 5) }, null, 2));
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`IndexNow HTTP ${res.status} (${urls.length} urls → ${host})`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
