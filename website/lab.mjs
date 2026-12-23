import { buildScenes, sheet } from './scene-pages.mjs';
const topics = [
  ['gray-pair','先看一眼','只需屏幕。左右换位，看看判断跟着哪一边走。'],
  ['paper-stack','学会估读','一张纸薄得读不出来，五十张呢？'],
  ['paper-bridge','改变形状','试着用两条折痕，让一张纸托住更多硬币。'],
  ['paper-wicking','观察变化','看着湿痕上升，比较两个半分钟。'],
  ['coin-runs','理解概率','同一串正反记录，按次数和比例看会有何不同？'],
  ['fixed-border','画图验证','预算只有 24 段围栏，怎样留出最大的矩形菜地？']
];

const comparison = `<fieldset class="gray-test">
  <legend>比较中央的两个小方块</legend>
  <input id="start" name="surround" type="radio" checked><label for="start">起始背景</label>
  <input id="swap" name="surround" type="radio"><label for="swap">交换背景</label>
  <input id="same" name="surround" type="radio"><label for="same">统一背景</label>
  <div class="patches" role="img" aria-label="左右各有一个中央方块，背景由上方选项控制"><span></span><span></span></div>
  <details><summary>查看色值</summary>两块中央方块都指定为 #888888。背景分别为 #222222 和 #eeeeee，统一后均为 #bbbbbb。</details>
</fieldset>`;

export function buildLab({page,read,markdown,esc,repo}) {
  const items = topics.map(([id,tag,note])=>{
    const src=`website/lab/${id}.md`;
    const text=read(src);
    const title=text.split('\n')[0].slice(2);
    const time=text.match(/^\| \*\*时间\*\* \| (.*?) \|/m)[1];
    return {id,tag,note,src,text,title,time};
  });
  const link=i=>`<a href="/lab/${i.id}/">${esc(i.title)}</a>`;
  buildScenes({page,read,esc,items,repo});
  items.forEach((i,n)=>{
    const body=markdown(i.text,i.src);
    const rows=i.text.split('### 原始记录')[1].split('## AI')[0].trim().split('\n');
    const [columns,...initial]=rows.filter((_,j)=>j!==1).map(r=>r.slice(1,-1).split('|').map(v=>esc(v.trim())));
    const insert=(i.id==='gray-pair'?comparison:'')+sheet({...i,columns,initial},repo);
    const content=body.replace(/<h3>原始记录<\/h3>\s*<table>[\s\S]*?<\/table>/,()=>insert);
    if(content===body) throw Error('Missing record table: '+i.id);
    page(`lab/${i.id}/`,i.title,`<div class="breadcrumbs"><a href="/lab/desk/">← 纸笔桌面</a> · ${n+1} / ${items.length}</div>
      <article>${content}<hr>下一篇　${link(items[(n+1)%items.length])}</article>`);
  });
}
