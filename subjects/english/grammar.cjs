(function(root,factory){
 const G=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=G;
 if(typeof window!=='undefined')window.RelativeGrammar=G;
})(typeof window!=='undefined'?window:globalThis,function(){
 const ANTECEDENTS={
  person:{label:'人',word:'the scientist',short:'scientist',main:'The scientist ___ won a prize.'},
  thing:{label:'物',word:'the book',short:'book',main:'The book ___ is useful.'},
  place:{label:'地点',word:'the school',short:'school',main:'This is the school ___.'},
  time:{label:'时间',word:'the day',short:'day',main:'I still remember the day ___.'},
  reason:{label:'原因',word:'the reason',short:'reason',main:'Tell me the reason ___.'}
 };
 const PRONOUNS={
  who:{label:'who',role:'subject',roleLabel:'主语'},
  whom:{label:'whom',role:'object',roleLabel:'宾语'},
  whose:{label:'whose',role:'possessive',roleLabel:'定语'},
  which:{label:'which',role:'object',roleLabel:'宾语'},
  that:{label:'that',role:'subject',roleLabel:'主语'},
  where:{label:'where',role:'adverbial',roleLabel:'状语'},
  when:{label:'when',role:'adverbial',roleLabel:'状语'},
  why:{label:'why',role:'adverbial',roleLabel:'状语'}
 };
 const ROLES=['subject','object','possessive','adverbial'];
 const ROLE_LABELS={subject:'主语',object:'宾语',possessive:'定语',adverbial:'状语'};
 const MATRIX={
  person:['who / that','whom / that','whose','—'],
  thing:['which / that','which / that','whose','—'],
  place:['which / that','which / that','whose','where'],
  time:['which / that','which / that','whose','when'],
  reason:['which / that','which / that','whose','why']
 };
 const ANTECEDENT_OPTIONS=[['person','人 · the scientist'],['thing','物 · the book'],['place','地点 · the school'],['time','时间 · the day'],['reason','原因 · the reason']];
 const PRONOUN_OPTIONS=[['who','who'],['whom','whom'],['whose','whose'],['which','which'],['that','that'],['where','where'],['when','when'],['why','why']];
 const CLAUSE_OPTIONS=[['restrictive','限制性（无逗号）'],['nonrestrictive','非限制性（加逗号）']];
 const RULES={
  who:'先行词指人，从句缺主语 → who / that。',
  whom:'先行词指人，从句缺宾语 → whom / that（口语可用 who）。',
  whose:'所属关系 → whose + 名词；人和物都可以。',
  which:'先行词指物/地点/时间/原因，从句缺主语或宾语 → which / that。',
  that:'限制性从句，指人或物，缺主语或宾语 → that；非限制性和介词后不用 that。',
  where:'地点 + 从句缺地点状语 → where = in/at which。',
  when:'时间 + 从句缺时间状语 → when = in/on which。',
  why:'原因 + 从句缺原因状语 → why = for which。'
 };
 function roleFor(a,p){
  if(p==='that')return (a==='person'||a==='thing')?'subject':'object';
  return PRONOUNS[p]?PRONOUNS[p].role:'object';
 }
 function clauseFor(a,p){
  switch(p){
   case 'who':return 'who discovered radium';
   case 'whom':return 'whom we invited';
   case 'whose':return a==='thing'?'whose cover is torn':a==='place'?'whose gate is open':a==='time'?'whose weather was perfect':a==='reason'?'whose explanation is unclear':'whose research changed medicine';
   case 'which':return a==='place'?'which we visited':a==='time'?'which we spent together':a==='reason'?'which he gave':'which I borrowed';
   case 'that':return a==='person'?'that discovered radium':a==='thing'?'that explains the result':a==='place'?'that we visited':a==='time'?'that we spent together':'that he gave';
   case 'where':return 'where we first met';
   case 'when':return 'when we first met';
   case 'why':return 'why he left';
   default:return 'which I borrowed';
  }
 }
 function validFor(a,p,c,role){
  if(!ANTECEDENTS[a]||!PRONOUNS[p])return false;
  if(c==='nonrestrictive'&&p==='that')return false;
  if(c==='nonrestrictive'&&p==='why')return false;
  if(p==='who'||p==='whom')return a==='person';
  if(p==='where')return a==='place';
  if(p==='when')return a==='time';
  if(p==='why')return a==='reason';
  if(p==='which')return a!=='person';
  if(p==='whose')return true;
  if(p==='that')return true;
  return false;
 }
 function invalidWhy(a,p,c){
  if(c==='nonrestrictive'&&p==='that')return '逗号后是非限制性从句，不能用 that；指人用 who，指物用 which。';
  if(c==='nonrestrictive'&&p==='why')return '非限制性从句一般不用 why；可改为 for which。';
  if((p==='who'||p==='whom')&&a!=='person')return '先行词不是人，不能用 '+p+'；指物、地点、时间或原因时用 which / that。';
  if(p==='which'&&a==='person')return '先行词指人，不能用 which；用 who / whom / that。';
  if(p==='where'&&a!=='place')return 'where 只指地点；先行词是'+ANTECEDENTS[a].label+'，不能用 where。';
  if(p==='when'&&a!=='time')return 'when 只指时间；先行词是'+ANTECEDENTS[a].label+'，不能用 when。';
  if(p==='why'&&a!=='reason')return 'why 只指原因；先行词是'+ANTECEDENTS[a].label+'，不能用 why。';
  return '先行词与关系词的指代不匹配；先看先行词，再看从句缺什么。';
 }
 function analyze(values){
  const a=values&&values.antecedent||'person',p=values&&values.pronoun||'who',c=values&&values.clause||'restrictive';
  const A=ANTECEDENTS[a]||ANTECEDENTS.person,P=PRONOUNS[p]||PRONOUNS.who;
  const role=roleFor(a,p),roleLabel=ROLE_LABELS[role]||P.roleLabel;
  const clause=clauseFor(a,p);
  const endGap=/ ___\.$/.test(A.main);
  const sentence=c==='nonrestrictive'?(endGap?A.main.replace(' ___.',', '+clause+'.'):A.main.replace(' ___',', '+clause+',')):A.main.replace(' ___',' '+clause);
  const valid=validFor(a,p,c,role);
  const comma=c==='nonrestrictive';
  const rule=RULES[p]||'';
  let explanation;
  if(valid){
   if(p==='which'&&a!=='thing'&&a!=='person')explanation='这里 which 作宾语；若从句缺的是地点/时间/原因状语，才用 where / when / why。';
   else if(p==='whose')explanation='whose 后接名词，整体在从句中作定语；先行词可以是人，也可以是物。';
   else if(p==='that')explanation='that 在限制性从句中代替 who 或 which；非限制性从句不能用 that。';
   else explanation='先行词是'+A.label+'，从句缺'+roleLabel+'，用 '+p+' 连接；'+(comma?'逗号表示补充信息，关系词不能省。':'限定性从句不用逗号。') ;
  }else{
   explanation=invalidWhy(a,p,c)+(comma?' 本句还加了逗号，非限制性规则同时生效。':'');
  }
  const metrics=[['先行词',A.label],['关系词',p],['判断',valid?'成立':'不成立']];
  return {antecedent:a,antecedentLabel:A.label,antecedentWord:A.word,pronoun:p,clauseType:c,comma,role,roleLabel,clause,sentence,valid,status:valid?'success':'warning',headline:valid?'连接成立，句意完整':'连接不成立，先查先行词与从句成分',explanation,rule,metrics,matrixRow:a,matrixCol:role,matrix:MATRIX[a]||MATRIX.person,key:[a,p,c,role,valid?'1':'0'].join('|')};
 }
 return {ANTECEDENTS,PRONOUNS,ROLES,ROLE_LABELS,MATRIX,ANTECEDENT_OPTIONS,PRONOUN_OPTIONS,CLAUSE_OPTIONS,RULES,analyze,roleFor,clauseFor,validFor};
});
