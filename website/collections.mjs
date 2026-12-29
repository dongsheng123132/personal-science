// 长尾场景合集页矩阵（/best/ 与 /en/best/）：
// 借鉴 spacesformuse.com 的 /best/* 程序化聚合页与多语种 hreflang 结构，
// 为高搜索意图场景提供直接答案、对比表、FAQ 与结构化 JSON-LD（ItemList + FAQPage + BreadcrumbList）。

export const COLLECTIONS = [
  {
    slug: 'zero-cost-experiments',
    zh: {
      title: '零成本在家科学实验清单（不用花钱）',
      short: '零成本实验',
      desc: '精选 6 个几乎零花费的居家科学实验：只用手机、米尺、杆子、植物或厨房常见物品，测出重力加速度、声速与地球半径。',
      answer: '不用买专业器材也能做真实验：下面 6 个方案起步预算均为 ¥0（利用已有手机、尺子或家用材料），耗时从 20 分钟到数天不等，均提供可量化的验收标准。',
      faqs: [
        ['完全不花钱能测出哪些真实物理量？', '仅用手机慢动作、录音和尺子，就能测出重力加速度 g（约 9.8 m/s²）、空气声速（约 340 m/s），与另一纬度合作还能测出地球半径。'],
        ['零成本实验的误差通常有多大？', '做好对照与多次重复后，拍手测声速和慢动作测 g 的误差通常可以控制在 5%–15% 以内，足够验证核心物理规律。'],
        ['第一次玩应该先挑哪一个？', '建议先做「拍手测声速」（20 分钟）或「手机慢动作测 g」（30 分钟），材料家家都有，失败也能立刻复盘。'],
      ],
    },
    en: {
      title: 'Zero-Cost Science Experiments You Can Do at Home',
      short: 'Zero-Cost Experiments',
      desc: '6 free home science experiments using only a smartphone, ruler, sunlight, or everyday household items — measure gravity, speed of sound, and Earth’s radius.',
      answer: 'You can measure real physical constants with ¥0 / $0 new hardware: these 6 plans rely on a smartphone, ruler, or household items and take 20 minutes to a few days.',
      faqs: [
        ['What real constants can I measure for free at home?', 'With a phone and a ruler, you can measure gravitational acceleration g (~9.8 m/s²), the speed of sound (~340 m/s), and even Earth’s radius via shadow angles.'],
        ['Which zero-cost experiment is best for beginners?', 'Start with Clapping Speed of Sound (20 min) or Smartphone Slow-Mo Gravity (30 min); both require zero purchases and give an immediate numerical result.'],
      ],
    },
    slugs: [
      'sound-speed',
      'falling-g',
      'galileo-inclined-plane',
      'eratosthenes',
      'seed-germination',
      'plant-phototropism',
    ],
  },
  {
    slug: 'smartphone-physics-experiments',
    zh: {
      title: '只用手机就能做的物理实验（240fps 慢动作与声学）',
      short: '手机物理实验',
      desc: '把手机变成随身实验室：利用 240fps 慢动作录像、麦克风波形、屏幕偏振与显微镜贴拍，在家完成 6 个经典定量物理测量。',
      answer: '现代智能手机自带高速相机、麦克风和偏振屏幕：这 6 个实验直接用手机采集原始视频或音频，再结合逐帧计时或 AI 辅助分析得出定量结果。',
      faqs: [
        ['手机慢动作测物理量需要额外 App 吗？', '不需要付费 App。系统自带 120fps/240fps 录像即可，导出视频后可用本站「相机逐帧计时」或免费脚本逐帧读数。'],
        ['手机实验最常见的误差来源是什么？', '主要是镜头视差、未标定比例尺、以及录制帧率波动。每页实验都写明了固定机位和标尺校准方法。'],
        ['没有高帧率手机能做吗？', '可以。声速、偏振和热平衡不依赖 240fps；伽利略斜面只要调缓坡度，普通 60fps 也能清晰分辨。'],
      ],
    },
    en: {
      title: 'Smartphone Physics Experiments at Home (Slow-Mo & Audio)',
      short: 'Smartphone Physics',
      desc: 'Turn your phone into a pocket physics lab: 6 quantitative experiments using 240fps video, microphone echoes, polarized screens, and phone microscopy.',
      answer: 'A standard smartphone already carries a high-speed camera, microphone, and polarized display. These 6 experiments capture raw phone data for quantitative analysis.',
      faqs: [
        ['Do I need paid apps for smartphone physics experiments?', 'No. Built-in 120fps/240fps video and voice recording are enough, and you can inspect frames with free tools or the site’s frame-timing workbench.'],
        ['What causes the biggest measurement errors with a phone?', 'Parallax from tilting the camera, missing scale references, and variable frame rates. Each plan documents how to lock the camera and calibrate scale.'],
      ],
    },
    slugs: [
      'falling-g',
      'galileo-inclined-plane',
      'sound-speed',
      'polarization-tape',
      'brownian-motion',
      'foucault-pendulum',
    ],
  },
  {
    slug: 'under-30-minutes',
    zh: {
      title: '30 分钟内能做完的快速科学实验',
      short: '30 分钟速成',
      desc: '适合下班后或课堂一节课完成的 8 个短平快实验：20–30 分钟测光速、声速、电池内阻、彩虹分光与塑料应力偏振。',
      answer: '时间紧也能动手做真测量：这 8 个实验全部可在 20–30 分钟内完成一轮完整采集与计算，适合作为个人科学的第一站或课堂演示。',
      faqs: [
        ['30 分钟真的够做完并算出结果吗？', '够。拍手测声速、电池内阻、胶带偏振和微波炉测光速都只需 20–30 分钟即可拿到原始读数并完成验算。'],
        ['适合带孩子或课堂一起做的是哪几个？', '推荐「牛顿棱镜分光」「偏振：胶带与屏幕」「拍手测声速」「盲测可乐」，安全门槛低、现象直观。'],
      ],
    },
    en: {
      title: 'Quick Science Experiments Under 30 Minutes',
      short: 'Under 30 Minutes',
      desc: '8 fast quantitative experiments you can finish in 20–30 minutes: measure speed of light, speed of sound, battery internal resistance, prisms, and polarization.',
      answer: 'All 8 plans below complete data collection and calculation within 20–30 minutes, making them ideal for an evening test or a single class period.',
      faqs: [
        ['Can I really get a numerical result in 30 minutes?', 'Yes. Speed of sound, microwave speed of light, battery internal resistance, and blind cola testing all yield verifiable numbers within half an hour.'],
      ],
    },
    slugs: [
      'sound-speed',
      'battery-internal-resistance',
      'polarization-tape',
      'blind-cola',
      'falling-g',
      'microwave-speed-of-light',
      'newton-prism',
      'oersted-magnetism',
    ],
  },
  {
    slug: 'kitchen-science-experiments',
    zh: {
      title: '厨房里的科学实验（微波炉、冰箱与日用品）',
      short: '厨房实验室',
      desc: '利用厨房现成的微波炉、冰箱、巧克力、饮料和水，完成测光速、牛顿冷却曲线、水质 TDS 对比与双盲统计检验。',
      answer: '厨房是家里最现成的热学、光学与对照实验室：下面 6 个实验直接用微波炉、冰箱、饮用水和日常食材完成定量测量。',
      faqs: [
        ['用微波炉和巧克力测光速安全吗？', '安全，但必须注意不要长时间空转微波炉、加热以巧克力刚出现熔点即可停止（通常十几秒），避免焦糊烫伤。'],
        ['TDS 笔读数低就说明水可以直接喝吗？', '不能。TDS 笔只测溶解性总固体电导率，无法检测细菌、病毒或部分重金属，实验页专门强调了这一边界。'],
      ],
    },
    en: {
      title: 'Kitchen Science Experiments with Everyday Appliances',
      short: 'Kitchen Lab',
      desc: 'Turn your kitchen into a lab: measure the speed of light with chocolate and a microwave, plot Newton’s cooling curve in a fridge, and run double-blind tests.',
      answer: 'Your kitchen already has heat sources, cold chambers, and everyday consumables. These 6 experiments turn them into quantitative physics and statistics tests.',
      faqs: [
        ['Is measuring the speed of light in a microwave safe?', 'Yes, as long as you heat the chocolate briefly (until melt spots just appear) and never run an empty microwave.'],
      ],
    },
    slugs: [
      'microwave-speed-of-light',
      'fridge-thermal',
      'blind-cola',
      'tds-water',
      'pasteur-swan-neck',
      'seed-germination',
    ],
  },
  {
    slug: 'optics-and-laser-experiments',
    zh: {
      title: '在家做的光学与波动实验（棱镜、双缝与偏振）',
      short: '光学与波动',
      desc: '涵盖白光分光、杨氏双缝干涉、塑料应力偏振、微波炉驻波测光速与简易迈克尔逊干涉仪，附明确激光安全边界。',
      answer: '这 5 个实验带你亲眼看到光的色散、干涉、偏振与驻波波长；涉及激光笔的方案均标注风险等级，请务必优先使用低功率 Class 2 激光并严禁直视光束。',
      faqs: [
        ['家里做光学实验最安全的是哪几个？', '「牛顿棱镜分光」（用白光 LED）、「胶带与屏幕偏振」和「微波炉测光速」无需激光，适合零门槛上手。'],
        ['做双缝或干涉实验该选什么激光笔？', '只选标称 Class 2（≤1 mW）的红光教鞭笔，严禁使用大功率绿/蓝光笔，避免镜面反射入眼。'],
      ],
    },
    en: {
      title: 'Home Optics, Laser & Wave Experiments',
      short: 'Optics & Waves',
      desc: 'Explore dispersion, double-slit interference, stress polarization, microwave standing waves, and tabletop interferometry with clear laser safety boundaries.',
      answer: 'These 5 plans let you observe dispersion, interference, polarization, and standing waves at home. Laser-based plans include explicit safety gates and risk levels.',
      faqs: [
        ['Which optics experiments need no laser at all?', 'Newton’s Prism (with a white LED), Tape Polarization, and Microwave Speed of Light require zero lasers and are beginner-friendly.'],
      ],
    },
    slugs: [
      'newton-prism',
      'polarization-tape',
      'microwave-speed-of-light',
      'young-double-slit',
      'simplified-michelson-morley-experiment',
    ],
  },
  {
    slug: 'electronics-and-magnetism',
    zh: {
      title: '入门电子与电磁学实验（万用表、LED 与传感器）',
      short: '电子与电磁',
      desc: '一块入门万用表和几元钱元器件就能验证欧姆定律、测电池内阻、估普朗克常数、重现奥斯特与法拉第电磁感应和霍尔效应。',
      answer: '预算 ¥10–80 即可搭建桌面电磁实验室：这 6 个实验全部使用低压干电池（1.5V–4.5V），安全可控，覆盖从经典电磁学到量子阈值电压的完整测量。',
      faqs: [
        ['电子实验需要买很贵的万用表吗？', '不需要。¥30–60 的入门数字万用表（带 DC mV/V/mA 和电阻档）即可覆盖全部 6 个实验。'],
        ['LED 真的能估出普朗克常数吗？', '可以。用不同波长（红/黄/绿/蓝等）LED 测起亮阈值电压，按 eV ≈ hc/λ 线性拟合即可估出普朗克常数量级。'],
      ],
    },
    en: {
      title: 'DIY Electronics & Magnetism Experiments at Home',
      short: 'Electronics & Magnetism',
      desc: 'Use a basic multimeter and low-voltage batteries to verify Ohm’s law, measure internal resistance, estimate Planck’s constant with LEDs, and test Hall & Faraday effects.',
      answer: 'For ¥10–80 in low-voltage parts (1.5V–4.5V batteries), these 6 plans cover Ohm’s law, electromagnetism, Hall sensors, and Planck’s constant estimation.',
      faqs: [
        ['Do I need an expensive multimeter?', 'No. An entry-level digital multimeter with DC voltage, current, and resistance ranges handles all 6 plans.'],
      ],
    },
    slugs: [
      'battery-internal-resistance',
      'oersted-magnetism',
      'faraday-induction',
      'ohm-s-law',
      'hall-effect',
      'led-planck',
    ],
  },
  {
    slug: 'classic-physics-replications',
    zh: {
      title: '周末在家重做经典物理学史实验（从伽利略到云室）',
      short: '经典物理重做',
      desc: '亲手复刻人类科学史上最著名的 8 个里程碑实验：伽利略斜面、托里拆利水柱、焦耳热功当量、傅科摆、布朗运动、威尔逊云室与卡文迪许扭秤。',
      answer: '不用进大学实验室，一个下午到一个周末就能用现代日常工具重演物理学史经典测量。高难度方案标注了详细风险与锁定状态，动手前请先核对评审页。',
      faqs: [
        ['经典复刻实验里最容易一次成功的是哪几个？', '「伽利略斜面」「影子测地球半径」和「托里拆利水柱气压计」物理机制直观、可重复性高，最适合作为第一批经典复刻。'],
        ['为什么部分经典实验显示「步骤已锁定」或「待复核」？', '凡是 AI 复核发现物理公式或安全细节存在「必须拦」问题的页面，都会自动锁定步骤并公开到待修清单，修完复核后才解锁。'],
      ],
    },
    en: {
      title: 'Classic Physics Experiments You Can Replicate at Home',
      short: 'Classic Replications',
      desc: 'Replicate 8 landmark experiments from physics history at home: Galileo’s ramp, Torricelli barometer, Joule’s equivalent, Foucault pendulum, Brownian motion, cloud chamber, and Cavendish balance.',
      answer: 'From an afternoon to a weekend, these 8 plans recreate landmark measurements from science history with modern everyday tools and explicit safety checks.',
      faqs: [
        ['Which classic replication has the highest first-try success rate?', 'Galileo’s Inclined Plane and Eratosthenes’ Shadow Measurement are the most reliable starting points before tackling cloud chambers or torsion balances.'],
      ],
    },
    slugs: [
      'galileo-inclined-plane',
      'eratosthenes',
      'torricelli-water-barometer',
      'joule-equivalent',
      'foucault-pendulum',
      'brownian-motion',
      'wilson-cloud-chamber',
      'cavendish-torsion-balance-measuring-g-at-home',
    ],
  },
  {
    slug: 'biology-and-plants',
    zh: {
      title: '居家植物、微生物与对照实验（适合亲子与长期观察）',
      short: '生物与植物',
      desc: '从种子发芽对照、植物向光性延时摄影，到巴斯德鹅颈瓶、孟德尔豌豆统计与双盲味觉实验，学习如何做严谨的对照组。',
      answer: '这 5 个实验重点训练「控制变量 + 对照组 + 统计检验」的科研思维，几乎不需要电子仪器，非常适合连续数天的家庭观察与记录。',
      faqs: [
        ['生物观察实验怎么避免做成“纯看热闹”？', '关键是提前设好对照组并每天记录可量化指标（如发芽率、弯曲角度、统计 p 值），每页都给出了明确的验收标准。'],
      ],
    },
    en: {
      title: 'Home Biology, Plant & Controlled Experiments',
      short: 'Biology & Plants',
      desc: 'Practice controlled experimental design at home with seed germination, plant phototropism time-lapse, Pasteur’s flask, Mendel’s ratios, and double-blind testing.',
      answer: 'These 5 plans focus on control groups, time-lapse tracking, and statistical significance using minimal equipment.',
      faqs: [
        ['How do I make a home plant experiment truly quantitative?', 'Always keep an identical control group and record daily numbers (germination count, stem bend angle, or blind-test p-values) rather than impressions.'],
      ],
    },
    slugs: [
      'seed-germination',
      'plant-phototropism',
      'pasteur-swan-neck',
      'mendel-s-pea-experiment',
      'blind-cola',
    ],
  },
];

export function buildCollections({ page, plans, esc, originZh, originEn, updated }) {
  const bySlug = new Map(plans.map(p => [p.slug, p]));
  const itemsFor = col => col.slugs.map(s => bySlug.get(s)).filter(Boolean);

  const renderIndex = (lang) => {
    const en = lang === 'en';
    const base = en ? 'en/best/' : 'best/';
    const origin = en ? originEn : originZh;
    const title = en ? 'Curated Science Experiment Guides by Goal' : '按场景找实验 · 精选合集';
    const desc = en
      ? 'Browse home science experiments grouped by budget, time, smartphone tools, kitchen gear, optics, electronics, classic physics, and biology.'
      : '按预算、耗时、手机工具、厨房器材、光学、电子电磁与经典物理分类的居家科学实验合集，每页附对比表与常见问题解答。';
    const cards = COLLECTIONS.map(col => {
      const meta = en ? col.en : col.zh;
      const list = itemsFor(col);
      return `<a class="card best-card" href="/${base}${col.slug}/">
        <div class="meta">${en ? 'GUIDE' : '场景合集'} <span>${list.length} ${en ? 'plans' : '个实验'}</span></div>
        <h3>${esc(meta.short)}</h3>
        <p>${esc(meta.desc)}</p>
        <strong>${en ? 'Explore guide →' : '查看合集与对比表 →'}</strong>
      </a>`;
    }).join('');

    const itemListLd = {
      '@type': 'ItemList',
      name: title,
      numberOfItems: COLLECTIONS.length,
      itemListElement: COLLECTIONS.map((col, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: (en ? col.en : col.zh).title,
        url: `${origin}/${base}${col.slug}/`,
      })),
    };
    const breadcrumbLd = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: en ? 'Home' : '首页', item: `${origin}/${en ? 'en/' : ''}` },
        { '@type': 'ListItem', position: 2, name: en ? 'Guides' : '场景合集', item: `${origin}/${base}` },
      ],
    };

    const body = `<div class="breadcrumbs"><a href="/${en ? 'en/' : ''}">← ${en ? 'Home' : '发现实验'}</a></div>
      <div class="eyebrow">${en ? 'CURATED GUIDES' : 'SCENE GUIDES'}</div>
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(desc)}</p>
      <div class="grid best-grid">${cards}</div>`;

    page(base, title, body, lang, {
      description: desc,
      alternates: { zh: `${originZh}/best/`, en: `${originEn}/en/best/` },
      extraLd: [itemListLd, breadcrumbLd],
    });
  };

  const renderDetail = (col, lang) => {
    const en = lang === 'en';
    const meta = en ? col.en : col.zh;
    const base = en ? 'en/best/' : 'best/';
    const url = `${base}${col.slug}/`;
    const origin = en ? originEn : originZh;
    const list = itemsFor(col);

    const rows = list.map(e => `<tr>
      <td><a href="/experiments/${esc(e.slug)}/"><b>${esc(e.title)}</b></a></td>
      <td>${esc(e.time)}</td>
      <td>${esc(e.cost)}</td>
      <td class="meta">${esc(e.status)}</td>
    </tr>`).join('');

    const cards = list.map(e => `<a class="card" href="/experiments/${esc(e.slug)}/">
      <div class="meta">${esc(e.time)} <span>${esc(e.cost)}</span></div>
      <h3>${esc(e.title)}</h3>
      <p>${esc(e.why || e.intro)}</p>
      <div class="param-pills"><span>${esc(e.status)}</span></div>
      <strong>${en ? 'Read experiment plan →' : '看完整实验方案 →'}</strong>
    </a>`).join('');

    const faqHtml = meta.faqs.map(([q, a]) => `<details class="faq-item" open>
      <summary>${esc(q)}</summary>
      <p>${esc(a)}</p>
    </details>`).join('');

    const related = COLLECTIONS.filter(c => c.slug !== col.slug).map(c => {
      const m = en ? c.en : c.zh;
      return `<a class="best-chip" href="/${base}${c.slug}/">${esc(m.short)}</a>`;
    }).join('');

    const collectionLd = {
      '@type': 'CollectionPage',
      '@id': `${origin}/${url}#collection`,
      url: `${origin}/${url}`,
      name: meta.title,
      description: meta.desc,
      inLanguage: en ? 'en' : 'zh-CN',
      dateModified: updated,
      numberOfItems: list.length,
    };
    const itemListLd = {
      '@type': 'ItemList',
      name: meta.title,
      numberOfItems: list.length,
      itemListElement: list.map((e, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: e.title,
        url: `${originZh}/experiments/${e.slug}/`,
      })),
    };
    const faqLd = {
      '@type': 'FAQPage',
      mainEntity: meta.faqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    };
    const breadcrumbLd = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: en ? 'Home' : '首页', item: `${origin}/${en ? 'en/' : ''}` },
        { '@type': 'ListItem', position: 2, name: en ? 'Guides' : '场景合集', item: `${origin}/${base}` },
        { '@type': 'ListItem', position: 3, name: meta.short, item: `${origin}/${url}` },
      ],
    };

    const body = `<div class="breadcrumbs"><a href="/${en ? 'en/' : ''}">${en ? 'Home' : '首页'}</a> / <a href="/${base}">${en ? 'Guides' : '场景合集'}</a> / <span>${esc(meta.short)}</span></div>
      <div class="eyebrow">${en ? 'CURATED GUIDE' : '场景合集'} · ${list.length} ${en ? 'EXPERIMENTS' : '个实验'}</div>
      <h1>${esc(meta.title)}</h1>
      <div class="geo-summary"><p>${esc(meta.answer)}</p></div>
      ${en ? '<div class="notice">Experiment detail pages linked below are currently in Chinese; English translations are welcome via PR.</div>' : ''}
      <h2>${en ? 'Quick Comparison' : '一表速查：耗时、预算与复核状态'}</h2>
      <div class="tablewrap"><table class="pooltable compare-table">
        <thead><tr><th>${en ? 'Experiment' : '实验'}</th><th>${en ? 'Time' : '耗时'}</th><th>${en ? 'Budget' : '预算'}</th><th>${en ? 'Status' : '复核状态'}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <h2>${en ? 'Included Experiments' : '本合集收录方案'}</h2>
      <div class="grid">${cards}</div>
      <h2>${en ? 'Frequently Asked Questions' : '常见问题（FAQ）'}</h2>
      <div class="faq-list">${faqHtml}</div>
      <section class="related-strip">
        <h2>${en ? 'More Guides' : '继续逛其他场景合集'}</h2>
        <div class="best-chips">${related}</div>
      </section>`;

    page(url, meta.title, body, lang, {
      description: meta.desc,
      alternates: { zh: `${originZh}/best/${col.slug}/`, en: `${originEn}/en/best/${col.slug}/` },
      extraLd: [collectionLd, itemListLd, faqLd, breadcrumbLd],
    });
  };

  renderIndex('zh');
  renderIndex('en');
  for (const col of COLLECTIONS) {
    renderDetail(col, 'zh');
    renderDetail(col, 'en');
  }

  return COLLECTIONS.map(c => ({
    slug: c.slug,
    zhTitle: c.zh.title,
    zhShort: c.zh.short,
    zhDesc: c.zh.desc,
    enTitle: c.en.title,
    enShort: c.en.short,
    count: itemsFor(c).length,
    zhUrl: `${originZh}/best/${c.slug}/`,
    enUrl: `${originEn}/en/best/${c.slug}/`,
  }));
}
