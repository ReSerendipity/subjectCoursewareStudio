const range=(label,min,max,value,unit,step)=>({type:'range',label,min,max,value,unit,step});
const step=(label,group,title,body,formula,controls,extra={})=>({label,group,title,body,formula,controls,...extra});

const lesson={
 id:'math',subject:'高中数学',title:'一刀，切出圆锥曲线',kicker:'选择性必修 · 圆锥曲线与方程',subtitle:'旋转截面 · 观察轨迹 · 对照方程',
 sky:0x0a0f15,ground:0x2b333b,
 controls:{
  angle:range('截面倾角 α',0,85,30,'°',0.5),
  height:range('平面纵截距 h',0.5,4,2,'',0.1)
 },
 stages:[
  step('全景','总览','同一个圆锥，四种截线',
   '同一个双圆锥，被一个平面以不同倾角切开，会依次得到圆、椭圆、抛物线和双曲线。半顶角固定为 30°，平面与水平面的夹角为 α，平面在 y 轴上的截距为 h。拖动两个滑条，观察截线如何连续变化；点击底部段落，逐段对照定义、方程与离心率。',
   '双圆锥：x² + z² = y²/3（半顶角 30°）\n截平面：y = m x + h，m = tan α',
   ['angle','height'],
   {callout:{title:'四个量，一条光谱',body:'半顶角 β=30°、截面倾角 α、截距 h、离心率 e。α 与 β 决定类型，h 决定大小与位置。'}}),
  step('锥与刀','截面','30° 半顶角，60° 临界角',
   '圆锥的母线与轴成 30°，因此与水平面成 60°。临界情形出现在平面与一条母线平行时：α = 60°。这不是随意选定的角度，而是由半顶角 30° 推出的。平面倾斜但未到 60° 时，只截一叶，交线闭合；超过 60° 后，平面同时截到两叶。',
   '母线与轴成 30°，与水平面成 60°\n临界：α = 60° ⇔ 平面平行于一条母线',
   ['angle','height'],
   {preset:{angle:30,height:2},callout:{title:'临界角是 60°',body:'母线与水平面成 60°，所以“平面平行母线”对应 α=60°，不是 45°。'}}),
  step('圆与椭圆','截线','闭合的截线：圆与椭圆',
   '当 α = 0° 时，平面水平，截线是圆。让平面倾斜但保持 α < 60°，截线变为椭圆：它仍然闭合，但到两个焦点的距离之和保持不变。圆是 e = 0 的特殊椭圆，两个焦点重合。改变 h 会平移并缩放截线，但不改变离心率。',
   '圆：α=0°，e=0，两焦点重合\n椭圆：0<α<60°，0<e<1\n|PF₁|+|PF₂|=2a>|F₁F₂|',
   ['angle','height'],
   {preset:{angle:35,height:2.5},callout:{title:'圆是椭圆的特例',body:'α=0° 时 e=0，两个焦点重合；不要把它当成另一类曲线。'}}),
  step('抛物线','截线','与母线平行：抛物线',
   '当 α = 60° 时，平面平行于一条母线，交线不再闭合，成为抛物线。抛物线上任意一点到焦点 F 的距离，等于它到准线 l 的距离。模型只显示有限边界内的部分；曲线本身继续向外延伸，不能把截断处当作端点。',
   'α=60°，e=1\n|PF| = d(P, l)\n显示边界不是曲线本身的端点',
   ['angle','height'],
   {preset:{angle:60,height:2},callout:{title:'抛物线不是半个椭圆',body:'e=1 是椭圆与双曲线之间的临界情形；曲线只有一支，且不闭合。'}}),
  step('双曲线','截线','截到两叶：双曲线',
   '当 60° < α < 90° 时，平面同时截到双圆锥的两叶，得到两支曲线。双曲线上的点到两个焦点的距离之差的绝对值为常数 2a。只截到一叶的平面不会产生双曲线；两支是同一个平面与两叶圆锥共同作用的结果。',
   '60°<α<90°，e>1\n||PF₁|−|PF₂||=2a<|F₁F₂|',
   ['angle','height'],
   {preset:{angle:73,height:3},callout:{title:'双曲线必须两叶',body:'平面要同时截到上、下两叶，才会出现两支；显示边界之外仍继续延伸。'}}),
  step('离心率','统一','一个 e，把四类曲线排成光谱',
   '离心率 e 把四类曲线排成一条光谱：e = 0 是圆，0 < e < 1 是椭圆，e = 1 是抛物线，e > 1 是双曲线。对半顶角 30° 的圆锥，e = sin α / cos 30°。e 只由倾角 α 决定，与高度 h 无关；h 改变截线的位置和大小。',
   'e = sin α / cos 30°\n圆 e=0；椭圆 0<e<1\n抛物线 e=1；双曲线 e>1',
   ['angle','height'],
   {preset:{angle:45,height:2.5},callout:{title:'e 与 h 分工不同',body:'α 改变 e 和类型；h 只改变截线的位置与尺度，不改变 e。'}}),
  step('统一方程','解析','消去 y，让几何与代数相遇',
   '把平面方程 y = m x + h 代入圆锥方程 x² + z² = y²/3，消去 y，得到 xz 平面上的二次方程。x² 项系数 A = 1 − m²/3 的符号决定类型：A > 0 椭圆，A = 0 抛物线，A < 0 双曲线。注意这是投影方程，不是截平面内的标准方程；判断曲线形状仍以真实截线和离心率 e 为准。',
   '(1−m²/3)x² + z² − (2mh/3)x − h²/3 = 0\nA=1−m²/3：A>0 椭圆；A=0 抛物线；A<0 双曲线',
   ['angle','height'],
   {preset:{angle:50,height:2.5},callout:{title:'别混淆两个坐标系',body:'A 的符号来自 xz 投影方程；截平面内的标准方程和 e 才直接对应真实曲线。'}})
 ],
 legend:[['#ffcf7a','截平面'],['#ffc86a','真实交线'],['#9fd0e4','双圆锥'],['#7ce7ff','焦点 / 测量']],
 notes:[
  '圆锥半顶角固定 30°；交线由平面与圆锥方程的解析交点实时计算。',
  '抛物线与双曲线在有限模型边界处截断，曲线本身继续延伸。',
  '投影方程用于观察系数变号；截平面内的标准方程与离心率 e 才直接对应曲线形状。'
 ],
 evaluate(v){
  const a=Number(v.angle??30),h=Number(v.height??2),rad=a*Math.PI/180,m=Math.tan(rad),e=Math.sin(rad)/Math.cos(Math.PI/6);
  const kind=a<0.25?'圆':Math.abs(a-60)<0.25?'抛物线':a<60?'椭圆':'双曲线';
  const A=1-m*m/3,D=-2*m*h/3,E=-h*h/3;
  const sgn=x=>x>=0?'+ ':'− ';
  const equation='('+A.toFixed(3)+')x² + z² '+sgn(D)+Math.abs(D).toFixed(3)+'x '+sgn(E)+Math.abs(E).toFixed(3)+' = 0';
  let explanation;
  if(kind==='圆')explanation='α=0°：水平截面。e=0；h 增大时圆半径按 h/√3 成比例增大。';
  else if(kind==='椭圆')explanation='0°<α<60°：平面只截一叶，交线闭合。e='+e.toFixed(3)+'；h 改变椭圆大小与位置，不改变 e。';
  else if(kind==='抛物线')explanation='α=60°：平面平行于一条母线，交线不闭合。e=1；h 改变抛物线顶点位置与开口尺度。';
  else explanation='60°<α<90°：平面同时截到两叶，得到两支。e='+e.toFixed(3)+'；h 改变两支的位置与尺度。';
  return {kind,e,m,A,metrics:[['截线类型',kind],['离心率 e',e.toFixed(3)],['平面高度 h',h.toFixed(1)]],status:'normal',headline:'当前截线：'+kind,explanation,equation};
 }
};
module.exports=lesson;
