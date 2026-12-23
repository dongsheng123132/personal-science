import {plate} from './plates.mjs';
import {picture} from './pictures.mjs';
export const linkAtlas='<a href="/atlas/">看图做实验 →</a>';
// Classroom suitability is an editorial flag, independent of the underlying draft.
export const reviewNotes={
 chair:'转椅上伸臂或持瓶有碰撞和跌落风险。',gyrospin:'旋转时设备可能滑脱。',
 kettle:'倾倒沸水有烫伤风险。',heatspoon:'热水操作须先评估烫伤风险。',
 penumbra:'拓展步骤的纸张靠近灯具可能过热。',papertensile:'悬挂水瓶可能坠落，拓展的纸条宽度也需复核。',
 centripetal:'硬币可能甩出，图钉可能伤手。',inertia:'拓展中的重杯和水有跌落、泼洒风险。',
 elevator:'电梯地面放手机会妨碍通行。',carsensor:'涉及行驶中的车辆。',soundmap:'车库有车辆通行，回声的来源也难确定。',
 standingwave:'手机伸进管内会改变声场，器材能否放入也存疑。',afterimage:'长时间注视可能引起不适。',
 magnet:'小磁铁和金属件有误吞风险。',bottle:'玻璃容器需要先评估破裂与卫生风险。'
};
export const history=`<figure class="history"><a href="/horse.jpg"><img src="/horse.jpg" alt="迈布里奇的十二格马匹连续摄影，画面中有水平地线和竖直参照线" width="1440" height="892"></a><figcaption>历史照片 · Eadweard Muybridge，1878 年《运动中的马》。<a href="https://commons.wikimedia.org/wiki/File:The_Horse_in_Motion.jpg">原图及公有领域说明 ↗</a></figcaption></figure>`;
export const compare=`<section class="compare" id="manual"><h2>如果晚选一帧，速度会变多少？</h2><p>用原视频的时间戳。先试演算示例，再换成自己的读数。只在本页计算。</p>
<form data-framecalc><div>${[['标线距离（厘米）',50],['起点（秒）','0.00'],['终点（秒）','0.40'],['下一帧（秒）','0.42']].map(([name,v])=>`<label>${name}<input inputmode="decimal" type="number" min="0" step="any" required value="${v}"></label>`).join('')}</div>
<output aria-live="polite"></output><button type="reset">恢复示例</button></form></section><script src="/framecalc.js" defer></script>`;
export function atlas(page,scenes){
 const byId=new Map(scenes.map(s=>[s.id,s]));
 const group=(title,list)=>`<h2>${title}</h2><div class="fieldgrid">${list.map(id=>`<a class="fieldcard" href="/lab/${id}/">${picture(id,true)||plate(id,true)}<strong>${byId.get(id).title}</strong><span>${byId.get(id).people} · ${byId.get(id).time} 分钟</span></a>`).join('')}</div>`;
 page('atlas/','看图做实验',`<section class="fieldguide atlas"><p class="breadcrumbs"><a href="/lab/">场景实验</a> / 图解课堂</p>
 <h1>车头过线，<span>就开始计时吗？</span></h1>
 <p><a href="/camera/">打开 ForAI 相机实验台，试试帧表对照 →</a></p>
 <div class="lessoncover">${picture('speed')}<div><h2>你会盯着哪个点？</h2><p>和同学约定好，在起点和终点都盯着同一个位置。试试前轮的轴心，它比车头的弧线更容易找准。</p><a class="button" href="/lab/speed/">拍一段，逐帧测速 →</a><p><a href="#lessons">看其余九幅插画 ↓</a></p></div></div>
 <a class="photolesson" href="/blocks/"><img src="/plates/blockset.webp" width="1500" height="360" alt="五色传感器积木外观概念图"><span><small>第二辑 · AI 概念图，尚无样机</small><strong>相机拍不到的，积木能测吗？</strong>选一块个人科学积木 →</span></a>
 <h2>回到 1878 年，哪一帧四只蹄子都离地了？</h2><p>先看蹄子和地面之间的空隙。挑出一格，指给同学看。点图可放大。</p>
 ${history}<details><summary>对照一个判断</summary><p>看第一排第三格。四只蹄子都能和地面分开。再找一格有蹄子碰地的画面，说说你凭什么区分。</p></details>
 <h2>把马换成玩具车</h2><p>两条胶带、一部手机，就能重新做一次逐帧观察。约定好看前轮轴心，看看两位同学独立选的终点帧是否相同。</p>
 ${plate('speed')}<p><a class="button" href="/lab/speed/">开始标线测速，比较两次选帧 →</a></p>
 <div class="notice"><b>iPhone · ForAI 相机</b><p>过线用「更多 → 标线测速」。想徒手试一次，打开「拍照 → AI⁴ 科学 → 随手玩科学 → 挥手画波浪」，对着素墙沿黄线先慢后快挥手。对比两组相邻波峰的时间间隔。只看波峰不能读出米/秒。</p><small>按本地 1.12（40）说明。不同版本入口可能不同。拍摄前征得同意，分享时检查画面和位置。</small></div>
 <p id="lessons" class="meta">以下彩色场景为 AI 教学插画。点进实验看操作图和记录表。请以实物为准，不从插画读取数据。<a href="/rights/">图解教学许可</a></p>
 ${group('看运动，听声音',['bounciness','cup','swingsensor'])}
 <details class="archiveclip"><summary>历史录像 · 月球上的锤子和羽毛</summary>
 <p>先猜哪一样先落地。看大卫·斯科特松手的一刻，再找两件东西接触月面的画面。影像分辨率有限，可以说“画面中看不出先后”。</p>
 <video preload="none" controls playsinline aria-label="阿波罗十五号月面落体演示，外部视频"><source type="video/mp4" src="https://science.nasa.gov/wp-content/uploads/2023/09/AS15_Ham_feath_drop3_2.m4v"></video>
 <p class="meta"><a href="https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/">NASA · 阿波罗十五号原片和文字说明 ↗</a>。视频从 NASA 加载，若无法播放请打开原站。月球表面空气阻力可忽略，两件物体看起来几乎同时落地。</p></details>
 ${group('换个角度，找出变化',['grazing','spin','damping'])}
 ${group('把传感器带进课堂',['floors','curtain','duet'])}
 ${group('另外两张操作图',['tilt','bounce'])}
 <h2 id="blocks">第一块积木，先测窗边的光</h2><p>AI⁴ Science 个人科学积木 · 课堂构想。光敏实验使用现成的 ESP32 和元件。尚无成品积木，也没有相机自动连接功能。</p><p><b>备课提示</b>　电路与程序尚未上板验证。请由教师先独立试做，学生不带电接线。只用板上 3V3，切勿接 5V。</p>
 <ol><li><b>猜。</b>合上窗帘，照片看着还亮，桌上的光也没变吗？</li><li><b>准备。</b>教师先按<a href="/lab/curtain/">接线图与程序</a>断电接好光敏分压电路，检查后通电。固定手机、传感器和取景，避开人脸和窗外住址。</li><li><b>拍一次，测一次。</b>按开帘、合帘、再开帘的顺序。每次调整后退开等十秒，拍照并记录接下来五个原始值，照片和数据分别标 A、B、A′。做三轮，轮次写在编号前。</li><li><b>比。</b>把每组中位数与同编号照片并排看。照片自动曝光可能掩盖变化，原始读数也不能直接当作勒克斯。再试一轮锁定曝光，看看照片有什么变化。</li></ol>
 <p>如果两次开帘的读数差得很远，先查云层、遮挡和摆位。让另一组用你的三张照片和记录表解释差异。</p>
 ${plate('curtain')}<a class="button" href="/lab/curtain/">打开光敏实验与记录表 →</a></section>`);
}
