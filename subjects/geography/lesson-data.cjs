const controls = {
  sun: {label: '相对太阳辐射', min: 0, max: 100, value: 70, unit: '%', step: 1, type: 'range'},
  humidity: {label: '相对水汽供应', min: 0, max: 100, value: 65, unit: '%', step: 1, type: 'range'},
  wind: {label: '向陆风速', min: 0, max: 10, value: 4, unit: 'm/s', step: 0.5, type: 'range'},
  permeability: {label: '下渗分配比例', min: 0, max: 100, value: 35, unit: '%', step: 1, type: 'range'}
};

const stages = [
  {
    label: '全景', group: '总览', title: '海洋、陆地与大气，被同一条水路连起来',
    body: '水循环把海洋、陆地、大气和生物联系起来。太阳辐射提供能量，重力把水送回低处：海水蒸发，水汽被风带向陆地，在迎风坡抬升成云致雨，一部分水沿地表汇成河流，一部分渗入地下，最后都回到海洋。剖面上每一段水路都能连续追踪。',
    formula: '蒸发 → 水汽输送 → 降水 → 地表径流 / 下渗 → 海洋\n太阳辐射供能 · 重力驱动',
    controls: ['sun', 'humidity', 'wind', 'permeability'],
    callout: {title: '看剖面，也看路径', body: '彩色粒子沿同一条剖面走完全程：海面与陆面的水汽、空中的输送与云、地表的河流、地下的含水层。打开“开始水循环演示”，观察粒子怎样从一个环节进入下一个环节。'}
  },
  {
    label: '蒸发', group: '大气', title: '海面是主要水源，陆面蒸发与植物蒸腾也在供水',
    body: '海洋是全球水汽最主要的来源；陆地上的湖泊、河流、土壤也会蒸发，植物通过蒸腾把土壤水送回大气。两者合称蒸散发。太阳辐射越强、可供蒸发的水越多，进入大气的水汽就越多。植被覆盖能增加蒸腾，也会改变地表对太阳辐射的利用。',
    formula: 'E = E₀ · (太阳 / 70) · (水汽供应 / 65)\nE₀ = 45.5（相对教学量）',
    controls: ['sun', 'humidity'],
    callout: {title: '海洋是主要来源，但不是唯一来源', body: '只画海面蒸发会漏掉陆面蒸发和植物蒸腾。剖面上，海面、内陆湖面和林冠都在向上输送水汽。'}
  },
  {
    label: '输送', group: '大气', title: '风把水汽带向陆地，地形决定它在哪里抬升',
    body: '水汽随大气环流从海洋输送到陆地。向陆风遇到山地，空气被迫沿迎风坡抬升、冷却，容易凝结成云；越过山脊后下沉增温，背风坡往往少雨。并不是所有水汽都在同一座山降落：有的继续输送到内陆，有的在海上直接成雨。',
    formula: '向陆风速 ↑ → 水汽输送增强、迎风坡抬升增强\n降水 P = S · (0.5 + 风速 / 20)',
    controls: ['wind', 'humidity'],
    callout: {title: '不是所有水汽都在同一座山落下', body: '0.5 是非地形性背景降水项：风速为 0 时仍保留这部分降水。其余降水由水汽输送与迎风坡抬升解释，背风坡和内陆的降水明显偏少。'}
  },
  {
    label: '降水', group: '大气', title: '空气抬升冷却，水汽凝结成云并降落',
    body: '空气上升冷却，水汽在凝结核上凝结成云滴或冰晶，增大到一定程度后形成降水。迎风坡因抬升强而多雨，背风坡气流下沉、增温，降水少。本模型把到达陆地的降水写成大气水汽储量 S 与风速的函数；S 会随蒸发和降水缓慢调整，所以降水不会瞬间跟着滑条跳变。',
    formula: 'P = S · (0.5 + 风速 / 20)\ndS/dt = (E − P) / 3.0\nS：大气水汽储量（相对量）',
    controls: ['sun', 'humidity', 'wind'],
    callout: {title: '迎风坡多雨，背风坡少雨', body: '云雨集中在迎风坡；越过山脊后空气下沉，背风坡与内陆明显偏干。图上的一滴雨并不代表所有水汽都落在这里。'}
  },
  {
    label: '地表径流', group: '地表', title: '没有下渗的水，沿坡面汇入河流回到海洋',
    body: '降落到地面的水，一部分下渗进入土壤，其余沿地表流动，形成坡面径流并汇入河流，最终回到海洋。地形越陡、地面越硬化、植被越少，地表径流往往越强；反之，下渗增多会减少地表径流。本课件采用稳态教学分配：地表径流 = 降水 − 下渗。',
    formula: '地表径流 = 降水 − 下渗\n（相对教学量，不是实测径流量）',
    controls: ['permeability'],
    callout: {title: '相对教学量，不是实测径流', body: '这里的数值只表示分配比例方向，不是某条河的实际流量，也不能外推为真实径流量。'}
  },
  {
    label: '下渗', group: '地下', title: '水从地表进入土壤，穿过包气带补给地下水',
    body: '下渗是降水进入土壤和岩层的过程。土壤孔隙大、植被根系发达、坡度平缓、降水强度适中时，下渗更容易发生；城市硬化路面会显著减少下渗、增加地表径流。水穿过包气带后到达饱和带，成为地下水的一部分。',
    formula: '下渗 = 降水 × 下渗分配比例\n下渗比例 ↑ → 地表径流 ↓',
    controls: ['permeability'],
    callout: {title: '滑条是分配比例', body: '“下渗分配比例”是课堂用的简化参数，不是土壤实测渗透系数，也不等于真实下渗量。'}
  },
  {
    label: '地下径流', group: '地下', title: '地下水沿含水层缓慢流动，补给河流与海洋',
    body: '地下水在含水层中沿水势降低的方向缓慢流动，可以补给河流、湖泊、泉水，也可以直接排入海洋。含水层上下常有隔水层限制，地下水的更新速度比地表水慢得多。课件里的粒子经过加速，以便观察路径。',
    formula: '补给区 → 含水层 → 排泄区\n真实地下水流速远小于地表水',
    controls: ['permeability'],
    callout: {title: '地下水流得慢', body: '画面中的紫色粒子是加速演示，不代表真实流速。真实地下水更新往往需要很长时间，这也是地下水一旦污染很难恢复的原因之一。'}
  },
  {
    label: '循环', group: '综合', title: '三种水循环同时发生，共同更新陆地淡水',
    body: '海陆间循环连接海洋与陆地，使陆地水不断得到补充，是最重要的水循环；海上内循环发生在海洋与其上空之间，水量最大；陆地内循环发生在陆地与其上空之间，水量最小，但对内陆地区很重要。三者同时发生，路径相互重叠，分层高亮只是帮助辨认，不是同一时刻只有一种循环。',
    formula: '海陆间循环 · 海上内循环 · 陆地内循环\n三者同时发生，路径相互重叠',
    controls: ['sun', 'humidity', 'wind', 'permeability'],
    callout: {title: '三种循环要分清', body: '点击下方的“海陆间 / 海上内 / 陆地内”可以单独高亮对应路径。海陆间循环补充陆地水；海上内循环水量最大；陆地内循环水量最小。'}
  }
];

function evaluate(v, stage) {
  const fmt = value => Number(value).toFixed(1);
  const model = window.HydroModel;
  const live = model ? model.sample(v) : {S: 65, E: 45.5, P: 45.5, runoff: 29.6, infiltration: 15.9, w: 0.7};
  const p = live.P, runoff = live.runoff, infiltration = live.infiltration;
  const perm = Math.max(0, Math.min(100, Number(v.permeability)));
  const wind = Number(v.wind), sun = Number(v.sun);
  const share = p > 0.001 ? (infiltration / p * 100) : perm;
  const parts = [];
  parts.push('太阳辐射决定蒸发 E = ' + fmt(live.E) + '；大气水汽储量 S = ' + fmt(live.S) + '，降水 P = S × (0.5 + 风速/20) = ' + fmt(p) + '。');
  if (sun <= 0.01) parts.push('蒸发已经停止，S 仍在消耗，降水正在滞后衰减，不会瞬间归零。');
  if (wind <= 0.01) parts.push('风速为 0 时仍保留 0.5 的非地形性背景降水；其余降水由水汽输送与迎风坡抬升解释。');
  parts.push('降水中 ' + fmt(infiltration) + ' 下渗、' + fmt(runoff) + ' 形成地表径流（下渗占 ' + share.toFixed(0) + '%）。数值为相对教学量，不是实测降水或径流量。');
  const explanation = parts.join('');
  const headline = '降水 ' + fmt(p) + ' · 径流 ' + fmt(runoff) + ' · 下渗 ' + fmt(infiltration);
  return {
    S: live.S, E: live.E, P: p, runoff, infiltration, share,
    status: 'success', headline, explanation,
    equation: 'P = ' + fmt(live.S) + ' × ' + live.w.toFixed(2) + ' = ' + fmt(p) + '　·　径流 ' + fmt(runoff) + ' + 下渗 ' + fmt(infiltration),
    metrics: [
      ['陆地降水', fmt(p)],
      ['地表径流', fmt(runoff)],
      ['下渗', fmt(infiltration)],
      ['大气水汽 S', fmt(live.S)]
    ]
  };
}

module.exports = {
  id: 'geography', subject: '高中地理', title: '水循环 · 一滴水的旅程',
  kicker: '必修第一册 · 地球上的水', subtitle: '海洋 → 陆地 → 大气 · 三种水循环',
  sky: 0xbcd8e6, ground: 0x6f7d5c,
  controls, stages,
  legend: [
    ['#2f8fb8', '海洋与地表水'],
    ['#7fc5d8', '大气水汽与云'],
    ['#4c9b6f', '植被与蒸腾'],
    ['#c9a25a', '土壤与岩层'],
    ['#7a6fae', '地下水']
  ],
  notes: [
    '所有流量均为相对教学单位；“陆地降水”指到达陆地的相对量，不是实测降水量或径流量。',
    '本课件是准稳态 + 滞后模型：大气水汽储量 S 随蒸发与降水以约 4 秒的时间尺度调整。太阳辐射为 0 时蒸发立即停止，降水随后衰减，不会瞬间归零。',
    'P = S · (0.5 + 风速/20) 中的 0.5 是非地形性背景降水：风速为 0 时仍保留这部分降水，其余降水由水汽输送与迎风坡抬升解释。',
    '下渗分配比例是课堂简化参数，不是土壤实测渗透系数；稳态教学分配为 地表径流 = 降水 − 下渗。',
    '地下水粒子已加速显示，真实地下水流速通常远小于地表水流速。',
    '三种水循环同时发生，路径相互重叠；高亮只是教学分层，不是同一时刻只有一种循环。海上内循环的雨滴只作路径示意，未计入“陆地降水”指标。'
  ],
  evaluate
};
