(() => {
  const box=document.querySelector('[data-play]');
  if(!box) return;
  const kind=box.dataset.play, ten=kind==='ten', beats=kind==='beats', pitch=kind==='pitch';
  const tap=box.querySelector('.hit'), reset=box.querySelector('[data-reset]');
  const result=box.querySelector('output'), cue=box.querySelector('[data-cue]');
  const need=ten?2:beats?5:9;
  const idle=ten?'开始盲计时':beats?'听完再点':'点下第一拍';
  const cueIdle=beats?'等响度起伏，每听到一次最响就点一下大按钮，共 5 下。':pitch?'点“开始听音”，再对着麦克风敲或吹杯子。':'选一组，听四拍，从第五拍开始点。';
  let taps=[], audio, run=0, secret=0, stopAt=0, mic=null;
  function silence() {
    run++;
    clearTimeout(stopAt);
    if(audio) audio.close().catch(()=>{});
    audio=null;
    if(mic) mic.getTracks().forEach(t=>t.stop());
    mic=null;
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
    if(document.hidden && (audio || mic || taps.length) && !tap.disabled) clear('已中断，请重新开始。');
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
  // 音高：对敲杯、吹瓶这类短促声取最近若干次稳定读数
  const startPitch=box.querySelector('[data-start-pitch]');
  if(startPitch) startPitch.onclick=async()=>{
    clear();
    const current=run, history=[];
    cue.textContent='正在请求麦克风权限…';
    const waitHint=setTimeout(()=>{ if(run===current&&!mic) cue.textContent='浏览器还在等授权。若没弹出提示，检查地址栏的麦克风开关。'; },4000);
    try {
      mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
      clearTimeout(waitHint);
      if(run!==current){mic.getTracks().forEach(t=>t.stop());mic=null;return;}
      audio=new AudioContext();
      const analyser=audio.createAnalyser();
      analyser.fftSize=4096;
      audio.createMediaStreamSource(mic).connect(analyser);
      const buf=new Float32Array(analyser.fftSize);
      cue.textContent='正在听。敲一下杯壁或吹一口瓶口，读数会停在稳定的那个音上。';
      setTimeout(()=>{ if(run===current&&!history.length) cue.textContent='还没听到稳定的音：靠近瓶口一点，或敲得响一些。'; },7000);
      stopAt=setTimeout(()=>{ if(run===current) clear('这一段听完了，可再点“开始听音”。'); },60000);
      const loop=()=>{
        if(run!==current) return;
        analyser.getFloatTimeDomainData(buf);
        const hz=detectPitch(buf,audio.sampleRate);
        if(hz){
          history.push(hz);
          if(history.length>7) history.shift();
          const sorted=[...history].sort((a,b)=>a-b);
          result.textContent='≈ '+sorted[Math.floor(sorted.length/2)].toFixed(0)+' Hz';
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } catch {
      if(current===run) clear('没能打开麦克风。请允许麦克风权限，或用外部调音 App。');
    }
  };
  function detectPitch(data,sr) {
    const n=data.length;
    let rms=0;
    for(let i=0;i<n;i++) rms+=data[i]*data[i];
    rms=Math.sqrt(rms/n);
    if(rms<0.01) return 0;
    const threshold=0.2;
    let r1=0, r2=n-1;
    for(let i=0;i<n/2;i++) if(Math.abs(data[i])<threshold){r1=i;break;}
    for(let i=1;i<n/2;i++) if(Math.abs(data[n-i])<threshold){r2=n-i;break;}
    const b=data.slice(r1,r2);
    if(b.length<1024) return 0;
    const c=new Float32Array(b.length);
    for(let lag=0;lag<b.length;lag++){
      let sum=0;
      for(let i=0;i<b.length-lag;i++) sum+=b[i]*b[i+lag];
      c[lag]=sum;
    }
    let d=0;
    while(d<c.length-1 && c[d]>c[d+1]) d++;
    let best=-1, pos=-1;
    for(let i=d;i<c.length;i++) if(c[i]>best){best=c[i];pos=i;}
    if(pos<=0) return 0;
    let t0=pos;
    if(pos>0 && pos<c.length-1){
      const a=c[pos-1], b2=c[pos], g=c[pos+1];
      const denom=2*(a-2*b2+g);
      if(Math.abs(denom)>1e-9) t0=pos-(g-a)/denom;
    }
    const hz=sr/t0;
    return hz>=60 && hz<=2000 ? hz : 0;
  }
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
