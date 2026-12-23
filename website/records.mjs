// 记录墙：只展示真实提交回来的记录，没有就诚实显示空。
export function buildRecords({ page, esc, readJSON, repo }) {
  const data = readJSON('website/results.json') || { entries: [] };
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const byExperiment = new Map();
  for (const e of entries) {
    const key = e.experiment || '未标注';
    if (!byExperiment.has(key)) byExperiment.set(key, []);
    byExperiment.get(key).push(e);
  }
  const block = list => list.map(e => {
    const rows = Array.isArray(e.data) && e.data.length > 1
      ? `<table class="rtable"><thead><tr>${e.data[0].map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${e.data.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : '';
    const link = e.snapshot ? ` · <a href="${repo}/tree/${esc(e.snapshot)}">数据快照 ↗</a>` : /^https:\/\//.test(e.link || '') ? ` · <a href="${esc(e.link)}">原始提交 ↗</a>` : '';
    const who = e.who ? `${esc(e.who)} · ` : '';
    return `<article class="rrow"><p class="meta">${who}${esc(e.date || '')}${link}</p><h3>${esc(e.title || e.experiment || '记录')}</h3>${e.summary ? `<p>${esc(e.summary)}</p>` : ''}${rows}</article>`;
  }).join('');
  const body = entries.length
    ? [...byExperiment.entries()].map(([exp, list]) => `<section><h2>${esc(exp)}</h2>${list[0].slug?`<a href="/lab/${esc(list[0].slug)}/">查看实验方法 →</a>`:''}${block(list)}</section>`).join('')
    : `<div class="notice"><b>还没有人交记录。</b><p>第一个可以是你：选任一实验页，把表格填完，点“复制记录”，再点“回传结果到 GitHub”贴进去。</p></div>
       <p>记录会由维护者整理进 <code>website/results.json</code>，下次构建就出现在这一页。这里只收真实跑过的数据，不收示例、猜的、AI 生成的结果。</p>`;
  page('records/', '实验记录墙', `<article><h1>实验记录墙</h1>
    <p>这里收录能追溯来源的观察和计算。GitHub 投稿经维护者核对后收录，提交后不会自动公开在本页。</p>
    ${body}
    <hr><h2>怎么把自己的记录放上来</h2>
    <ol><li>打开任意一个实验，把原始记录表填完。</li><li>点“复制记录（Markdown）”。</li><li>点旁边的“回传结果到 GitHub”，把记录贴进提交框。</li></ol>
    <p>目前收录 ${entries.length} 条。查看<a href="/lab/">全部场景实验 →</a></p></article>`);
}
