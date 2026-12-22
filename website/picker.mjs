import { chooser } from './scene-pages.mjs';
// Only editorial selections with a matching review can appear on the front page.
const choices = {
  'galileo-inclined-plane': ['小球滚了两倍时间，能走多远？','逐帧比较位移，看看距离更接近两倍还是四倍。','慢动作手机、长木板、小球、卷尺、胶带','记下小球从静止出发的时刻，留意打滑。'],
  'tds-water': ['两杯水，读数差多少？','把家里的水样放到同一条件下比较，分清仪表读数和水质安全的区别。','TDS 笔、干净杯子','读数不能判断水能否饮用。'],
  'seed-germination': ['种子发芽需要光吗？','用同一批种子做两组对照，看看每天的发芽数怎么变化。','同批种子、纸巾、容器','除了光照，还要留意两组的温度和水分。'],
  'fridge-thermal': ['水冷却的速度一直一样吗？','把每次测得的温度连成曲线，比较开始和快结束时的斜率。','温度计、秒表、冰箱','注意防烫，测量间隔保持一致。'],
  'newton-prism': ['白光里藏着几种颜色？','用三棱镜把白光分开，试着辨认连续色带的顺序。','玻璃三棱镜、白光 LED、白纸','使用白光 LED，避免直视强光。']
};
const drawings = {
 'galileo-inclined-plane': `<path d="M18 48V133H222Z" fill="#fff"/><path d="M18 48L222 133M18 57L222 142"/><path d="M38 57V133M18 133H224"/><g fill="#ffbb49">${[0,1,2,3,4].map(i=>`<circle cx="${27+10.6*i*i}" cy="${38+4.42*i*i}" r="12" opacity="${.2+i*.2}"/>`).join('')}</g><path d="M80 26l44 18-6-12m6 12-13 4"/>`,
 'tds-water': `<path fill="#fff" d="M25 59h74l-7 78H32zM143 59h74l-7 78h-60z"/><path fill="#78c9f3" d="M29 93q15-8 32 0t34 0l-4 43H33zM147 93q15-8 32 0t34 0l-4 43h-58z"/><g transform="rotate(14 64 92)"><rect x="53" y="12" width="25" height="95" rx="5" fill="#ffbe51"/><rect x="59" y="24" width="13" height="24" fill="white"/><path d="M61 107v11m10-11v11"/></g>`,
 'seed-germination': `<path d="M25 128h190M121 128Q98 93 126 55M117 96L91 77"/><path fill="#69bc85" d="M120 67Q119 18 180 22Q174 72 120 67ZM108 92Q57 100 48 50Q99 45 108 92Z"/><path fill="#ffc868" d="M120 128Q72 138 80 111Q94 88 120 128ZM120 128Q150 93 163 112Q171 134 120 128Z"/>`,
 'fridge-thermal': `<path d="M38 20v112h168M53 31q29 80 140 82"/>${[0,1,2,3,4].map(i=>`<circle cx="${53+14.5*i+5.125*i*i}" cy="${31+40*i-4.875*i*i}" r="6" fill="#ee784c"/>`).join('')}`,
 'newton-prism': `<path d="M2 67l91 20" stroke="white" stroke-width="10"/><path fill="white" fill-opacity=".75" d="M60 132L121 22l61 110Z"/>${['#ef6255','#ffa633','#edcd42','#59b77e','#558def','#926acc'].map((c,i)=>`<path d="M86 86l69 ${-4+2*i}L236 ${86+i*10}" stroke="${c}" stroke-width="4"/>`).join('')}`
};
function picture(slug) {
 return `<svg aria-hidden="true" viewBox="0 0 240 160" fill="none" stroke="#16395b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${drawings[slug]}</svg>`;
}
export function picker(entries, reviews, signoffs, critical, esc, home) {
 const plans=entries.map(e=>{
   const review=reviews.get('experiments/'+e.file);
   const locked=!signoffs[e.slug] && critical(review)>0;
   const draft=/^> .*⚠.*AI/m.test(e.text) || !review;
   const pick=!locked && !draft && review.status==='published' && ['medium','low'].includes(review.risk?.level) && choices[e.slug];
   return {...e,review,locked,draft,pick,rank:pick?Object.keys(choices).indexOf(e.slug):locked?30:draft?20:10};
 }).sort((a,b)=>a.rank-b.rank);
 const shown=home?plans.filter(e=>e.pick):plans;
 const clean=s=>s.replace(/\*\*|`/g,'').replace(/<br\s*\/?>/gi,' ');
 const row=e=>{
   const gear=clean(e.text.match(/^\| \*\*需要\*\* \| (.*?) \|/m)?.[1]||'');
   const intro=e.text.split('\n').find(l=>l.startsWith('> ')&&!l.includes('⚠'))?.slice(2)||'';
   const [title,why,tools,caution]=e.pick||[e.title,clean(intro),'',''];
   const cost=clean(e.cost), time=clean(e.time);
   const flags=[e.pick?'pick':'',/^([12]\d|30) 分钟/.test(time)?'short':'',/^¥(?:0–)?(?:10|15|20|0)$/.test(cost)?'cheap':'',e.locked||e.draft?'review':''];
   const status=e.locked?'步骤已锁定':e.draft?'AI 草稿 · 待复核':signoffs[e.slug]?'已有实测记录':'待人工复核';
   return `<li data-tags="${flags.join(' ')}" data-gear="${esc(gear)}">
   <a href="/experiments/${esc(e.slug)}/">${e.pick?picture(e.slug):''}<div class="summary">
   <div class="terms"><b>${esc(time.split(/[（：]/)[0])}</b> · ${esc(cost.length>18?'费用见详情':cost)} <span class="${e.locked||e.draft?'warn':''}">${status}</span></div>
   <h2>${esc(title)}</h2><p>${esc(why)}</p>${tools?`<div class="kit">${esc(tools)}</div><p class="tip">${esc(caution)}</p>`:''}</div></a>
   <div class="rowfoot">${e.pick?`<a href="/experiments/${e.slug}/">${esc(e.title.split('：')[0])} ↗</a>`:`<a href="/experiments/${e.slug}/">${e.locked?'查看锁定原因':e.draft?'阅读草稿':'查看方案'} ↗</a>`}<button hidden data-save="${esc(e.slug)}" aria-label="收藏${esc(title)}">收藏</button></div></li>`;
 };
 const filters=[[ '',home?'全部精选':'全部'],...home?[]:[['pick','精选']],['short','30 分钟内'],['cheap','20 元内'],['saved',home?'已收藏精选':'我的收藏']];
 return `<div class="picker"><div class="pickhead"><h1>${home?'什么实验值得做？':'实验清单'}</h1><a href="${home?'/experiments/':'/'}">${home?`原有清单 · ${entries.length} 份`:'返回精选'} →</a></div>
  <p>${home?'选你手边的设备，或者看看今晚聚会能玩什么。':'含待复核和已锁定的方案。费用按页面估算，动手前请先看评审与安全说明。'}</p>
  ${chooser()}
 <div class="pickbar" hidden><input type="search" aria-label="搜索问题或器材" placeholder="${home?'搜索下方精选':'搜索下方清单'}，如手机、温度计"><div>${filters.map(([key,label])=>`<button data-filter="${key}" aria-pressed="${!key}">${label}</button>`).join('')}</div></div>
 <div class="pickbody"><div><div class="pickcount" role="status"></div><ul>${shown.map(row).join('')}</ul><div class="nohit" hidden>当前没有匹配项。<button>清除筛选</button> · <a href="/experiments/">看完整清单</a></div></div>
 <aside><h2>动手之前</h2><p>精选看的是问题是否值得研究。方案可能有误，先看风险提示，步骤锁定的请勿尝试。</p><a href="/review/">查看风险公示 →</a><hr><h2>做完了吗？</h2><p>记下测量值、实验条件和意外发现。没成功也值得分享。</p><a href="/results/">看记录怎么写 →</a><hr><a href="/daily/">采集归档</a>　<a href="/candidates/">候选灵感</a><p>采集资料与 AI 草稿仅供选题。</p></aside></div></div><script src="/picker.js"></script>`;
}
