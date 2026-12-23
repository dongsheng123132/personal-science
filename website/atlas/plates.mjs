// AI⁴ Science 教学图解 · 限定教学许可，见本目录 NOTICE.md。历史照片不在此许可内。
const ink='#12365c',blue='#1b60c8',tint='#d4e6ff',paper='#fff',mid='#7096bf';
const path=(d,c=blue,w=2,f='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,r,c=blue,edge=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="2"/>`;
const label=(x,y,t,c=ink,n=15)=>`<text x="${x}" y="${y}" font-size="${n}" fill="${c}" text-anchor="middle" font-weight="600">${t}</text>`;
const unit=(x,y,d)=>`<g transform="translate(${x} ${y})">${d}</g>`;
const dash=d=>path(d,mid,1.5,'none','5 5');
const car=path('M-64 -11L-58 -29H-45L-35 -46H-13L1 -29L14 -26L19 -11Z',ink,2,blue)+path('M-38 -29L-31 -40H-17L-7 -29Z',paper,1,paper)+[-48,0].map(x=>dot(x,-10,10,ink)+dot(x,-10,4,paper)).join('');
const cup=h=>path('M-32 -70L-26 0H26L32 -70Z',ink,2,paper)+path(`M-23 -4L-26 -${h}H26L23 -4Z`,blue,1,tint)+path('M-61 -66L-33 -48M-40 -48h-10m16 8l-7 7',blue,3);
const phone=back=>path('M-49 -16Q-49 -22 -43 -22H43Q49 -22 49 -16V16Q49 22 43 22H-43Q-49 22 -49 16Z',ink,2,back?tint:paper)+dot(back?-38:38,0,4)+label(0,5,back?'背面':'正面',ink,14)+path('M-37 22H37',blue,5);
const wave=(k)=>path(Array.from({length:115},(_,i)=>`${i?'L':'M'}${i} ${Math.round(29*Math.exp(-i/k)*Math.sin(i*0.68))}`).join(' '),blue,1.7);
const sw=(x,y,name,pin)=>unit(x,y,path('M-112 0H-26M26 0H112',ink)+path('M-26 0L18 -18',blue,3)+dot(-26,0,3)+dot(26,0,3)+label(-110,-11,pin)+label(110,-11,'GND')+label(0,21,name,blue,13));
const paperLight=(flip)=>path('M-65 4H-12L0 16L12 4H65',ink,2)+`<g transform="scale(${flip},1)">${path('M-60 -22L-8 -1M-18 -12L-8 -1L-22 0',blue,3)+path('M-12 4L0 16V4Z',mid,1,mid)}</g>`;
const plates={
 speed:['两帧都认准前轮轴心','两条线取同一侧边缘。手机固定在侧面，让两条线同时入镜。',path('M17 119H343',ink)+dash('M92 31V158M278 31V158')+unit(92,119,car)+unit(278,119,car)+dot(92,109,2)+dot(278,109,2)+label(92,23,'起点帧')+label(278,23,'终点帧')+path('M92 148H278M99 143L92 148L99 153M271 143L278 148L271 153')+label(185,172,'实量 50 厘米')],
 cup:['用同一只杯子标定两档','听完 A、B 再猜未知杯。空杯质量只减一次，敲击点不要换。',[18,49,34].map((h,i)=>unit(71+110*i,120,cup(h)+label(0,31,['A · 少','B · 多','未知量'][i]))).join('')+label(180,26,'固定支撑与敲击点',blue)],
 grazing:['手机不动，换灯的位置','沿折痕的横截面看。换光后亮暗可能翻转，先看两个定位点有没有对齐。',unit(92,93,paperLight(1))+unit(268,93,paperLight(-1))+label(92,44,'左侧照明')+label(268,44,'右侧照明')+dash('M180 28V151')+label(180,149,'同一条折痕 · 截面放大')],
 damping:['从敲击峰读到余音消失','两段用同一时间比例。图中仅示意一种可能，终点要在背景范围内再保持约半秒。',label(91,29,'A · 直接放桌面')+label(269,29,'B · 加布垫')+unit(91,84,`<g transform="scale(.58)">${cup(0)}</g>`)+unit(269,84,`<g transform="scale(.58)">${cup(0)}</g>`)+path('M235 85H303',blue,6)+path('M25 89H155M205 89H335',ink)+dash('M30 134H154M209 134H333')+unit(33,134,wave(54))+unit(212,134,wave(26))],
 spin:['过线五次，刚好四圈','用固定参照线找时间。第三次过线既是前两圈终点，也是后两圈起点。',dot(64,84,42,paper,mid)+dot(64,84,3,ink)+dot(64,49,5)+path('M64 17V38M83 62Q101 80 87 97M86 87L87 97L97 94')+path('M129 86H332',ink)+[0,1,2,3,4].map((n)=>dot(130+n*50,86,5,n===2?ink:blue)+label(130+n*50,114,'t'+n)).join('')+label(180,61,'前两圈')+label(280,61,'后两圈')+label(180,157,'同一标记 · 同一方向',blue)],
 tilt:['原地调头，保持同一条接触边','手机侧立，蓝点标机顶。绕竖直轴转半圈，从同一位置看，正面变背面。蓝色长边始终朝下。调头后不重新设零。',path('M25 109H151M209 109H335',ink,2)+unit(88,84,phone(false))+unit(272,84,phone(true))+path('M118 47Q180 5 242 47L227 46M242 47L234 34')+label(88,136,'A · 顶部向右')+label(272,136,'B · 顶部向左')+label(180,166,'蓝边始终贴桌',blue,14)],
 floors:['再回到一层，检查起点','每次在安全的室内平台停稳后拍。只比较同一设备同一单位的读数，留意通风影响。',path('M30 143V32H119V143Z',ink,2,paper)+[0,1,2,3].map(i=>path(`M43 ${46+23*i}h17m7 0h17m7 0h15`,mid,8)).join('')+path('M23 144H129M159 133V48L151 56M159 48L167 56M288 48V133L280 125M288 133L296 125')+label(224,35,'② 上层')+label(159,161,'① 一层')+label(288,161,'③ 返回')+label(224,94,'气压 hPa',blue)],
 duet:['两只按钮共用一块板','断电接线。两个常开触点分别接地，GPIO 编号按经典 ESP32。只看电气连接，不按图猜针脚位置。',sw(180,63,'按钮 A','GPIO26')+sw(180,135,'按钮 B','GPIO27')],
 bounce:['一次按下，可能多次跳变','上图为原始电平示意，下图为稳定后计数。按钮接 GPIO27 和 GND，接线前断开 USB。',label(53,52,'原始')+label(53,125,'稳定')+path('M92 32H146V66H153V32H159V66H170V32H175V66H332M92 106H225V140H332',blue,3)+dash('M175 71V152M225 90V152')+label(200,169,'稳定至少 20 ms',ink,14)],
 curtain:['只在分压点读数','经典 ESP32，断电接线。光敏电阻接 3V3 一侧，10 kΩ 电阻接地一侧，GPIO34 从中点引出。',path('M34 81H80L85 70L93 92L101 70L109 92L117 70L125 92L130 81H222L227 70L235 92L243 70L251 92L259 70L267 92L272 81H326',ink,2.5)+path('M179 81V132M88 43L98 59L89 54M98 59L99 49M110 43L120 59L111 54M120 59L121 49')+dot(179,81,4)+label(34,66,'3V3')+label(326,66,'GND')+label(105,119,'光敏电阻')+label(248,119,'10 kΩ')+label(179,154,'GPIO34',blue)],
 bounciness:['落下和弹起，都量球底','两帧并排对照。标尺与球尽量在同一平面。按同一地面起算，两次都别把球半径算进去。',path('M25 151H335',ink)+path('M45 23V151',mid,4)+Array.from({length:13},(_,i)=>path(`M45 ${151-i*10}h${i%5?7:14}`,mid)).join('')+dot(111,35,13,tint,blue)+dot(257,82,13,tint,blue)+dash('M45 48H139M45 95H289')+path('M111 54V127L105 119M111 127L117 119M257 140V103L251 111M257 103L263 111')+label(154,37,'h₁')+label(307,91,'h₂')+label(180,173,'地面 · 零点')],
 swingsensor:['认准向右经过最低点的那一帧','摆长从支点量到橡皮中心。只数向右过线，第 1 次到第 11 次相隔十个完整周期。',path('M120 25H240',ink,6)+dash('M180 29L122 118Q180 153 238 118L180 29M180 28V168')+path('M180 28V134',ink)+dot(180,28,4)+dot(180,134,10)+path('M198 145H241L232 140M241 145L232 150',blue,3)+label(243,77,'摆长')+label(98,155,'向右过线')]
};
export const ids=Object.keys(plates);
export function plate(id,mini=false){
 if(!plates[id])return '';
 const [title,note,body]=plates[id];
 const svg=`<svg viewBox="0 0 360 184" ${mini?'aria-hidden="true"':`role="img" aria-label="${title}。${note}"`} stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
 return mini?svg:`<figure class="aplate"><strong>${title}</strong>${svg}<figcaption>${note}</figcaption><small>教学示意 · 非实测　<a href="/rights/">图解限教学使用</a></small></figure>`;
}
