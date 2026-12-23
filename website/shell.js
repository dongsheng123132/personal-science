(() => {
  const root = document.documentElement;
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  function setTheme(light) {
    root.dataset.theme = light ? 'light' : 'dark';
    for (const toggle of toggles) {
      toggle.hidden = false;
      toggle.setAttribute('aria-pressed', light);
    }
  }
  setTheme(root.dataset.theme === 'light');
  for (const toggle of toggles) {
    toggle.onclick = () => {
      setTheme(root.dataset.theme !== 'light');
      try { localStorage.setItem('science.theme', root.dataset.theme); } catch {}
    };
  }

  const rail = document.querySelector('.rail');
  const drawer = document.querySelector('#drawer');
  const open = document.querySelector('[data-open-menu]');
  const close = document.querySelector('[data-close-menu]');
  const mobile = matchMedia('(max-width: 860px)');
  function layout() {
    drawer.close();
    if (mobile.matches) drawer.append(rail);
    else drawer.after(rail);
    open.hidden = close.hidden = !mobile.matches;
  }
  open.onclick = () => drawer.showModal();
  close.onclick = () => drawer.close();
  drawer.onclick = event => {
    if (event.target === drawer || event.target.closest('a')) drawer.close();
  };
  mobile.addEventListener('change', layout);
  layout();
})();
/* One favorites store for lists and detail pages, including history restores. */
(() => {
  const buttons = document.querySelectorAll('[data-save]');
  const counter = document.querySelector('[data-saved-count]');
  const note = document.querySelector('.storage-note');
  const key = 'science.favorites.v1';
  let temporary = false;
  let saved = new Set();
  function render() {
    if (counter) counter.textContent = saved.size || '';
    for (const b of buttons) {
      const marked = saved.has(b.dataset.save);
      b.hidden = false;
      b.title = marked?'取消收藏':'收藏';
      b.setAttribute('aria-pressed', marked);
    }
    if (note) {
      note.hidden = false;
      if (temporary) note.textContent = '浏览器无法保存收藏，本次变动仅本页有效。';
    }
    document.dispatchEvent(new Event('favoriteschange'));
  }
  function refresh() {
    if (temporary) return;
    try {
      const stored = JSON.parse(localStorage.getItem(key)||'[]');
      if (Array.isArray(stored)) saved = new Set(stored);
    } catch { temporary = true; }
    render();
  }
  for (const b of buttons) b.onclick = () => {
    const slug = b.dataset.save;
    if (saved.has(slug)) saved.delete(slug);
    else saved.add(slug);
    try { localStorage.setItem(key,JSON.stringify([...saved])); } catch { temporary = true; }
    render();
  };
  refresh();
  window.addEventListener('pageshow', event=>{ if (event.persisted) refresh(); });
  window.addEventListener('storage', event=>{ if (!event.key || event.key===key) refresh(); });
})();
(() => {
  const search = document.querySelector('.finder input');
  if (!search) return;
  document.addEventListener('keydown', event => {
    if (event.key==='/' && !event.metaKey && !event.ctrlKey && !event.altKey &&
        !event.target.matches('input,textarea,[contenteditable]') && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      search.focus();
    }
  });
  const guide = document.querySelector('.fieldguide');
  if (!guide) return;
  const catalog = guide.querySelector('[data-catalog]');
  const groups = guide.querySelector('[data-groups]');
  const cards = [...catalog.querySelectorAll('.fieldcard')];
  const empty = guide.querySelector('.nohit');
  function update() {
    const q = search.value.trim().toLowerCase();
    if (groups) {
      groups.hidden = !!q;
      catalog.hidden = !q;
    }
    let count = 0;
    for (const card of cards) {
      card.hidden = !(card.textContent+' '+card.dataset.gear).toLowerCase().includes(q);
      if (!card.hidden) count++;
    }
    guide.querySelector('[data-scene-count]').textContent = count;
    empty.hidden = count!==0;
  }
  search.parentElement.hidden = false;
  search.oninput = update;
  empty.querySelector('button').onclick = () => {
    search.value = '';
    update();
    search.focus();
  };
  update();
})();
