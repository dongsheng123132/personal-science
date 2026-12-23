// Run after npm run build with node --test site.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { plansFor } from './picker.mjs';

const dist = path.join(import.meta.dirname, 'dist');
const read = file => fs.readFileSync(path.join(dist,file),'utf8');

test('the root page ships the discovery layout with the current classroom links', () => {
  const html=read('index.html');
  assert.match(html, /<h1>发现实验<\/h1>/);
  assert.match(html, /class="spotlight"/);
  assert.match(html, /class="plan-list"/);
  const nav=html.match(/<nav[^>]*>([\s\S]*?)<\/nav>/)[1];
  for(const route of ['lab','camera','atlas','blocks','records']) {
    assert.ok(nav.includes(`href="/${route}/"`),route);
  }
  assert.match(html, /<footer>[\s\S]*?href="\/rights\/"/);
  for(const script of ['shell.js','picker.js']) assert.ok(html.includes(`src="/${script}"`));
});

test('scene search indexes each record sheet once and respects classroom holds', () => {
  const lab=read('lab/index.html');
  const catalog=lab.split('data-catalog hidden>')[1].split('<div class="nohit"')[0];
  const cards=[...catalog.matchAll(/<a class="fieldcard" href="\/lab\/([^/]+)\/"[\s\S]*?<\/a>/g)];
  const sheets=fs.readdirSync(path.join(dist,'lab')).filter(id=>{
    const file=`lab/${id}/index.html`;
    return fs.existsSync(path.join(dist,file)) && read(file).includes('class="rawsheet"');
  });
  assert.ok(sheets.length);
  assert.deepEqual(cards.map(([,id])=>id).sort(),sheets.sort());
  for(const [card,id] of cards) {
    assert.equal(card.includes('课堂暂缓操作'),read(`lab/${id}/index.html`).includes('课堂暂缓操作 · 待复核'),id);
  }
});

test('only reviewed, eligible plans can be featured', () => {
  const slug='newton-prism', file=slug+'.md';
  const entries=[{file,slug,text:'',title:'',cost:'',time:''}];
  const plan = (status,level,critical=0) => plansFor({
    entries, signoffs:{}, critical:()=>critical,
    reviews:new Map([['experiments/'+file, {status,risk:{level}}]])
  })[0];
  assert.ok(plan('published','medium').pick);
  assert.ok(!plan('held','low').pick);
  assert.ok(!plan('published','high').pick);
  const locked=plan('published','medium',1);
  assert.ok(locked.locked && !locked.pick);
});

test('every page is indexed and has working local routes, assets and icon references', () => {
  const pages=fs.readdirSync(dist,{recursive:true})
    .filter(file=>path.basename(file)==='index.html')
    .map(file=>file.split(path.sep).join('/')).sort();
  const sitemap=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([,url])=>decodeURIComponent(new URL(url).pathname.slice(1))+'index.html').sort();
  assert.deepEqual(sitemap,pages);
  const icons=read('icons.svg');
  const targets=new Set();
  for(const page of pages) {
    assert.doesNotMatch(page, /(^|\/)undefined\//);
    for(const [,ref] of read(page).matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
      if(targets.has(ref)) continue;
      const url=new URL(ref,'https://example.test');
      const file=decodeURIComponent(url.pathname.slice(1))+(url.pathname.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(path.join(dist,file)),page+' → '+file);
      if(file==='icons.svg') assert.ok(icons.includes('id="'+url.hash.slice(1)+'"'),ref);
      targets.add(ref);
    }
  }
});

test('the catalog and detail pages agree about locked steps', () => {
  const catalog=read('experiments/index.html');
  const plans=[...catalog.matchAll(/<li class="plan([^"]*)"[^>]*>[\s\S]*?<h3><a href="\/experiments\/([^/]+)\/"/g)];
  assert.equal(plans.length,JSON.parse(read('ai/summary.json')).counts.experiments);
  for(const [,state,slug] of plans) {
    const detail=read('experiments/'+slug+'/index.html');
    assert.equal(detail.includes('class="lockbox"'),state.includes('locked'),slug);
    assert.ok(detail.includes('class="notice riskbanner '),slug);
  }
});
