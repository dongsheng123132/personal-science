(() => {
  const form=document.querySelector('[data-framecalc]');
  const out=form.querySelector('output');
  function update(){
    const [cm,a,b,c]=[...form.querySelectorAll('input')].map(i=>i.valueAsNumber);
    const v=cm/100/(b-a), later=cm/100/(c-a);
    if(![cm,a,b,c,v,later].every(Number.isFinite)||cm<=0||a<0||b<=a||c<=b||later<=0){
      out.textContent='距离须大于零。请按起点、终点、下一帧的顺序填入递增的非负时间。';return;
    }
    out.textContent=`原选帧 ${v.toFixed(3)} m/s　晚一帧 ${later.toFixed(3)} m/s　减小 ${((1-later/v)*100).toFixed(1)}%`;
  }
  form.oninput=update;
  form.onreset=()=>requestAnimationFrame(update);
  form.onsubmit=e=>{e.preventDefault();update();};
  update();
})();
