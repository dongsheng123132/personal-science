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
const nav=[['/sources/','参考资料'],['/experiments/','实验清单'],['/daily/','每日候选'],['/rules/','规则'],['/drafts/','AI 草稿'],['/review/','风险公示'],['/fix/','待修'],['/manifesto/','宣言'],['/contribute/','参与贡献']];
const navEn=[['/en/experiments/','Experiments'],['/en/manifesto/','Manifesto'],['/en/contribute/','Contribute'],['/en/charter/','Charter']];
const ZH_ORIGIN=process.env.PS_ORIGIN_ZH||'https://ps.u-claw.org.cn';
const EN_ORIGIN=process.env.PS_ORIGIN_EN||ZH_ORIGIN;
// 每页的 JSON-LD：站点/组织/作者三个实体始终存在，页面本身按类型给 CollectionPage 或 WebPage。
// 之前整站没有任何结构化数据，GEO 的 schema 项直接 0/14。
// 构建日期（按北京时间取日，避免 UTC 与北京差一天）：以前这里写死成 2026-12-14，
// 导致站点页脚 / sitemap lastmod / llms.txt 永远显示"最后更新 2026-12-14"，看着像停更。
const SITE_UPDATED=new Date(Date.now()+8*3600*1000).toISOString().slice(0,10);
function ogDesc(en){return en?'Run real science experiments with everyday tools and AI. Personal Science is a list of experiments anyone can do at home, with materials, method, pitfalls and a completion criterion for each.':'用身边的工具和 AI，开始你的第一个科学实验。Personal Science 是一份一个人在家就能动手的实验清单：每页写清要什么、怎么做、坑在哪、怎么算做成。';}

function ldFor(url,title,body,lang){
 const en=lang==='en';
 const origin=en?EN_ORIGIN:ZH_ORIGIN;
 const canon=origin+'/'+(url||'');
 const person={"@type":"Person","@id":"https://www.hequbing.com/about#person","name":en?'He Fangsheng':'贺去病',"alternateName":["贺方升","He Fangsheng","Dosen"],"url":"https://www.hequbing.com/about","jobTitle":en?'AI product & implementation consultant':'AI 产品与落地顾问',"sameAs":["https://github.com/dongsheng123132","https://www.linkedin.com/in/fangsheng-he-561517202/","https://www.hequbing.com/"]};
 const org={"@type":"Organization","@id":origin+'/#org',"name":"Personal Science","alternateName":en?'科研平权':'个人科学',"url":origin+'/',"logo":"https://ps.u-claw.org.cn/og.png","founder":{"@id":person['@id']},"sameAs":["https://github.com/dongsheng123132/personal-science"]};
 const site={"@type":"WebSite","@id":origin+'/#website',"name":"Personal Science",'alternateName':en?'One person = one lab':'科研平权 · 一个人 = 一个实验室',"url":origin+'/',"inLanguage":en?'en':'zh-CN',"dateModified":SITE_UPDATED,"publisher":{"@id":org['@id']}};
 const page={"@type":"WebPage","@id":canon+'#page',"url":canon,"name":title,"inLanguage":en?'en':'zh-CN',"isPartOf":{"@id":site['@id']},"author":{"@id":person['@id']},"dateModified":SITE_UPDATED,"description":en?'Run real science experiments with everyday tools and AI.':'用身边的工具和 AI，开始你的第一个科学实验。'};
 return {"@context":"https://schema.org","@graph":[site,org,person,page]};
}
function page(url,title,body,lang){const en=lang==='en';const canon=(en?EN_ORIGIN:ZH_ORIGIN)+'/'+(url||'');const dir=path.join(out,url);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="${en?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${en?'Run real science experiments with everyday tools and AI. Personal Science — a list of experiments you can do at home.':'用身边的工具和 AI，开始你的第一个科学实验。Personal Science 个人科学实验清单。'}"><title>${esc(title)} · Personal Science</title><link rel="canonical" href="${canon}">${url===''||url==='en/'?'<link rel="alternate" hreflang="zh-CN" href="'+ZH_ORIGIN+'/"><link rel="alternate" hreflang="en" href="'+EN_ORIGIN+'/en/"><link rel="alternate" hreflang="x-default" href="'+ZH_ORIGIN+'/">':''}<link rel="stylesheet" href="/style.css"><meta property="og:type" content="website"><meta property="og:site_name" content="Personal Science"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(ogDesc(en))}"><meta property="og:url" content="${canon}"><meta property="og:image" content="https://ps.u-claw.org.cn/og.png"><meta name="twitter:card" content="summary_large_image"><link rel="alternate" type="application/rss+xml" title="贺去病 · 博客" href="https://www.hequbing.com/rss.xml"><script type="application/ld+json">${JSON.stringify(ldFor(url,title,body,lang))}</script></head><body><header><a class="brand" href="${en?'/en/':'/'}">Personal Science<span>${en?'one person = one lab':'个人科学'}</span></a><nav>${(en?navEn:nav).map(([u,t])=>`<a href="${u}" ${url===u.slice(1)?'aria-current="page"':''}>${t}</a>`).join('')}</nav><a class="lang-switch" href="${en?'/':'/en/'}" hreflang="${en?'zh-CN':'en'}">${en?'中文':'English'}</a><a class="github" href="${repo}">GitHub ↗</a></header><main>${body}</main><footer><div><b>${en?'One person can start exploring.':'一个人，也可以开始探索。'}</b><p>${en?'Ask a question · Measure it yourself · Let AI help analyze · Share the result':'提出问题 · 动手测量 · 让 AI 帮你分析 · 分享结果'}</p></div><div>${en?`<a href="/en/charter/">Charter</a> · <a href="/en/manifesto/">Manifesto</a> · <a href="/en/contribute/">Contribute</a> · <a href="/" hreflang="zh-CN">中文</a><p>Content CC0 · A plan is not a verified result · Updated <time datetime="${SITE_UPDATED}">${SITE_UPDATED}</time></p>`:`<a href="/charter/">章程</a> · <a href="/results/">实验记录</a> · <a href="/en/" hreflang="en">English</a><p>内容 CC0 · 实验方案不等于实测验证 · 最后更新 <time datetime="${SITE_UPDATED}">${SITE_UPDATED}</time></p>`}</div></footer></body></html>`);}
const entries=files.map(file=>{const text=read('experiments/'+file);const field=n=>(text.match(new RegExp('\\| \\*\\*'+n+'\\*\\* \\| (.*?) \\|'))||[])[1]||'见实验页';return {file,text,title:text.split('\n')[0].replace(/^# /,''),intro:(text.match(/^> (.+)$/m)||[])[1]||'',cost:field('花费'),time:field('时间'),slug:file.slice(0,-3)};});
const card=e=>`<a class="card" href="/experiments/${e.slug}/"><div class="meta">${esc(e.time)} <span>${esc(e.cost)}</span></div><h3>${esc(e.title)}</h3><p>${esc(e.intro)}</p><strong>看看怎么做 →</strong></a>`;
const picks=['blind-cola','galileo-inclined-plane','polarization-tape','eratosthenes'].map(s=>entries.find(e=>e.slug===s)).filter(Boolean);

// ---- 每日归档（feed/archive/*.json + inbox/candidates-archive/*.md）----
const drafts=ls('inbox/designs').filter(n=>n.endsWith('.md')&&n!=='README.md').sort().reverse();
const draftDate=f=>(f.match(/^(\d{4}-\d{2}-\d{2})/)||[])[1]||'';
const latestDraft=drafts[0]||'', latestDraftDate=draftDate(latestDraft);
const draftCount=drafts.filter(f=>draftDate(f)===latestDraftDate).length;
const isWikiJunk=it=>/wiki/i.test(String(it.source||''))&&!it.title_signal&&!(it.obj_hits||[]).length&&!(it.per_hits||[]).length&&!(it.modern_hits||[]).length;
const feedArch=ls('feed/archive').filter(n=>/^\d{4}-\d{2}-\d{2}\.json$/.test(n)).map(n=>{const j=readJSON('feed/archive/'+n)||{};const items=(j.items||[]).filter(it=>it&&it.title&&!isWikiJunk(it));return{date:n.slice(0,10),count:items.length,items};}).sort((a,b)=>b.date.localeCompare(a.date));
const candArch=ls('inbox/candidates-archive').filter(n=>/^\d{4}-\d{2}-\d{2}\.md$/.test(n)).map(n=>({date:n.slice(0,10),text:read('inbox/candidates-archive/'+n)})).sort((a,b)=>b.date.localeCompare(a.date));
const feedMap=new Map(feedArch.map(x=>[x.date,x])), candMap=new Map(candArch.map(x=>[x.date,x]));
const allDates=[...new Set([...feedArch.map(x=>x.date),...candArch.map(x=>x.date)])].sort((a,b)=>b.localeCompare(a));
const reviews=ls('reviews').filter(n=>n.endsWith('.json')).map(n=>readJSON('reviews/'+n)).filter(Boolean).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const RISK_ZH={high:'高风险 · 已拦下',medium:'中风险 · 待人工',low:'低风险'};
const statusZh=(r)=>({published:'已发布',held:'未通过自动发布，等人工处理',rejected:'已否决',retracted:'已撤回'}[r.status]||r.status||'');
const issueMap=readJSON('reviews/issues.json')||{};
const TRANS=readJSON('feed/translations.json')||{};
const zhOf=t=>TRANS[String(t||'').trim()]||t;
const humanMark=(r)=>r.human_reviewed?'<span class="humanbadge">人工复核 · 仅供参考，不作为正式推荐</span>':'';
const countH3=md=>(md.match(/^### /gm)||[]).length;
const candCount=md=>{const m=md.match(/筛出\s*\**\s*(\d+)\s*条/);return m?+m[1]:countH3(md)};
const latest=readJSON('feed/latest.json')||{date:'',count:0,items:[]};
const todayFeed=feedMap.get(latest.date), todayCand=candMap.get(latest.date);
const todayFeedN=todayFeed?todayFeed.count:(latest.count||0), todayCandN=todayCand?candCount(todayCand.text):0;
const todayItems=((todayFeed?todayFeed.items:latest.items)||[]).slice(0,3);
const todayStrip=`<section class="strip today"><div><small>今日更新 · ${esc(latest.date)}</small><h2>今天抓到 ${todayFeedN} 条新发现、AI 筛出 ${todayCandN} 条候选，产出 ${draftCount} 份 AI 草稿。</h2><p class="lead" style="font-size:15px;margin:12px 0 0">每天 06:17，机器人在网上找「一个人在家能重做的实验」，AI 再按章程筛一遍。</p></div><div>${todayItems.length?`<ul class="tinylist">${todayItems.map(i=>`<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(zhOf(i.title))}</a> <span class="meta">${esc(i.source||'')}</span></li>`).join('')}</ul>`:''}<p><a href="/daily/">看每一天 →</a> · <a href="/drafts/">AI 草稿 →</a> · <a href="/candidates/">今天的候选 →</a></p></div></section>`;

page('','把好奇心变成实验',`<section class="hero"><div class="eyebrow">PERSONAL SCIENCE / 科研平权</div><h1>别只问为什么。<br>亲手试一试。</h1><p>可乐真的喝得出区别吗？光能被一根头发挡出条纹吗？<br>用身边的工具提出问题，让 AI 帮你设计、记录和分析。</p><div class="actions"><a class="button" href="/experiments/">找一个实验开始 →</a><a class="secondary" href="/contribute/">贡献你的好奇心</a></div><div class="stats"><span><b>${entries.length}</b> 份实验方案</span><span>年代不限，兴趣优先</span><span>手机 · AI · ESP32</span></div></section>${todayStrip}<section><div class="section-title"><h2>从一个小问题开始</h2><a href="/experiments/">查看全部 →</a></div><div class="grid">${picks.map(card).join('')}</div></section><section class="strip"><div><small>AI 在这里做什么？</small><h2>让一个人的想法，<br>多几双帮忙的手。</h2></div><div><p><b>动手前</b>　比较实验方案，梳理变量，估算需要的量程。</p><p><b>动手后</b>　从视频提取数据，写分析脚本，画图和检查误差。</p><p><b>有了结果</b>　追问还有什么解释，再设计下一次实验。</p><a href="/drafts/">看看 AI 正在设计什么 →</a></div></section><section><h2>科学的入口，可以是一张桌子。</h2><p class="lead">给好奇的上班族、老师、学生、产品经理，也给每一个想亲手验证想法的人。经典实验和生活里的小问题，都值得重新做一次。</p><div class="actions"><a class="button" href="${repo}/issues/new/choose">提一个实验点子</a><a class="secondary" href="${repo}">Star / Fork / 提 PR ↗</a></div></section>`);
page('experiments/','实验清单',`<div class="eyebrow">EXPLORE</div><h1>今天想验证什么？</h1><p class="lead">${entries.length} 份方案。从你手边的材料开始。预算和时间是参考，动手前请先读器材、方法与安全说明。</p><label class="search">搜索实验 <input id="search" type="search" placeholder="试试：手机、光、电池、植物…"></label><h2>全部实验</h2><ul class="grid" id="cards">${entries.map(e=>'<li>'+card(e)+'</li>').join('')}</ul><p id="empty" hidden>没有匹配的实验。换个词试试，或去 GitHub 提个新点子。</p><script>document.querySelector('#search').oninput=e=>{let count=0;document.querySelectorAll('#cards .card').forEach(c=>{c.hidden=!c.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!c.hidden)count++});document.querySelector('#empty').hidden=count>0}</script>`);
const reviewByTarget=new Map(reviews.filter(r=>r.target).map(r=>[r.target,r]));
const signoffs=(readJSON('maintenance/signoffs.json')||{}).signoffs||{};
const critOf=r=>((r&&r.risk&&r.risk.findings)||[]).filter(f=>f.severity==='critical').length;
function lockedSource(md){
 const parts=md.split(/\n(?=## )/);
 const head=parts[0];
 const keep=parts.filter(p=>p.startsWith('## 为什么值得做')||p.startsWith('## 这件事为什么重要')||p.startsWith('## 来源与依据'));
 return head+'\n'+keep.join('\n');
}
for(const e of entries){
 const rv=reviewByTarget.get('experiments/'+e.file);
 const so=signoffs[e.slug];
 const crit=critOf(rv);
 const locked=!so&&crit>0;
 const rbanner=rv?`<div class="notice riskbanner risk-${esc(rv.risk&&rv.risk.level||'low')}"><b>风险提示</b>：这一页经过复核，判定为「${esc(RISK_ZH[(rv.risk&&rv.risk.level)||'low']||'')}」。${esc((rv.risk&&rv.risk.summary)||'').slice(0,180)} <a href="/review/${esc(rv.slug)}/">看完整评审 →</a>${issueMap[rv.slug]?` · <a href="https://github.com/dongsheng123132/personal-science/issues/${issueMap[rv.slug].issue}">${issueMap[rv.slug].crit} 条待修，去认领 →</a>`:''}</div>`:'';
 const signBadge=so?`<div class="signoff"><b>✓ 已实测签发</b>：${esc(so.reviewer||'某人')} · ${esc(so.date||'')}${so.evidence?` · <a href="${esc(so.evidence)}">看证据</a>`:''}${so.note?` · ${esc(so.note)}`:''}</div>`:'';
 const body=locked?(markdown(lockedSource(e.text),'experiments/'+e.file)+`<div class="lockbox"><h3>操作步骤已锁定</h3><p>复核发现这一页有 <b>${crit} 条「必须拦」</b>的问题（安全或物理错误），<b>步骤暂不可用</b>，请不要照着做。</p><p>完整评审与逐条问题：<a href="/review/${esc(rv.slug)}/">看评审</a> · <a href="/fix/">待修清单</a>${issueMap[rv.slug]?` · <a href="https://github.com/dongsheng123132/personal-science/issues/${issueMap[rv.slug].issue}">认领修好它 #${issueMap[rv.slug].issue}</a>`:''}</p><p class="meta">修好并通过复核后，这一步会自动解锁。</p></div>`):markdown(e.text,'experiments/'+e.file);
 const reportUrl=`${repo}/issues/new?template=result-report.md&title=${encodeURIComponent('结果：'+e.title)}`;
 page(`experiments/${e.slug}/`,e.title,`<div class="breadcrumbs"><a href="/experiments/">← 全部实验</a></div>${rbanner}${signBadge}<div class="notice">这是实验方案，尚不代表经过实测验证。请先阅读安全说明；保留原始数据，AI 的分析也需要核对。</div><article>${body}</article><div class="actions"><a class="button" href="${reportUrl}">我做了，回传结果 →</a><a class="secondary" href="${repo}/edit/main/experiments/${e.file}">改进这份方案 ↗</a></div>`);
}
for(const [src,slug] of Object.entries(docs)){if(src==='README.md')continue;if(!fs.existsSync(path.join(root,src)))continue;page(slug+'/',{'manifesto':'我们的宣言','charter':'项目章程','contribute':'参与贡献','results':'实验记录','candidates':'每日发现','rules':'挑选规则'}[slug],`<div class="eyebrow">PERSONAL SCIENCE</div>${slug==='candidates'?'<div class="notice">AI 筛选的候选，仅供发现灵感；不是已经核实的实验方案。下面是今天的清单，历史清单见 <a href="/daily/">每日候选</a>。</div>':''}<article>${markdown(read(src),src)}</article>`);}

// ---- 每日候选：索引 + 按天页面 ----
page('daily/','每日候选 · 按天看',`<div class="eyebrow">DAILY</div><h1>每天，AI 都在找新问题。</h1><p class="lead">共 ${allDates.length} 天。机器人在哪一天看到什么、AI 觉得哪几条值得做，都按天留着——这是一条能往回翻的「好奇心流水账」。</p><div class="daylist">${allDates.map((d,idx)=>{const f=feedMap.get(d),c=candMap.get(d);const fc=f?f.count:0,cc=c?candCount(c.text):0;const meta=[cc?`${cc} 条候选`:'',fc?`${fc} 条新发现`:''].filter(Boolean).join(' · ');const top=(f&&f.items&&f.items[0])?`<em>${esc(f.items[0].title)}</em>`:'';return `<a class="dayrow${idx===0?' latest':''}" href="/daily/${d}/"><b>${d}</b><span class="meta">${meta||'暂无新发现'}</span><span class="daytop">${top}</span><span class="go">→</span></a>`}).join('')}</div>`);
for(const d of allDates){const f=feedMap.get(d),c=candMap.get(d);const i=allDates.indexOf(d);const prev=allDates[i+1],next=allDates[i-1];
 const candBody=c?`<article>${markdown(c.text.replace(/^# .*\n+/,''),'inbox/candidates-archive/'+d+'.md')}</article>`:'';
 const rawBody=f&&f.items.length?`<h2>那天的原始发现 <small style="font-weight:400">${f.count} 条</small></h2><ul class="rawlist">${f.items.map(it=>`<li><a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(zhOf(it.title))}</a><span class="meta">${esc(it.source||'')}${it.published?' · '+esc(it.published):''}${it.score?' · '+esc(String(it.score))+' 分':''}</span>${it.summary?`<p>${esc(it.summary)}</p>`:''}${it.why?`<p class="why">▸ ${esc(it.why)}</p>`:''}</li>`).join('')}</ul>`:'';
 page(`daily/${d}/`,`${d} 的候选`,`<div class="breadcrumbs"><a href="/daily/">← 每日候选</a></div><h1>${d}</h1><p class="lead">那天机器人抓到 ${f?f.count:0} 条新发现，AI 从候选池里筛出 ${c?candCount(c.text):0} 条候选。</p>${candBody}${rawBody}<p><a href="/pool/${d}/">看那天完整的候选池（含没入选的）→</a></p><div class="actions">${prev?`<a class="secondary" href="/daily/${prev}/">← ${prev}</a>`:''}${next?`<a class="secondary" href="/daily/${next}/">${next} →</a>`:''}</div>`);}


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
  page(`review/${r.slug}/`,r.title,`<div class="breadcrumbs"><a href="/review/">← 风险公示</a></div><h1>${esc(r.title)}</h1><p class="lead">${esc(r.oneline||'')}</p>${r.status==='retracted'?'<div class="notice" style="border-color:#b91c1c;background:#fef2f2"><b>已撤回</b>：这一份在后来的复核里被判定不该发布，内容仅作历史记录保留。</div>':''}${humanMark(r)}<div class="riskbox risk-${esc((r.risk&&r.risk.level)||'low')}"><b>${esc(RISK_ZH[(r.risk&&r.risk.level)||'low']||'')}</b> · ${esc(statusZh(r))}${r.risk&&r.risk.summary?`<p>${esc(r.risk.summary)}</p>`:''}</div><h2>权威入口（可点开核对）</h2><ul class="srclist">${srcs||'<li>（暂无）</li>'}</ul><h2>评审发现了什么</h2><ul class="findings">${fnd||'<li>（无）</li>'}</ul><h2>它为什么仍然值得看</h2><p>${esc((r.curation&&r.curation.why)||'')}</p><h2>状态与参与方式</h2><p>${esc(statusZh(r))}。${r.pr?`这份草稿的改造正在 <a href="${esc(r.pr)}">PR</a> 里进行，欢迎接手、指正、补实验数据。`:'欢迎在 GitHub 上接着改。'}</p><div class="actions">${r.pr?`<a class="button" href="${esc(r.pr)}">看 PR / 参与改进 ↗</a>`:''}<a class="secondary" href="${repo}">去仓库 ↗</a></div>`);
 }
}

referencePages(page,esc);
fs.copyFileSync(path.join(import.meta.dirname,'style.css'),path.join(out,'style.css'));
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
const pages = walkHtml(out).sort();
const urls = pages.map(p => `${ORIGIN}/${p ? p + '/' : ''}`);
fs.writeFileSync(path.join(out,'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n') +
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
  description: '一个人在家就能做的科学实验清单：每页写清要什么、怎么做、坑在哪、怎么算做成；失败的也收，内容 CC0。',
  url: ORIGIN + '/',
  language: ['zh-CN','en'],
  updated: today,
  author: { name: 'He Fangsheng', alternateName: ['贺方升','贺去病','Dosen'], url: 'https://www.hequbing.com/about' },
  counts: { experiments: entries.length, drafts: drafts.length },
  experiments: expList,
  machineReadable: {
    llms: ORIGIN + '/llms.txt',
    llmsFull: ORIGIN + '/llms-full.txt',
    sitemap: ORIGIN + '/sitemap.xml'
  },
  boundaries: [
    '实验方案不等于实测验证；页面自己会标注状态。',
    'AI 草稿未经人工核对，不能直接当操作指南。',
    '内容 CC0，可自由复制修改。'
  ]
}, null, 2) + '\n');
fs.writeFileSync(path.join(out,'ai','faq.json'), JSON.stringify({ faqs: [
  { question: '什么是 Personal Science（科研平权）？', answer: '一份一个人在家就能动手的实验清单：不用申请、不用审核、不用等批准，每页写清要什么、怎么做、坑在哪、怎么算做成。' },
  { question: '这些实验安全吗？可以直接照做吗？', answer: '不是所有页面都能直接照做。被 AI 复核判定存在必须拦的问题的实验，会在「待修清单」和「风险公示」里标出来，并链接到 GitHub issue。动手前请先看该页的安全与材料部分。' },
  { question: 'AI 在这里做什么？', answer: '比较实验方案、梳理变量、估算量程，以及从视频提取数据、写分析脚本、画图与检查误差；草稿由 AI 提出，人来核对。' },
  { question: '内容可以转载吗？', answer: '可以。内容使用 CC0，随便抄，不用署名。' }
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

> 一个人在家就能动手的科学实验清单。不用申请、不用审核、不用等批准；每页写清要什么、怎么做、坑在哪、怎么算做成。失败的也收，内容 CC0。当前 ${entries.length} 份实验方案、${drafts.length} 份 AI 草稿。

- 入口：${ORIGIN}/
- 实验清单：${ORIGIN}/experiments/
- 每日候选：${ORIGIN}/daily/
- 规则：${ORIGIN}/rules/
- 待修清单：${ORIGIN}/fix/
- 风险公示：${ORIGIN}/review/
- 宣言：${ORIGIN}/manifesto/
- 章程：${ORIGIN}/charter/
- 参与贡献：${ORIGIN}/contribute/
- 英文版：${ORIGIN}/en/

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


// --- English section (/en/) ---
page('en/','Personal Science — one person = one lab',`<section class="hero"><div class="eyebrow">PERSONAL SCIENCE / SCIENCE EQUITY</div><h1>Don't just ask why.<br>Try it yourself.</h1><p>Can you actually tell Coke from Pepsi? Can a strand of hair split light into stripes?<br>Ask questions with everyday tools, and let AI help you design, record and analyze.</p><div class="actions"><a class="button" href="/en/experiments/">Find an experiment →</a><a class="secondary" href="/en/contribute/">Contribute your curiosity</a></div><div class="stats"><span><b>${entries.length}</b> experiment plans</span><span>No gatekeeping, curiosity first</span><span>Phone · AI · ESP32</span></div></section><div class="notice">Experiment detail pages are currently written in Chinese. Translations are very welcome — one page = one PR.</div><article>${markdown(read('README.en.md'),'README.en.md','en')}</article>`,'en');
page('en/experiments/','Experiments',`<div class="eyebrow">EXPLORE</div><h1>What do you want to verify today?</h1><p class="lead">${entries.length} plans, starting from what you already have. Budget and time are estimates — read the materials, method and safety sections before you start.</p><label class="search">Search experiments <input id="search" type="search" placeholder="Try: phone, light, battery, plant…"></label><h2>All experiments</h2><ul class="grid" id="cards">${entries.map(e=>'<li>'+card(e)+'</li>').join('')}</ul><p id="empty" hidden>No matching experiment. Try another word, or propose a new idea on GitHub.</p><script>document.querySelector('#search').oninput=e=>{let count=0;document.querySelectorAll('#cards .card').forEach(c=>{c.hidden=!c.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!c.hidden)count++});document.querySelector('#empty').hidden=count>0}</script><div class="notice">Cards above link to the Chinese experiment pages; English translations of detail pages are not available yet.</div>`,'en');
for(const [src,slug] of Object.entries(enDocs)){if(src==='README.en.md')continue;if(!fs.existsSync(path.join(root,src)))continue;page(slug+'/',{'en/manifesto':'Manifesto','en/charter':'Charter','en/contribute':'Contribute'}[slug],`<div class="eyebrow">PERSONAL SCIENCE</div><article>${markdown(read(src),src,'en')}</article>`,'en');}
console.log(`Built ${entries.length} experiments, ${drafts.length} drafts, ${allDates.length} daily pages, ${allDates.length} feeds.`);
