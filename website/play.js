(() => {
  const box=document.querySelector('[data-play]');
  if(!box) return;
  const kind=box.dataset.play, ten=kind==='ten', beats=kind==='beats', pitch=kind==='pitch';
  const tap=box.querySelector('.hit'), reset=box.querySelector('[data-reset]');
  const result=box.querySelector('output'), cue=box.querySelector('[data-cue]');
  const need=ten?2:beats?5:9;
  const idle=ten?'开始盲计时':beats?'跟着响度峰点击':'点下第一拍';
  const cueIdle=kind==='sensors'?'点按钮，允许传感器权限后开始。':beats?'等响度起伏，每听到一次最响就点一下大按钮，共 5 下。'
    :pitch?'点“开始听音”，再对着麦克风敲或吹杯子。'
    :kind==='echo'?'点“录一次拍手”，再在手机旁拍一下手。'
    :kind==='rand'?'先自己写好 20 个数字，再点“生成 20 个”对比。'
    :'选一组，听四拍，从第五拍开始点。';
  const usesTap=ten||beats||kind==='beat';
  if(!usesTap) tap.hidden=true;
  let stopSensors=()=>{}, taps=[], audio, run=0, secret=0, stopAt=0, mic=null;
  function silence() {
    stopSensors();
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
    tap.disabled=beats;
    result.textContent=message;
    const toneBtn=box.querySelector('[data-tone-play]');
    if(toneBtn) toneBtn.textContent='播放';
  }
  reset.onclick=()=>clear();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && (audio || mic || (taps.length && !tap.disabled) || box.querySelector('[data-sensors-start]:disabled'))) clear('已中断，请重新开始。');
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
      tap.disabled=!secret;
      cue.textContent=secret?'正在播放两个音，差频保密。数 5 次最响的时刻。':'同频对照：应当是一个平稳长音，没有起伏。点击随机差频开始测量。';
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
  // 回声与衰减：录一次拍手，找直达声与第一次回声的间隔
  const startEcho=box.querySelector('[data-start-echo]');
  if(startEcho) startEcho.onclick=async()=>{
    clear();
    const current=run;
    cue.textContent='正在请求麦克风…';
    try {
      mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
      if(run!==current){mic.getTracks().forEach(t=>t.stop());mic=null;return;}
      audio=new AudioContext();
      const rec=new MediaRecorder(mic), chunks=[];
      rec.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
      rec.start();
      cue.textContent='录音中……现在拍一下手。';
      await new Promise(r=>setTimeout(r,1800));
      if(run!==current || rec.state==='inactive') return;
      await new Promise(r=>{ rec.onstop=r; rec.stop(); });
      if(run!==current) return;
      mic.getTracks().forEach(t=>t.stop()); mic=null;
      if(!chunks.length){ clear('这次没录到数据，请重试一次。'); return; }
      const blob=new Blob(chunks,{type:chunks[0].type});
      const buf=await audio.decodeAudioData(await blob.arrayBuffer());
      if(run!==current) return;
      const a=analyseClap(buf.getChannelData(0),buf.sampleRate);
      if(!a){ clear('这段录音没有清晰的拍手声，换安静一点的位置重试。'); return; }
      const echo=a.echoMs>0?`候选峰延时 ${a.echoMs.toFixed(1)} 毫秒 · 假设为单次回声约 ${a.distance.toFixed(1)} 米`:'没找到明显回声（房间太小或吸音太多）';
      const decay=a.t20>0?`衰减段（−5 到 −25 dB）${a.t20.toFixed(0)} 毫秒，外推混响时间约 ${(a.t20*3/1000).toFixed(2)} 秒`:'这段录音里没测到完整衰减';
      result.textContent=echo+' · '+decay;
      cue.textContent='读数已出。换一个距离或房间，再录一次。';
    } catch {
      if(current===run) clear('没能录音。请允许麦克风权限，或换一个浏览器试试。');
    }
  };
  function analyseClap(x,sr) {
    let peak=0, peakIdx=0;
    for(let i=0;i<x.length;i++){ const v=Math.abs(x[i]); if(v>peak){peak=v; peakIdx=i;} }
    if(peak<0.05) return null;
    let echo=-1;
    for(let i=peakIdx+Math.floor(0.02*sr);i<x.length-1;i++){
      const v=Math.abs(x[i]);
      if(v>0.12*peak && v>=Math.abs(x[i-1]) && v>=Math.abs(x[i+1])){ echo=i; break; }
    }
    const frame=Math.max(1,Math.floor(0.005*sr)), env=[];
    for(let i=0;i+frame<=x.length;i+=frame){
      let sum=0;
      for(let j=0;j<frame;j++) sum+=x[i+j]*x[i+j];
      env.push([i,Math.sqrt(sum/frame)]);
    }
    let peakEnv=0, peakEnvIdx=0;
    env.forEach(([,v],k)=>{ if(v>peakEnv){peakEnv=v; peakEnvIdx=k;} });
    // 标准做法：跳过最初的直达声，取 −5 dB 到 −25 dB 这段的衰减，再外推到 −60 dB
    const at=db=>peakEnv*Math.pow(10,db/20);
    // 要连续三帧都在阈值以下，避免被瞬时的凹陷骗到
    const below=(thr,k0)=>{
      for(let k=k0;k+2<env.length;k++){
        if(env[k][1]<=thr && env[k+1][1]<=thr && env[k+2][1]<=thr) return k;
      }
      return -1;
    };
    const from=below(at(-5),peakEnvIdx);
    const to=from<0?-1:below(at(-25),from+1);
    const t20=(from>=0&&to>from)?(env[to][0]-env[from][0])/sr*1000:-1;
    return {
      echoMs: echo>0?(echo-peakIdx)/sr*1000:0,
      distance: echo>0?343*((echo-peakIdx)/sr)/2:0,
      t20
    };
  }
  // 手机传感器：加速度计与陀螺仪读数，可录 6 秒做汇总
  const sensorsStart=box.querySelector('[data-sensors-start]');
  if(sensorsStart){
    const live=box.querySelector('[data-sensors-live]');
    const summary=box.querySelector('[data-sensors-summary]');
    let last=null, samples=[], tick=null;
    stopSensors=()=>{
      window.removeEventListener('devicemotion',onMotion);
      clearInterval(tick);
      live.textContent=summary.textContent='';
      sensorsStart.disabled=false;
    };
    const fmt=v=>(v==null||Number.isNaN(v))?'—':v.toFixed(2);
    const render=()=>{
      if(!live) return;
      if(!last){ live.textContent='还没收到数据……'; return; }
      live.textContent=`加速度 x ${fmt(last.ax)}  y ${fmt(last.ay)}  z ${fmt(last.az)} m/s²　旋转 α ${fmt(last.rx)}  β ${fmt(last.ry)}  γ ${fmt(last.rz)} °/s`;
    };
    let lastPaint=0;
    const onMotion=e=>{
      const a=e.accelerationIncludingGravity||{}, r=e.rotationRate||{};
      // 有些环境会发出全为 null 的事件，不能让它把有效读数覆盖掉
      if(![a.x,a.y,a.z,r.alpha,r.beta,r.gamma].some(Number.isFinite)) return;
      last={ax:a.x,ay:a.y,az:a.z,rx:r.alpha,ry:r.beta,rz:r.gamma};
      if(samples.length<2000) samples.push(last);
      const now=Date.now();
      if(now-lastPaint>100){ lastPaint=now; render(); }
    };
    sensorsStart.onclick=async()=>{
      clear();
      const current=run;
      samples=[]; last=null; sensorsStart.disabled=true;
      if(typeof DeviceMotionEvent!=='undefined' && typeof DeviceMotionEvent.requestPermission==='function') {
        cue.textContent='等待传感器授权…';
        try {
          const grant=await DeviceMotionEvent.requestPermission();
          if(current!==run) return;
          if(grant!=='granted') return clear('未获传感器权限。');
        } catch {if(current===run) clear('无法读取传感器，请检查权限。');return;}
      }
      if(current!==run) return;
      window.addEventListener('devicemotion',onMotion);
      if(cue) cue.textContent='正在读传感器，6 秒后自动汇总。拿着手机做动作就行。';
      tick=setInterval(render,150);
      stopAt=setTimeout(()=>{
        window.removeEventListener('devicemotion',onMotion);
        clearInterval(tick); tick=null;
        sensorsStart.disabled=false;
        render();
        if(!samples.length){ clear('没收到传感器数据：可能是设备或浏览器不支持，或页面不在 HTTPS 下。'); return; }
        const axis=k=>samples.map(s=>s[k]).filter(Number.isFinite);
        const stat=arr=>arr.length?`min ${fmt(Math.min(...arr))} / max ${fmt(Math.max(...arr))} / 均值 ${fmt(arr.reduce((a,b)=>a+b,0)/arr.length)}`:'—';
        const z=axis('az');
        if(summary){
          summary.textContent=`共 ${samples.length} 个样本（约 ${(samples.length/6).toFixed(0)} Hz）。x：${stat(axis('ax'))}　y：${stat(axis('ay'))}　z：${stat(z)}。旋转 °/s　α ${stat(axis('rx'))}　β ${stat(axis('ry'))}　γ ${stat(axis('rz'))}`;
        }
        if(cue) cue.textContent='这一轮读完了，可以再点一次继续。';
      },6000);
    };
  }
  // 单音发生器：给驻波、频响这类实验一个稳定的声源
  const tonePlay=box.querySelector('[data-tone-play]');
  if(tonePlay){
    const freqInput=box.querySelector('[data-tone-freq]');
    const valueOut=box.querySelector('[data-tone-value]');
    const label=()=>{ if(valueOut&&freqInput) valueOut.textContent=freqInput.value+' Hz'; };
    label();
    if(freqInput) freqInput.addEventListener('input',()=>{
      label();
      if(audio&&audio.state==='running'){
        audio.close().catch(()=>{});
        audio=null;
      }
      tonePlay.textContent='播放';
    });
    tonePlay.onclick=async()=>{
      if(audio&&audio.state==='running'){
        silence();
        tonePlay.textContent='播放';
        result.textContent='已停止';
        return;
      }
      clear();
      const current=run;
      try {
        audio=new AudioContext();
        await audio.resume();
        if(run!==current) return;
        const osc=audio.createOscillator(), gain=audio.createGain();
        osc.frequency.value=Number(freqInput?freqInput.value:440);
        gain.gain.value=0.15;
        osc.connect(gain).connect(audio.destination);
        osc.start();
        tonePlay.textContent='停止';
        if(cue) cue.textContent='正在播放 '+(freqInput?freqInput.value:'440')+' Hz，拖动滑块可改频率。';
        stopAt=setTimeout(()=>{ if(run===current){ clear('已自动停止（60 秒上限），需要就再点播放。'); } },60000);
      } catch {
        if(run===current) clear('浏览器没能播放声音，检查静音开关或换外放。');
      }
    };
  }
  // 取色器：读照片里某一点的 RGB，用来比较颜色与亮度
  const colorFile=box.querySelector('[data-color-file]');
  if(colorFile){
    const canvas=box.querySelector('[data-color-canvas]');
    const list=box.querySelector('[data-color-list]');
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    colorFile.onchange=async()=>{
      const file=colorFile.files&&colorFile.files[0];
      if(!file) return;
      let bitmap;
      try { bitmap=await createImageBitmap(file,{imageOrientation:'from-image'}); }
      catch { bitmap=await createImageBitmap(file); }
      const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      canvas.hidden=false;
      if(list) list.innerHTML='';
      if(cue) cue.textContent='点画面任意位置取样，可以连着取好几个点。';
    };
    canvas.addEventListener('click',event=>{
      const rect=canvas.getBoundingClientRect();
      const x=Math.round((event.clientX-rect.left)*canvas.width/rect.width);
      const y=Math.round((event.clientY-rect.top)*canvas.height/rect.height);
      if(x<0||y<0||x>=canvas.width||y>=canvas.height) return;
      const d=ctx.getImageData(x,y,1,1).data;
      const hex='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
      const light=Math.round(0.2126*d[0]+0.7152*d[1]+0.0722*d[2]);
      const item=document.createElement('li');
      item.style.borderLeft='14px solid '+hex;
      item.textContent=`${hex}　R ${d[0]}　G ${d[1]}　B ${d[2]}　亮度 ${light}`;
      if(list) list.append(item);
      result.textContent=`最近一次取样：${hex}（亮度 ${light}）`;
    });
  }
  // 声级计：显示相对分贝，并可把当前读数设为 0 dB 基准，并可把当前读数设为 0 dB 基准
  const startDb=box.querySelector('[data-start-db]');
  if(startDb){
    const baseBtn=box.querySelector('[data-db-base]');
    let base=null, smooth=null;
    baseBtn.onclick=()=>{
      if(smooth===null){ result.textContent='还没开始测，先点“开始测”。'; return; }
      base=smooth;
      result.textContent=`基准已设为 ${base.toFixed(1)} dBFS。之后的读数都会显示与它的差。`;
    };
    startDb.onclick=async()=>{
      clear();
      const current=run;
      cue.textContent='正在请求麦克风…';
      try {
        mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
        if(run!==current){ mic.getTracks().forEach(t=>t.stop()); mic=null; return; }
        audio=new AudioContext();
        const analyser=audio.createAnalyser();
        analyser.fftSize=2048;
        audio.createMediaStreamSource(mic).connect(analyser);
        const buf=new Float32Array(analyser.fftSize);
        cue.textContent='正在测。保持手机朝向和距离不变，读数会平滑更新。';
        const loop=()=>{
          if(run!==current) return;
          analyser.getFloatTimeDomainData(buf);
          let sum=0;
          for(let i=0;i<buf.length;i++) sum+=buf[i]*buf[i];
          const rms=Math.sqrt(sum/buf.length);
          const level=20*Math.log10(rms+1e-9);
          smooth=smooth===null?level:smooth*0.8+level*0.2;
          const rel=base===null?'':` · 相对基准 ${(smooth-base).toFixed(1)} dB`;
          result.textContent=`${smooth.toFixed(1)} dBFS${rel}`;
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      } catch {
        if(current===run) clear('没能打开麦克风。请允许麦克风权限，或用外部声级 App。');
      }
    };
  }
  // 随机数：和电脑生成的真随机对比
  const randStart=box.querySelector('[data-start-rand]');
  if(randStart){
    const digits=box.querySelector('[data-rand-digits]'), mine=box.querySelector('[data-rand-input]');
    const stat=str=>{
      const d=str.replace(/\D/g,'').slice(0,20);
      const seen=new Set(d);
      let pairs=0, run2=1, best=1;
      for(let i=1;i<d.length;i++){
        if(d[i]===d[i-1]){ pairs++; run2++; if(run2>best) best=run2; } else run2=1;
      }
      return {d, missing:d.length===20?10-seen.size:NaN, pairs, best};
    };
    const show=()=>{
      const comp=stat(digits.dataset.value||'');
      const user=mine.value?stat(mine.value):null;
      let text='';
      if(comp.d) text+=`电脑：${comp.d} ｜ 缺席 ${comp.missing} 个数字、相邻重复 ${comp.pairs} 对、最长连串 ${comp.best} 位`;
      if(user&&user.d.length===20) text+=`\n你的：${user.d} ｜ 缺席 ${user.missing} 个数字、相邻重复 ${user.pairs} 对、最长连串 ${user.best} 位`;
      result.textContent=text||'先点“生成 20 个”，或直接输入你写的 20 个数字。';
    };
    randStart.onclick=()=>{
      let out='';
      for(let i=0;i<20;i++) out+=Math.floor(Math.random()*10);
      digits.dataset.value=out;
      show();
    };
    mine.addEventListener('input',show);
    show();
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
