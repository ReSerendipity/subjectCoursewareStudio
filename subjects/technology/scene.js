/* 恒温水箱闭环控制：三维场景与动画。
   动画用的指标直接取 lesson.evaluate() 的同一次仿真结果（带脏检查缓存），
   不另起一套近似模型——否则画面与面板读数会各说各话。 */
window.buildScene = function ({ THREE: T, root, label, scene, sun, hemi }) {
  const K = window.createTechKit(T);
  const A = K.build(root);
  const LESSON = window.LESSON;
  const N = LESSON.stages.length;

  /* 每段一个机位：目标点都在地面以上、距离不穿模（结构测试会逐条验） */
  const targets = [
    { target: [0, 3.6, -1], distance: 12.4, azimuth: .42, polar: 1.32 },
    { target: [-1.6, 4.0, -1], distance: 9.2, azimuth: .18, polar: 1.24 },
    /* 第 3、6 段原先贴着墙拍，画面里只有灰墙与灰盒——机位后拉并侧移，
       让器件、铭牌、管线与墙上板报同时进框 */
    { target: [-2.2, 4.0, -.2], distance: 7.4, azimuth: -.72, polar: 1.24 },
    { target: [3.0, 4.4, -.4], distance: 5.4, azimuth: .3, polar: 1.28 },
    { target: [.6, 4.6, -.6], distance: 7.6, azimuth: .72, polar: 1.18 },
    { target: [-3.2, 3.9, -.8], distance: 8.6, azimuth: -.92, polar: 1.26 },
    { target: [0, 4.2, -1], distance: 11.2, azimuth: .1, polar: 1.06 }
  ];

  /* 讲解标签：全景给环节名（variant 默认），分段给该段的主角器件（detail 变体） */
  label('被控对象 · 保温水槽', -1.6, 5.5, -1, 0);
  label('执行器 · 加热棒', .4, 5.4, -.6, 0);
  label('检测装置 · 铂电阻', -2.6, 5.3, -.4, 0);
  label('控制器 · 温控仪表', 3.0, 5.1, -.3, 0);
  label('反馈通路', .2, 6.4, -.3, 0);
  label('给定值 60 ℃ → 实际值', -1.6, 6.2, -1, 1, 'detail');
  label('反馈线被剪断', .8, 5.0, -.8, 1, 'detail');
  label('探头滞后 τ = 12 s', -2.6, 4.9, -.3, 2, 'detail');
  label('取样点 ≠ 整体水温', -1.2, 4.4, -.2, 2, 'detail');
  label('回差带 b', 3.0, 4.6, .1, 3, 'detail');
  label('通 / 断', 3.0, 3.9, -.6, 3, 'detail');
  label('固态继电器 SSR', 3.0, 4.3, -2.4, 3, 'detail');
  label('u = K·e', 3.4, 5.2, -.2, 4, 'detail');
  label('比例带越窄，纠正越猛', 1.4, 5.6, -.4, 4, 'detail');
  label('冷水补给干扰', -3.6, 5.2, -1.2, 5, 'detail');
  label('阀门开度', -3.3, 4.9, -.9, 5, 'detail');
  label('散热系数 k', -4.6, 4.9, -1.1, 5, 'detail');
  label('稳态误差 e∞', -1.6, 6.0, -1.2, 6, 'detail');
  label('超调量 σ', .6, 5.8, -.8, 6, 'detail');
  label('稳定时间 ts', 2.4, 5.0, -.8, 6, 'detail');
  label('三种控制律对照', 0, 6.8, -1, 6, 'detail');

  /* 仿真结果缓存：只在可控量或段号变化时重算（每帧跑 1800 步是浪费） */
  let cacheKey = '', cache = null;
  const simOf = (values, stage) => {
    const key = stage + '|' + Object.keys(values).map(k => values[k]).join(',');
    if (key !== cacheKey) { cacheKey = key; cache = LESSON.evaluate(values, stage, 0); }
    return cache;
  };

  /* 反馈回路上的两个流动点：沿曲线跑，把"闭环"画成看得见的东西 */
  let loopCurve = null, hotCurve = null;
  {
    const mk = pts => new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v)));
    loopCurve = mk([[-2.6, 5.3, -.5], [-1.2, 6.1, -.2], [.6, 6.0, -.3], [2.2, 5.4, -.4], [3.0, 4.6, -.4]]);
    hotCurve = mk([[3.0, 4.2, -.4], [2.6, 3.9, -.9], [1.9, 3.8, -1.6], [1.0, 3.7, -1.4], [.4, 3.9, -.9]]);
  }

  const state3 = { temp: 20, prevU: 1, blink: 0 };

  return {
    targets,
    setStage(i) {
      A.loop.visible = i >= 0;
      A.wheel.rotation.z = 0;
    },
    update(elapsed, dt, st) {
      const v = (st && st.values) || {};
      const stage = (st && st.stage) || 0;
      const playing = st ? st.playing !== false : true;
      const metrics = simOf(v, stage).metrics;
      const mode = ['hyst', 'open', 'hyst', 'hyst', 'p', 'p', 'compare'][stage];
      /* 综合段同时给三种控制律的结果，没有单一"实测稳态"可跟——那就按设定值走，
         画面只承担示意，具体数字交给面板读数（它们来自同一次仿真）。 */
      const ss = (() => {
        const m = metrics.find(x => x[0] === '实测稳态');
        return m ? parseFloat(m[1]) : (v.setpoint || 60);
      })();
      const duty = (() => {
        const d = metrics.find(x => x[0] === '平均加热占空');
        if (d) return Math.max(0, Math.min(100, parseFloat(d[1])) / 100);
        return .5;
      })();
      const err = (() => { const e = metrics.find(x => x[0] === '稳态误差'); return e ? parseFloat(e[1]) : 0; })();
      /* 水温：播放时向稳态值一阶逼近，暂停就冻住（verify 会断言暂停时时钟不再推进） */
      if (playing) {
        const goal = mode === 'compare' ? (v.setpoint || 60) : (isFinite(ss) ? ss : (v.setpoint || 60));
        state3.temp += (goal - state3.temp) * Math.min(1, dt * .6);
        state3.blink += dt;
      }
      const heatOn = mode === 'open' ? 1 : duty;
      A.M.heat.emissiveIntensity = .25 + heatOn * 3.4 + (mode === 'hyst' ? Math.max(0, Math.sin(state3.blink * 2.2)) * .8 : 0);
      A.rod.material = A.M.heat;
      A.water.material = A.M.water;
      const t01 = Math.max(0, Math.min(1, (state3.temp - 20) / 80));
      A.M.water.color.setHSL(.53 - t01 * .04, .38 + t01 * .12, .52 + t01 * .1);
      A.M.water.opacity = .7 + t01 * .12;
      A.rotor.rotation.y += (playing ? dt * (2.2 + duty * 3.4) : 0);
      A.wheel.rotation.z = (v.disturb || 0) / 60 * 3.2;
      A.led.material = duty > .02 ? A.M.led : A.M.ledOff;
      /* 流动点：一个从传感器跑向控制器（反馈），一个从控制器跑向执行器（给定） */
      if (loopCurve && hotCurve) {
        const p = playing ? (elapsed * .22) % 1 : .35;
        const q = playing ? (elapsed * .3 + .5) % 1 : .6;
        loopCurve.getPoint(p, A.pulse.position);
        hotCurve.getPoint(q, A.pulse2.position);
        A.pulse.material = A.M.loopHot; A.pulse2.material = A.M.loop;
      }
      /* 偏差越大，反馈管越亮：把抽象的 e 变成可见的信号强度 */
      A.M.loop.opacity = .5 + Math.min(.45, Math.abs(err) / 40 + .18);
      A.M.loopHot.opacity = .55 + Math.min(.4, heatOn * .5);
      /* 第 2 段（开环）把反馈管隐去：结构差异要在画面上直接看见 */
      A.loop.visible = mode !== 'open';
    }
  };
};
