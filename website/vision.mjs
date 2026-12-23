const tests = [
  ['circles','旁边的圆有多大，会改变你对中心圆的判断吗？','把右边的蓝圆调到和左边一样大。','比较的是蓝圆的直径。A 轮左侧围着大圆，右侧围着小圆。B 轮去掉周围的圆。','周围圆的大小和间隙都可能影响判断。两组有差异，也不能单独归给某一个因素。','艾宾浩斯错觉','Ebbinghaus_illusion','ebbinghaus-illusion'],
  ['rails','两根横线放到铁轨上，哪根显得长？','调节下方蓝线，让它看起来和上方一样长。','A 轮增加向远方收拢的灰线，B 轮只剩两条横线。只比较蓝线的端点。','画面中的透视线索和邻近线条的距离一起变了。这里测到的是平面图上的判断偏差。','庞佐错觉','Ponzo_illusion','ponzo-illusion'],
  ['fins','换个箭头，线段看起来会变长吗？','调节下面的蓝线，只对齐两条主线的长度。','A 轮上下两条线的灰色箭翼朝向相反，B 轮隐藏箭翼。灰色斜线不计入主线长度。','若按整幅图的外缘匹配，就把箭翼算进去了。先确认大家用同一条规则，再比较结果。','缪勒–莱尔错觉','M%C3%BCller-Lyer_illusion'],
  ['upright','一横一竖，怎样才算一样长？','调右侧蓝线，使它看起来和左边等长。','A 轮左横右竖，B 轮两条都横放。固定手机方向，别在中途转屏。','这两个线段彼此分开。屏幕边框、观察距离和横竖方向都可能影响判断，不能套用相交图形的具体偏差。','垂直水平错觉','Vertical%E2%80%93horizontal_illusion','vertical-horizontal-illusion']
];
export const vision=tests.map(([id,title,note,rule,limit,label,wiki,slug])=>({
  id,title,note,tags:['party','phone'],people:'1–6 人',time:4,kit:'一部手机，无需摄像头、麦克风或登录。',
  steps:[rule,'一人一组，手机保持同一距离。拖滑块调整，凭第一眼判断，别用手指比长度。每轮点“确认”，四轮结束一起揭晓。','看完结果再换人，没轮到的人先别看答案。每人记录四行，每相邻两轮配成一对，使用同一参照尺寸和滑块起点。'],
  columns:['代号','轮次','条件','参照值','调整值','偏差 %'],rows:24,
  readout:'偏差 =（调整值 ÷ 参照值 − 1）× 100%。例如参照 80、调整 84，偏差为 +5%，表示你把可调的那一个调得更大。长度用图内单位。分别平均 A 和 B 的有符号偏差，再用 A 减 B，单位是百分点。',
  limit:limit+' 四次试验很少，起始位置和练习也会影响结果。允许看不出差异，不能据此判断视力。',
  next:'交换先后顺序再试一组。两次 A 减 B 的符号相同吗？',ref:id,source:[label,wiki],extra:slug&&`https://www.illusionsindex.org/i/${slug}`,tool:'vision'
}));
export function matching(id) {
  return `<section class="play match" data-match="${id}" hidden><p data-round></p>
    <svg viewBox="0 0 360 194" width="100%" role="img" aria-label="对比两处蓝色图形的大小"></svg>
    <label>小 <input type="range" min="55" max="145" step="1" aria-label="调整蓝色图形大小"> 大</label>
    <button type="button" class="hit" data-confirm>确认</button><button type="button" data-restart>重做本组</button>
    <output aria-live="polite"></output><p class="meta">四轮完成后会把结果填入下方空行。刷新前请复制记录。</p></section><script defer src="/match.js"></script><noscript>互动图需要启用 JavaScript。</noscript>`;
}
