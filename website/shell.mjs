export const icon = name => `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${name}"></use></svg>`;

export const finder = label => `<label class="finder" hidden>${icon('search')}<input type="search" aria-label="${label}" placeholder="搜索实验、器材…" autocomplete="off"><kbd>/</kbd></label>`;

const zhNav = [
  ['探索', [
    ['/', 'compass', '发现实验'],
    ['/experiments/', 'flask-conical', '实验清单'],
    ['/camera/', 'camera', '相机实验台'],
    ['/lab/', 'layout-grid', '场景实验'],
    ['/atlas/', 'pictures', '图解课堂'],
    ['/blocks/', 'blocks', '科学积木'],
    ['/experiments/?saved=1', 'bookmark', '我的收藏']
  ]],
  ['科学动态', [
    ['/candidates/', 'radio', '每日灵感'],
    ['/daily/', 'calendar-days', '采集归档'],
    ['/sources/', 'book-open', '参考资料'],
    ['/drafts/', 'files', 'AI 草稿']
  ]],
  ['记录与共建', [
    ['/records/', 'notebook-pen', '实验记录墙'],
    ['/review/', 'shield-check', '风险公示'],
    ['/fix/', 'wrench', '待修清单'],
    ['/contribute/', 'users-round', '参与贡献']
  ]]
];
const enNav = [
  ['Explore', [['/en/', 'compass', 'Overview'], ['/en/experiments/', 'flask-conical', 'Experiments']]],
  ['Project', [
    ['/en/manifesto/', 'scroll-text', 'Manifesto'],
    ['/en/contribute/', 'users-round', 'Contribute'],
    ['/en/charter/', 'book-open', 'Charter']
  ]]
];

export function shell({url, en, repo, body, updated}) {
  const home = en ? '/en/' : '/';
  const brand = `<a class="brand" href="${home}">${icon('atom')}<span>${en?'Personal Science':'个人科学'}<small>${en?'One person = one lab':'Personal Science'}</small></span></a>`;
  const navLink = ([href, name, label]) => {
    const active = href === home ? '/'+url === href : ('/'+url).startsWith(href);
    return `<a href="${href}"${active?' aria-current="page"':''}>${icon(name)}${label}${name==='bookmark'?'<span data-saved-count></span>':''}</a>`;
  };
  const tools = `<div class="utilities">
    <a href="${en?'/':'/en/'}" hreflang="${en?'zh-CN':'en'}">${icon('languages')}${en?'中文':'EN'}</a>
    <a class="icon-btn" aria-label="GitHub" href="${repo}">${icon('github')}</a>
    <button hidden class="icon-btn" data-theme-toggle aria-label="${en?'Light theme':'浅色模式'}">${icon('sun')}${icon('moon')}</button>
  </div>`;
  const nav = (en?enNav:zhNav).map(([title, links]) =>
    `<div class="nav-group"><div>${title}</div>${links.map(navLink).join('')}</div>`
  ).join('');
  return `<a class="skip" href="#content">${en?'Skip to content':'跳到正文'}</a>
    <header class="mobile-bar">
      <button hidden class="icon-btn" data-open-menu aria-label="${en?'Menu':'打开导航'}" aria-controls="drawer">${icon('menu')}</button>
      ${brand}${tools}
    </header>
    <dialog id="drawer" aria-label="${en?'Navigation':'网站导航'}"></dialog>
    <aside class="rail">
      <div class="rail-head">${brand}<button hidden class="icon-btn" data-close-menu aria-label="${en?'Close':'关闭导航'}">${icon('x')}</button></div>
      <nav aria-label="${en?'Primary':'主导航'}">${nav}</nav>
      ${en?'':'<div class="rail-links"><a href="/manifesto/">宣言</a><a href="/rules/">挑选规则</a><a href="/charter/">章程</a></div>'}
      ${tools}
    </aside>
    <div class="workspace">
      <main id="content"${body.includes('<article>')?' class="reading"':''}>${body}</main>
      <footer>
        <div>${en?'CC0 plans':'实验文稿 CC0'} · <a href="/rights/">${en?'Illustration terms &amp; brands':'图解教学许可与品牌'}</a></div>
        <div>${en?'A plan is not a verified result':'实验方案不等于实测验证'} · ${en?'Updated':'更新于'} <time datetime="${updated}">${updated}</time></div>
      </footer>
    </div>`;
}
