const range=(label,min,max,value,unit='',step=1)=>({label,min,max,value,unit,step,type:'range'});
const step=(label,group,title,body,formula='',controls=[],extra={})=>({label,group,title,body,formula,controls,...extra});

const biology={
 id:'biology',subject:'高中生物',title:'光合作用 · 叶绿体里的工厂',
 kicker:'必修1 · 细胞的能量供应和利用',subtitle:'光反应 · 碳反应 · 两条回路同时运行',
 sky:0x071d18,ground:0x0b2a21,
 controls:{
  light:range('相对光照强度',0,100,65,'%'),
  co2:range('相对 CO₂ 供应',0,100,65,'%'),
  temp:range('环境温度',0,50,25,'°C'),
  water:range('相对水分供应',0,100,80,'%')
 },
 stages:[
  step('全景','','光能，怎样变成糖里的化学能',
   '叶绿体是绿色植物进行光合作用的主要场所。类囊体薄膜上进行光反应，把光能转化为 ATP、NADPH 中的化学能；叶绿体基质中进行碳反应，利用 ATP、NADPH 把 CO₂ 还原为糖类。两个阶段同时进行，靠 ATP/NADPH 与 ADP、Pi、NADP⁺ 的往返相互联系。',
   'CO₂ + H₂O —光能、叶绿体→ (CH₂O) + O₂',['light','co2']),
  step('叶绿体','结构','双层膜、基粒与基质',
   '叶绿体外面包着双层膜；内部有基粒和基质。基粒由许多类囊体堆叠而成，类囊体薄膜上分布光合色素和光反应有关的蛋白质；碳反应相关的酶主要分布在叶绿体基质中。基粒之间由基质片层相连，形成一个连续的膜系统。',
   '类囊体薄膜：光反应　｜　叶绿体基质：碳反应',[]),
  step('光与水','光反应','吸收光能，水被光解',
   '光合色素吸收光能并传递到光系统Ⅱ反应中心。水在类囊体腔一侧被分解，释放 O₂、H⁺ 和电子。光合作用释放的氧气来自水，不来自 CO₂。电子沿传递链继续传递，H⁺ 在类囊体腔中积累。',
   '2H₂O —光、光系统Ⅱ→ O₂ + 4H⁺ + 4e⁻',['light','water'],
   {callout:{title:'关键事实：O₂ 的来源',body:'同位素标记实验证明，光合作用释放的 O₂ 全部来自水；CO₂ 中的氧进入有机物。'}}),
  step('光反应','光反应','电子传递，建立质子梯度',
   '电子沿类囊体薄膜上的传递链传递，同时 H⁺ 被泵入类囊体腔，形成跨膜质子梯度。H⁺ 经 ATP 合酶回流到基质，驱动 ADP 与 Pi 合成 ATP；NADP⁺ 接受电子和 H⁺ 形成 NADPH。光反应把光能转化为 ATP、NADPH 中的化学能，它们的主要去向是碳反应。',
   'ADP + Pi —H⁺ 梯度→ ATP；NADP⁺ + H⁺ + 2e⁻ → NADPH',['light']),
  step('能量载体','衔接','ATP、NADPH：两个阶段的连接',
   'ATP 和 NADPH 在类囊体薄膜上生成，扩散到基质中被碳反应利用；用过的 ADP、Pi 和 NADP⁺ 回到类囊体薄膜，再次参与光反应。载体不断循环，所以光反应与碳反应同时进行、相互依存。ATP/NADPH 不是光反应的“终点”，而是连接两个阶段的能量与还原力载体。',
   'ATP ⇄ ADP + Pi　；　NADPH ⇄ NADP⁺ + H⁺',['light','co2']),
  step('CO₂固定','碳反应','CO₂ 固定，把无机碳接进有机分子',
   '在叶绿体基质中，CO₂ 与五碳化合物（C₅，RuBP）结合，在 RuBisCO 催化下形成两个三碳化合物（C₃）。这一步是 CO₂ 固定，把无机碳引入有机分子体系。此过程不产生 O₂，氧气的去路与 CO₂ 无关。',
   'CO₂ + C₅ → 2C₃',['co2']),
  step('还原','碳反应','C₃ 还原与 C₅ 再生',
   'C₃ 在 ATP 和 NADPH 的作用下被还原，部分产物用于合成糖类等有机物，其余经过一系列反应再生 C₅，使碳反应循环继续。碳反应不直接需要光，但依赖光反应提供的 ATP、NADPH；停止光照后载体不能补充，碳反应也会随之停止。',
   'C₃ + ATP + NADPH → 糖类 + C₅（再生）',['light','co2']),
  step('影响因素','探究','谁最“卡”，谁就限制速率',
   '光照、CO₂ 供应、温度、水分都会影响光合作用。其他条件适宜时，提高某个因素可使速率上升；超过饱和点后继续提高，速率不再明显增加。温度过高会降低酶活性，过低也会减慢反应。四个因素中当前供应最不足的那一项，就是主要限制因素。本课件没有模拟呼吸作用，相对速率不能当作净光合速率。',
   '实际速率受最小因素制约；高温使酶活性下降',['light','co2','temp','water'])
 ],
 legend:[['#7fe0bd','类囊体膜与基粒'],['#f4c95d','光子 · ATP · 糖类'],['#b29ce8','NADPH / NADP⁺'],['#8fc7e8','水 · CO₂ · O₂ 与物质流']],
 notes:[
  'O₂ 只来自水的光解；CO₂ 中的氧进入有机物，二者不能混为一谈。',
  '光反应在类囊体薄膜、碳反应在叶绿体基质；ATP/NADPH 是连接物，不是光反应的终点。',
  '光反应与碳反应同时进行、相互依存，不是“光反应做完再做碳反应”的传送带。',
  '本课件未模拟呼吸作用，相对光合指数 ≠ 净光合速率；三条速率都是相对教学值（上限 100），不是实测数据。',
  'CO₂ = 0 时：碳反应与糖输出为 0，但水的光解和 O₂ 仍继续；ATP/NADPH 缓冲池积累后，光反应速率从高位逐步降到约 30% 的低位，并非瞬间归零。',
  '温度 50 °C 时碳反应相关酶活性下降，速率明显低于 25 °C，并不是温度越高越好。C₃ / C₅ 两根小条表示相对池大小，用于观察“停 CO₂ → C₃↓、C₅↑”的趋势。'
 ],
 bioModel(v,B=0.4){
  const sat=(x,s)=>Math.max(0,Math.min(1,x/s));
  const lightF=sat(v.light,60),co2F=sat(v.co2,60),waterF=sat(v.water,50);
  const t=v.temp;
  const lightT=t<=38?1:1-0.55*Math.min(1,(t-38)/12);
  const calvinT=0.25+0.75*Math.exp(-((t-25)**2)/200);
  const P=100*lightF*waterF*lightT;
  const D=100*co2F*calvinT;
  const lightRate=P*(1-0.7*Math.max(0,Math.min(1,(B-0.4)/0.6)));
  const carbon=Math.min(D,P+18*Math.max(0,B-0.05));
  const sugar=carbon*0.72;
  const factors={light:lightF,co2:co2F,water:waterF,temp:calvinT};
  let key='none',min=1.00001;
  for(const k of ['light','co2','water','temp'])if(factors[k]<min){min=factors[k];key=k;}
  return {P,D,lightRate,carbon,sugar,factors,limit:min>=0.999?'none':key,lightT,calvinT};
 },
 evaluate(v,stage,elapsed){
  const cfg=(this&&this.controls)?this:(typeof window!=='undefined'?window.LESSON:this);
  const bm=(this&&typeof this.bioModel==='function')?this.bioModel:(typeof window!=='undefined'?window.LESSON.bioModel:null);
  if(!cfg._bioSim)cfg._bioSim={B:0.4,last:null};
  const sim=cfg._bioSim;
  if(sim.last===null||elapsed<sim.last-1e-6||elapsed===0){sim.B=0.4;sim.last=elapsed;}
  const dt=Math.max(0,Math.min(.5,elapsed-sim.last));sim.last=elapsed;
  let m=bm(v,sim.B);
  if(dt>0){
   const target=m.D<0.5?1:(m.P>=m.D?0.4+0.6*(1-m.D/Math.max(m.P,.001)):0.05+0.35*(m.P/Math.max(m.D,.001)));
   const tau=target>sim.B?1.8:.9;
   sim.B+=(target-sim.B)*(1-Math.exp(-dt/tau));
   sim.B=Math.max(.02,Math.min(1,sim.B));
   m=bm(v,sim.B);
  }
  const c3=Math.max(.08,Math.min(.95,.12+.7*m.D/100));
  const c5=Math.max(.08,Math.min(.95,.15+.65*Math.min(1,sim.B/.55)*(1-.55*m.D/100)));
  const labels={light:'光照',co2:'CO₂',water:'水分',temp:'温度',none:'无单一限制'};
  const limitKey=sim.B<.09&&m.P<.5?'light':m.limit;
  const limitLabel=labels[limitKey];
  const pct=x=>Math.round(x)+' %';
  const carbon=+m.carbon.toFixed(2),sugar=+m.sugar.toFixed(2),lightRate=+m.lightRate.toFixed(2);
  let status='normal',headline='两个阶段同时进行',explanation='光反应与碳反应通过 ATP/NADPH 与 ADP、Pi、NADP⁺ 相互联系；提高已经充足的因素，不能替代当前最小的那个因素。';
  if(v.light===0){status='warning';headline='无光 · 光反应停止';explanation='没有光，水的光解与 ATP/NADPH 的生成停止；缓冲池耗尽后，碳反应也停止。';}
  else if(v.water===0){status='warning';headline='缺水 · 光反应受限';explanation='水是水的光解的原料。水分供应为 0 时光反应受限，O₂ 停止产生，碳反应随后因缺少 ATP/NADPH 而停止。';}
  else if(v.co2===0){status='warning';headline='缺 CO₂ · 碳反应停，光反应仍在运行';explanation='糖输出为 0；水的光解、O₂ 与光反应仍继续。ATP/NADPH 缓冲池积累后，光反应速率会从高位逐步下降，并稳定在约 30% 的低位，并非瞬间归零。';}
  else if(v.temp>=42){status='warning';headline='高温 · 酶活性下降';explanation='温度超过适宜范围后，碳反应相关酶活性下降；速率回落，并不是温度越高越好。';}
  else if(limitKey!=='none'){headline='当前限制：'+limitLabel;explanation='其他因素充足时，继续提高它们不能解除“'+limitLabel+'”的卡位；应改善当前最小项。';}
  return {metrics:[['光反应速率',pct(lightRate)],['碳反应速率',pct(carbon)],['糖输出',pct(sugar)],['主要限制',limitLabel]],status,headline,explanation,
   rate:carbon,lightRate,carbon,sugar,buffer:+sim.B.toFixed(3),c3:+(c3*100).toFixed(1),c5:+(c5*100).toFixed(1),
   factors:m.factors,limit:limitKey,limitLabel,noLight:v.light===0,temp:v.temp,co2:v.co2,water:v.water,light:v.light};
 }
};
module.exports=biology;
