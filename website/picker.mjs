import { icon, finder } from './shell.mjs';
import { groups } from './scenes.mjs';
import { COLLECTIONS } from './collections.mjs';

// Only editorial selections with a matching review can appear on the front page.
const choices = {
  'galileo-inclined-plane': ['小球滚了两倍时间，能走多远？','逐帧比较位移，看看距离更接近两倍还是四倍。','慢动作手机、长木板、小球、卷尺、胶带','记下小球从静止出发的时刻，留意打滑。'],
  'tds-water': ['两杯水，读数差多少？','把家里的水样放到同一条件下比较，分清仪表读数和水质安全的区别。','TDS 笔、干净杯子','读数不能判断水能否饮用。'],
  'seed-germination': ['种子发芽需要光吗？','用同一批种子做两组对照，看看每天的发芽数怎么变化。','同批种子、纸巾、容器','除了光照，还要留意两组的温度和水分。'],
  'fridge-thermal': ['水冷却的速度一直一样吗？','把每次测得的温度连成曲线，比较开始和快结束时的斜率。','温度计、秒表、冰箱','注意防烫，测量间隔保持一致。'],
  'newton-prism': ['白光里藏着几种颜色？','用三棱镜把白光分开，试着辨认连续色带的顺序。','玻璃三棱镜、白光 LED、白纸','使用白光 LED，避免直视强光。']
};
const covers = {
  'newton-prism': ['prism', '光学'],
  'galileo-inclined-plane': ['ramp', '力学'],
  'seed-germination': ['seed', '生物'],
  'tds-water': ['water', '水质测量'],
  'fridge-thermal': ['thermal', '热学']
};
const clean = s => s.replace(/\*\*|`/g,'').replace(/<br\s*\/?>/gi,' ');

export function plansFor({entries, reviews, signoffs, critical}) {
  return entries.map(e => {
    const review = reviews.get('experiments/'+e.file);
    const locked = !signoffs[e.slug] && critical(review)>0;
    const draft = /^> .*⚠.*AI/m.test(e.text) || !review;
    const pick = !locked && !draft && review.status==='published' &&
      ['medium','low'].includes(review.risk?.level) && choices[e.slug];
    const gear = clean(e.text.match(/^\| \*\*需要\*\* \| (.*?) \|/m)?.[1] || '');
    const intro = e.text.split('\n').find(l=>l.startsWith('> ')&&!l.includes('⚠'))?.slice(2) || '';
    const [title, why, tools, caution] = pick || [e.title, clean(intro)];
    const [image, topic] = pick ? covers[e.slug] : [];
    const level = {low:'低风险',medium:'中风险',high:'高风险'}[review?.risk?.level];
    const cost = clean(e.cost), time = clean(e.time);
    const tags = [
      pick && 'pick',
      /^([12]\d|30) 分钟/.test(time) && 'short',
      /^¥(?:0–)?(?:10|15|20|0)$/.test(cost) && 'cheap'
    ].filter(Boolean);
    return {
      ...e, pick, locked, draft, gear, why, tools, caution, image, topic, tags,
      name:title, time:time.split(/[（：]/)[0], cost:cost.length>18?'费用见详情':cost,
      status:[level, locked?'步骤已锁定':draft?'AI 草稿 · 待复核':signoffs[e.slug]?'已有实测记录':'待人工复核'].filter(Boolean).join(' · '),
      rank:pick?Object.keys(choices).indexOf(e.slug):locked?30:draft?20:10
    };
  }).sort((a,b)=>a.rank-b.rank);
}

function terms(e, esc) {
  return `<span>${icon('clock-3')}${esc(e.time)}</span><span>${icon('wallet')}${esc(e.cost)}</span>`;
}

function spotlight(picks, esc) {
  if (!picks.length) return '';
  const slides = Object.keys(covers).map(slug=>picks.find(e=>e.slug===slug)).filter(Boolean);
  return `<section class="spotlight" aria-label="焦点实验" aria-roledescription="轮播">
    <div aria-live="polite">${slides.map((e,i)=>`
      <a class="feature" href="/experiments/${esc(e.slug)}/"${i?' hidden':''}>
        <img src="/images/${e.image}.webp" alt="" ${i?'loading="lazy"':'fetchpriority="high"'}>
        <div class="feature-text">
          <div class="kicker">${icon('sparkles')}焦点实验 <span>/</span> ${e.topic}<small>${e.status}</small></div>
          <h2>${esc(e.name)}</h2><p>${esc(e.why)}</p>
          <div class="feature-action"><strong>查看方案 ${icon('arrow-right')}</strong><div class="terms">${terms(e,esc)}</div></div>
        </div>
      </a>`).join('')}</div>
    ${slides.length>1?`<div class="switcher" hidden>
      <span><b>01</b> / ${String(slides.length).padStart(2,'0')}</span>
      <button class="icon-btn" data-step="-1" aria-label="上一个焦点实验">${icon('chevron-left')}</button>
      <button class="icon-btn" data-step="1" aria-label="下一个焦点实验">${icon('chevron-right')}</button>
    </div>`:''}
  </section>`;
}

function shortcuts(latest, esc) {
  const topics = [...(latest?.text || '').matchAll(/^###\s+(.+)$/gm)].slice(0,3)
    .map(m=>clean(m[1]).replace(/^\d+[.、)）]\s*/, ''));
  const devices = [['phone','smartphone'],['forai','camera'],['esp32','cpu']];
  return `<aside class="shortcuts">
    <section class="gear-panel">
      <div class="panel-head"><h2>按场景探索</h2><a href="/lab/">全部 ${icon('arrow-right')}</a></div>
      <div class="devices">${devices.map(([id,symbol])=>`<a href="/lab/${id}/">
        ${icon(symbol)}${groups[id][0]}${icon('chevron-right')}</a>`).join('')}</div>
      <div class="places">${['party','home','motion','bench','desk'].map(id=>
        `<a href="/lab/${id}/">${groups[id][0]}</a>`).join('')}</div>
    </section>
    <section class="gear-panel collections-panel">
      <div class="panel-head"><h2>精选合集</h2><a href="/best/">全部 ${COLLECTIONS.length} 个 ${icon('arrow-right')}</a></div>
      <div class="best-chips">${COLLECTIONS.slice(0,6).map(c=>`<a class="best-chip" href="/best/${c.slug}/">${esc(c.zh.short)}</a>`).join('')}</div>
    </section>
    ${topics.length?`<section class="inspiration">
      <div class="panel-head"><h2>${icon('radio')}每日灵感</h2><a href="/daily/${latest.date}/">${latest.date.slice(5).replace('-',' / ')} ${icon('arrow-right')}</a></div>
      <ol>${topics.map(t=>`<li><a href="/daily/${latest.date}/">${esc(t)}</a></li>`).join('')}</ol>
      <p>AI 筛选的选题，仅供参考。</p>
    </section>`:''}
    <section class="guide"><h2>${icon('shield-check')}动手之前</h2>
      <p>精选看的是问题是否值得研究。方案可能有误，先看风险提示，步骤锁定的请勿尝试。</p>
      <a href="/review/">查看风险公示 ${icon('arrow-right')}</a>
      <p>记下测量值、实验条件和意外发现。没成功也值得分享。</p><a href="/results/">看记录怎么写 ${icon('arrow-right')}</a>
      <a href="/records/">实验记录墙 ${icon('arrow-right')}</a>
    </section>
  </aside>`;
}

export const saveButton = (e, esc) => `<button class="icon-btn save" hidden data-save="${esc(e.slug)}" aria-label="收藏${esc(e.name)}">${icon('bookmark')}</button>`;

function row(e, esc, home) {
  const name = esc(e.name);
  const state = e.locked?' locked':e.draft?' draft':'';
  return `<li class="plan${state}" data-tags="${e.tags.join(' ')}" data-gear="${esc(e.gear+' '+e.title)}"${home&&!e.pick?' hidden':''}>
    ${e.image?`<img src="/images/${e.image}.webp" loading="lazy" alt="">`:''}
    <div class="summary">
      <h3><a href="/experiments/${esc(e.slug)}/">${name}</a></h3>
      ${e.tools?`<details><summary>${esc(e.tools)}${icon('chevron-right')}</summary>
        <div>${esc(e.why)}<p>${esc(e.caution)}</p></div></details>`:`<p>${esc(e.why)}</p>`}
      <div class="terms">${terms(e,esc)}<span class="status">${e.locked?icon('lock-keyhole'):''}${e.status}</span></div>
    </div>
    ${saveButton(e, esc)}
  </li>`;
}

export function picker(catalog, home) {
  const {esc, latest, plans} = catalog;
  const picks = plans.filter(e=>e.pick);
  const filters = [['',home?'全部精选':'全部'],...home?[]:[['pick','精选']],['short','30 分钟内'],['cheap','20 元内'],['saved','已收藏']];
  return `<div class="picker" data-home="${home}">
    <div class="pickhead">
      <h1>${home?'发现实验':'实验清单'}</h1>${home?'<span class="descriptor">AI for Science</span>':''}
      ${finder('搜索全部实验方案和器材')}
    </div>
    ${home?spotlight(picks,esc):'<p class="lead">含待复核和已锁定的方案。费用按页面估算，动手前请先看评审与安全说明。</p>'}
    <div class="pickbody">
      <section class="feed" aria-label="实验方案">
        <div class="pickbar" hidden>${filters.map(([id,label])=>`<button data-filter="${id}" aria-pressed="${!id}">${id==='saved'?icon('bookmark'):''}${label}</button>`).join('')}</div>
        <div class="feed-head"><h2>${home?'精选实验':'全部方案'}</h2>
          <span role="status">${home?picks.length:plans.length} 份</span>
          ${home?`<a href="/experiments/">全部 ${plans.length} 份方案 ${icon('arrow-right')}</a>`:''}
        </div>
        <ul class="plan-list">${plans.map(e=>row(e,esc,home)).join('')}</ul>
        <div class="nohit" hidden><p></p><button>清除筛选</button><a href="/experiments/">看完整清单</a></div>
        <p class="storage-note" hidden>收藏保存在本机浏览器</p>
      </section>
      ${shortcuts(latest,esc)}
    </div>
  </div><script src="/picker.js" defer></script>`;
}
