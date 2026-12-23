import {cameraLinks} from './camera.mjs';
// AI⁴ Science 教学概念图及图注的使用范围见 NOTICE.md。
const blocks=[
 ['light','光','光敏元件','curtain','窗帘拉上了，为什么照片看着还亮？',
 '固定手机，依次拍开帘、合帘、再开帘。让同学打乱照片，看看你能不能排回原来的顺序。',
 '计划记录相对光强。相机自动曝光可能让照片看起来差不多亮。现有课程用 ESP32 和光敏电阻，需要教师先断电接线、独立试做。',
 '给三张照片编上 A、B、A′，各配一组读数。两次开帘的读数接近吗？'],
 ['sound','声','麦克风','damping','杯子下面垫一层布，余音会提前消失吗？',
 '用同一只空金属杯，比较直接放在桌上和垫薄布时的敲击声。手机位置和敲击点保持不变。避开旁人的谈话。',
 '计划记录声音强弱随时间的变化。现可用手机录音，或在支持的 ForAI 版本中用「声振」对照两段波形。',
 '在两段波形上分别指出余音回到背景声的位置。你和同学选的是同一刻吗？'],
 ['motion','动','惯性传感器','bounciness','球刚碰到地面，是哪一帧？',
 '把标尺竖在球旁，手机从侧面拍下落和反弹。慢放时盯着球底，找出它刚接触地面的那一帧。',
 '设想把加速度计固定在承接板上，记录碰撞引起的振动。它测的是板的振动，球弹了多高仍需看标尺。',
 '从视频截出接触地面和反弹最高点两帧。以后要跟振动读数对齐，还得先核对两台设备的时钟。'],
 ['heat','热','接触式温度传感器','icelevel','最后一小块冰消失时，水面在哪儿？',
 '用室温水和浮冰，在相同高度拍两张照片。一张在冰还浮着时拍，另一张在它刚融完时拍。保持手机和桌面干燥。',
 '设想用接触片贴在杯壁外侧，观察杯壁温度变化。杯壁和杯中水的温度可能不同。积木不入水。',
 '在照片上圈出水面，记下拍摄时间。水位变化和温度变化分别需要什么证据？'],
 ['air','环境','气压传感器','floors','回到同一层，气压还能回到原值吗？',
 '先检查手机是否支持气压读数。在楼层平台停稳后再拍照，不边走边看屏幕。只拍参照物，避开门牌和人脸。',
 '计划记录气压随时间的变化。已有气压计的手机可试用 ForAI 拍照水印。没有读数时，先跳过数值比较。',
 '把出发、到达、返回三次的楼层、时间和气压并排写下。两次在起点的差异有多大？']
];
export function buildBlocks(page){
 const choices=blocks.map(([id,name,sensor],i)=>`<label><input type="radio" name="block" value="${id}" ${i===0?'checked':''}><span>${name}</span></label>`).join('');
 const lessons=blocks.map(([id,name,sensor,slug,title,now,future,record])=>`<section class="blocklesson" data-kind="${id}">
 <div><small>${name}积木 · ${sensor}构想</small><h2>${title}</h2><p>${now}</p><a class="button" href="/lab/${slug}/">用现有器材做实验 →</a></div>
 <div><h3>积木能补充什么？</h3><p>${future}</p><h3>留给下一组的证据</h3><p>${record}</p>${cameraLinks(slug)}</div></section>`).join('');
 page('blocks/','AI⁴ Science 个人科学积木',`<section class="fieldguide blockguide"><p class="breadcrumbs"><a href="/lab/">场景实验</a> / <a href="/atlas/">图解课堂</a> / 第二辑</p>
 <h1>AI⁴ Science 个人科学积木</h1><p>先用相机拍下变化，再想一想，照片里还缺哪个读数？</p>
 <p class="meta">外观概念图 · 尚无样机。下面五堂课可用现有器材探索。</p>
 <fieldset><legend>点选一块积木，看看今天能做什么</legend><div class="blockchoices"><img src="/plates/blocks.webp" width="1500" height="410" alt="五块积木的外观构想，从左至右依次为黄色光、蓝色声、橙色动、红色热、绿色环境" fetchpriority="high">${choices}</div>${lessons}</fieldset>
 <p class="meta">ChatGPT 生成的外观概念图 · <a href="/rights/">教学许可</a>。五块积木尚未制成样机，接口和尺寸未定，未实现与 ForAI 相机自动同步。课堂草稿待复核与实测。</p>
 <p><a href="/atlas/#blocks">第一课备课说明与光敏接线图 →</a></p></section>`);
}
