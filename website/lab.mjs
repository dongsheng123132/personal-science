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

export function buildLab({page,read,markdown,esc}) {
  const items = topics.map(([id,tag,note])=>{
    const src=`website/lab/${id}.md`;
    const text=read(src);
    const title=text.split('\n')[0].slice(2);
    const time=text.match(/^\| \*\*时间\*\* \| (.*?) \|/m)[1];
    return {id,tag,note,src,text,title,time};
  });
  const link=i=>`<a href="/lab/${i.id}/">${esc(i.title)}</a>`;
  page('lab/','桌面实验',`<article><h1>桌面实验</h1>
    <p>只有十分钟，先试第一题。手边有纸和尺子，可以从第二题开始，接着拿同一叠纸搭桥。</p>
    <p class="notice">六份 AI 草稿，均待人工复核和实测。每篇附空白记录表，数据示例只用于演算。</p>
    ${items.map(i=>`<p class="meta">${i.tag} · ${i.time}</p><h2>${link(i)}</h2><p>${i.note}</p>`).join('<hr>')}
    <h2>记录里最有用的三句话</h2><ol><li>开始前，我猜会看到什么？</li><li>我改变了什么，哪些条件没变？</li><li>哪些结果看不清、超出量程或跟预测相反？</li></ol>
    <a href="/experiments/">查看实验清单 →</a></article>`);
  items.forEach((i,n)=>{
    const body=markdown(i.text,i.src);
    const rows=i.text.split('### 原始记录')[1].split('## AI')[0].trim().split('\n');
    const csv=rows.filter((_,j)=>j!==1).map(r=>r.slice(1,-1).split('|').map(v=>v.trim()).join(',')).join('\r\n');
    const sheet=`<a download="${i.id}.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent('\ufeff'+csv)}">下载空白记录表（CSV）</a>`;
    const insert=(i.id==='gray-pair'?comparison:'')+'<h3>原始记录</h3>'+sheet;
    page(`lab/${i.id}/`,i.title,`<div class="breadcrumbs"><a href="/lab/">← 桌面实验</a> · ${n+1} / ${items.length}</div>
      <article>${body.replace('<h3>原始记录</h3>',insert)}<hr>下一篇　${link(items[(n+1)%items.length])}</article>`);
  });
}
