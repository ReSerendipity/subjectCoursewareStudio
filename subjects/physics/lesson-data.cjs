const step = (label, group, title, body, formula = '', controls = [], extra = {}) => ({ label, group, title, body, formula, controls, ...extra });
const range = (label, min, max, value, unit = '', step = 1) => ({ label, min, max, value, unit, step, type: 'range' });

const S = 0.12;
const physics = {
  id: 'physics',
  subject: '高中物理',
  title: '电磁感应 · 发电机如何工作',
  kicker: '选择性必修 第二册 · 交变电流',
  subtitle: '磁场 · 转动线圈 · 两个集流环',
  sky: 0x0b1218,
  ground: 0x141a1e,
  controls: {
    rpm: range('线圈转速 n（负值反转）', -120, 120, 45, 'r/min'),
    field: range('磁感应强度 B', 0, 2, 0.8, 'T', 0.05),
    turns: range('线圈匝数 N', 10, 300, 100, '匝', 10),
    resistance: range('外电阻 R', 10, 100, 30, 'Ω')
  },
  stages: [
    step('全景', '', '机械能，怎样变成交流电',
      '外力带动线圈在磁场中匀速转动，穿过线圈的磁通量随时间变化，产生感应电动势。两个彼此绝缘的完整集流环把线圈两端接入外电路，电刷不随线圈转动，所以外电路得到交变电流。',
      'Φ = BS cosθ；e = NBSω sinθ', ['rpm', 'field', 'turns', 'resistance']),
    step('磁场', '装置', '磁感线从 N 极指向 S 极',
      '气隙内的磁场按理想匀强磁场处理：磁感线相互平行，从 N 极指向 S 极。B 是磁感应强度。把 B 调到 0，线圈仍可转动，但穿过它的磁通量恒为零，感应电动势也为零。',
      'B = 0 → Φ = 0 → e = 0', ['field'],
      { callout: { title: '先分清两个量', body: '磁通量 Φ 表示穿过线圈的磁感线有多少；电动势 e 表示磁通量变化得多快。两者不是一回事。' } }),
    step('线圈', '装置', '铜绕组绕在叠片铁芯上',
      '矩形线圈绕竖直轴转动，线圈平面法线 n 与 B 的夹角为 θ。屏幕上只能画出有限根铜线，这是示意；电动势计算使用滑条给出的 N。每匝面积固定 S = 0.12 m²。',
      'Eₘ = NBSω；ω = 2πn/60', ['turns', 'rpm'],
      { callout: { title: 'N 是计算量', body: '三维模型画出的是十余匝示意绕组，物理计算以滑条 N 的数值为准。' } }),
    step('磁通量', '原理', 'θ = 0：磁通最大，电动势为零',
      'θ 是线圈平面法线与 B 的夹角。θ = 0 时，Φ = BS 达到最大，但此时 Φ 的变化率为零，所以 e = 0；转到 θ = 90° 时，Φ = 0，而 Φ 变化最快，|e| 达到峰值。点“定格 θ=0”冻结一帧，对照双指针表。',
      'Φ = BS cosθ；e = NBSω sinθ', ['rpm', 'field', 'turns'],
      { callout: { title: '别把磁通量大当成电动势大', body: 'θ=0：Φ 最大、e 为零；θ=90°：Φ 为零、e 最大。两条曲线相差四分之一周期。' } }),
    step('电流', '原理', '电流方向每半周改变一次',
      '闭合外电路中 i = e/R。电动势随时间按正弦规律变化，电流方向也随之每半周反向一次。外电阻 R 改变电流峰值和功率，但不改变电动势峰值，也不改变频率。',
      'i = e/R；Iₘ = Eₘ/R', ['resistance', 'rpm'],
      { callout: { title: 'R 只改变电流', body: '在理想电压源模型里，R 不参与电动势的计算；调大 R，电流与功率减小。' } }),
    step('集流环', '装置', '两个完整、彼此绝缘的集流环',
      '交流发电机使用两个完整的圆环，分别与线圈的一端相连；两环之间用绝缘隔环分开。电刷压在环面上，本身不随线圈转动，因此线圈中的交变电动势被原样引到外电路，形成交流输出。',
      '完整集流环 → 交流输出；换向器 → 脉动直流', ['rpm'],
      { callout: { title: '这不是换向器', body: '换向器由两个彼此绝缘的半环组成，会把交流“整流”为脉动直流；本装置的集流环是完整的，不能画成分裂半环。' } }),
    step('能量', '应用', '机械能转化为电能',
      '线圈转动时，外力要克服磁场对电流的作用力做功，机械能转化为电能；负载 R 把电能转化为内能。理想模型忽略线圈内阻、电刷接触电阻和机械损耗，平均功率按 P = Eₘ²/(2R) 计算。',
      'P平均 = Eₘ²/(2R) = (NBSω)²/(2R)', ['rpm', 'field', 'turns', 'resistance'],
      { callout: { title: '理想化条件', body: '匀强磁场、纯电阻负载，忽略线圈内阻、电刷接触电阻与机械损耗。实际发电机还需要考虑这些因素。' } })
  ],
  legend: [
    ['#c0504d', 'N 极'],
    ['#4a7fb5', 'S 极'],
    ['#b9753e', '铜线圈'],
    ['#f0c15c', '感应电流'],
    ['#4fd1c5', '磁通量 Φ']
  ],
  notes: [
    '理想匀强磁场、纯电阻负载；忽略线圈内阻、电刷接触电阻与机械损耗。',
    '三维线圈的圈数只是示意，电动势与电流的计算使用滑条 N 的数值；每匝面积 S = 0.12 m²。',
    '频率 f = |n| / 60，n 的单位是 r/min；θ = 0 时磁通量最大而电动势为零。',
    '波形以 θ = 0 为触发点绘制；反转转速时波形相位翻转、电流方向反转，峰值公式 Eₘ = NBS|ω| 不变。'
  ],
  evaluate(v, stage = 0) {
    const S = 0.12;
    const rpm = Number(v.rpm), B = Number(v.field), N = Number(v.turns), R = Number(v.resistance);
    const omega = rpm * Math.PI * 2 / 60;
    const peakEmf = Math.abs(N * B * S * omega);
    const peakCurrent = peakEmf / R;
    const freq = Math.abs(rpm) / 60;
    const avgPower = peakEmf * peakEmf / (2 * R);
    const fluxMax = B * S;
    const zero = peakEmf === 0;
    return {
      peakEmf, peakCurrent, freq, avgPower, fluxMax,
      metrics: [
        ['电动势峰值 Eₘ', peakEmf.toFixed(1) + ' V'],
        ['频率 f', freq.toFixed(2) + ' Hz'],
        ['电流峰值 Iₘ', peakCurrent.toFixed(2) + ' A']
      ],
      status: zero ? 'warning' : 'normal',
      headline: zero ? '没有磁通量变化，感应电动势为零' : '线圈转动，外电路产生交变电流',
      explanation: zero
        ? (rpm === 0 ? '转速为 0：磁通量不随时间变化，e = 0。' : 'B = 0：没有磁场穿过线圈，Φ 恒为 0，e = 0。')
        : 'Φₘ = BS = ' + fluxMax.toFixed(3) + ' Wb；Eₘ = NBSω = ' + peakEmf.toFixed(1) + ' V；f = |n|/60 = ' + freq.toFixed(2) + ' Hz；P平均 = ' + avgPower.toFixed(1) + ' W。',
      equation: 'Eₘ = NBSω = ' + N + ' × ' + B.toFixed(2) + ' T × 0.12 m² × ' + Math.abs(omega).toFixed(2) + ' rad/s = ' + peakEmf.toFixed(1) + ' V'
    };
  }
};
module.exports = physics;
