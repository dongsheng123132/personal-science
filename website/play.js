(() => {
  const box=document.querySelector('[data-play]');
  if(!box) return;
  const kind=box.dataset.play, ten=kind==='ten', beats=kind==='beats';
  const tap=box.querySelector('.hit'), reset=box.querySelector('[data-reset]');
  const result=box.querySelector('output'), cue=box.querySelector('[data-cue]');
  const need=ten?2:beats?5:9;
  const idle=ten?'开始盲计时':beats?'听完再点':'点下第一拍';
  const cueIdle=beats?'等响度起伏，每听到一次最响就点一下大按钮，共 5 下。':'选一组，听四拍，从第五拍开始点。';
  let taps=[], audio, run=0, secret=0, stopAt=0;
  function silence() {
    run++;
    clearTimeout(stopAt);
    if(audio) audio.close().catch(()=>{});
    audio=null;
  }
  function clear(message='') {
    silence();
    if(cue) cue.textContent=cueIdle;
    taps=[];
    tap.textContent=idle;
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
  for(const startBeat of box.querySelectorAll('[data-start-beat]')) startBeat.onclick=async()=>{
    clear();
    const current=run;
    const options=[1,1.5,2,2.5,3,4], base=440;
    const fixed=startBeat.dataset.startBeat;
    secret=fixed==='random'?options[Math.floor(Math.random()*options.length)]:Number(fixed);
    try {
      audio=new AudioContext();
      await audio.resume();
      if(run!==current) return;
      const t=audio.currentTime;
      for(const freq of [base,base+secret]) {
        const tone=audio.createOscillator(), gain=audio.createGain();
        tone.frequency.value=freq;
        gain.gain.value=0.05;
        tone.connect(gain).connect(audio.destination);
        tone.start(t);
      }
      cue.textContent=secret?'正在播放两个音，差频保密。数 5 次最响的时刻。':'同频对照：应当是一个平稳长音，没有起伏。数 5 次你听到的"起伏"。';
      stopAt=setTimeout(()=>{ if(run===current) clear('播放已停止，重新开始一轮。'); },40000);
    } catch {
      if(current===run) clear('浏览器没能播放声音，请检查静音开关，或改用外放。');
    }
  };
  tap.addEventListener('click',()=>{
    taps.push(performance.now());
    if(taps.length < need) {
      tap.textContent=ten?'停表':`已点 ${taps.length} / ${need}`;
      result.textContent='';
      return;
    }
    tap.disabled=true;
    silence();
    if(ten) {
      const ms=Math.round(taps[1]-taps[0]);
      result.textContent=`${(ms/1000).toFixed(3)} 秒 · `+(ms===10000?'刚好 10 秒':`${ms>10000?'晚':'早'}了 ${Math.abs(ms-10000)} 毫秒`);
    } else if(beats) {
      const seconds=(taps[4]-taps[0])/1000;
      const found=4/seconds;
      const error=found-secret;
      result.textContent=`4 个间隔共 ${seconds.toFixed(2)} 秒，你数到 ${found.toFixed(2)} Hz；本轮实际差频 ${secret} Hz，差 ${error>0?'+':''}${error.toFixed(2)} Hz。`;
    } else {
      const gaps=taps.slice(1).map((v,i)=>Math.round(v-taps[i]));
      const difference=(taps[8]-2*taps[4]+taps[0])/4;
      result.textContent=`间隔（毫秒） ${gaps.join('、')}。平均 ${Math.round((taps[8]-taps[0])/8)} 毫秒。后四减前四 ${Math.round(difference)} 毫秒。`;
    }
  });
  clear();
  box.hidden=false;
})();
