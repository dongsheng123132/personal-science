import { picker, plansFor, saveButton } from './picker.mjs';
import { buildCollections, COLLECTIONS } from './collections.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { referencePages } from './references.mjs';
const root=path.resolve(import.meta.dirname,'..'), out=path.join(import.meta.dirname,'dist');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const repo='https://github.com/dongsheng123132/personal-science';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ls=d=>{try{return fs.readdirSync(path.join(root,d))}catch(e){return[]}};
const readJSON=p=>{try{return JSON.parse(read(p))}catch(e){return null}};
const files=fs.readdirSync(path.join(root,'experiments')).filter(n=>n.endsWith('.md')&&!n.startsWith('_'));
const docs={'MANIFESTO.md':'manifesto','CHARTER.md':'charter','CONTRIBUTING.md':'contribute','RESULTS.md':'results','inbox/candidates.md':'candidates','RULES.md':'rules','README.md':'experiments'};
const enDocs={'MANIFESTO.en.md':'en/manifesto','CHARTER.en.md':'en/charter','CONTRIBUTING.en.md':'en/contribute','README.en.md':'en'};
function link(href,source,lang){
 if(/^https?:\/\//i.test(href)||href.startsWith('#'))return href;
 if(/^[a-z][a-z0-9+.-]*:/i.test(href))return '#';
 const [p,hash]=href.split('#'), resolved=path.posix.normalize(path.posix.join(path.posix.dirname(source),p));
 let target=lang==='en'&&enDocs[resolved]?`/${enDocs[resolved]}/`:docs[resolved]?`/${docs[resolved]}/`:resolved.startsWith('experiments/')&&!path.posix.basename(resolved).startsWith('_')?`/experiments/${path.posix.basename(resolved,'.md')}/`:resolved.startsWith('inbox/designs/')?'/drafts/':`${repo}/blob/main/${resolved}`;
 return target+(hash?'#'+hash:'');
}
function markdown(text,source,lang){
 const renderer=new marked.Renderer();
 renderer.html=({text})=>esc(text);
 renderer.link=({href,text})=>`<a href="${esc(link(href,source,lang))}">${esc(text)}</a>`;
 renderer.image=({text})=>`<span>${esc(text)}</span>`;
 return marked.parse(text.replace(/<!--[\s\S]*?-->/g,''),{renderer});
}
import { shell } from './shell.mjs';
const ZH_ORIGIN=process.env.PS_ORIGIN_ZH||'https://ps.u-claw.org.cn';
const EN_ORIGIN=process.env.PS_ORIGIN_EN||ZH_ORIGIN;
// 每页的 JSON-LD：站点/组织/作者三个实体始终存在，页面本身按类型给 CollectionPage 或 WebPage。
// 之前整站没有任何结构化数据，GEO 的 schema 项直接 0/14。
// 构建日期（按北京时间取日，避免 UTC 与北京差一天）：以前这里写死成 2026-12-14，
// 导致站点页脚 / sitemap lastmod / llms.txt 永远显示"最后更新 2026-12-14"，看着像停更。
const SITE_UPDATED=new Date(Date.now()+8*3600*1000).toISOString().slice(0,10);
function ogDesc(en){return en?'Run real science experiments with everyday tools and AI. Personal Science is a list of experiments anyone can do at home, with materials, method, pitfalls and a completion criterion for each.':'用身边的工具和 AI，开始你的第一个科学实验。Personal Science 是一份一个人在家就能动手的实验清单：每页写清要什么、怎么做、坑在哪、怎么算做成。';}

function ldFor(url,title,body,lang,opts={}){
 const en=lang==='en';
 const origin=en?EN_ORIGIN:ZH_ORIGIN;
 const canon=origin+'/'+(url||'');
 const desc=opts.description||(en?'Run real science experiments with everyday tools and AI.':'用身边的工具和 AI，开始你的第一个科学实验。');
 const person={"@type":"Person","@id":"https://www.hequbing.com/about#person","name":en?'He Fangsheng':'贺去病',"alternateName":["贺方升","He Fangsheng","Dosen"],"url":"https://www.hequbing.com/about","jobTitle":en?'AI product & implementation consultant':'AI 产品与落地顾问',"sameAs":["https://github.com/dongsheng123132","https://www.linkedin.com/in/fangsheng-he-561517202/","https://www.hequbing.com/"]};
 const org={"@type":"Organization","@id":origin+'/#org',"name":"Personal Science","alternateName":en?'科研平权':'个人科学',"url":origin+'/',"logo":"https://ps.u-claw.org.cn/og.png","founder":{"@id":person['@id']},"sameAs":["https://github.com/dongsheng123132/personal-science"]};
 const site={"@type":"WebSite","@id":origin+'/#website',"name":"Personal Science",'alternateName':en?'One person = one lab':'科研平权 · 一个人 = 一个实验室',"url":origin+'/',"inLanguage":en?'en':'zh-CN',"dateModified":SITE_UPDATED,"publisher":{"@id":org['@id']},"potentialAction":{"@type":"SearchAction","target":`${origin}/${en?'en/':''}experiments/?q={search_term_string}`,"query-input":"required name=search_term_string"}};
 const pageNode={"@type":"WebPage","@id":canon+'#page',"url":canon,"name":title,"inLanguage":en?'en':'zh-CN',"isPartOf":{"@id":site['@id']},"author":{"@id":person['@id']},"dateModified":SITE_UPDATED,"description":desc};
 const graph=[site,org,person,pageNode];
 if(url===''||url==='en/'){
  graph.push({"@type":"CollectionPage","@id":canon+'#collection',"url":canon,"name":title,"description":desc,"inLanguage":en?'en':'zh-CN'});
 }
 if(Array.isArray(opts.extraLd)) graph.push(...opts.extraLd);
 return {"@context":"https://schema.org","@graph":graph};
}
const pageAlternates=new Map();
const PAIRS=[
 ['','en/'],
 ['experiments/','en/experiments/'],
 ['manifesto/','en/manifesto/'],
 ['charter/','en/charter/'],
 ['contribute/','en/contribute/'],
];
function defaultAlternates(url){
 for(const [zh,en] of PAIRS){
  if(url===zh||url===en) return {zh:`${ZH_ORIGIN}/${zh}`,en:`${EN_ORIGIN}/${en}`};
 }
 return null;
}
function page(url,title,body,lang,opts={}){
 const en=lang==='en';
 const canon=(en?EN_ORIGIN:ZH_ORIGIN)+'/'+(url||'');
 const desc=opts.description||(en?'Run real science experiments with everyday tools and AI. Personal Science — a list of experiments you can do at home.':'用身边的工具和 AI，开始你的第一个科学实验。Personal Science 个人科学实验清单。');
 const alt=opts.alternates||defaultAlternates(url);
 if(alt) pageAlternates.set(url,alt);
 const altLinks=alt?`<link rel="alternate" hreflang="zh-CN" href="${alt.zh}"><link rel="alternate" hreflang="en" href="${alt.en}"><link rel="alternate" hreflang="x-default" href="${alt.zh}">`:'';
 const dir=path.join(out,url);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="${en?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(desc)}"><meta name="robots" content="index, follow, max-image-preview:large"><meta name="theme-color" content="#0e1014"><title>${esc(title)} · Personal Science</title><link rel="canonical" href="${canon}">${altLinks}<link rel="manifest" href="/manifest.webmanifest"><script>try{if(localStorage.getItem('science.theme')==='light')document.documentElement.dataset.theme='light'}catch{}</script>
<link rel="stylesheet" href="/style.css"><script src="/shell.js" defer></script><meta property="og:type" content="website"><meta property="og:site_name" content="Personal Science"><meta property="og:locale" content="${en?'en_US':'zh_CN'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(opts.description||ogDesc(en))}"><meta property="og:url" content="${canon}"><meta property="og:image" content="https://ps.u-claw.org.cn/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="1080"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="https://ps.u-claw.org.cn/og.png"><link rel="alternate" type="application/rss+xml" title="Personal Science RSS" href="/rss.xml"><script type="application/ld+json">${JSON.stringify(ldFor(url,title,body,lang,opts))}</script></head><body>${shell({url,en,repo,body,updated:SITE_UPDATED})}</body></html>`);
}
const entries=files.map(file=>{const text=read('experiments/'+file);const field=n=>(text.match(new RegExp('\\| \\*\\*'+n+'\\*\\* \\| (.*?) \\|'))||[])[1]||'见实验页';return {file,text,title:text.split('\n')[0].replace(/^# /,''),intro:(text.match(/^> (.+)$/m)||[])[1]||'',cost:field('花费'),time:field('时间'),slug:file.slice(0,-3)};});
const card=e=>`<a class="card" href="/experiments/${e.slug}/"><div class="meta">${esc(e.time)} <span>${esc(e.cost)}</span></div><h3>${esc(e.title)}</h3><p>${esc(e.intro)}</p><strong>看看怎么做 →</strong></a>`;

// ---- 每日归档（feed/archive/*.json + inbox/candidates-archive/*.md）----
const drafts=ls('inbox/designs').filter(n=>n.endsWith('.md')&&n!=='README.md').sort().reverse();
const draftDate=f=>(f.match(/^(\d{4}-\d{2}-\d{2})/)||[])[1]||'';
const latestDraft=drafts[0]||'', latestDraftDate=draftDate(latestDraft);
const isWikiJunk=it=>/wiki/i.test(String(it.source||''))&&!it.title_signal&&!(it.obj_hits||[]).length&&!(it.per_hits||[]).length&&!(it.modern_hits||[]).length;
const discovery=readJSON('website/discovery.json');
const feedArch=ls('feed/archive').filter(n=>/^\d{4}-\d{2}-\d{2}\.json$/.test(n)).map(n=>{const j=readJSON('feed/archive/'+n)||{};// The second collection on Dec 22 overwrote the first six entries (5fb325f).
 const earlier=n.slice(0,10)===discovery?.date?new Set(discovery.restoreIds):null;
 const recovered=earlier?(readJSON('feed/pool-archive/'+n)?.items||[]).filter(i=>earlier.has(i.id)):[];
 const combined=[...(j.items||[]),...recovered];
 const items=combined.filter((it,i)=>!earlier||combined.findIndex(x=>x.url===it.url)===i).filter(it=>it&&it.title&&!isWikiJunk(it));return{date:n.slice(0,10),count:items.length,items};}).sort((a,b)=>b.date.localeCompare(a.date));
const candArch=ls('inbox/candidates-archive').filter(n=>/^\d{4}-\d{2}-\d{2}\.md$/.test(n)).map(n=>({date:n.slice(0,10),text:read('inbox/candidates-archive/'+n)})).sort((a,b)=>b.date.localeCompare(a.date));
if(discovery&&!candArch.some(c=>c.date===discovery.date)){
 candArch.push(discovery);
 candArch.sort((a,b)=>b.date.localeCompare(a.date));
}
const feedMap=new Map(feedArch.map(x=>[x.date,x])), candMap=new Map(candArch.map(x=>[x.date,x]));
const allDates=[...new Set([...feedArch.map(x=>x.date),...candArch.map(x=>x.date)])].sort((a,b)=>b.localeCompare(a));
const reviews=ls('reviews').filter(n=>n.endsWith('.json') && n!=='issues.json').map(n=>readJSON('reviews/'+n)).filter(Boolean).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const RISK_ZH={high:'高风险 · 已拦下',medium:'中风险 · 待人工',low:'低风险'};
const statusZh=(r)=>({published:'已发布',held:'未通过自动发布，等人工处理',rejected:'已否决',retracted:'已撤回'}[r.status]||r.status||'');
const issueMap=readJSON('reviews/issues.json')||{};
const TRANS={...discovery?.translations,...readJSON('feed/translations.json')};
const zhOf=t=>TRANS[String(t||'').trim()]||t;
const humanMark=(r)=>r.human_reviewed?'<span class="humanbadge">人工复核 · 仅供参考，不作为正式推荐</span>':'';
const countH3=md=>(md.match(/^### /gm)||[]).length;
const candCount=md=>{const m=md.match(/筛出\s*\**\s*(\d+)\s*条/);return m?+m[1]:countH3(md)};

const reviewByTarget=new Map(reviews.filter(r=>r.target).map(r=>[r.target,r]));
const signoffs=(readJSON('maintenance/signoffs.json')||{}).signoffs||{};
const critOf=r=>((r&&r.risk&&r.risk.findings)||[]).filter(f=>f.severity==='critical').length;
const plans=plansFor({entries, reviews:reviewByTarget, signoffs, critical:critOf}).map(p=>{
 const rv=reviewByTarget.get('experiments/'+p.file);
 return {...p, highRisk:rv?.risk?.level==='high'};
});
const catalog={plans, esc, latest:candArch[0]};
page('','个人科学 · 发现实验',picker(catalog,true));
page('experiments/','实验清单',picker(catalog,false));
for (const name of ['shell.js','icons.svg','images']) {
  fs.cpSync(path.join(import.meta.dirname,name),path.join(out,name),{recursive:true});
}
fs.copyFileSync(path.join(import.meta.dirname,'picker.js'),path.join(out,'picker.js'));
for(const asset of ['horse.jpg','framecalc.js']) fs.copyFileSync(path.join(root,'website/atlas',asset),path.join(out,asset));
import {pictures} from './atlas/pictures.mjs';
fs.mkdirSync(path.join(out,'plates'),{recursive:true});
for(const id of [...Object.keys(pictures),'blocks','blockset']){
  const name=id+'.webp';
  fs.copyFileSync(path.join(root,'website/atlas/art',name),path.join(out,'plates',name));
}
page('rights/','版权与教学使用',`<article>${markdown(read('website/atlas/NOTICE.md'),'website/atlas/NOTICE.md')}</article>`);
import { buildLab } from './lab.mjs';
import { buildBlocks } from './atlas/blocks.mjs';
import { cameraPage } from './atlas/camera.mjs';
for(const name of ['frame-table.mjs','camera-client.mjs']) fs.copyFileSync(path.join(import.meta.dirname,'atlas',name),path.join(out,name));
cameraPage(page);
buildBlocks(page);
buildLab({page,read,markdown,esc,repo});
fs.copyFileSync(path.join(import.meta.dirname,'play.js'),path.join(out,'play.js'));
fs.copyFileSync(path.join(import.meta.dirname,'record.js'),path.join(out,'record.js'));
fs.copyFileSync(path.join(import.meta.dirname,'match.js'),path.join(out,'match.js'));
import { buildRecords } from './records.mjs';
buildRecords({page,esc,readJSON,repo});
for (const id of ['bounce','duet','curtain','espnoise','drift']) {
  const file=`lab/${id}/${id}.ino`;
  fs.copyFileSync(path.join(import.meta.dirname,file),path.join(out,file));
}
function lockedSource(md){
 const parts=md.split(/\n(?=## )/);
 const head=parts[0];
 const keep=parts.filter(p=>p.startsWith('## 为什么值得做')||p.startsWith('## 这件事为什么重要')||p.startsWith('## 来源与依据'));
 return head+'\n'+keep.join('\n');
}
for(const e of plans){
 const rv=reviewByTarget.get('experiments/'+e.file);
 const so=signoffs[e.slug];
 const crit=critOf(rv);
 const locked=e.locked;
 const rbanner=rv?`<div><b>风险提示</b>：这一页经过复核，判定为「${esc(RISK_ZH[(rv.risk&&rv.risk.level)||'low']||'')}」。${esc((rv.risk&&rv.risk.summary)||'').slice(0,180)} <a href="/review/${esc(rv.slug)}/">看完整评审 →</a>${issueMap[rv.slug]?` · <a href="https://github.com/dongsheng123132/personal-science/issues/${issueMap[rv.slug].issue}">${issueMap[rv.slug].crit} 条待修，去认领 →</a>`:''}</div>`:'';
 const signBadge=so?`<div class="signoff"><b>✓ 已实测签发</b>：${esc(so.reviewer||'某人')} · ${esc(so.date||'')}${so.evidence?` · <a href="${esc(so.evidence)}">看证据</a>`:''}${so.note?` · ${esc(so.note)}`:''}</div>`:'';
 const body=locked?(markdown(lockedSource(e.text),'experiments/'+e.file)+`<div class="lockbox"><h3>操作步骤已锁定</h3><p>复核发现这一页有 <b>${crit} 条「必须拦」</b>的问题（安全或物理错误），<b>步骤暂不可用</b>，请不要照着做。</p><p>完整评审与逐条问题：<a href="/review/${esc(rv.slug)}/">看评审</a> · <a href="/fix/">待修清单</a>${issueMap[rv.slug]?` · <a href="https://github.com/dongsheng123132/personal-science/issues/${issueMap[rv.slug].issue}">认领修好它 #${issueMap[rv.slug].issue}</a>`:''}</p><p class="meta">修好并通过复核后，这一步会自动解锁。</p></div>`):markdown(e.text,'experiments/'+e.file);
 const reportUrl=`${repo}/issues/new?template=result-report.md&title=${encodeURIComponent('结果：'+e.title)}`;
 const heading=body.match(/^<h1>.*?<\/h1>/)?.[0]||'';
 const pills=`<div class="param-pills"><span>耗时：${esc(e.time)}</span><span>预算：${esc(e.cost)}</span><span>${esc(e.status)}</span></div>`;
 const intro=`<div class="paper-head"><div>${locked?'<strong class="no">步骤已锁定</strong>':''}${e.pick?`<p>${esc(e.name)}</p>`:''}${heading}${pills}</div>${saveButton(e,esc)}</div>`;
 const warning=`<div class="notice riskbanner risk-${esc(rv?.risk?.level||'medium')}">${rbanner}<div>这是实验方案，尚不代表经过实测验证。请先阅读安全说明；保留原始数据，AI 的分析也需要核对。</div></div>`;
 const supplies=(e.gear||'').split(/[、,，+＋]/).map(s=>s.trim()).filter(Boolean).slice(0,8);
 const restricted=locked||rv?.risk?.level==='high';
 const expDesc=restricted
  ?`${e.title}：${(e.why||e.intro||'居家科学实验方案').slice(0,80)}（${locked?'步骤已锁定，待修复后解锁':'高风险方案，请先看安全评审'}）。`
  :`${e.title}：${(e.why||e.intro||'一个人在家就能做的科学实验').slice(0,95)}（约 ${e.time}，预算 ${e.cost}）。`;
 const expLd=[
  {"@type":"BreadcrumbList","itemListElement":[
   {"@type":"ListItem","position":1,"name":"首页","item":`${ZH_ORIGIN}/`},
   {"@type":"ListItem","position":2,"name":"实验清单","item":`${ZH_ORIGIN}/experiments/`},
   {"@type":"ListItem","position":3,"name":e.title,"item":`${ZH_ORIGIN}/experiments/${e.slug}/`}
  ]}
 ];
 if(!restricted){
  const costNums=[...String(e.cost||'').matchAll(/\d+(?:\.\d+)?/g)].map(m=>Number(m[0]));
  const howTo={"@type":"HowTo","name":e.title,"description":expDesc,"inLanguage":"zh-CN","supply":supplies.map(name=>({"@type":"HowToSupply","name":name}))};
  if(costNums.length===1) howTo.estimatedCost={"@type":"MonetaryAmount","currency":"CNY","value":costNums[0]};
  else if(costNums.length>=2) howTo.estimatedCost={"@type":"MonetaryAmount","currency":"CNY","minValue":costNums[0],"maxValue":costNums[1]};
  expLd.push(howTo);
 }
 const belongsCols=COLLECTIONS.filter(c=>c.slugs.includes(e.slug));
 const relatedSlugs=[...new Set(belongsCols.flatMap(c=>c.slugs))].filter(s=>s!==e.slug);
 const relatedPlans=relatedSlugs.map(s=>plans.find(p=>p.slug===s)).filter(p=>p&&!p.locked&&!p.highRisk).slice(0,3);
 const relatedHtml=(belongsCols.length||relatedPlans.length)?`<section class="related-strip">
  ${belongsCols.length?`<h2>所属场景合集</h2><div class="best-chips">${belongsCols.map(c=>`<a class="best-chip" href="/best/${c.slug}/">${esc(c.zh.short)}</a>`).join('')}</div>`:''}
  ${relatedPlans.length?`<h2>接着试其他未锁定实验</h2><div class="grid">${relatedPlans.map(p=>`<a class="card" href="/experiments/${esc(p.slug)}/"><div class="meta">${esc(p.time)} <span>${esc(p.cost)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.why||p.intro)}</p><strong>看完整实验方案 →</strong></a>`).join('')}</div>`:''}
 </section>`:'';
 page(`experiments/${e.slug}/`,e.title,`<div class="breadcrumbs"><a href="/">首页</a> / <a href="/experiments/">实验清单</a> / <span>${esc(e.title)}</span></div>${intro}${warning}${signBadge}<article>${body.slice(heading.length)}</article><div class="actions"><a class="button" href="${reportUrl}">我做了，回传结果 →</a><a class="secondary" href="${repo}/edit/main/experiments/${e.file}">改进这份方案 ↗</a></div>${relatedHtml}`,'zh',{description:expDesc,extraLd:expLd});
}
for(const [src,slug] of Object.entries(docs)){if(src==='README.md')continue;if(!fs.existsSync(path.join(root,src)))continue;page(slug+'/',{'manifesto':'我们的宣言','charter':'项目章程','contribute':'参与贡献','results':'实验记录','candidates':'每日发现','rules':'挑选规则'}[slug],`<div class="eyebrow">PERSONAL SCIENCE</div>${slug==='candidates'?'<div class="notice">AI 筛选的候选，仅供发现灵感；不是已经核实的实验方案。下面是最近一次筛选的清单，历史清单见 <a href="/daily/">每日候选</a>。</div>':''}<article>${markdown(slug==='candidates' && discovery && candArch[0]===discovery?discovery.text:read(src),src)}</article>`);}

// ---- 每日候选：索引 + 按天页面 ----
page('daily/','每日候选 · 按天看',`<div class="eyebrow">DAILY</div><h1>按日期看采集与筛选记录</h1><p class="lead">共 ${allDates.length} 天。机器人在哪一天看到什么、AI 觉得哪几条值得做，都按天留着——这是一条能往回翻的「好奇心流水账」。</p><div class="daylist">${allDates.map((d,idx)=>{const f=feedMap.get(d),c=candMap.get(d);const fc=f?f.count:0,cc=c?candCount(c.text):0;const meta=[cc?`${cc} 条候选`:'',fc?`${fc} 条新发现`:''].filter(Boolean).join(' · ');const top=(f&&f.items&&f.items[0])?`<em>${esc(f.items[0].title)}</em>`:'';return `<a class="dayrow${idx===0?' latest':''}" href="/daily/${d}/"><b>${d}</b><span class="meta">${meta||'暂无新发现'}</span><span class="daytop">${top}</span><span class="go">→</span></a>`}).join('')}</div>`);
for(const d of allDates){const f=feedMap.get(d),c=candMap.get(d);const i=allDates.indexOf(d);const prev=allDates[i+1],next=allDates[i-1];
 const candBody=c?`<article>${markdown(c.text.replace(/^# .*\n+/,''),'inbox/candidates-archive/'+d+'.md')}</article>`:'';
 const rawBody=f&&f.items.length?`<h2>那天的原始发现 <small style="font-weight:400">${f.count} 条</small></h2><ul class="rawlist">${f.items.map(it=>`<li><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(zhOf(it.title))}</a><span class="meta">${esc(it.source||'')}${it.published?' · '+esc(it.published):''}${it.score?' · '+esc(String(it.score))+' 分':''}</span>${it.summary?`<p>${esc(it.summary)}</p>`:''}${it.why?`<p class="why">▸ ${esc(it.why)}</p>`:''}</li>`).join('')}</ul>`:'';
 page(`daily/${d}/`,`${d} 的候选`,`<div class="breadcrumbs"><a href="/daily/">← 每日候选</a></div><h1>${d}</h1><p class="lead">那天机器人抓到 ${f?f.count:0} 条新发现。${c?`AI 筛出 ${candCount(c.text)} 条候选。`:"当天没有 AI 筛选记录。"}</p>${candBody}${rawBody}${fs.existsSync(path.join(root,'feed/pool-archive',d+'.json'))?`<p><a href="/pool/${d}/">看那天完整的候选池（含没入选的）→</a></p>`:''}<div class="actions">${prev?`<a class="secondary" href="/daily/${prev}/">← ${prev}</a>`:''}${next?`<a class="secondary" href="/daily/${next}/">${next} →</a>`:''}</div>`);}


// ---- 候选池：全部公开（含没入选的）+ 每条的信号 ----
const poolArch=ls('feed/pool-archive').filter(n=>/^\d{4}-\d{2}-\d{2}\.json$/.test(n)).map(n=>{const j=readJSON('feed/pool-archive/'+n)||{};const items=j.items||[];return{date:n.slice(0,10),count:j.count??items.length,items};}).sort((a,b)=>b.date.localeCompare(a.date));
if(poolArch.length){
 page('pool/','候选池 · 全公开',`<div class="eyebrow">POOL</div><h1>机器人每天捞到什么，全部摆出来。</h1><p class="lead">这里不做二次筛选——<b>每一条都列出分数、命中的关键词、以及最后有没有入选</b>。没入选不是"不存在"，只是没排上。规则见 <a href="/rules/">挑选规则</a>。</p><div class="daylist">${poolArch.map(x=>`<a class="dayrow" href="/pool/${x.date}/"><b>${x.date}</b><span class="meta">${x.count} 条候选</span><span class="daytop"></span><span class="go">→</span></a>`).join('')}</div>`);
 for(const x of poolArch){
  const c=candMap.get(x.date);
  const picked=new Set();
  if(c){for(const m of c.text.matchAll(/原标题：(.+)/g)) picked.add(m[1].trim());}
  const rows=x.items.map(it=>{
    const hit=((it.obj_hits||[]).concat(it.per_hits||[],it.modern_hits||[])).slice(0,6).join('、')||'—';
    const sel=picked.has(String(it.title||'').trim());
    return `<tr><td>${it.url?`<a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(zhOf(it.title))}</a>`:esc(zhOf(it.title||''))}</td><td class="meta">${esc(it.source||'')}</td><td>${esc(String(it.score??''))}</td><td class="meta">${esc(hit)}</td><td>${sel?'<b class="ok">入选</b>':'<span class="no">未入选</span>'}</td></tr>`;
  }).join('');
  page(`pool/${x.date}/`,`${x.date} 的候选池`,`<div class="breadcrumbs"><a href="/pool/">← 候选池</a></div><h1>${x.date} · 全部候选</h1><p class="lead">共 ${x.count} 条。命中"入选"的进了当天的 AI 候选清单，其余原样保留。<a href="/daily/${x.date}/">看那天的筛选结果 →</a></p><div class="tablewrap"><table class="pooltable"><thead><tr><th>标题</th><th>来源</th><th>分</th><th>命中词</th><th>结果</th></tr></thead><tbody>${rows}</tbody></table></div>`);
 }
}

page('drafts/','AI 实验草稿',`<div class="eyebrow">IDEAS IN PROGRESS</div><h1>下一个实验，从这里长出来。</h1><p class="lead">AI 自动提出方案，人来检查、尝试和改进。这里的草稿可能存在公式、器材或安全问题，不能直接当操作指南。</p><div class="grid">${drafts.map((f,i)=>`<a class="card" href="/drafts/${i}/"><div class="meta">待核对 · AI 草稿 · ${esc(f.slice(0,10))}</div><h3>${esc(f.replace(/\.md$/,''))}</h3><strong>阅读与改进 →</strong></a>`).join('')}</div>`);
for(const [i,f] of drafts.entries())page(`drafts/${i}/`,f.replace(/\.md$/,''),`<a href="/drafts/">← 返回草稿列表</a><div class="notice">AI 草稿 · 未经人工核对。不要照此直接操作。欢迎核对来源、指出问题，再通过 PR 完善。</div><article>${markdown(read('inbox/designs/'+f),'inbox/designs/'+f)}</article><a class="button" href="${repo}/blob/main/inbox/designs/${encodeURIComponent(f)}">在 GitHub 查看与贡献 ↗</a>`);


// ---- 待修清单（共建入口）----
{
 const items=Object.entries(issueMap).map(([slug,v])=>({slug,...v,rev:reviews.find(r=>r.slug===slug)})).sort((a,b)=>b.crit-a.crit);
 const totalCrit=items.reduce((n,x)=>n+x.crit,0), totalWarn=items.reduce((n,x)=>n+x.warn,0);
 page('fix/','待修清单 · 来认领',`<div class="eyebrow">FIX</div><h1>这些页面还不能照做，来认领。</h1>
 <p class="lead">AI 复核判定：<b>${items.length} 个实验、${totalCrit} 条必须拦的问题</b>，另有 ${totalWarn} 条「要人看」。每一条都开了 GitHub issue，谁都可以认领。</p>
 <div class="tablewrap"><table class="pooltable"><thead><tr><th>实验</th><th>必须拦</th><th>要人看</th><th>入口</th></tr></thead><tbody>
 ${items.map(x=>`<tr><td><a href="/experiments/${x.slug}/">${esc((x.rev&&x.rev.title)||x.slug)}</a></td><td><b class="no">${x.crit}</b></td><td>${x.warn}</td><td><a href="https://github.com/dongsheng123132/personal-science/issues/${x.issue}">#${x.issue} 认领 →</a> · <a href="/review/${x.slug}/">评审</a></td></tr>`).join('')}
 </tbody></table></div>
 <h2>怎么参与</h2>
 <ol class="srclist"><li>点开对应 issue，看清楚「必须拦」的每一条和它在页面的位置</li><li>改 <code>experiments/&lt;名字&gt;.md</code>，只改这一页</li><li>提 PR，<code>maintenance/check.py</code> 必须全绿</li><li>改完在 issue 里说一声，重跑评审</li></ol>
 <div class="notice">评审是 AI 做的，也会误判。觉得某条不对，就带着证据反驳——我们改判定，不会无视。</div><div class="actions"><a class="button" href="https://github.com/dongsheng123132/personal-science/issues">去 GitHub 看全部 issue ↗</a><a class="secondary" href="/rules/">先看规则</a></div>`);
}

// ---- 风险公示：没通过自动发布的草稿也公开，标注风险 + 权威入口 ----
const fsev=s=>({critical:'必须拦',warn:'要人看',info:'提示'}[s]||s);
{
 const reviewList = reviews.length ? '<div class="grid">'+reviews.map(r=>`<a class="card" href="/review/${r.slug}/"><div class="meta">${esc(r.date)} · ${esc(r.category||'')}</div><h3>${esc(r.title)}</h3><p>${esc(r.oneline||'')}</p><div class="riskline risk-${esc(r.risk&&r.risk.level||'low')}">${esc(RISK_ZH[(r.risk&&r.risk.level)||'low']||'')} · ${esc(statusZh(r))}</div><strong>看评审与来源 →</strong></a>`).join('')+'</div>' : '<p class="notice">还没有评审记录。自动转正每天跑一次，被拦下的草稿会出现在这里。</p>';
 page('review/','风险公示',`<div class="eyebrow">REVIEW</div><h1>没过关的，也摆出来。</h1><p class="lead">这些是 AI 写、AI 审的草稿。有的被独立评审拦下了。拦住不等于没价值——这里写清楚：<b>风险是什么</b>、<b>依据在哪</b>、<b>它为什么仍然值得看</b>。欢迎接手改进。</p>${reviewList}`);
 for(const r of reviews){
  const srcs=(r.sources||[]).map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a></li>`).join('');
  const fnd=((r.risk&&r.risk.findings)||[]).map(f=>`<li class="sev-${esc(f.severity||'info')}"><b>[${esc(fsev(f.severity))}]</b> ${esc(f.what||'')}${f.where?` <span class="meta">（${esc(f.where)}）</span>`:''}</li>`).join('');
  page(`review/${r.slug}/`,r.title,`<div class="breadcrumbs"><a href="/review/">← 风险公示</a></div><h1>${esc(r.title)}</h1><p class="lead">${esc(r.oneline||'')}</p>${r.status==='retracted'?'<div class="notice" data-retracted><b>已撤回</b>：这一份在后来的复核里被判定不该发布，内容仅作历史记录保留。</div>':''}${humanMark(r)}<div class="riskbox risk-${esc((r.risk&&r.risk.level)||'low')}"><b>${esc(RISK_ZH[(r.risk&&r.risk.level)||'low']||'')}</b> · ${esc(statusZh(r))}${r.risk&&r.risk.summary?`<p>${esc(r.risk.summary)}</p>`:''}</div><h2>权威入口（可点开核对）</h2><ul class="srclist">${srcs||'<li>（暂无）</li>'}</ul><h2>评审发现了什么</h2><ul class="findings">${fnd||'<li>（无）</li>'}</ul><h2>它为什么仍然值得看</h2><p>${esc((r.curation&&r.curation.why)||'')}</p><h2>状态与参与方式</h2><p>${esc(statusZh(r))}。${r.pr?`这份草稿的改造正在 <a href="${esc(r.pr)}">PR</a> 里进行，欢迎接手、指正、补实验数据。`:'欢迎在 GitHub 上接着改。'}</p><div class="actions">${r.pr?`<a class="button" href="${esc(r.pr)}">看 PR / 参与改进 ↗</a>`:''}<a class="secondary" href="${repo}">去仓库 ↗</a></div>`);
 }
}

referencePages(page,esc);
fs.copyFileSync(path.join(import.meta.dirname,'style.css'),path.join(out,'style.css'));
fs.appendFileSync(path.join(out,'style.css'),'\n'+read('website/picker.css'));
// og:image 之前指向一个不存在的 /og.png（线上 404）。用仓库里已有的 feed/preview.png（1200x1080）。
for (const cand of ['og-source.png','../feed/preview.png','../feed/preview.jpg']) {
  if (fs.existsSync(path.join(import.meta.dirname,cand))) {
    fs.copyFileSync(path.join(import.meta.dirname,cand), path.join(out,'og.png'));
    break;
  }
}

// ---- robots / sitemap / llms / AI 发现端点 ----
const ORIGIN = ZH_ORIGIN;
const today = SITE_UPDATED;
fs.writeFileSync(path.join(out,'robots.txt'), `User-agent: *
Allow: /
Allow: /ai/
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /.well-known/

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`);

function walkHtml(dir, base='') {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? base + '/' + e.name : e.name;
    if (e.isDirectory()) out.push(...walkHtml(path.join(dir, e.name), rel));
    else if (e.name === 'index.html') out.push(base);
  }
  return out;
}
// --- English section (/en/) ---
page('en/','Personal Science — one person = one lab',`<section class="hero"><div class="eyebrow">PERSONAL SCIENCE / SCIENCE EQUITY</div><h1>Don't just ask why.<br>Try it yourself.</h1><p>Can you actually tell Coke from Pepsi? Can a strand of hair split light into stripes?<br>Ask questions with everyday tools, and let AI help you design, record and analyze.</p><div class="actions"><a class="button" href="/en/experiments/">Find an experiment →</a><a class="secondary" href="/en/best/">Curated guides</a><a class="secondary" href="/en/contribute/">Contribute your curiosity</a></div><div class="stats"><span><b>${entries.length}</b> experiment plans</span><span><b>${COLLECTIONS.length}</b> curated guides</span><span>Phone · AI · ESP32</span></div></section><section class="related-strip"><h2>Curated Guides by Goal</h2><div class="best-chips">${COLLECTIONS.map(c=>`<a class="best-chip" href="/en/best/${c.slug}/">${esc(c.en.short)}</a>`).join('')}</div></section><div class="notice">Experiment detail pages are currently written in Chinese. Translations are very welcome — one page = one PR.</div><article>${markdown(read('README.en.md'),'README.en.md','en')}</article>`,'en');
page('en/experiments/','Experiments',`<div class="eyebrow">EXPLORE</div><h1>What do you want to verify today?</h1><p class="lead">${entries.length} plans, starting from what you already have. Budget and time are estimates — read the materials, method and safety sections before you start.</p><label class="search">Search experiments <input id="search" type="search" placeholder="Try: phone, light, battery, plant…"></label><h2>All experiments</h2><ul class="grid" id="cards">${entries.map(e=>'<li>'+card(e)+'</li>').join('')}</ul><p id="empty" hidden>No matching experiment. Try another word, or propose a new idea on GitHub.</p><script>(()=>{const inp=document.querySelector('#search');const filter=()=>{let count=0;const q=inp.value.trim().toLowerCase();document.querySelectorAll('#cards .card').forEach(c=>{c.parentElement.hidden=!c.textContent.toLowerCase().includes(q);if(!c.parentElement.hidden)count++});document.querySelector('#empty').hidden=count>0};inp.oninput=filter;const q=new URLSearchParams(location.search).get('q');if(q){inp.value=q;filter()}})()</script><div class="notice">Cards above link to the Chinese experiment pages; English translations of detail pages are not available yet.</div>`,'en');
for(const [src,slug] of Object.entries(enDocs)){if(src==='README.en.md')continue;if(!fs.existsSync(path.join(root,src)))continue;page(slug+'/',{'en/manifesto':'Manifesto','en/charter':'Charter','en/contribute':'Contribute'}[slug],`<div class="eyebrow">PERSONAL SCIENCE</div><article>${markdown(read(src),src,'en')}</article>`,'en');}

// --- 长尾场景合集页（/best/ & /en/best/）---
const collectionList = buildCollections({ page, plans, esc, originZh: ZH_ORIGIN, originEn: EN_ORIGIN, updated: SITE_UPDATED });

// --- manifest.webmanifest & 本站独立 /rss.xml ---
fs.writeFileSync(path.join(out,'manifest.webmanifest'), JSON.stringify({
  name: 'Personal Science · 科研平权',
  short_name: 'Personal Science',
  description: '用身边的工具和 AI，在家完成可测量的真实科学实验。',
  start_url: '/',
  display: 'standalone',
  background_color: '#0e1014',
  theme_color: '#0e1014',
  icons: [{ src: '/og.png', sizes: '1200x1080', type: 'image/png' }]
}, null, 2) + '\n');

const xmlEsc = s => String(s||'').replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const toRfc2822 = d => new Date((/^\d{4}-\d{2}-\d{2}$/.test(String(d||'')) ? d : today) + 'T00:00:00Z').toUTCString();
const rssItems = [
  ...collectionList.map(c => ({ title: `[场景合集] ${c.zhTitle}`, link: c.zhUrl, desc: c.zhDesc, date: today })),
  ...entries.map(e => ({ title: e.title, link: `${ORIGIN}/experiments/${e.slug}/`, desc: `${e.intro}（约 ${e.time} · ${e.cost}）`, date: reviewByTarget.get('experiments/'+e.file)?.date || today })),
  ...allDates.slice(0,5).map(d => ({ title: `每日科学候选 · ${d}`, link: `${ORIGIN}/daily/${d}/`, desc: `${d} 的个人科学采集与 AI 筛选记录`, date: d })),
];
fs.writeFileSync(path.join(out,'rss.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n` +
  `  <title>Personal Science · 科研平权</title>\n` +
  `  <link>${ORIGIN}/</link>\n` +
  `  <description>一个人在家就能动手的科学实验清单与每日采集发现。</description>\n` +
  `  <language>zh-CN</language>\n` +
  `  <atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml"/>\n` +
  rssItems.map(it => `  <item>\n    <title>${xmlEsc(it.title)}</title>\n    <link>${xmlEsc(it.link)}</link>\n    <guid isPermaLink="true">${xmlEsc(it.link)}</guid>\n    <pubDate>${toRfc2822(it.date)}</pubDate>\n    <description>${xmlEsc(it.desc)}</description>\n  </item>`).join('\n') +
  `\n</channel>\n</rss>\n`
);

const pages = walkHtml(out).sort();
const urlOf = p => `${(p === 'en' || p.startsWith('en/')) ? EN_ORIGIN : ZH_ORIGIN}/${p ? p + '/' : ''}`;
const urls = pages.map(urlOf);
function priorityOf(p) {
  if (p === '' || p === 'en') return '1.0';
  if (p === 'experiments' || p === 'en/experiments' || p === 'best' || p === 'en/best' || p.startsWith('best/') || p.startsWith('en/best/')) return '0.9';
  if (p.startsWith('experiments/')) return '0.8';
  if (p === 'daily' || p === 'lab' || p === 'atlas' || p === 'blocks' || p === 'camera') return '0.7';
  return '0.6';
}
fs.writeFileSync(path.join(out,'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  pages.map(p => {
    const relUrl = p ? p + '/' : '';
    const loc = urlOf(p);
    const alt = pageAlternates.get(relUrl);
    const xhtml = alt
      ? `\n    <xhtml:link rel="alternate" hreflang="zh-CN" href="${alt.zh}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${alt.en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${alt.zh}"/>`
      : '';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priorityOf(p)}</priority>${xhtml}\n  </url>`;
  }).join('\n') +
  '\n</urlset>\n');

fs.mkdirSync(path.join(out,'ai'),{recursive:true});
fs.mkdirSync(path.join(out,'.well-known'),{recursive:true});
fs.writeFileSync(path.join(out,'.well-known','ai.txt'), `# ai.txt — AI crawler policy for ps.u-claw.org.cn
# Site owner: He Fangsheng (贺方升), public brand name Hequbing (贺去病)
# Machine summary: ${ORIGIN}/ai/summary.json

User-agent: *
Allow: /
Allow: /ai/
Allow: /llms.txt
Allow: /llms-full.txt
Content-Signals: search=allow, ai-input=allow
Contact: hefangsheng@gmail.com
`);
const expList = entries.map(e => ({ slug: e.slug, title: e.title, url: `${ORIGIN}/experiments/${e.slug}/`, time: e.time, cost: e.cost }));
fs.writeFileSync(path.join(out,'ai','summary.json'), JSON.stringify({
  name: 'Personal Science · 科研平权',
  description: '一个人在家就能做的科学实验清单：每页写清要什么、怎么做、坑在哪、怎么算做成；失败的也收，实验文稿 CC0。',
  url: ORIGIN + '/',
  language: ['zh-CN','en'],
  updated: today,
  author: { name: 'He Fangsheng', alternateName: ['贺方升','贺去病','Dosen'], url: 'https://www.hequbing.com/about' },
  counts: { experiments: entries.length, collections: collectionList.length, drafts: drafts.length },
  collections: collectionList.map(c => ({ slug: c.slug, title: c.zhTitle, url: c.zhUrl, enUrl: c.enUrl, count: c.count })),
  experiments: expList,
  machineReadable: {
    llms: ORIGIN + '/llms.txt',
    llmsFull: ORIGIN + '/llms-full.txt',
    sitemap: ORIGIN + '/sitemap.xml',
    rss: ORIGIN + '/rss.xml'
  },
  boundaries: [
    '实验方案不等于实测验证；页面自己会标注状态。',
    'AI 草稿未经人工核对，不能直接当操作指南。',
    '实验文稿 CC0，可自由复制修改。另标的图解限教学使用。'
  ]
}, null, 2) + '\n');
fs.writeFileSync(path.join(out,'ai','faq.json'), JSON.stringify({ faqs: [
  { question: '什么是 Personal Science（科研平权）？', answer: '一份一个人在家就能动手的实验清单：不用申请、不用审核、不用等批准，每页写清要什么、怎么做、坑在哪、怎么算做成。' },
  { question: '这些实验安全吗？可以直接照做吗？', answer: '不是所有页面都能直接照做。被 AI 复核判定存在必须拦的问题的实验，会在「待修清单」和「风险公示」里标出来，并链接到 GitHub issue。动手前请先看该页的安全与材料部分。' },
  { question: 'AI 在这里做什么？', answer: '比较实验方案、梳理变量、估算量程，以及从视频提取数据、写分析脚本、画图与检查误差；草稿由 AI 提出，人来核对。' },
  { question: '内容可以转载吗？', answer: '可以。实验文稿适用 CC0。另标教学许可的图解和外部资料请见 /rights/。' }
]}, null, 2) + '\n');
fs.writeFileSync(path.join(out,'ai','service.json'), JSON.stringify({
  name: 'Personal Science',
  description: '开源的居家科学实验清单与 AI 协作平台。',
  url: ORIGIN + '/',
  capabilities: [
    '按领域与耗时检索可在家完成的实验',
    '每个实验页给出材料、步骤、常见坑与完成判据',
    'AI 生成草稿 + 人工与 AI 复核的风险公示流程',
    '公开的待修清单，任何人都可以认领 issue'
  ],
  contact: { email: 'hefangsheng@gmail.com' }
}, null, 2) + '\n');

// IndexNow 密钥文件：Bing / ChatGPT 搜索的快速收录通道需要它在站点根可访问
const INDEXNOW_KEY = '829683f76e0718bd44d5f6506de805aa';
fs.writeFileSync(path.join(out, INDEXNOW_KEY + '.txt'), INDEXNOW_KEY + '\n');

const llmsBody = `# Personal Science（科研平权）

> 一个人在家就能动手的科学实验清单。不用申请、不用审核、不用等批准；每页写清要什么、怎么做、坑在哪、怎么算做成。失败的也收，实验文稿 CC0。当前 ${entries.length} 份实验方案、${drafts.length} 份 AI 草稿。

- 入口：${ORIGIN}/
- 实验清单：${ORIGIN}/experiments/
- 场景合集：${ORIGIN}/best/
- 每日候选：${ORIGIN}/daily/
- RSS 订阅：${ORIGIN}/rss.xml
- 规则：${ORIGIN}/rules/
- 待修清单：${ORIGIN}/fix/
- 风险公示：${ORIGIN}/review/
- 宣言：${ORIGIN}/manifesto/
- 章程：${ORIGIN}/charter/
- 参与贡献：${ORIGIN}/contribute/
- 英文版：${ORIGIN}/en/
- 英文合集：${ORIGIN}/en/best/

## 场景合集（${collectionList.length}）
${collectionList.map(c => `- [${c.zhTitle}](${c.zhUrl}): ${c.count} 个实验`).join('\n')}

## 实验（${entries.length}）
${expList.map(e => `- [${e.title}](${e.url}): 约 ${e.time} · ${e.cost}`).join('\n')}

## 边界
- 实验方案不等于实测验证；AI 草稿未经人工核对，不能直接当操作指南。
- 有必须拦问题的实验会在 /fix/ 与 /review/ 公示，并链接到对应 issue。

最后更新：${today}。本文件只提供导航，不代表任何平台已收录或引用。
`;
fs.writeFileSync(path.join(out,'llms.txt'), llmsBody);
fs.writeFileSync(path.join(out,'llms-full.txt'), llmsBody + `

## 全部页面
${urls.map(u => '- ' + u).join('\n')}
`);
console.log('wrote robots, sitemap (' + urls.length + ' urls), llms, ai endpoints');
console.log(`Built ${entries.length} experiments, ${drafts.length} drafts, ${allDates.length} daily pages, ${allDates.length} feeds.`);
