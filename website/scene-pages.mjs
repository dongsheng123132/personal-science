import {groups,scenes as base} from './scenes.mjs';
import {vision,matching} from './vision.mjs';
import {atlas,linkAtlas,history,compare,reviewNotes} from './atlas/index.mjs';
import {plate} from './atlas/plates.mjs';
import {picture} from './atlas/pictures.mjs';
import {cameraLinks} from './atlas/camera.mjs';
import {finder} from './shell.mjs';
const scenes=[...vision,...base];

const activities=['party','home','motion','bench','desk'];
const equipment=['phone','forai','esp32'];
const path=id=>`/lab/${id}/`;
const tag=id=>`<a href="${path(id)}">${groups[id][0]}</a>`;
const refs={
  timing:['浏览器的单调计时','https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
  resonance:['共振','Resonance'],light:['斜入射照明','Oblique_illumination'],
  perspective:['透视与拍摄距离','Perspective_distortion'],speed:['速率与距离','Speed'],
  spin:['每分钟转数','Revolutions_per_minute'],angle:['倾角计','Inclinometer'],
  adc:['乐鑫 ADC 文档','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html'],
  gpio:['乐鑫 GPIO 文档','https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html'],
  moon:['角直径','Angular_diameter'],noon:['太阳时与时差','Solar_time'],
  penumbra:['本影与半影','Umbra,_penumbra_and_antumbra'],beats:['拍（声学）','Beat_(acoustics)'],
  chair:['角动量','Angular_momentum'],floors:['气压高度公式','Barometric_formula'],
  pinhole:['小孔成像','Pinhole_camera'],bottle:['亥姆霍兹共振','Helmholtz_resonance'],
  parallax:['视差','Parallax'],pendulum:['单摆','Pendulum'],
  reaction:['反应时间','Reaction_time'],airplane:['纸飞机','Paper_plane'],
  echo:['回声','Echo'],reverb:['混响','Reverberation'],straw:['声学共振','Acoustic_resonance'],
  polarize:['马吕斯定律','Malus%27s_law'],monty:['蒙提霍尔问题','Monty_Hall_problem'],rand20:['随机性','Randomness'],
  photogram:['针孔相机模型','Pinhole_camera_model'],treeheight:['相似三角形','Similar_triangles'],
  birthday:['生日悖论','Birthday_problem'],smallsample:['抽样误差','Sampling_error'],
  espnoise:['硬件随机数发生器','Hardware_random_number_generator'],localize:['声音定位','Sound_localization'],
  mirrors:['万花筒成像','Kaleidoscope'],soundmap:['回声定位','Echo'],
  absorb:['吸声','Absorption_(acoustics)'],gambler:['赌徒谬误','Gambler%27s_fallacy'],
  bubble:['肥皂泡','Soap_bubble'],drift:['晶体振荡器','Crystal_oscillator'],
  coupon:['集卡问题','Coupon_collector%27s_problem'],noise:['声压级','Sound_pressure_level'],
  inverse:['平方反比定律','Inverse-square_law'],grains:['颗粒尺寸','Particle_size'],
  puddle:['蒸发','Evaporation'],
  drops:['表面张力','Surface_tension'],repose:['休止角','Angle_of_repose'],
  icelevel:['浮力','Buoyancy'],handwidth:['身体图式','Body_schema'],
  pace:['步行','Walking'],ceiling:['回声','Echo'],
  colorconst:['颜色恒常性','Color_constancy'],friction:['摩擦','Friction'],
  papertensile:['抗张强度','Tensile_strength'],magnet:['磁铁','Magnet'],
  screenpixels:['每英寸像素','Pixels_per_inch'],balance:['天平','Weighing_scale'],
  glow:['磷光','Phosphorescence'],afterimage:['后像','Afterimage'],
  flicker:['滚动快门','Rolling_shutter'],inertia:['惯性','Inertia'],
  centripetal:['向心力','Centripetal_force'],diffusion:['扩散','Diffusion'],
  soapfilm:['薄膜干涉','Thin-film_interference'],siphon:['虹吸','Siphon'],
  benford:['本福特定律','Benford%27s_law'],heatspoon:['热传导','Thermal_conduction'],
  waterwave:['毛细波','Capillary_wave'],declination:['磁偏角','Magnetic_declination'],
  cdspectrum:['光栅','Diffraction_grating'],rainbow:['彩虹','Rainbow'],
  kettle:['沸腾','Boiling'],shadowscale:['影子','Shadow'],
  bubblevolume:['肥皂泡','Soap_bubble'],colortemp:['色温','Color_temperature'],
  standingwave:['驻波','Standing_wave'],speakerfreq:['频率响应','Frequency_response'],
  viscosity:['黏度','Viscosity'],hooke:['胡克定律','Hooke%27s_law'],
  bounciness:['恢复系数','Coefficient_of_restitution'],rolling:['滚动','Rolling'],
  elevator:['加速度计','Accelerometer'],carsensor:['惯性参考系','Inertial_measurement_unit'],
  steps:['加速度计','Accelerometer'],gyrospin:['陀螺仪','Gyroscope'],
  screentilt:['倾角','Inclinometer'],swingsensor:['单摆','Pendulum']
};
const icons={
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4M11 5h2"/>',
  forai:'<path d="M2 8Q2 6 4 6H7L9 3H15L17 6H20Q22 6 22 8V18Q22 20 20 20H4Q2 20 2 18Z"/><circle cx="12" cy="13" r="4"/>',
  esp32:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6 0V2M2 9h3m0 6H2m17-6h3m0 6h-3M9 19v3m6 0v-3M9 9h6v6H9z"/>'
};
export function chooser(current='') {
  const link=(id,inner)=>`<a href="${path(id)}" ${current===id?'aria-current="page"':''}>${inner}</a>`;
  return `<section class="routes" aria-label="按器材或场景选实验"><div>${equipment.map((id,n)=>link(id,`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg><span>${groups[id][0]}<small>${['拍照、计时、录音','标帧、微距、声振','接线、代码、读数'][n]}</small></span>`)).join('')}</div>
  <div>${activities.map(id=>link(id,groups[id][0])).join('')}<a href="/lab/" ${current?'':'aria-current="page"'}>全部专题</a></div></section>`;
}
export function sheet(s,repo) {
  const rows=s.initial || Array.from({length:s.rows},()=>s.columns.map(()=>''));
  const csv=[s.columns,...rows].map(r=>r.join(',')).join('\r\n');
  const issue=(repo&&s.title)?`<a href="${repo}/issues/new?template=result-report.md&title=${encodeURIComponent('结果：'+s.title)}">回传结果到 GitHub ↗</a>`:'';
  return `<h2>原始记录</h2>
  <p><a download="${s.id}.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent('\ufeff'+csv+'\r\n')}">下载空白表格（CSV）</a>　<button type="button" data-record-copy>复制记录（Markdown）</button>　${issue}</p>
  <p class="meta" data-record-status>点格子填写，刷新前请复制。数据只留在本页，提交到 GitHub 后会公开。</p>
  <div class="rawsheet" tabindex="0"><table><thead><tr>${s.columns.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>v?`<td data-label>${v}</td>`:'<td contenteditable="plaintext-only" inputmode="text"></td>').join('')}</tr>`).join('')}</tbody></table></div>
  <textarea id="record-fallback" hidden rows="8" aria-label="记录文本"></textarea>
  <script src="/record.js" defer></script>`;
}
function game(s) {
  if(s.tool==='vision') return matching(s.id);
  const beats=s.tool==='beat'?'<button data-count="13">有声 · 13 拍</button><button data-count="4">静音 · 只响前 4 拍</button><p class="meta" data-cue>选一组，听四拍，从第五拍开始点。</p>'
    :s.tool==='beats'?'<button data-start-beat="0">同频对照</button><button data-start-beat="random">随机差频</button><p class="meta" data-cue>等响度起伏，每听到一次最响就点一下大按钮，共 5 下。</p>'
    :s.tool==='pitch'?'<button data-start-pitch>开始听音</button><p class="meta" data-cue>点“开始听音”，再对着麦克风敲杯子或吹瓶口。</p><p class="meta">需要允许麦克风权限；声音只在本机处理，不上传。</p>'
    :s.tool==='echo'?'<button data-start-echo>录一次拍手</button><p class="meta" data-cue>点完按钮，在手机旁拍一下手。</p><p class="meta">需要允许麦克风权限；录音只在本机分析，不上传、不保存。</p>'
    :s.tool==='sensors'?'<p><button data-sensors-start>开始读传感器</button></p><p class="meta" data-cue>点按钮，允许传感器权限后开始。</p><p class="meta" data-sensors-live>还没收到数据……</p><p class="meta" data-sensors-summary></p><p class="meta">只在 HTTPS 页面可用；读数只在本机，不上传。</p>'
    :s.tool==='tone'?'<p><input type="range" min="100" max="2400" step="1" value="440" data-tone-freq aria-label="频率"><span data-tone-value>440 Hz</span>　<button data-tone-play>播放</button></p><p class="meta" data-cue>点“播放”，拖动滑块改频率。</p><p class="meta">声音只在本机播放，不上传。</p>'
    :s.tool==='color'?'<p><input type="file" accept="image/*" data-color-file aria-label="选择一张照片"></p><canvas data-color-canvas hidden></canvas><ol class="colorlist" data-color-list></ol><p class="meta" data-cue>选一张照片，再点画面取样。</p><p class="meta">照片只在本机读取，不上传。</p>'
    :s.tool==='db'?'<button data-start-db>开始测</button><button data-db-base>以当前为 0 dB</button><p class="meta" data-cue>点“开始测”，再按页面步骤换位置。</p><p class="meta">需要允许麦克风权限；只在本机算相对分贝，不做绝对声压标定。</p>'
    :s.tool==='rand'?'<button data-start-rand>生成 20 个</button><p class="meta" data-rand-digits></p><p><input data-rand-input inputmode="numeric" maxlength="20" placeholder="输入你写的 20 个数字" aria-label="你写的 20 个数字"></p><p class="meta" data-cue>先自己写好，再输进来对比。</p>':'';
  return `<div class="play" data-play="${s.tool}" hidden>${beats}<button class="hit" type="button"></button><output aria-live="polite"></output><button type="button" data-reset>重新开始</button></div><script src="/play.js" defer></script><noscript>本页互动工具需要启用 JavaScript。</noscript>`;
}
function hardware(s,read,esc) {
  const code=read(`website/lab/${s.id}/${s.id}.ino`);
  return `<h2>接线与程序</h2><p>只按经典 ESP32 Dev Module 的 GPIO 编号接线。C3、S3 等型号的引脚不同。拔下 USB 再接线，核对后只用 USB 供电，GPIO 不接 5V。</p><p><b>${s.wire}</b></p>
    <p>在 Arduino IDE 安装 Espressif 的 esp32 板包，选择 ESP32 Dev Module 和对应端口。将本题文件放入同名文件夹，单独编译上传，串口监视器选 115200 波特。上传会覆盖板上已有程序，请用空闲开发板。</p>
    <a href="/lab/${s.id}/${s.id}.ino" download>下载 Arduino 程序</a><details><summary>展开源码</summary><pre><code>${esc(code)}</code></pre></details><p class="meta">Arduino-ESP32 3.3.7 编译通过，未接实物测试。</p>`;
}
export function buildScenes({page,read,esc,items,repo}) {
  atlas(page,scenes);
  const records=JSON.parse(read('website/results.json')).entries;
  const cards=[...scenes,...items.map(i=>({...i,tags:i.id==='gray-pair'?['desk','phone']:['desk']}))];
  if(new Set(cards.map(s=>s.id)).size!==cards.length) throw Error('Duplicate lab id');
  const card=s=>{
    const gear=s.tool==='vision'?'调一调，猜大小':s.tool?'含网页工具':s.wire?'附接线和程序':s.app?'含 ForAI 拍法':s.tag||'查看玩法';
    return `<a class="fieldcard" href="${path(s.id)}" data-gear="${esc(s.kit||'')}">
      ${picture(s.id,true)}<small>${groups[s.tags[0]][0]} · ${s.people?s.people+' · '+s.time+' 分钟':s.time}</small>
      <strong>${s.title}</strong><span>${s.note}</span>
      <div><small>${gear}</small><span class="status">${reviewNotes[s.id]?'课堂暂缓操作':'AI 草稿 · 待复核'}</span></div>
    </a>`;
  };
  // 场景预览可以重叠，搜索只使用去重后的全量列表。
  const sections=activities.map(gid=>{
    const list=cards.filter(s=>s.tags.includes(gid));
    const shown=gid==='party'?[vision[0],...list.filter(x=>x.tool!=='vision').slice(0,3)]:list.slice(0,4);
    return `<section class="group"><div class="grouphead"><h2><a href="${path(gid)}">${groups[gid][0]}</a></h2><span class="meta">${list.length} 篇 · <a href="${path(gid)}">看全部 →</a></span></div>
    <div class="fieldgrid">${shown.map(card).join('')}</div>${list.length>shown.length?`<p class="meta">还有 ${list.length-shown.length} 篇在<a href="${path(gid)}">「${groups[gid][0]}」</a>里。</p>`:''}</section>`;
  }).join('');
  for(const id of ['', ...activities,...equipment]) {
    const list=id?cards.filter(s=>s.tags.includes(id)):cards;
    const [title,desc]=groups[id]||['今天，在哪儿做实验？','聚会时把手机传一圈，在家换个角度拍，或者给开发板接上两颗按钮。按器材或场景切换都行。'];
    page(id?`lab/${id}/`:'lab/',id?title:'场景实验',`<section class="fieldguide">
      <p class="breadcrumbs"><a href="/">首页</a> / <a href="/lab/">场景实验</a></p>
      <div class="pickhead"><h1>${title}</h1>${finder(id?'搜索本组实验、器材':'搜索全部场景实验、器材')}</div>
      <p>${desc}</p>${chooser(id)}
      <p class="meta" role="status"><span data-scene-count>${list.length}</span> 篇 AI 草稿 · 待人工复核与实测 · ${linkAtlas}　<a href="/records/">看实验记录 →</a></p>
      ${id==='forai'?'<p>在 ForAI 相机里点「拍照 → AI⁴ 科学」。随手玩科学可以从挥手画波浪开始。标线测速等测量工具仍在「更多」。下方按本地项目版本说明，功能以所用版本为准。</p>'+cameraLinks(id):''}
      ${id==='esp32'?'<p><a href="/blocks/">个人科学积木 · 选一块看实验构想 →</a>　<a href="/atlas/#blocks">光敏积木备课与接线 →</a></p>':''}
      ${id?'':`<div data-groups>
        <a class="photolesson" href="/atlas/">${picture('speed',true)}<span><small>图解课堂 · 10 幅 AI 插画与 12 张操作图</small><strong>车头过了线，计时就该开始吗？</strong>从历史连拍到自己选帧 →</span></a>
        <details><summary>按标题查看全部 ${cards.length} 篇</summary><ol>${cards.map(s=>`<li><a href="${path(s.id)}">${esc(s.title)}</a></li>`).join('')}</ol></details>
        ${sections}</div>`}
      <div class="fieldgrid" data-catalog${id?'':' hidden'}>${list.map(card).join('')}</div>
      <div class="nohit" hidden>没有匹配项。<button>清除搜索</button><a href="/lab/">全部专题</a></div>
      <p>做完先写下改变了什么、哪些条件没变，再看有没有别的解释。<a href="/results/">记录怎么写 →</a>　<a href="/experiments/">实验清单 →</a></p></section>`);
  }
  for(const s of scenes) {
    const [label,url]=s.source||refs[s.ref];
    const related=(s.tool==='vision'?vision:base).filter(i=>i.id!==s.id&&i.tags.includes(s.tags[0])).slice(0,3);
    page(`lab/${s.id}/`,s.title,`<div class="breadcrumbs"><a href="/lab/">场景实验</a> / ${s.tags.map(tag).join(' · ')}</div><article>
      <h1>${s.title}</h1><p>${s.note}</p><p class="meta">${s.people} · 约 ${s.time} 分钟 · AI 草稿，尚未实测</p>
      ${picture(s.id)}
      ${reviewNotes[s.id]?`<aside class="notice"><b>课堂暂缓操作 · 待复核</b><p>${reviewNotes[s.id]}仅作讨论，请勿照做。可先看<a href="/atlas/">历史影像与图解</a>。</p></aside><details><summary>仅供审阅 · 展开原稿与记录表</summary>`:''}
      <p><b>准备好</b>　${s.kit}</p>
      ${plate(s.id)}
      ${s.id==='cup'?'<p>每档录两段，每段只敲一次。没有应用时也可只记录听众猜测和秤重，应用一栏填“未使用”。</p>':''}
      ${s.id==='floors'?'<p>没有气压水印时，可同时抄录同一台手机气压计的时间和读数。请勿在楼梯行走时读屏。</p>':''}
      ${s.app?`<div class="notice"><b>iPhone · ForAI 相机</b><p>${s.app}</p><small>参考 1.12（40）开发版及此前版本，入口以所用版本为准。只拍目标，录音先征得同意。分享前检查画面、声音、定位和备注。</small></div>`:''}
      ${!reviewNotes[s.id]&&(s.app||['bounciness','swingsensor'].includes(s.id))?cameraLinks(s.id):''}
      ${s.id==='bounciness'?'<p>想用另一种方法对照？在 ForAI 相机「AI⁴ 科学」中搜「听球声测反弹高度」，核对波峰是否对应落地时刻。只用一部手机时可另做一轮，记清两次拍摄条件。</p>':''}
      ${s.wire?hardware(s,read,esc):''}<h2>怎么做</h2><ol>${s.steps.map(t=>`<li>${t}</li>`).join('')}</ol>
      ${s.id==='speed'?compare:''}${s.tool?game(s):''}${sheet(s,repo)}<h2>怎么算</h2><p class="meta">以下数字仅为演算示例。</p><p>${s.readout}</p>
      ${s.id==='speed'?history:''}
      <h2>能归因给什么？</h2><p>${s.limit}</p><h2>再换一个条件</h2><p>${s.next}</p>
      ${reviewNotes[s.id]?'</details>':''}
      <p>原理参考　<a href="${url.startsWith('https:')?url:'https://en.wikipedia.org/wiki/'+url}">${label} ↗</a>。轮次与对照为本站建议。</p>
      ${s.extra?`<p><a href="${s.extra}">对照 The Illusions Index 的原理图 ↗</a></p>`:''}
      <p><a href="/records/">本题收录 ${records.filter(r=>r.slug===s.id).length} 条 · 查看记录墙 →</a></p>
      <hr><h2>同一场景，还能试试</h2>${related.map(i=>`<p><a href="${path(i.id)}">${i.title}</a></p>`).join('')}</article>`);
  }
}
