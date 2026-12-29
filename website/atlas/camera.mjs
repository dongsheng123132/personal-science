// Only static, user-initiated routes recognized by the camera. No session or experiment data in the URL.
const routes={photo:['scan?mode=photo','打开拍照'],sound:['sound','打开声振'],history:['history','打开历史']};
const launch=key=>`<a href="superscan://${routes[key][0]}" rel="noreferrer">${routes[key][1]} ↗</a>`;
export function cameraLinks(id){
 const route={cup:'photo',grazing:'photo',floors:'photo',curtain:'photo',icelevel:'photo',damping:'sound',forai:'photo'}[id];
 const frames=['grazing','spin','speed','swingsensor','bounciness'].includes(id);
 return `<div class="camshortcuts">${route?'<small>已安装 ForAI 的 iPhone 可从 Safari 打开</small>':''}<p class="camlinks">${route?launch(route):''}<a href="/camera/${frames?'#import':''}">${frames?'用视频帧表算时间差':'相机实验台'} →</a></p></div>`;
}
export function cameraPage(page){
 const desc='免费在线视频逐帧计时与物理测速工具：本地读取手机慢动作 frames.csv，精准计算两帧时间差、位移与速度，文件不上传。';
 const appLd=[{
  '@type':'SoftwareApplication',
  name:'ForAI 相机实验台 · 在线视频逐帧计时工具',
  applicationCategory:'EducationalApplication',
  operatingSystem:'Web Browser',
  offers:{'@type':'Offer',price:'0',priceCurrency:'CNY'},
  description:desc,
 }];
 page('camera/','ForAI 相机实验台 · 在线视频逐帧计时工具',`<section class="fieldguide camera">
 <p class="breadcrumbs"><a href="/lab/">场景实验</a> / <a href="/atlas/">图解课堂</a> / 相机实验台</p>
 <h1>ForAI 相机实验台</h1>
 <p>从手机拍到的两帧，量出一段时间。没有 App 也可以<a href="#import">用样例试算</a>。</p>
 <div class="camentry"><div><h2>在 iPhone 上打开相机</h2>
 <p class="camlinks">${launch('photo')}${launch('sound')}${launch('history')}</p>
 <p>找视频帧表？从「AI⁴ 科学」进入「更多测量记录」。上方「历史」打开的是普通记录。</p>
 <p class="meta">已安装 ForAI 时，请在 Safari 点选。没有响应时，手动打开 App。拍摄和录音先征得同意，留意照片中的定位水印。</p></div>
 <div><h2>选一堂课</h2>
 <a href="/lab/grazing/">斜光看压痕 <span>拍照 → AI⁴ 科学 → 微距痕迹</span></a>
 <a href="/lab/damping/">听杯子余音 <span>声振 → 对照两段录音</span></a>
 <a href="/blocks/">五块科学积木 <span>用现有器材试一试</span></a></div></div>
 <section id="import" class="camwork"><h2>比较两帧</h2>
 <p>在本机选择解压后的 <code>frames.csv</code>。只读帧表，文件不上传，刷新后清空。不要选整个资料包、照片或视频。</p>
 <details><summary>如何从 ForAI 导出帧表？</summary>
 <ol><li>从拍照页进入「AI⁴ 科学」，搜索「微距痕迹」，拍摄短片或选取原速视频。标出要比较的两帧，保存原片、结果与 CSV。</li>
 <li>点「上次存档」或从「更多测量记录」找到这条视频记录。进入「给 AI 的资料包」，选「只要时间表」，关闭「附带原始媒体」。</li>
 <li>点「在本机生成 ZIP」并分享，存储到 iOS「文件」。在「文件」中轻点 ZIP 解压，切回本页，只选里面的 <code>frames.csv</code>。无需发送资料包。</li></ol>
 <p class="meta">按 1.16（44）开发版整理。只有含视频的适用存档才有帧表。普通「历史」与「更多测量记录」不同，标线测速等其他工具不保证导出这张表。没有帧表时可<a href="/lab/speed/#manual">手填时间算速度</a>。</p></details>
  <div class="camactions"><label class="camfile">选择帧表<input id="camfile" type="file" accept=".csv,text/csv,text/plain" disabled></label><button id="camdemo" disabled>试用玩具车样例</button><button id="camclear" hidden>清空</button></div>
 <p class="meta" id="camstate" role="status">等待页面加载。计算需要浏览器支持 JavaScript。</p>
 <div id="camdata" hidden>
 <div class="camstrip"><canvas id="camplot" width="1400" height="124" aria-label="按时间排列的帧，橙色为标记，蓝色为选中区间"></canvas><div><span>第一帧</span><span>橙点为标记 · 蓝带为所选区间</span><span>末帧</span></div></div>
 <p class="meta" id="cammarks"></p><div class="camfields">
 <label>起点帧号<input type="number" min="1" step="1" id="camstart" inputmode="numeric" autocomplete="off"><span id="cama"></span></label>
 <label>终点帧号<input type="number" min="1" step="1" id="camend" inputmode="numeric" autocomplete="off"><span id="camb"></span></label>
 <label>间距（厘米，选填）<input type="number" step="any" min="0" id="camcm" inputmode="decimal" autocomplete="off" placeholder="只计时可留空"></label></div>
 <div class="camactions"><button id="camprev">终点前一帧</button><button id="camnext">终点后一帧</button></div>
 <output id="camresult" aria-live="polite"></output>
 <p class="meta">时间从第一帧起算。用原速视频核对同一个点经过两条线的时刻，再填写沿运动方向实量的间距。慢动作或剪辑可能改变时间轴。标记可能由工具生成，请对照原片确认。</p>
 <div class="camactions"><button id="camcopy">复制记录</button><button id="camsave">保存文本记录</button></div><p id="camfeedback" role="status"></p>
 <textarea id="camtext" rows="6" aria-label="手动复制记录" readonly hidden></textarea></div></section>
 <a href="/lab/speed/" class="photolesson"><img src="/plates/speed.webp" alt="玩具车过线教学插画" width="1200" height="800" loading="lazy"><span><small>图解课堂 · ChatGPT 插画</small><strong>晚选一帧，速度会差多少？</strong>看标线和前轮轴心怎么对齐 →</span></a>
 </section><script type="module" src="/camera-client.mjs"></script>`,'zh',{description:desc,extraLd:appLd});
}
