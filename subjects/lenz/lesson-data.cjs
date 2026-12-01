/* 楞次定律 · 阻碍的变化。模型只用于建立方向、大小与能量转化的直觉。 */
const range = (label, min, max, value, unit, step = 1) => ({ label, min, max, value, unit, step, type: 'range' });
const step = (key, group, title, text, formula, controls = [], extra = {}) => ({ key, group, label: title, title, text, formula, controls, ...extra });

const lesson = {
  id: 'lenz',
  defaultScenario: 'lenz',
  subject: '高中物理',
  title: '楞次定律 · 阻碍的变化',
  kicker: '选择性必修 · 电磁感应',
  subtitle: '磁体靠近或远离时，感应电流为什么总在“阻碍”',
  sky: 0xdce7ed,
  ground: 0x7f918d,
  controls: {
    speed: range('磁体相对速度', 0, 100, 45, '%', 1),
    turns: range('线圈匝数', 10, 80, 40, '匝', 1),
    resistance: range('回路电阻', 2, 20, 8, 'Ω', 0.5),
    pole: range('朝向线圈的磁极', -1, 1, 1, '', 2)
  },
  stages: [
    step('overview', '', '全景 · 一台会“反抗”的装置',
      '把条形磁体、多匝线圈、检流计和开关接成闭合回路。磁体静止时，穿过线圈的磁通量不变，检流计不偏转；磁体相对线圈运动时，磁通量改变，回路产生感应电流。仪器的指针、线圈中的箭头和面板读数来自同一次仿真。',
      '闭合回路 + 磁通量变化 → 感应电动势 → 感应电流', []),
    step('flux', '观察', '第 1 段 · 先看磁通量，而不是先背方向',
      '穿过线圈的磁通量写为 Φ = B·S·cosθ。磁体靠近时磁场变强，线圈处的磁通量增大；远离时磁通量减小。真正触发感应电流的是“变化”，不是“有磁场”。把速度调到 0，磁通量不再变化，感应电动势与电流都回到 0。',
      'Φ = B·S·cosθ；ε = −N·dΦ/dt', ['speed']),
    step('direction', '方向', '第 2 段 · 感应电流的方向',
      '从磁体一侧观察线圈：N 极靠近时，线圈靠近磁体的一侧应出现 N 极，才能排斥磁体、阻碍磁通量增大；N 极远离时，线圈靠近磁体的一侧应出现 S 极，才能吸引磁体、阻碍磁通量减小。切换磁极，电流方向随之反转。',
      'ε = −N·dΦ/dt（负号表示阻碍磁通量变化）', ['speed', 'pole']),
    step('turns', '大小', '第 3 段 · 为什么多绕几圈更灵敏',
      '在相同磁通量变化率下，线圈匝数越多，磁通链变化 N·dΦ/dt 越大，感应电动势越大。保持速度不变，增加匝数，检流计偏转和面板电流都会增大。真实线圈还有自感与分布电阻，本模型把它们合并成一个回路电阻。',
      '|ε| = N·|dΦ/dt|', ['speed', 'turns']),
    step('resistance', '大小', '第 4 段 · 电动势大，电流一定大吗',
      '感应电动势由磁通量变化率与匝数决定；电流还要受回路总电阻约束。保持速度和匝数不变，增大电阻，电流减小，但感应电动势不变。检流计的内阻、线圈铜阻和负载电阻共同决定电流大小。',
      'I = ε / R总', ['speed', 'resistance']),
    step('energy', '能量', '第 5 段 · “阻碍”为什么表现为阻力',
      '感应电流受到安培力，安培力总要阻碍磁体与线圈的相对运动。继续把磁体推入线圈，外力必须克服这份阻力做功，机械能转化为回路中的电能，最终以焦耳热耗散。速度越快、匝数越多，阻力通常越明显。',
      'P电 = εI = I²R；外力克服电磁阻力做功', ['speed', 'turns', 'resistance']),
    step('summary', '迁移', '第 6 段 · 来拒去留与三步判断',
      '判断方向可按三步：先看原磁场方向；再看磁通量增大还是减小；最后用“增反减同”确定感应磁场方向，再用右手螺旋定则判断电流方向。口诀“来拒去留”说的是效果：磁体靠近时被排斥，远离时被吸引。',
      '增反减同；来拒去留；右手螺旋定则', ['pole'])
  ],
  legend: [
    ['#c94343', 'N 极'],
    ['#2f6fb2', 'S 极'],
    ['#c77b36', '铜线圈'],
    ['#38a6a0', '感应电流方向']
  ],
  notes: [
    '三维装置是教学示意：磁体、线圈与检流计不对应具体型号，磁场线未按真实磁力线密度绘制。',
    '仿真用准稳态关系 ε = −N·dΦ/dt 与 I = ε/R；忽略线圈自感、磁体边缘场、漏磁和回路分布参数。',
    '面板磁通量是为展示变化趋势选取的归一化数值，不是某块磁体在空间中的精确测量值。',
    '电流方向以“从磁体一侧观察线圈”为口径；实际课堂观察方向改变时，顺时针/逆时针描述也会反转。',
    '本课件不替代真实实验；强磁体靠近电子设备、夹伤手指等风险应由教师按实验规范管理。'
  ],
  evaluate(values, stage = 0, elapsed = 0) {
    const speed = Math.max(0, Math.min(100, Number(values.speed) || 0));
    const turns = Math.max(10, Math.min(80, Number(values.turns) || 10));
    const resistance = Math.max(2, Math.min(20, Number(values.resistance) || 2));
    const pole = Number(values.pole) < 0 ? -1 : 1;
    const motion = speed / 100;
    const flux = 0.46 * (1 - 0.42 * motion);
    const dPhi = 0.0024 * motion;
    const emf = stage === 0 ? 0 : turns * dPhi * pole;
    const current = emf / resistance;
    const direction = stage === 0 || speed === 0 ? '无感应电流' : current > 0 ? '顺时针' : '逆时针';
    const power = Math.abs(emf * current);
    const metrics = [
      ['磁通量 Φ', flux.toFixed(3) + ' mWb'],
      ['感应电动势 |ε|', Math.abs(emf).toFixed(3) + ' V'],
      ['感应电流 |I|', Math.abs(current).toFixed(3) + ' A'],
      ['电流方向', direction]
    ];
    if (stage === 5) metrics[2] = ['电功率', (power * 1000).toFixed(1) + ' mW'];
    const heads = [
      '磁通量不变，就没有感应电流',
      speed === 0 ? '速度为零：磁通量没有变化' : '磁体运动：磁通量正在变化',
      '感应磁场总是反抗原磁场的变化',
      '匝数越多，磁通链变化越大',
      '电动势不变时，电阻决定电流',
      '外力克服电磁阻力，机械能转化为电能',
      '先原磁场，再增减，最后右手定则'
    ];
    const explanations = [
      '静止的磁体也会产生磁场，但穿过线圈的磁通量不随时间变化，因此感应电动势为零。',
      '速度控制磁通量变化率。速度归零时 dΦ/dt=0，即使磁场仍然存在，也不会产生感应电流。',
      '负号不是“电流永远为负”，而是表示感应效应反抗磁通量变化；切换磁极会切换电流方向。',
      '相同 dΦ/dt 下，|ε| 与匝数 N 成正比。面板电动势与检流计偏转使用同一组参数。',
      '|ε| 由运动和匝数决定，|I| 还受总电阻限制。电阻增大时电流减小，但电动势读数不变。',
      '电磁阻力做负功，外力必须继续做功；回路的电功率最终表现为焦耳热。',
      '“来拒去留”是楞次定律在相对运动情境中的结果，不是一条脱离磁通量变化的新规律。'
    ];
    return {
      metrics,
      status: speed === 0 ? 'normal' : 'good',
      headline: heads[Math.max(0, Math.min(heads.length - 1, stage))],
      explanation: explanations[Math.max(0, Math.min(explanations.length - 1, stage))],
      equation: stage === 5 ? 'P = |ε|·|I| = ' + (power * 1000).toFixed(1) + ' mW' : ''
    };
  }
};
module.exports = lesson;
