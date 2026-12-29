// 长尾场景合集页矩阵（/best/ 与 /en/best/）：
// 严格遵守安全边界：按实时复核状态自动区分「可参考动手」与「已锁定/高风险（仅原理阅读，禁止照做）」，
// FAQ 与首段摘要绝不将已锁定或高风险实验推荐为安全操作。

export const COLLECTIONS = [
  {
    slug: 'zero-cost-experiments',
    zh: {
      title: '零成本在家科学实验清单（利用已有物品）',
      short: '零成本实验',
      desc: '汇总起步预算 ¥0 的居家科学实验方案，按复核状态明确区分可直接参考动手与已锁定待修项目。',
      faqs: [
        ['完全不花钱能先从哪几个已复核实验开始？', '建议优先看未锁定且经过复核的「伽利略斜面」（利用手机慢动作与斜面滚球）和「种子发芽对照」（同批种子与纸巾），零购置即可做定量对照。'],
        ['为什么列表里有些零成本实验被标为「步骤已锁定」？', '凡是 AI 独立复核发现物理说法或安全细节存在「必须拦」问题的页面，都会自动锁定操作步骤并公开到 /fix/ 待修清单，修完复核前请勿照做。'],
      ],
    },
    en: {
      title: 'Zero-Cost Science Experiments at Home',
      short: 'Zero-Cost Experiments',
      desc: 'Home science plans with ¥0 starting hardware, clearly separating unlocked reviewed plans from locked/under-review plans.',
      faqs: [
        ['Which zero-cost experiments are unlocked and ready to try first?', 'Start with unlocked reviewed plans such as Galileo’s Inclined Plane or Seed Germination Control — both rely on household items and include clear measurement targets.'],
        ['Why are some zero-cost plans marked locked?', 'Any plan flagged with a critical physics or safety issue during review has its steps locked and listed on /fix/ until corrected and re-verified.'],
      ],
    },
    slugs: [
      'galileo-inclined-plane',
      'seed-germination',
      'sound-speed',
      'falling-g',
      'eratosthenes',
      'plant-phototropism',
    ],
  },
  {
    slug: 'smartphone-physics-experiments',
    zh: {
      title: '用手机做定量物理实验（慢动作录像与声学分析）',
      short: '手机物理实验',
      desc: '把手机变成随身数据采集器：汇总用手机慢动作、麦克风与贴拍完成物理测量的实验方案及复核状态。',
      faqs: [
        ['手机慢动作测物理量需要付费 App 吗？', '不需要。用系统自带录像配合本站 /camera/ 逐帧计时工具即可读取时间与位移，优先从「伽利略斜面」开始练手。'],
        ['手机实验最容易出错的地方是什么？', '主要是镜头倾斜导致的视差、缺少标尺校准以及未固定机位。动手前请先核对对应页面的安全说明与复核状态，锁定页请勿照做。'],
      ],
    },
    en: {
      title: 'Smartphone Physics Experiments (Slow-Mo & Timing)',
      short: 'Smartphone Physics',
      desc: 'Quantitative physics plans using a smartphone camera or microphone, separated by review and lock status.',
      faqs: [
        ['Do I need paid apps for smartphone physics experiments?', 'No. Built-in slow-motion video plus the site’s /camera/ frame-timing tool is enough; Galileo’s Inclined Plane is a reliable unlocked starting point.'],
      ],
    },
    slugs: [
      'galileo-inclined-plane',
      'falling-g',
      'sound-speed',
      'polarization-tape',
      'brownian-motion',
      'foucault-pendulum',
    ],
  },
  {
    slug: 'under-30-minutes',
    zh: {
      title: '30 分钟内能做完的短时科学实验清单',
      short: '30 分钟速成',
      desc: '筛选页面标称耗时 20–30 分钟的居家科学实验，自动标明哪些可参考动手、哪些因待修已锁定。',
      faqs: [
        ['30 分钟速成里，现在最推荐先做哪一个？', '建议先做未锁定的「牛顿棱镜分光」（30 分钟，用白光 LED 替代阳光，避免直视强光）；被锁定的页面请先看原理与评审记录，不要直接操作。'],
        ['为什么部分 30 分钟实验暂时不能照做？', '即使操作时间短，只要复核发现器材描述或安全提示存在「必须拦」问题，系统仍会锁定步骤，直到修复并通过复核。'],
      ],
    },
    en: {
      title: 'Quick Science Experiments (20–30 Minutes)',
      short: 'Under 30 Minutes',
      desc: 'Plans listed at 20–30 minutes, clearly separating unlocked plans from locked/under-review plans.',
      faqs: [
        ['Which 30-minute plan is unlocked and ready to try first?', 'Newton’s Prism (30 min, using a white LED rather than direct sunlight) is unlocked and reviewed; locked pages are for reading and review only.'],
      ],
    },
    slugs: [
      'newton-prism',
      'oersted-magnetism',
      'sound-speed',
      'battery-internal-resistance',
      'polarization-tape',
      'falling-g',
      'microwave-speed-of-light',
    ],
  },
  {
    slug: 'kitchen-science-experiments',
    zh: {
      title: '厨房与日常用品科学实验清单（冷却、水质与对照）',
      short: '厨房实验室',
      desc: '利用冰箱、饮用水、种子等日常居家条件做定量测量与对照实验，明确区分已复核可做与已锁定项目。',
      faqs: [
        ['厨房实验里哪些已通过复核且未锁定？', '「温度计 + 秒表量热平衡」（冰箱冷却曲线）、「TDS 水质读数对比」和「种子发芽对照」均未锁定，适合先从这三项开始。'],
        ['TDS 笔读数低能代表水可以直接喝吗？', '不能。TDS 笔只反映溶解性总固体电导率，无法检测微生物或部分有害物，实验页明确区分了仪表读数与饮用安全。'],
      ],
    },
    en: {
      title: 'Kitchen & Household Science Experiments',
      short: 'Kitchen Lab',
      desc: 'Quantitative cooling, water-conductivity, and germination experiments using household items, with clear lock and safety gates.',
      faqs: [
        ['Which household experiments are unlocked and reviewed?', 'Fridge Thermal Cooling, TDS Water Comparison, and Seed Germination Control are unlocked and reviewed; locked items are listed separately for reference only.'],
      ],
    },
    slugs: [
      'fridge-thermal',
      'tds-water',
      'seed-germination',
      'microwave-speed-of-light',
      'blind-cola',
      'pasteur-swan-neck',
    ],
  },
  {
    slug: 'optics-and-laser-experiments',
    zh: {
      title: '在家做的光学与波动实验（棱镜、偏振与干涉）',
      short: '光学与波动',
      desc: '汇总色散、偏振、双缝干涉与简易干涉仪等光学实验方案，附风险等级与激光安全红线。',
      faqs: [
        ['光学实验里最安全、未锁定的是哪一个？', '「牛顿棱镜分光」未锁定且无需激光，配合白光 LED 即可在白纸上观察连续光谱，注意不要直视强光源。'],
        ['涉及激光笔的方案为什么多为高风险或已锁定？', '激光直射或镜面反射存在伤眼风险，且市售绿/蓝光笔可能虚标功率或漏红外。相关页面在安全条款补全前保持锁定或高风险提示，请勿盲目照做。'],
      ],
    },
    en: {
      title: 'Home Optics, Dispersion & Wave Experiments',
      short: 'Optics & Waves',
      desc: 'Optics and wave plans covering prisms, polarization, and interference, with strict laser safety and lock separation.',
      faqs: [
        ['Which optics experiment is unlocked and requires no laser?', 'Newton’s Prism (with a white LED) is unlocked and needs no laser; laser and high-risk plans are separated and must not be followed while locked.'],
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
      title: '入门电子与电磁学实验（干电池、万用表与磁场）',
      short: '电子与电磁',
      desc: '用低压干电池与入门万用表探索奥斯特电磁效应、欧姆定律、霍尔效应、法拉第感应与电池内阻，含实时复核状态。',
      faqs: [
        ['电子电磁实验需要什么基础仪器？', '一块带 DC 电压/电流/电阻档的入门数字万用表和 1.5V 干电池即可覆盖多数低压电路测量。'],
        ['动手前需要注意什么？', '优先查看未锁定且非高风险的页面（如「奥斯特实验」「欧姆定律」）；被锁定的页面（如存在量程或限流电路问题的待修项）请勿直接接线，先看 /fix/ 里的评审说明。'],
      ],
    },
    en: {
      title: 'DIY Low-Voltage Electronics & Magnetism Experiments',
      short: 'Electronics & Magnetism',
      desc: 'Low-voltage battery and multimeter experiments covering Oersted, Ohm’s law, Hall effect, Faraday induction, and LED thresholds, separated by lock status.',
      faqs: [
        ['What basic gear is needed for these electronics experiments?', 'An entry-level digital multimeter and 1.5V dry cells cover most low-voltage measurements. Always check lock and review status before wiring.'],
      ],
    },
    slugs: [
      'oersted-magnetism',
      'ohm-s-law',
      'hall-effect',
      'battery-internal-resistance',
      'faraday-induction',
      'led-planck',
    ],
  },
  {
    slug: 'classic-physics-replications',
    zh: {
      title: '物理学史经典实验重做清单（从伽利略到扭秤）',
      short: '经典物理重做',
      desc: '盘点伽利略斜面、埃拉托色尼、托里拆利、焦耳、傅科摆、布朗运动、威尔逊云室与卡文迪许扭秤的居家方案与安全复核状态。',
      faqs: [
        ['经典复刻里最适合入门、已复核未锁定的是哪一个？', '「伽利略斜面」已通过复核且未锁定，仅需木板、小球和手机慢动作即可定量验证位移与时间的平方关系。'],
        ['云室、扭秤等高难度经典实验为什么标为高风险？', '这类实验涉及干冰/酒精、重物或精密悬挂等安全与操作门槛，本站将其标为高风险或待人工复核，仅作原理学习与改进参考。'],
      ],
    },
    en: {
      title: 'Classic Physics Experiments Replicated at Home',
      short: 'Classic Replications',
      desc: 'Home plans inspired by landmark physics experiments, clearly separating unlocked beginner plans from high-risk or locked reference pages.',
      faqs: [
        ['Which classic replication is unlocked and best for beginners?', 'Galileo’s Inclined Plane is unlocked and reviewed; high-risk classics such as cloud chambers or torsion balances are flagged for review and reference first.'],
      ],
    },
    slugs: [
      'galileo-inclined-plane',
      'foucault-pendulum',
      'brownian-motion',
      'wilson-cloud-chamber',
      'cavendish-torsion-balance-measuring-g-at-home',
      'eratosthenes',
      'torricelli-water-barometer',
      'joule-equivalent',
    ],
  },
  {
    slug: 'biology-and-plants',
    zh: {
      title: '居家植物、生物与对照组实验清单',
      short: '生物与植物',
      desc: '聚焦对照组设计与定量观察：涵盖种子发芽对照、孟德尔统计、向光性延时、巴斯德鹅颈瓶与双盲实验。',
      faqs: [
        ['生物观察实验怎么做出定量结论？', '关键在于同时保留对照组并按天记录明确指标（如发芽率、统计比例）。建议先从已复核未锁定的「种子发芽对照」开始。'],
        ['涉及培养或加热的生物实验为什么被锁定？', '凡是复核指出无菌操作、加热安全或统计口径存在「必须拦」问题的页面，都会锁定步骤并在 /fix/ 公开等待修复。'],
      ],
    },
    en: {
      title: 'Home Biology, Plant & Controlled Experiments',
      short: 'Biology & Plants',
      desc: 'Controlled observation plans for germination, genetics ratios, phototropism, and blind tests, separated by review and lock status.',
      faqs: [
        ['Which biology experiment is unlocked to start with?', 'Seed Germination Control is unlocked and reviewed, teaching controlled variables and daily quantitative counting without special gear.'],
      ],
    },
    slugs: [
      'seed-germination',
      'mendel-s-pea-experiment',
      'plant-phototropism',
      'pasteur-swan-neck',
      'blind-cola',
    ],
  },
];

function isRestricted(plan) {
  return Boolean(plan.locked || plan.highRisk);
}

export function buildCollections({ page, plans, esc, originZh, originEn, updated }) {
  const bySlug = new Map(plans.map(p => [p.slug, p]));
  const itemsFor = col => col.slugs.map(s => bySlug.get(s)).filter(Boolean);

  const renderIndex = (lang) => {
    const en = lang === 'en';
    const base = en ? 'en/best/' : 'best/';
    const origin = en ? originEn : originZh;
    const title = en ? 'Curated Science Experiment Guides by Goal' : '按场景找实验 · 精选合集';
    const desc = en
      ? 'Browse home science experiments grouped by budget, time, smartphone tools, kitchen gear, optics, electronics, classic physics, and biology — with live review and lock status.'
      : '按预算、耗时、手机工具、厨房器材、光学、电子电磁与经典物理分类的居家科学实验合集，实时标明可参考动手与已锁定待修状态。';
    const cards = COLLECTIONS.map(col => {
      const meta = en ? col.en : col.zh;
      const list = itemsFor(col);
      const ready = list.filter(e => !isRestricted(e)).length;
      return `<a class="card best-card" href="/${base}${col.slug}/">
        <div class="meta">${en ? 'GUIDE' : '场景合集'} <span>${en ? `${ready} ready · ${list.length} total` : `${ready} 项未锁定 / 共 ${list.length} 项`}</span></div>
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
    const readyList = list.filter(e => !isRestricted(e));
    const restrictedList = list.filter(e => isRestricted(e));

    const summaryText = en
      ? `This guide indexes ${list.length} related plans: ${readyList.length} unlocked low/medium-risk plans you can read and try after checking safety notes, plus ${restrictedList.length} locked or high-risk plans listed strictly for reading and review (do not follow locked steps).`
      : `本合集共收录 ${list.length} 个相关实验：其中 ${readyList.length} 个未锁定且非高风险（阅读安全说明后可参考动手），另有 ${restrictedList.length} 个处于「步骤已锁定」或「高风险」状态（仅作原理阅读与待修参考，请勿直接照做）。`;

    const renderRows = arr => arr.map(e => `<tr>
      <td><a href="/experiments/${esc(e.slug)}/"><b>${esc(e.title)}</b></a></td>
      <td>${esc(e.time)}</td>
      <td>${esc(e.cost)}</td>
      <td class="${isRestricted(e) ? 'no' : 'meta'}">${esc(e.status)}${isRestricted(e) ? (en ? ' · Do not follow' : ' · 勿照做') : ''}</td>
    </tr>`).join('');

    const renderCards = arr => arr.map(e => `<a class="card${isRestricted(e) ? ' card-restricted' : ''}" href="/experiments/${esc(e.slug)}/">
      <div class="meta">${esc(e.time)} <span>${esc(e.cost)}</span></div>
      <h3>${esc(e.title)}</h3>
      <p>${esc(e.why || e.intro)}</p>
      <div class="param-pills"><span class="${isRestricted(e) ? 'pill-warn' : ''}">${esc(e.status)}</span></div>
      <strong>${isRestricted(e) ? (en ? 'Read review & background →' : '看原理与评审（勿照做） →') : (en ? 'Read experiment plan →' : '看完整实验方案 →')}</strong>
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
    };
    const itemListLd = {
      '@type': 'ItemList',
      name: meta.title,
      numberOfItems: readyList.length,
      itemListElement: readyList.map((e, idx) => ({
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

    const readySection = readyList.length
      ? `<h2>${en ? 'Unlocked Plans to Try First' : '可优先参考的未锁定方案'}（${readyList.length}）</h2>
         <div class="grid">${renderCards(readyList)}</div>`
      : '';
    const restrictedSection = restrictedList.length
      ? `<h2>${en ? 'Locked or High-Risk (Reference Only — Do Not Follow)' : '已锁定或高风险方案（仅原理阅读，请勿照做）'}（${restrictedList.length}）</h2>
         <div class="notice">${en ? 'The pages below have locked steps or high-risk warnings. Read their review records and open issues on /fix/ instead of attempting them directly.' : '以下方案存在「必须拦」待修项或高风险提示，操作步骤已锁定或受限。请先查看评审页与 <a href="/fix/">待修清单</a>，切勿直接照做。'}</div>
         <div class="grid">${renderCards(restrictedList)}</div>`
      : '';

    const body = `<div class="breadcrumbs"><a href="/${en ? 'en/' : ''}">${en ? 'Home' : '首页'}</a> / <a href="/${base}">${en ? 'Guides' : '场景合集'}</a> / <span>${esc(meta.short)}</span></div>
      <div class="eyebrow">${en ? 'CURATED GUIDE' : '场景合集'} · ${readyList.length} ${en ? 'UNLOCKED' : '项未锁定'} / ${list.length} ${en ? 'TOTAL' : '项收录'}</div>
      <h1>${esc(meta.title)}</h1>
      <div class="geo-summary"><p>${esc(summaryText)}</p></div>
      ${en ? '<div class="notice">Experiment detail pages linked below are currently in Chinese; English translations are welcome via PR.</div>' : ''}
      <h2>${en ? 'Quick Comparison' : '一表速查：耗时、预算与复核状态'}</h2>
      <div class="tablewrap"><table class="pooltable compare-table">
        <thead><tr><th>${en ? 'Experiment' : '实验'}</th><th>${en ? 'Time' : '耗时'}</th><th>${en ? 'Budget' : '预算'}</th><th>${en ? 'Status' : '复核状态'}</th></tr></thead>
        <tbody>${renderRows(readyList)}${renderRows(restrictedList)}</tbody>
      </table></div>
      ${readySection}
      ${restrictedSection}
      <h2>${en ? 'Frequently Asked Questions' : '常见问题（FAQ）'}</h2>
      <div class="faq-list">${faqHtml}</div>
      <section class="related-strip">
        <h2>${en ? 'More Guides' : '继续逛其他场景合集'}</h2>
        <div class="best-chips">${related}</div>
      </section>`;

    page(url, meta.title, body, lang, {
      description: meta.desc,
      alternates: { zh: `${originZh}/best/${col.slug}/`, en: `${originEn}/en/best/${col.slug}/` },
      extraLd: [collectionLd, ...(readyList.length ? [itemListLd] : []), faqLd, breadcrumbLd],
    });
  };

  renderIndex('zh');
  renderIndex('en');
  for (const col of COLLECTIONS) {
    renderDetail(col, 'zh');
    renderDetail(col, 'en');
  }

  return COLLECTIONS.map(c => {
    const list = itemsFor(c);
    const ready = list.filter(e => !isRestricted(e)).length;
    return {
      slug: c.slug,
      zhTitle: c.zh.title,
      zhShort: c.zh.short,
      zhDesc: c.zh.desc,
      enTitle: c.en.title,
      enShort: c.en.short,
      count: list.length,
      readyCount: ready,
      zhUrl: `${originZh}/best/${c.slug}/`,
      enUrl: `${originEn}/en/best/${c.slug}/`,
    };
  });
}
