/* 银镜反应 · 醛基的检验（化学专题课件）
   内容口径按人教版「乙醛」节与实验活动：银氨溶液现配现用、水浴加热、试管洁净度决定成膜形貌。
   仿真是一阶集总模型（见 modelNotes），用来讲清"为什么是镜面而不是黑色沉淀"；
   它不是定量实验数据，也不进应试答案。 */
const range = (label, min, max, value, unit, step = 1) => ({ label, min, max, value, unit, step });
const step = (key, group, title, text, formula, controls = []) => ({ key, group, label: title, title, text, formula, controls });

const lesson = {
  id: 'silver', subject: '高中化学', title: '银镜反应 · 醛基的检验',
  kicker: '选择性必修3 · 乙醛与银氨溶液', subtitle: '一层银是怎么在试管壁上长出来的',
  sky: 0xdfe8ee, ground: 0x8f9a92,
  controls: {
    ammonia: range('氨水加入量', 0, 100, 62, '%', 1),
    clean: range('试管内壁洁净度', 0, 100, 86, '%', 1),
    temp: range('水浴温度', 20, 100, 65, '℃', 1),
    time: range('反应时间', 0, 20, 8, 'min', 0.5),
    aldehyde: range('乙醛用量', 0, 40, 12, 'μL', 1),
    agno3: range('硝酸银溶液', 0.5, 3, 1, 'mL', 0.1),
    stand: range('配好后放置', 0, 24, 0, 'h', 1)
  },
  stages: [
    step('stage1', '', '第 1 段 · 一支试管怎么变成一面镜子',
      '试管浸在水浴里，内壁正在长出一层银。这层银不是"染上去"的：溶液里的 Ag⁺ 被乙醛还原成单质银，在玻璃壁上逐处成核，核与核连成片才成为镜面。左台是 2% 硝酸银、稀氨水与乙醛，中间是水浴锅，右边是同一支试管在壁面洁净度不同时的两种结局。',
      'CH₃CHO + 2Ag(NH₃)₂OH ⟶ CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O',
      ['temp', 'time']),
    step('stage2', '试剂', '第 2 段 · 银氨溶液要"恰好溶解"',
      '向硝酸银溶液里滴稀氨水：先出现棕色沉淀（AgOH／Ag₂O 一类碱性产物），继续滴到沉淀恰好溶解为止。这一步的余量决定后面一切：氨水不够，银没配完、体系里还有沉淀；氨水过量，多余 NH₃ 把配离子稳得更牢、氧化能力下降，反应明显变慢，膜长得薄而发灰。教材口径是"至最初产生的沉淀恰好溶解"，且必须现配现用。',
      'AgOH + 2NH₃·H₂O ⟶ [Ag(NH₃)₂]OH + 2H₂O（先出沉淀，滴到恰好溶解）',
      ['ammonia', 'agno3']),
    step('stage3', '壁面', '第 3 段 · 同一锅试剂，两种结局',
      '把洁净度拉低：壁面残留油脂或灰尘时，银在溶液里就到处成核，出来是一包松散黑色颗粒，沉底或糊成黑斑；壁面足够洁净（热 NaOH 液洗过、蒸馏水淋洗），核沿壁面均匀铺开并连成膜，才是镜面。本段只有洁净度有意义，其余控件停在中间值——看的是形貌而不是快慢。',
      '形貌判据：壁面可用成核位点不足 → 颗粒状黑沉',
      ['clean']),
    step('stage4', '温度', '第 4 段 · 为什么必须用水浴',
      '不能把试管直接架在火焰上：局部过热让还原失控，一瞬间析出粗颗粒银（先黑），膜挂不住还会剥落；碱性银氨溶液高温久置可能生成对撞击敏感的 Ag₃N 一类爆炸性副产物。水浴把温度钳在 60–70 ℃，速率交给配离子浓度与时间，膜才有一层层长的余地。',
      'k(T) ∝ exp[−Ea/R · (1/T − 1/333.15)]',
      ['temp', 'time']),
    step('stage5', '计量', '第 5 段 · 醛基给多少电子，银就长多少',
      '1 个醛基氧化成羧酸（氨性里成羧酸铵）给出 2 个电子，正好还原 2 个 Ag⁺，所以 n(Ag) = 2n(CH₃CHO) 是析出量的上限来源。乙醛不足时它是限量试剂，银长不满；乙醛足量时银离子是限量试剂，还原率封顶在化学计量点。拖动两个加料量，看曲线在哪里转折。',
      'n(Ag) = 2 · n(CH₃CHO)；不足者决定上限',
      ['aldehyde', 'agno3', 'time']),
    step('stage6', '对照', '第 6 段 · 失败形态与它的原因',
      '三种典型失败与合格镜面并排：氨水过量（反应变慢，膜薄而发灰，成膜率约八成）、壁面不洁（黑色颗粒悬浮，几乎不成膜）、直接加热（速率最高但先黑后剥）。本段固定控件，读数是四个工况的对比，不是当前参数下的结果。',
      '失败模式：过量 NH₃／污染壁面／局部过热',
      []),
    step('stage7', '收尾', '第 7 段 · 应用与废液：这瓶溶液不能过夜',
      '反应用处：检验醛基；葡萄糖等还原糖经开链形式给出醛基，同样能出阳性；工业镀镜与保温瓶胆镀银是同一原理。收尾两条硬规矩：银氨溶液必须现配现用，放置数小时后可能生成爆炸性沉淀，严禁存放后再加热；实验后含银废液倒进指定回收桶，不直接进水槽。',
      '现配现用；含银废液分类回收',
      ['stand'])
  ],
  legend: [['#d7dde2', '银镜（连片膜）'], ['#3a3a3c', '黑色银颗粒'], ['#9ec9e8', '水浴'], ['#e8c96a', '加料台']],
  modelNotes: [
    '一阶集总：还原份额 x = 1 − exp(−k·t)，k = 配离子有效度 × 温度因子 × 基准速率；忽略扩散层、对流与壁面电荷，厚度只用于比较趋势，不是椭偏仪读数。',
    '形貌两行读数按主相归类：判为镜面时"黑沉比例"记 0，判为颗粒时"银镜成膜率"记 0，两者互斥，不代表同一批银被分成两堆。',
    'Ag₃N 风险按"放置时长 × 是否高温"做定性分级，不给半衰期或阈值浓度——那需要真实配制浓度与温度史。',
    '换算常数：2% 硝酸银按 0.118 mol/L；乙醛按密度 0.784 g/mL、M = 44.05 g/mol 折摩尔；镀银面积取试管浸没段内壁 18 cm²，ρ(Ag) = 10.49 g/cm³。'
  ],
  notes: [
    '教学模型假设：恒温水浴、瞬时混合、忽略氨挥发与 Ag₂O 中间过程动力学；数值用于建立"计量—速率—形貌"三者的直觉，不可作为定量实验数据或应试答案。',
    '安全声明：真实实验须教师演示；银氨溶液严禁久置后加热；含银废液分类回收。本课件不替代实验操作规范。'
  ],
  evaluate(v, stage) {
    const MM_AG = 118, M_PER_ML = 107.87 / 1000, MM_ALD = 17.8, RHO_AG = 10.49, AREA = 18;
    const smooth = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const nAg = MM_AG * v.agno3, nAld = MM_ALD * v.aldehyde;
    const act = smooth(v.ammonia, 20, 55) * (1 - 0.65 * Math.max(0, (v.ammonia - 82) / 18));
    const fT = Math.exp(-5000 * (1 / (v.temp + 273.15) - 1 / 333.15));
    const x = 1 - Math.exp(-0.28 * act * fT * v.time);
    const stoich = Math.min(1, (2 * nAld) / Math.max(1e-9, nAg));
    const frac = x * stoich, mass = nAg * frac * M_PER_ML;
    const mscore = smooth(v.clean, 52, 88) * (1 - 0.75 * Math.max(0, (v.temp - 78) / 22)) * (0.35 + 0.65 * act);
    const mirror = mscore >= 0.5;
    const coverage = 0.6 + 0.4 * smooth(v.clean, 52, 88);
    const filmPct = mirror ? Math.round(100 * coverage * frac) : 0;
    const darkPct = mirror ? 0 : Math.round(100 * (1 - mscore) * frac);
    const thick = mirror && mass > 0 ? Math.round((mass / 1000 / RHO_AG / AREA) * 1e7) : 0;
    const risk = v.stand > 4 ? '禁止再加热：配好已放置 ' + Math.round(v.stand) + ' h，可能生成对撞击敏感的爆炸性沉淀'
      : v.temp > 85 ? '危险：碱性银氨液被加热到 ' + Math.round(v.temp) + ' ℃，局部过热且伴爆炸性副产物风险'
      : act < 0.6 ? '偏钝：氨水过量，配离子氧化能力被压住' : '正常：现配现用、水浴控温';
    const fmt = n => (Math.round(n * 10) / 10).toFixed(1);
    const run = p => {
      const q = Object.assign({}, v, p);
      const a2 = smooth(q.ammonia, 20, 55) * (1 - 0.65 * Math.max(0, (q.ammonia - 82) / 18));
      const f2 = Math.exp(-5000 * (1 / (q.temp + 273.15) - 1 / 333.15));
      const x2 = 1 - Math.exp(-0.28 * a2 * f2 * q.time);
      const m2 = smooth(q.clean, 52, 88) * (1 - 0.75 * Math.max(0, (q.temp - 78) / 22)) * (0.35 + 0.65 * a2);
      return { x: x2, mirror: m2 >= 0.5, ms: m2 };
    };
    if (stage === 5) {
      const ok = run({ ammonia: 62, clean: 90, temp: 65, time: 10 });
      const excess = run({ ammonia: 96, clean: 90, temp: 65, time: 10 });
      const dirty = run({ ammonia: 62, clean: 24, temp: 65, time: 10 });
      const flame = run({ ammonia: 62, clean: 90, temp: 98, time: 3 });
      const film = o => (o.mirror ? Math.round(100 * o.x) : 0);
      const dark = o => (o.mirror ? 0 : Math.round(100 * (1 - o.ms) * o.x));
      return {
        metrics: [['合格镜面 · 成膜率', film(ok) + ' %'], ['氨水过量 · 成膜率', film(excess) + ' %'],
          ['壁面不洁 · 黑沉', dark(dirty) + ' %'], ['直接加热 · 黑沉', dark(flame) + ' %'],
          ['合格镜面 · 还原率', Math.round(100 * ok.x) + ' %'], ['氨水过量 · 还原率', Math.round(100 * excess.x) + ' %']],
        status: film(ok) > 60 && film(excess) < film(ok) && !dirty.mirror ? 'good' : 'watch',
        headline: '三种失败形态与合格镜面并排',
        explanation: '氨水过量把配离子的氧化能力压住，同样 10 分钟只走到八成；壁面不洁时同样多的银长成颗粒而不是膜；直接加热速率最高，但膜粗而脆，先黑后剥。三条对照说的是同一件事：银镜反应要的不是"银"，是"均匀连片的银膜"。'
      };
    }
    const heads = ['银在试管壁上成核、长连成片',
      act < 0.6 ? '氨水加过了：反应变慢，膜薄而灰' : '沉淀恰好溶解，配离子就位',
      mirror ? '壁面够洁净，银膜连得起来' : '壁面残留让银长成颗粒',
      v.temp > 85 ? '温度越界：速率快但形貌坏，还带安全风险' : '水浴把速率钳在能成膜的区间',
      nAld * 2 < nAg ? '乙醛不足：银长不满' : '银离子是限量试剂：还原率封顶',
      '三种失败形态并排对照',
      v.stand > 4 ? '放置过久：严禁再次加热' : '现配现用，含银废液回收'];
    const expls = ['析出的单质银以壁面为基底成核，核间距小且连成片时，可见光被连续金属面反射，看上去就是镜子；核孤立时是一包黑颗粒——同样多的银，形貌不同观感完全不同。',
      '先出棕色沉淀、滴到恰好溶解，是 Ag⁺ 转成 [Ag(NH₃)₂]⁺ 的过程。再加氨水，多余 NH₃ 让配离子更稳、氧化性更弱，速率掉下来，膜长得薄；不加够则银没配完，沉淀干扰观察。',
      '洁净度决定形貌而不是快慢：油脂与灰尘提供随机成核位点，银在溶液本体里就成核成颗粒。热 NaOH 液洗壁再淋蒸馏水，是把这个变量控制住的办法。',
      '水浴不是"温和一点"的修辞：它把温度上限锁在 100 ℃ 以下且均匀。超过 80 ℃ 速率因子还在涨，但膜层变粗变脆，同时碱性银氨溶液有生成爆炸性含银副产物的风险。',
      '1 个醛基给 2 个电子，对应 2 个 Ag⁺。低于计量点时乙醛是限量试剂，高于时银离子是限量试剂，还原率曲线在计量点转折——这条转折就是"用现象读化学计量"的落点。',
      '对照位的三格用同一套动力学，每次只换一个变量（氨水量、壁面洁净度、加热方式）。把失败拆成单一变量的偏离，比背三条结论更容易迁移。',
      '用处侧：醛基检验、还原糖检验（葡萄糖经开链给出醛基）、镀镜与瓶胆镀银同一原理。规矩侧：银氨溶液严禁久置后加热、含银废液分类回收，这是操作规范不是口号。'];
    const at = stage === undefined ? 0 : stage;
    return {
      metrics: [['银镜成膜率', filmPct + ' %'], ['黑沉比例', darkPct + ' %'], ['析出银', fmt(mass) + ' mg'],
        ['银膜厚度', thick ? thick + ' nm' : '不成膜'], ['Ag⁺ 还原率', Math.round(100 * frac) + ' %'],
        ['壁面形貌', mirror ? '连续镜面' : '颗粒状黑沉'], ['风险', risk]],
      status: v.stand > 4 || v.temp > 85 ? 'danger' : filmPct > 70 ? 'good' : frac < 0.2 ? 'watch' : 'normal',
      rate: frac,
      headline: heads[Math.min(at, heads.length - 1)],
      explanation: expls[Math.min(at, expls.length - 1)]
    };
  }
};
module.exports = lesson;
