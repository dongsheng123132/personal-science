// AI⁴ Science 教学插画与图注的使用范围见 NOTICE.md。
export const pictures={
 speed:['蓝色玩具车与地面上的计时标线','让两个人各选一次过线帧。如果一个人盯车头，另一个人盯前轮，起点会差几帧？'],
 cup:['一只金属杯、清水和敲杯用的竹筷','只听敲杯声，你猜杯里有多少克水？先写下猜测，再用总质量减去空杯质量核对。'],
 grazing:['侧光掠过纸张的折痕和铅笔线','把光从纸的另一边照过来。哪条线的亮边和暗边会交换位置？'],
 swingsensor:['棉线悬挂的橡皮与背景参照线','从橡皮向右经过中线的那一刻开始计时。它下一次经过中线时，已经摆完一个来回了吗？'],
 curtain:['窗帘旁的光敏电阻特写','照片看起来差不多亮，桌上的光也没变吗？图里只看元件，接线请看下方电路图。'],
 bounciness:['红色橡胶球和靠墙竖放的标尺','先指一指球底。落下前量球顶，反弹后量球底，会把反弹能力看高还是看低？'],
 spin:['带有醒目标记的蓝色转盘','第一次过线就开始计时。等到第五次过线，转盘一共转了几圈？'],
 damping:['金属杯放在蓝色布垫上','哪一刻可以算余音结束？两个人先各自标一个点，再互相对照。'],
 duet:['两个按钮和准备按下的指尖','交换按钮再比一轮。先按下的总是同一个人，还是同一个按钮？'],
 floors:['从楼梯间向上望去，楼层层层叠起','回到出发的楼层，气压还和刚才一样吗？在平台上停稳再读数。']
};
export function picture(id,small=false){
 const entry=pictures[id];
 if(!entry)return '';
 const [alt,question]=entry;
 const img=`<img class="scienceart" src="/plates/${id}.webp" width="1200" height="800" alt="${alt}，AI 教学插画" ${small?'loading="lazy"':'fetchpriority="high"'} decoding="async">`;
 if(small)return img;
 const source=['cup','curtain'].includes(id)?'Google':'ChatGPT';
 return `<figure class="artlesson">${img}<figcaption><small>${source} 生成插画 · 非实拍　<a href="/rights/">教学许可</a></small><p>${question}</p></figcaption></figure>`;
}
