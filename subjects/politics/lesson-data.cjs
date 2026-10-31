const controls = {
  production: {label: '供给数量', min: 20, max: 120, value: 80, unit: '件', step: 1, type: 'range'},
  demand: {label: '意愿需求数量', min: 20, max: 120, value: 80, unit: '件', step: 1, type: 'range'},
  income: {label: '居民收入指数', min: 20, max: 100, value: 70, unit: '', step: 1, type: 'range'},
  saving: {label: '储蓄比例', min: 0, max: 50, value: 20, unit: '%', step: 1, type: 'range'}
};

const stages = [
  {
    label: '全景', group: '总览', title: '四个环节，组成相互联系的整体',
    body: '社会再生产过程包括生产、分配、交换、消费四个环节。生产是起点，消费是终点，分配和交换是连接生产与消费的桥梁和纽带。生产决定消费，消费又反作用于生产，四个环节在循环中相互衔接。',
    formula: '生产 → 分配 → 交换 → 消费\n消费 → 反馈 → 生产',
    controls: ['production', 'demand'],
    callout: {title: '先看环轨，再看流向', body: '环轨上的货箱从生产出发，经分配、交换到达居民消费；另一条反馈箭头把消费端的需求信息送回生产。两条方向都要看，不能画成单向箭头。'}
  },
  {
    label: '生产', group: '起点', title: '生产决定消费的对象、方式和水平',
    body: '生产决定消费的对象、方式、质量和水平，并为消费创造动力。工厂生产出可供消费的产品，产品离开车间后还要经过分配与交换，才能到达居民手中。生产是循环的起点，但不能脱离真实的社会需求。',
    formula: '生产为消费提供对象、方式、质量和水平',
    controls: ['production'],
    callout: {title: '生产是起点，不是全部', body: '没有产品就谈不上消费；但产品能否被消费，还取决于分配、交换和居民的实际消费能力。'}
  },
  {
    label: '分配', group: '中间环节', title: '分配连接生产与消费，影响消费能力',
    body: '分配是连接生产与消费的中间环节。居民收入水平影响可支配的消费能力；储蓄比例上升，意味着当期可用于消费的比例下降。收入、预期、保障和消费观念等都会影响消费，不能只用一个变量解释。',
    formula: '课堂情境：消费能力指数 = 收入指数 ×（1 − 储蓄比例）',
    controls: ['income', 'saving'],
    callout: {title: '收入是消费的前提和基础', body: '这里的“消费能力指数”只表示方向变化，不是宏观经济计量模型，也不把意愿需求等同于购买力。'}
  },
  {
    label: '交换', group: '中间环节', title: '交换把产品送进消费，连接供给与需求',
    body: '交换是连接生产与消费的桥梁和纽带。生产者和消费者通过市场让产品进入消费。观察供给数量与意愿需求数量的对比，可以讨论产品积压或短缺的信号；本课件不模拟实际市场价格，也不作价格预测。',
    formula: '供给 ↔ 意愿需求　（课堂情境，不模拟价格）',
    controls: ['production', 'demand'],
    callout: {title: '意愿需求不等于购买力', body: '货架上的供给与居民的意愿需求只是课堂数量对比；真实市场还受价格、收入、预期和制度环境影响。'}
  },
  {
    label: '消费', group: '终点', title: '消费是生产的目的，并反作用于生产',
    body: '产品通过消费完成其使用价值的实现。消费是生产的目的；新的消费需求会对生产提出新要求，推动产品、技术与服务创新，对生产具有反作用。消费不是被动地接受供给。',
    formula: '消费需求 → 新的要求 → 生产调整',
    controls: ['demand', 'income', 'saving'],
    callout: {title: '目的与反作用要一起说', body: '生产决定消费，消费也反作用于生产。只画“生产→消费”会把双向关系说成单向。'}
  },
  {
    label: '反馈', group: '调节', title: '库存与未满足需求，都是需要读懂的信号',
    body: '供给大于意愿需求时可能形成库存；意愿需求大于供给时可能出现未满足需求。二者按数量差计算，不能同时为正。真实经济还受价格、预期、时间滞后和制度环境等影响，不能把课件中的一步调整当作现实预测。',
    formula: '库存 = max(0, 供给 − 需求)\n未满足需求 = max(0, 需求 − 供给)',
    controls: ['production', 'demand'],
    callout: {title: '两类信号互斥', body: '同一组数量下，库存与未满足需求最多只有一个为正；供给与需求相等时，两者都为 0。'}
  },
  {
    label: '循环', group: '综合', title: '畅通循环，需要各环节协调',
    body: '生产、分配、交换、消费相互衔接。分析经济问题时要看环节之间的联系，结合有效市场和有为政府，促进资源配置与社会发展目标相协调。消费端的反馈会回到生产，形成下一轮循环。',
    formula: '生产 → 分配 → 交换 → 消费 → 反馈 → 生产',
    controls: ['production', 'demand', 'income', 'saving'],
    callout: {title: '双向关系，循环看整体', body: '生产决定消费，消费反作用于生产；分配和交换不能被省略或合并。课堂数量只用于讨论环节联系。'}
  }
];

function evaluate(v){
  const supply = Number(v.production);
  const demand = Number(v.demand);
  const income = Number(v.income);
  const saving = Number(v.saving);
  const inventory = Math.max(0, supply - demand);
  const shortage = Math.max(0, demand - supply);
  const capacity = income * (1 - saving / 100);
  const balance = inventory > 0 ? '供给大于意愿需求' : shortage > 0 ? '意愿需求大于供给' : '供给与意愿需求相等';
  const productionText = supply + ' 件';
  const status = inventory || shortage ? 'warning' : 'success';
  const headline = inventory ? '库存 ' + inventory + ' 件' : shortage ? '未满足需求 ' + shortage + ' 件' : '供需数量相等';
  let explanation;
  if (inventory) explanation = '供给超过意愿需求，仓库中出现库存。可以把库存看作需要结合需求信息去讨论的信号，而不是价格预测。';
  else if (shortage) explanation = '部分意愿需求没有对应的供给，出现了未满足需求。它是课堂情境信号，不等于购买力不足，也不推演价格。';
  else explanation = '当前供给与意愿需求数量相等，库存和未满足需求都为 0。收入与储蓄仍会改变消费能力指数，二者不能混为一谈。';
  return {
    supply, demand, income, saving, inventory, shortage, capacity, balance, status, headline, explanation,
    production: supply, spending: capacity,
    metrics: [
      ['生产数量', productionText],
      ['库存', inventory + ' 件'],
      ['未满足需求', shortage + ' 件'],
      ['消费能力指数', capacity.toFixed(1)]
    ]
  };
}

module.exports = {
  id: 'politics', subject: '高中政治', title: '社会再生产 · 经济如何循环',
  kicker: '必修2 · 经济与社会', subtitle: '生产 · 分配 · 交换 · 消费',
  sky: 0xe7c39a, ground: 0x8d8676,
  controls, stages,
  legend: [
    ['#e0a75c', '产品与货箱'],
    ['#57a8c9', '分配 · 交换环节'],
    ['#7fb77e', '居民 · 消费'],
    ['#e05b45', '需求反馈']
  ],
  notes: [
    '数量为简化课堂情境，不模拟实际价格，也不用于预测价格或市场走势。',
    '意愿需求不等于购买力；收入指数和储蓄比例只展示消费能力的方向变化，不是宏观经济计量模型。',
    '库存与未满足需求按数量差计算，二者不能同时为正；真实经济还受价格、预期、时间滞后和制度环境影响。'
  ],
  evaluate
};
