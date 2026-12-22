(() => {
  const box=document.querySelector('[data-play]');
  const ten=box.dataset.play==='ten';
  const tap=box.querySelector('.hit'), reset=box.querySelector('[data-reset]');
  const result=box.querySelector('output');
  const cue=box.querySelector('[data-cue]');
  let taps=[], audio, run=0;
  function silence() {
    run++;
    if(audio) audio.close().catch(()=>{});
    audio=null;
  }
  function clear(message='') {
    silence();
    if(cue) cue.textContent='选一组，听四拍，从第五拍开始点。';
    taps=[];
    tap.textContent=ten?'开始盲计时':'点下第一拍';
    tap.disabled=false;
    result.textContent=message;
  }
  reset.onclick=()=>clear();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && (audio || taps.length) && !tap.disabled) clear('计时已中断，请重新开始。');
  });
  for(const choice of box.querySelectorAll('[data-count]')) {
    choice.onclick=async()=>{
      clear();
      const current=run;
      try {
        audio=new AudioContext();
        await audio.resume();
        if(run!==current) return;
        cue.textContent=choice.textContent+'。从第五拍开始点。';
        const start=audio.currentTime+0.35;
        for(let n=0;n<Number(choice.dataset.count);n++) {
          const at=start+n*0.5, tone=audio.createOscillator(), gain=audio.createGain();
          tone.frequency.value=660;
          gain.gain.setValueAtTime(0,at);
          gain.gain.linearRampToValueAtTime(0.09,at+0.005);
          gain.gain.exponentialRampToValueAtTime(0.0001,at+0.07);
          tone.connect(gain).connect(audio.destination);
          tone.start(at);
          tone.stop(at+0.08);
        }
      } catch {
        if(current===run) clear('无法播放，请用外部节拍器。');
      }
    };
  }
  tap.addEventListener('click',()=>{
    taps.push(performance.now());
    if(taps.length < (ten?2:9)) {
      tap.textContent=ten?'停表':`已点 ${taps.length} / 9`;
      result.textContent='';
      return;
    }
    tap.disabled=true;
    silence();
    if(ten) {
      const ms=Math.round(taps[1]-taps[0]);
      result.textContent=`${(ms/1000).toFixed(3)} 秒 · `+(ms===10000?'刚好 10 秒':`${ms>10000?'晚':'早'}了 ${Math.abs(ms-10000)} 毫秒`);
    } else {
      const gaps=taps.slice(1).map((v,i)=>Math.round(v-taps[i]));
      const difference=(taps[8]-2*taps[4]+taps[0])/4;
      result.textContent=`间隔（毫秒） ${gaps.join('、')}。平均 ${Math.round((taps[8]-taps[0])/8)} 毫秒。后四减前四 ${Math.round(difference)} 毫秒。`;
    }
  });
  clear();
  box.hidden=false;
})();
