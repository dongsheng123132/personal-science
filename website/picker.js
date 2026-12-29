(() => {
  const root = document.querySelector('.picker');
  const home = root.dataset.home === 'true';
  const bar = root.querySelector('.pickbar');
  const search = root.querySelector('input[type=search]');
  const buttons = [...bar.querySelectorAll('button')];
  const rows = [...root.querySelectorAll('[data-save]')].map(b=>{
    const el = b.closest('.plan');
    return {b, el, tags:el.dataset.tags.split(' '), text:(el.textContent+' '+el.dataset.gear).toLowerCase()};
  });
  const spotlight = root.querySelector('.spotlight');
  const filters = new Set();
  const nohit = root.querySelector('.nohit');
  const savedLink = document.querySelector('a[href="/experiments/?saved=1"]');
  const allLink = document.querySelector('nav a[href="/experiments/"]');
  function update() {
    const q = search.value.trim().toLowerCase();
    const favorites = filters.has('saved');
    const curated = home && !q && !favorites;
    let count = 0;
    buttons[0].textContent = curated?'全部精选':'全部';
    for (const b of buttons) {
      b.setAttribute('aria-pressed', b.dataset.filter?filters.has(b.dataset.filter):!filters.size);
    }
    for (const {b,el,tags,text} of rows) {
      const marked = b.getAttribute('aria-pressed') === 'true';
      el.hidden = (curated && !tags.includes('pick')) || !text.includes(q) ||
        [...filters].some(f=>f==='saved'?!marked:!tags.includes(f));
      if (!el.hidden) count++;
    }
    if (spotlight) spotlight.hidden = !!q || filters.size>0;
    root.querySelector('.feed-head h2').textContent = favorites?'已收藏':q?'方案搜索':curated?'精选实验':'实验方案';
    root.querySelector('[role="status"]').textContent = count+' 份';
    nohit.hidden = count!==0;
    nohit.querySelector('p').textContent = favorites?'当前范围内还没有符合条件的收藏。':'没有匹配的实验，请换个关键词或筛选条件。';
    if (!home) {
      const url = new URL(location.href);
      if ((url.searchParams.get('saved')==='1') !== favorites) {
        if (favorites) url.searchParams.set('saved','1');
        else url.searchParams.delete('saved');
        history.replaceState(history.state,'',url);
      }
      root.querySelector('h1').textContent = favorites?'我的收藏':'实验清单';
      (favorites?savedLink:allLink).setAttribute('aria-current','page');
      (favorites?allLink:savedLink).removeAttribute('aria-current');
    }
  }
  document.addEventListener('favoriteschange',update);
  function clear() {
    filters.clear();
    search.value = '';
    update();
  }
  for (const b of buttons) b.onclick = () => {
    const id = b.dataset.filter;
    if (!id) return clear();
    if (filters.has(id)) filters.delete(id);
    else filters.add(id);
    update();
  };
  nohit.querySelector('button').onclick = clear;
  search.oninput = update;
  const params = new URLSearchParams(location.search);
  if (!home && params.get('saved')==='1') filters.add('saved');
  const initialQuery = params.get('q');
  if (initialQuery) search.value = initialQuery;
  update();
  bar.hidden = search.parentElement.hidden = false;

  const slides = [...root.querySelectorAll('.feature')];
  if (slides.length>1) {
    const controls = spotlight.querySelector('.switcher');
    controls.hidden = false;
    let active = 0;
    for (const button of controls.querySelectorAll('button')) button.onclick = () => {
      slides[active].hidden = true;
      active = (active+Number(button.dataset.step)+slides.length)%slides.length;
      slides[active].hidden = false;
      controls.querySelector('b').textContent = String(active+1).padStart(2,'0');
    };
  }
})();
