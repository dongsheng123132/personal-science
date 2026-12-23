import {readFrames,measure,fileLimit} from './frame-table.mjs';

const ui=id=>document.getElementById('cam'+id);
const start=ui('start'),end=ui('end'),cm=ui('cm'),file=ui('file'),plot=ui('plot');
const number=(x,digits=7)=>Number(x.toPrecision(digits)).toString();
const example='玩具车模拟数据，非实测';
let table,report,origin,generation=0;
function reset(){
 generation++;
 table=null; report=''; origin='';
 for(const field of [file,start,end,cm,ui('text')])field.value='';
 for(const name of ['result','feedback','a','b','marks'])ui(name).textContent='';
 plot.width=1400;
 ui('save').disabled=ui('copy').disabled=true;
 ui('data').hidden=ui('text').hidden=ui('clear').hidden=true;
 ui('state').textContent='支持 2 MB 以内的帧表，最多 30000 帧。';
}
function draw(a,b){
 const {times,marks}=table;
 const ctx=plot.getContext('2d');
 if(!ctx)return;
 const width=Math.max(100,plot.clientWidth);
 plot.width=Math.round(width*2);
 const x=t=>16+(t-times[0])/(times.at(-1)-times[0])*(plot.width-32);
 ctx.clearRect(0,0,plot.width,plot.height);
 if(a&&b){
  ctx.fillStyle='#d2e6ff';
  ctx.fillRect(x(times[a-1]),20,x(times[b-1])-x(times[a-1]),92);
 }
 ctx.fillStyle='#7799bd';
 for(const t of times)ctx.fillRect(x(t)-1,54,2,30);
 ctx.fillStyle='#195ab2';
 if(a&&b)for(const n of [a,b])ctx.fillRect(x(times[n-1])-4,17,8,98);
 ctx.fillStyle='#c66011';
 for(const n of marks){ctx.beginPath();ctx.arc(x(times[n-1]),17,11,0,Math.PI*2);ctx.fill()}
}
function update(){
 if(!table)return;
 const {times}=table,a=start.valueAsNumber,b=end.valueAsNumber;
 ui('feedback').textContent='';ui('text').hidden=true;ui('text').value='';
 const relative=i=>`${number(times[i-1]-times[0])} 秒`;
 const validFrames=Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b>a&&b<=times.length;
 ui('prev').disabled=!validFrames||b===a+1;
 ui('next').disabled=!validFrames||b===times.length;
 try{
  const distance=cm.value===''&&!cm.validity.badInput?null:cm.valueAsNumber;
  const {seconds,later,speed,next}=measure(times,a,b,distance);
  draw(a,b);
  ui('a').textContent=relative(a);ui('b').textContent=relative(b);
  const result=`用时 ${number(seconds)} 秒`+(speed===null?'':`　平均速度约 ${number(speed,4)} m/s`);
  let compare='终点已是最后一帧。';
  if(later!==null){
   compare=`终点晚一帧，用时 ${number(later)} 秒`+(next===null?'':`，速度约 ${number(next,4)} m/s，降低约 ${number((1-seconds/later)*100,3)}%`);
  }else if(b>a+1){
   const earlier=measure(times,a,b-1,distance);
   compare+=`早选一帧，用时 ${number(earlier.seconds)} 秒`+(earlier.speed===null?'':`，速度约 ${number(earlier.speed,4)} m/s`);
  }
  ui('result').textContent=result+'\n'+compare;
  report=[`个人科学 · 两帧对照 · ${origin}`,`共 ${times.length} 帧，首帧计作 0 秒`,
    `起点第 ${a} 帧（${relative(a)}），终点第 ${b} 帧（${relative(b)}）`,
    distance===null?'仅计时':`间距 ${distance} 厘米`,result,compare,'时间来自视频时间轴，请核对原速与选帧。'].join('\n');
 }catch(error){
  report='';draw();ui('a').textContent=ui('b').textContent='';ui('result').textContent=error.message;
 }
 ui('save').disabled=ui('copy').disabled=!report;
}
function load(data,label){
 table=data;origin=label;
 const {times,marks}=data;
 ui('state').textContent=`${label} · ${times.length} 帧 · 首尾相隔 ${number(times.at(-1)-times[0])} 秒`;
 ui('marks').textContent=marks.length?`标记 ${marks.length} 处，帧号 ${marks.slice(0,10).join('、')}${marks.length>10?'…':''}。${marks.length>=2?'已选前两个标记。':'先显示首尾两帧。'}`:'未找到标记，先显示首尾两帧。请对照原片填入帧号。';
 start.max=end.max=times.length;
 start.value=marks.length>=2?marks[0]:1;end.value=marks.length>=2?marks[1]:times.length;
 cm.value=label===example?'50':'';
 ui('data').hidden=ui('clear').hidden=false;
 update();
}
file.onchange=async()=>{
 const selected=file.files[0];if(!selected)return;
 reset();const id=generation;
 if(!/^frames(?:[ -]\d+| ?\(\d+\))?\.csv$/i.test(selected.name)){
  ui('state').textContent='请选解压目录中的 frames.csv，不能用 samples.csv 或 ZIP。';return;
 }
 if(selected.size>fileLimit){ui('state').textContent='超过 2 MB，请用较短的视频导出帧表。';return}
 ui('state').textContent='正在本机读取…';ui('clear').hidden=false;
 let text;
 try{text=await selected.text()}catch{if(id===generation)ui('state').textContent='读取失败，请先将文件存到本机再试。';return}
 if(id!==generation)return;
 try{load(readFrames(text),'本机导入的帧表')}catch(error){ui('state').textContent=error.message}
};
ui('demo').onclick=()=>{
 reset();load({times:[10,10.02,10.043,10.075,10.11,10.13,10.16,10.19,10.22,10.26,10.3,10.32,10.35,10.38,10.42,10.44],marks:[2,15]},example);
};
for(const field of [start,end,cm])field.oninput=update;
ui('prev').onclick=()=>{end.stepDown();update()};ui('next').onclick=()=>{end.stepUp();update()};
ui('clear').onclick=reset;
ui('copy').onclick=async()=>{
 const snapshot=report;if(!snapshot)return;
 try{await navigator.clipboard.writeText(snapshot);if(report===snapshot)ui('feedback').textContent='已复制帧号、相对时间和结果。'}
 catch{if(report!==snapshot)return;ui('feedback').textContent='请手动复制下方记录。';const box=ui('text');box.value=report;box.hidden=false;box.focus();box.select()}
};
ui('save').onclick=()=>{
 if(!report)return;
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
 link.download=origin===example?'玩具车模拟记录.txt':'两帧对照记录.txt';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
reset();file.disabled=ui('demo').disabled=false;
if('ResizeObserver' in window)new ResizeObserver(()=>{if(table&&!ui('data').hidden)draw(...(report?[start.valueAsNumber,end.valueAsNumber]:[]))}).observe(plot);
