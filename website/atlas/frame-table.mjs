// ForAI video export. The frame table uses unquoted numeric cells and optional generated JPEG names.
const header='frame_1based,pts_s,from_first_s,marked,jpeg';
export const fileLimit=2*1024*1024;
const numeric=/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
export function readFrames(text){
 if(text.length>fileLimit) throw Error('帧表超过 2 MB，请选用更短的视频。');
 const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
 if(lines[0]!==header) throw Error('表头不匹配。请从视频资料包中选取 frames.csv。');
 if(lines.length<3||lines.length>30001) throw Error('请选择含 2 至 30000 帧的时间表。');
 const times=[],marks=[];
 for(let i=1;i<lines.length;i++){
  const cells=lines[i].split(',');
  const [id,stamp,elapsed,flag,jpg]=cells;
  if(cells.length!==5||id!==String(i)||!numeric.test(stamp)||!numeric.test(elapsed)||!['0','1'].includes(flag)||
   (jpg!==''&&jpg!==`Frame-${id.padStart(5,'0')}.jpg`)) throw Error(`第 ${i} 帧格式有误。请检查帧号是否从 1 开始且连续，或重新导出。`);
  const t=Number(stamp),rel=Number(elapsed);
  const offset=t-(times[0]??t);
  if(!Number.isFinite(offset)||!Number.isFinite(rel)||(i===1?rel!==0:rel<=0||t<=times[i-2])||
   Math.abs(offset-rel)>1e-6) throw Error(`第 ${i} 帧的时间戳与顺序或相对时间不符。请检查原片。`);
  times.push(t);
  if(flag==='1')marks.push(i);
 }
 return {times,marks};
}
export function measure(times,a,b,cm){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b>times.length||b<=a)throw Error(`请填 1 到 ${times.length} 的整数帧号，终点须晚于起点。`);
 if(cm!==null&&(!Number.isFinite(cm)||cm<=0))throw Error('间距须为正数，或留空只计时。');
 const seconds=times[b-1]-times[a-1],later=b<times.length?times[b]-times[a-1]:null;
 const speed=cm===null?null:cm/100/seconds;
 const next=cm===null||later===null?null:cm/100/later;
 if([seconds,later,speed,next].some(n=>n!==null&&(!Number.isFinite(n)||n<=0)))throw Error('数值超出可计算范围，请检查时间表和单位。');
 return {seconds,later,speed,next};
}
