/* 教学内容本体：通用技术·技术与设计2「控制系统」单元，以恒温水箱为载体的闭环控制案例。
   读数不是查表：evaluate() 里跑的是真实的一阶热平衡 + 控制器离散仿真（dt=1s，900s），
   所以每个可控量都必须能改变指标——结构测试会逐条验证这一点。 */
const range = (label, min, max, value, unit, step = 1) => ({ label, min, max, value, unit, step });
const lesson = {
  id: 'technology', subject: '高中通用技术', title: '闭环控制系统：恒温水箱如何自己稳住温度',
  kicker: '必修·技术与设计2 · 控制系统的设计与调试',
  subtitle: '设定值 · 偏差 · 控制器 · 执行器 · 反馈',
  sky: 0xdfe8ee, ground: 0x9aa79b,
  controls: {
    setpoint: range('设定温度', 30, 90, 60, '℃', 1),
    power: range('加热棒额定功率', 400, 2000, 1200, 'W', 50),
    loss: range('散热系数（保温好坏）', 2, 20, 6, 'W/K', 0.5),
    disturb: range('冷水补给干扰', 0, 60, 15, '%', 5),
    band: range('位式控制回差', 0.2, 5, 1.2, '℃', 0.1),
    gain: range('比例增益 K', 0.2, 6, 1.8, '', 0.1)
  },
  stages: [
    {
      key: 'overview', label: '系统', group: '总览', title: '一套会自己稳住温度的水箱',
      text: '恒温水箱的控制对象是水箱里的水，被控量是水温。温度传感器把水温变成电信号送回控制器，控制器拿它和设定值比较，算出偏差，再决定加热棒通电还是断电。检测装置—比较器—控制器—执行器—被控对象—被控量，信号沿着一条闭合的回路传递，只要被控量偏离设定值，系统就能自己察觉并纠正，这就是闭环控制系统。',
      formula: '偏差 e = 设定值 − 被控量实测值',
      controls: ['setpoint', 'power', 'loss', 'band'], flags: { mode: 'hyst' }
    },
    {
      key: 'openloop', label: '开环', group: '对比', title: '把反馈线剪断，系统只会一路加热',
      text: '开环控制里，控制量只由输入决定，不看输出。把加热棒固定成六成功率通电，水温会一直爬升越过设定值，散热补不回来时又掉下去：输出对输入毫无约束，扰动（开门、加冷水、保温变差）带来的偏差没有任何机制去消除。开环不是"简单版闭环"，而是缺少反馈通路的另一种结构。',
      formula: '开环：u = 固定占空比，与 e 无关',
      controls: ['setpoint', 'power', 'loss', 'disturb'], flags: { mode: 'open' }
    },
    {
      key: 'sensor', label: '检测', group: '环节', title: '传感器测到的，是十二秒前的水温',
      text: '检测装置把被控量转换成控制器能处理的信号，但它有滞后：探头有热容量，搅拌不均匀时取样点水温也不代表整体。这段把传感器纯滞后设为 12 秒——控制器读到偏低的水温时，真实水温其实已经在往上走，于是继续通电，冲过头。反馈回路里的滞后会削弱纠正能力，这是闭环系统振荡的常见来源。',
      formula: '实测值 T′(t) = 真实水温 T(t − τ)，τ 为检测滞后',
      controls: ['setpoint', 'power', 'loss', 'band'], flags: { mode: 'hyst', lag: 12 }
    },
    {
      key: 'hysteresis', label: '位式', group: '控制律', title: '回差带：让执行器不再来回抽动',
      text: '最简单的闭环控制律是位式（通断）控制：水温低于设定值减回差一半就全功率加热，高于设定值加回差一半就断电，中间保持原状态。回差带是执行器的"休息区"——没有它，水温一碰到设定值就反复通断，继电器会在几秒内动作上百次。回差调大，通断次数减少，但水温的波动幅度变大：这是控制品质与器件寿命之间的取舍。',
      formula: 'u = 1（T < S − b/2）；u = 0（T > S + b/2）；其余保持',
      controls: ['setpoint', 'power', 'loss', 'band'], flags: { mode: 'hyst' }
    },
    {
      key: 'proportional', label: '比例', group: '控制律', title: '比例控制：偏差越大，加热越猛',
      text: '比例控制让加热功率连续地跟着偏差走：u = K·e，偏差大就猛加热，接近设定值就自动收小火。增益 K 太小，水温永远差几度到不了设定值（稳态误差）；K 太大，纠正过猛，水温冲过设定值再回落，出现超调甚至振荡。想要既不差太多又不冲过头，就得在偏差响应和平稳之间找那个 K。',
      formula: 'u = clamp(K·e / 10, 0, 1)，e = 设定值 − 实测值',
      controls: ['setpoint', 'power', 'loss', 'gain'], flags: { mode: 'p' }
    },
    {
      key: 'disturb', label: '干扰', group: '抗扰', title: '有人往里加冷水，系统扛不扛得住',
      text: '干扰是被控量之外的输入：冷水补给、环境温度下降、保温层受潮。冷水按 0～60% 的强度带走热量，系统必须靠更大的加热输出把它补回来。位式控制靠回差带硬扛，水温会先跌一段再拉回；比例控制能提前收放功率，跌落更小，但增益不够时稳态就停在设定值下方。抗扰能力是评价控制系统好坏的核心指标之一。',
      formula: '热平衡：C·dT/dt = u·P − k·(T − T环境) − d·(T − 10)',
      controls: ['setpoint', 'power', 'loss', 'disturb', 'gain'], flags: { mode: 'p' }
    },
    {
      key: 'tuning', label: '指标', group: '评价', title: '三种控制律放在一起，用指标说话',
      text: '评价一个控制系统不靠"看起来稳不稳"，靠三个量：稳态误差（最终差设定值多少）、超调量（最多冲过设定值百分之几）、稳定时间（多久进入设定值 ±2% 并待住）。把开环、位式、比例三种控制律在同一段里各跑一遍，同一台水箱、同一组干扰，指标差异一目了然——这也说明控制律的选择要按被控对象的惯性和干扰大小来定，而不是照抄。',
      formula: '超调量 σ = (峰值 − 设定值)/设定值；稳态误差 e∞ = 设定值 − 末值',
      controls: ['setpoint', 'power', 'loss', 'disturb', 'band', 'gain'], flags: { mode: 'compare' }
    }
  ],
  legend: [['#e8a13c', '加热棒通电（执行器输出）'], ['#4fb3e8', '温度实测与设定值'], ['#c2564f', '冷水补给干扰'], ['#3f7d63', '闭环反馈通路']],
  notes: [
    '本课件是一阶集总热模型的教学仿真：水箱按 100 L、热容量 C≈4.2×10⁵ J/K 计，控制器以 1 秒步长离散运行，忽略搅拌流场、加热棒表面沸腾与传感器自热。',
    '位式与比例两段给出的是控制律的行为差别，不是某品牌温控器的实测曲线；数值用于理解概念，不能替代实验数据或作为应试标准答案。',
    '真实设备还有微分作用、抗积分饱和、安全超温断电与故障自诊断，本课件未建模，教学时应说明这是简化。'
  ],
  /* 一阶热平衡 + 三种控制律的离散仿真。stage 索引决定控制律（见各段 flags）。 */
  evaluate(v, stage) {
    const C = 8.4e3, amb = 20, cold = 10, N = 1800;  // 约 2 L 恒温水槽：时间常数与一节课的演示时长匹配
    const S = v.setpoint, P = v.power, k = v.loss, d = (v.disturb / 100) * 12, b = v.band, K = v.gain;
    const modeOf = i => ['hyst', 'open', 'hyst', 'hyst', 'p', 'p', 'compare'][i];
    const run = (mode, lag) => {
      let T = 20, u = 0, prevU = 0, switchCount = 0, peak = 20, sumTail = 0, tailN = 0, lastOut = 0, onTime = 0;
      const band2 = S * 0.02, win = Math.max(1, (lag || 0) + 1);
      /* 滞后缓冲必须用初值填满：new Array(n) 里是空洞，比例模式一上来就拿到 undefined，
         一路 NaN 到结束——上一版「比例稳态误差=NaN」就是这么来的。 */
      const hist = Array.from({ length: win }, () => 20);
      for (let t = 0; t < N; t++) {
        hist.push(T); if (hist.length > win) hist.shift();
        const Tm = hist[0], e = S - Tm;
        if (mode === 'open') u = 0.6;
        else if (mode === 'hyst') { if (Tm < S - b / 2) u = 1; else if (Tm > S + b / 2) u = 0; else u = prevU; }
        else u = Math.max(0, Math.min(1, K * e / 10));
        if (u !== prevU) switchCount++;
        prevU = u;
        T += (u * P - k * (T - amb) - d * (T - cold)) / C;
        if (T > peak) peak = T;
        onTime += u;
        if (Math.abs(T - S) > band2) lastOut = t;
        if (t >= N - 60) { sumTail += T; tailN++; }
      }
      const ss = sumTail / Math.max(1, tailN);
      return { ss, peak, switches: switchCount, duty: 100 * onTime / N, overshoot: Math.max(0, (peak - S) / Math.max(1, S) * 100), err: S - ss, settle: lastOut + 1 };
    };
    const mode = modeOf(stage === undefined ? 0 : stage);
    const r = mode === 'compare' ? null : run(mode, mode === 'hyst' && stage === 2 ? 12 : 0);
    const fmt = x => (Math.round(x * 10) / 10).toFixed(1);
    if (mode === 'compare') {
      const o = run('open', 0), h = run('hyst', 0), p = run('p', 0);
      return {
        metrics: [['开环稳态', fmt(o.ss) + ' ℃'], ['开环超调', fmt(o.overshoot) + '%'], ['位式稳态误差', fmt(h.err) + ' ℃'], ['位式通断', Math.round(h.switches) + ' 次'], ['比例稳态误差', fmt(p.err) + ' ℃'], ['比例超调', fmt(p.overshoot) + '%']],
        status: Math.abs(p.err) < 1.5 && p.overshoot < 8 ? 'good' : 'watch',
        headline: '同一台水箱，三种控制律给出三种结果',
        explanation: '开环没有反馈，稳态完全由功率与散热的平衡决定，偏差无人纠正；位式把偏差压到回差带内，代价是持续小幅波动和通断次数；比例控制输出连续，稳态误差与超调由增益 K 决定。评价看稳态误差、超调量与稳定时间，而不是"有没有热起来"。'
      };
    }
    const duty = mode === 'open' ? '固定 60%' : mode === 'hyst' ? '通断（回差 ' + fmt(b) + ' ℃）' : '连续（K=' + fmt(K) + '）';
    return {
      metrics: [['实测稳态', fmt(r.ss) + ' ℃'], ['稳态误差', fmt(r.err) + ' ℃'], ['超调量', fmt(r.overshoot) + '%'], ['执行器动作', Math.round(r.switches) + ' 次'], ['控制律', duty], ['平均加热占空', fmt(r.duty) + ' %']],
      status: Math.abs(r.err) < 1 && r.overshoot < 10 ? 'good' : Math.abs(r.err) < 3 ? 'normal' : 'watch',
      headline: mode === 'open' ? '没有反馈，水温不受设定值约束' : Math.abs(r.err) < 1 ? '闭环把水温拉回设定值附近' : '还有偏差：检查控制律与干扰是否匹配',
      explanation: mode === 'open'
        ? '开环的输出对偏差毫无反应，改变设定值并不会改变实际水温，能变的只是功率平衡点。这正是"控制"与"单纯加热"的区别。'
        : '控制器每时每刻拿实测值与设定值作差，用差去改执行器输出：偏差大输出大，偏差小输出小。稳态误差说明纠正力是否够用，超调量说明纠正是否过猛，通断次数说明执行器的寿命代价。'
    };
  }
};
module.exports = lesson;
