(() => {
  const root=document.querySelector('.picker');
  const bar=root.querySelector('.pickbar'), search=bar.querySelector('input');
  const rows=[...root.querySelectorAll('li')], buttons=[...bar.querySelectorAll('button')];
  const saved=new Set(), filters=new Set(), key='science.favorites.v1';
  try { for(const slug of JSON.parse(localStorage.getItem(key)||'[]')) saved.add(slug); } catch {}
  let temporary=false;
  function update(){
    let count=0;
    const q=search.value.trim().toLowerCase();
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter?filters.has(b.dataset.filter):!filters.size));
    for(const row of rows){
      const b=row.querySelector('button'), marked=saved.has(b.dataset.save);
      b.hidden=false;
      b.textContent=marked?'已收藏':'收藏';
      b.setAttribute('aria-pressed',marked);
      const tags=row.dataset.tags.split(' ');
      if(marked) tags.push('saved');
      row.hidden=![...filters].every(f=>tags.includes(f)) || !(row.querySelector('a').textContent+' '+row.dataset.gear+' '+row.querySelector('.rowfoot a').textContent).toLowerCase().includes(q);
      if(!row.hidden) count++;
    }
    root.querySelector('.pickcount').textContent=`${count} 个匹配 · ${temporary?'收藏仅本页有效':'收藏保存在本机浏览器'}`;
    root.querySelector('.nohit').hidden=count!==0;
  }
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b) return;
    const {save,filter}=b.dataset;
    if(save){
      if(saved.has(save)) saved.delete(save); else saved.add(save);
      try { localStorage.setItem(key,JSON.stringify([...saved])); } catch { temporary=true; }
    } else if(filter){
      if(filters.has(filter)) filters.delete(filter); else filters.add(filter);
    } else { filters.clear(); search.value=''; }
    update();
  });
  search.addEventListener('input',update);
  update(); bar.hidden=false;
})();
