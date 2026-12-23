(() => {
  const table=document.querySelector('.rawsheet table');
  const button=document.querySelector('[data-record-copy]');
  if(!table||!button) return;
  const status=document.querySelector('[data-record-status]');
  const cellText=value=>String(value||'').replace(/\|/g,'\\|').replace(/\s+/g,' ').trim();

  function build() {
    const heads=[...table.querySelectorAll('thead th')].map(th=>cellText(th.textContent));
    const body=[...table.querySelectorAll('tbody tr')]
      .filter(tr=>[...tr.querySelectorAll('[contenteditable]')].some(td=>td.textContent.trim()))
      .map(tr=>[...tr.children].map(td=>cellText(td.textContent)))
      .filter(row=>row.some(v=>v));
    const title=document.querySelector('article h1')?.textContent.trim()||document.title;
    const date=new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit'});
    const lines=[
      '### '+title,
      '',
      '- 日期：'+date,
      '- 页面：'+location.origin+location.pathname,
      '- 器材与条件：（换了什么、哪些没变）',
      ''
    ];
    if(body.length){
      lines.push('| '+heads.join(' | ')+' |','| '+heads.map(()=>'---').join(' | ')+' |');
      for(const row of body) lines.push('| '+row.join(' | ')+' |');
    } else {
      lines.push('（表格还没有填。先把读数写进表格，再复制。）');
    }
    lines.push('', '> 没填的行不会导出；空着的数字别当成 0。');
    return lines.join('\n');
  }

  button.addEventListener('click',async()=>{
    const text=build();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent='已复制，可以贴到 issue 或 RESULTS。';
    } catch {
      status.textContent='复制失败：下面这段可以手动全选复制。';
      const box=document.getElementById('record-fallback');
      box.value=text;
      box.hidden=false;
      box.focus();
      box.select();
    }
  });

  window.__recordPreview=build;
})();
