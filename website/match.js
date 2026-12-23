(() => {
  const box=document.querySelector('[data-match]');
  const id=box.dataset.match, svg=box.querySelector('svg'), slider=box.querySelector('input');
  const confirm=box.querySelector('[data-confirm]'), out=box.querySelector('output');
  let order='ABBA', rows=[], reference, scale, pairs;
  function draw(){
    const a=reference,b=Number(slider.value), context=order[rows.length]==='A';
    const blue='#1556b7', gray='#8091a9';
    const line=(x,y,u,v,c=gray)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="4"/>`;
    const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    function ring(x,r,d){
      return Array.from({length:6},(_,i)=>circle(x+d*Math.cos(i*Math.PI/3),97+d*Math.sin(i*Math.PI/3),r,gray)).join('');
    }
    function shaft(y,w,dir){
      const x=180-w/2;
      return (context?[1,-1].map(k=>line(x,y,x+dir*23,y+k*22)+line(x+w,y,x+w-dir*23,y+k*22)).join(''):'')+line(x,y,x+w,y,blue);
    }
    if(id==='circles') svg.innerHTML=(context?ring(90,28,60)+ring(270,7,39):'')+circle(90,97,a/5,blue)+circle(270,97,b/5,blue);
    if(id==='fins') svg.innerHTML=shaft(49,a,-1)+shaft(145,b,1);
    if(id==='rails') svg.innerHTML=(context?line(40,185,125,9)+line(320,185,235,9):'')+line(180-a/2,49,180+a/2,49,blue)+line(180-b/2,145,180+b/2,145,blue);
    if(id==='upright') svg.innerHTML=line(90-a/2,97,90+a/2,97,blue)+(context?line(270,97-b/2,270,97+b/2,blue):line(270-b/2,97,270+b/2,97,blue));
  }
  function begin(){
    if(!rows.length) pairs=[-1,1].map(sign=>{
      const size=85+5*Math.floor(Math.random()*7);
      return [size,size+sign*25];
    });
    const pair=pairs[Math.floor(rows.length/2)];
    reference=pair[0];
    scale=id==='circles'?0.4:1;
    slider.value=String(pair[1]);
    slider.disabled=confirm.disabled=false;
    box.querySelector('[data-restart]').textContent='重做本组';
    box.querySelector('[data-round]').textContent=`第 ${rows.length+1} / 4 轮 · ${order[rows.length]}`;
    draw();
  }
  slider.oninput=draw;
  confirm.onclick=()=>{
    const n=rows.length, b=Number(slider.value);
    rows.push(['',n+1,order[n],reference*scale,b*scale,(b/reference-1)*100]);
    if(rows.length<4){begin();return;}
    slider.disabled=confirm.disabled=true;
    box.querySelector('[data-restart]').textContent='换顺序再试';
    const mean=key=>rows.filter(r=>r[2]===key).reduce((v,r)=>v+r[5],0)/2;
    const body=box.closest('article').querySelector('.rawsheet tbody');
    const free=[...body.rows].filter(tr=>!tr.textContent.trim());
    while(free.length<4){
      const tr=body.rows[0].cloneNode(true);
      for(const cell of tr.cells) cell.textContent='';
      body.append(tr);
      free.push(tr);
    }
    rows.forEach((r,i)=>r.forEach((v,j)=>{free[i].cells[j].textContent=j===5?v.toFixed(1):v;}));
    out.textContent=rows.map(r=>`${r[1]} · ${r[2]}　${r[3]} → ${r[4]}　${r[5].toFixed(1)}%`).join('\n')+`\nA 减 B 为 ${(mean('A')-mean('B')).toFixed(1)} 个百分点。已填入表格。`;
  };
  box.querySelector('[data-restart]').onclick=()=>{if(rows.length===4) order=order==='ABBA'?'BAAB':'ABBA';rows=[];out.textContent='';begin();};
  box.hidden=false;
  begin();
})();
