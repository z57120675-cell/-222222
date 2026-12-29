/* Separates reported causes, observed probe errors and unverified hypotheses. */
const DiagnosisEngine=(()=>{
 const key='yuebai_diagnosis_v1',limit=100;
 const stages=['read','concept','method','execute','verify'];
 const labels={read:'审题与条件',concept:'概念 / 规则',method:'方法选择',execute:'执行 / 运算',verify:'结果检查',unknown:'还不确定'};
 const names={m:'数学',j:'日语',p:'物理',c:'化学',b:'生物',y:'语文'};
 const generic={
  m:['能否不看答案，复述题目求什么、给定范围及附加条件？','能否说出用到的定义、成立条件或公式？','能否解释第一步为什么选这种方法，而不是另一种？','能否把式子推到下一步，说明符号、运算和每次变形？','能否验证端点、正负号、取值范围及答案形式？'],
  p:['能否明确研究对象、已知量、所求量与正方向？','能否说明对应物理量、规律的定义和适用条件？','能否选一个模型或画出示意图，再列式？','能否按方向代入带符号的量，正确换算单位和计算？','能否检查量纲、方向、边界和结果是否合理？'],
  c:['能否圈出物质、状态、反应条件、限制试剂或题目要求？','能否说清物质分类、反应原理或必要守恒关系？','能否选择适用的方程式、守恒或实验推理方法？','能否完成配平、计量、单位换算或逐步推断？','能否核对原子、电荷、反应条件、答案书写与单位？'],
  b:['能否明确材料中的变量、对象、图表与所求结论？','能否说清相关生命过程、结构功能或生物学概念？','能否把概念和材料证据连接起来，找出比较或推理路径？','能否按题干证据逐步推断、计算或写出实验结论？','能否核对结论是否超出材料，是否遗漏对照与变量？'],
  j:['能否分辨题目要求（词义、读写、语法、阅读或写作）和上下文？','能否回忆相关假名、词义、助词或句型规则？','能否根据语境或句子结构选择合适的词形、助词或理解方法？','能否不看答案实际写出假名、句子或所需表达？','能否检查促音、拗音、长音、语序、助词或题目格式？'],
  y:['能否找出设问对象、范围、关键词和答题要求？','能否说明涉及的实词、语法、手法或文体概念？','能否找到原文证据，选出论证、鉴赏或表达方法？','能否用自己的话组织有依据的答案，并分点写清？','能否核对答案是否对应设问、依据是否充分、语言是否规范？']
 };
 const repairs={
  m:['把原题条件逐条圈出，再复述求什么；先只列条件，不计算。','翻回对应知识点，用自己的话写定义、成立条件和一个反例。','对照课件选一种方法，说清为何适用，重写第一步。','单独练错的那一步运算或代换，保留中间式。','把候选答案、端点或符号代回原题核对，再写规范答案。'],
  p:['先画图，标对象、已知量、所求量和正方向。','用一句话解释物理量及规律的适用范围，举一个反例。','只完成建模、受力图或方程选择，暂不求数值。','逐项列带符号的代入式和单位，单独复查运算。','检查单位、方向、极限情况和数量级，再复述物理含义。'],
  c:['逐项标物质、状态、题目条件和限制试剂。','回教材查定义及守恒依据，说明适用条件。','先写合理反应式或守恒方程，并说明选它的原因。','单独完成配平、物质的量换算或推断的一步。','检查元素、电荷、反应条件、单位和书写规范。'],
  b:['圈定题目材料中的变量、对照、对象和设问。','画出结构与功能或生命过程关系，用自己的话说机制。','列出材料证据 → 生物学原理 → 推论三栏。','只重写卡住的推断步骤或实验结论，用文中数据支持。','检查是否误把相关当因果、是否超出数据、是否缺对照。'],
  j:['先读任务要求和句子上下文，再圈出需要的读写形式。','单练混淆的假名、词义或句型，先回忆再对照。','拆句子主干，按语境选择助词或词形，并解释区别。','闭卷写出目标假名或句子，逐字核对而不是只看罗马音。','检查假名拼写、长促拗音、语序和助词；实音需课件/Muse另行核查。'],
  y:['圈设问范围和关键词，复述回答的对象与要求。','查清实词、手法或文体概念，并举出材料例子。','标出原文证据，再写一句证据如何支持观点。','把证据和解释组织成分点答案，独立写出关键句。','逐点核对设问、文本依据、表达逻辑和规范要求。']
 };
 const stamp=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
 const str=(s,max,required=false)=>typeof s==='string'&&s.length<=max&&(!required||!!s.trim());
 const safe=v=>typeof v==='string'?v:'';
 const own=(o,k)=>Object.hasOwn(o,k)?o[k]:null;
 const qid=k=>typeof k==='string'&&/^(?:[a-z]\d{1,3}|u\d{10,18})\.[1-5]$/.test(k);
 const validDay=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(Date.parse(d+'T00:00:00Z')).toISOString().slice(0,10)===d;
 const blankState=()=>({v:1,draft:null,history:[]});
 const goodStatus=['答错','暂不会','使用提示','撤销后重答'];
 const selfChoices={yes:'能在当前引导下说明',blocked:'还是卡住',unsure:'不确定',untried:'尚未尝试'};
 const allowedSource=['纸笔 / 网课','限时小卷','主观题','课堂 / 聊天','其他'];
 function validatesProfiles(profiles,topics){
  for(const [id,p] of Object.entries(profiles)){
   if(!topics[id]||!str(p.title,100,true)||!Array.isArray(p.probes)||p.probes.length<3||p.probes.length>6)throw Error('诊断模块无效：'+id);
   for(const q of p.probes)if(!Array.isArray(q)||q.length!==5||!stages.includes(q[0])||!str(q[1],500,true)||!Array.isArray(q[2])||q[2].length!==4||new Set(q[2]).size!==4||!q[2].every(x=>str(x,150,true))||!Number.isInteger(q[3])||q[3]<0||q[3]>3||!str(q[4],500,true))throw Error('诊断检查题异常：'+id);
  }return profiles;
 }
 function questions(source,profiles){const p=own(profiles,source.topic);return p?p.probes.map(([stage,stem,choices,answer,reason])=>({stage,stem,choices,answer,reason})):generic[source.subject].map((stem,i)=>({stage:stages[i],stem}));}
 const isObjective=(source,profiles)=>!!own(profiles,source.topic);
 function validateSource(s,topics){
  if(!s||!Object.hasOwn(names,s.subject)||typeof s.topic!=='string'||s.topic&&own(topics,s.topic)?.s!==s.subject||!str(s.stem,2200,true)||!str(s.original,1000)||!str(s.origin,100)||!Array.isArray(s.options)||s.options.length>4||!s.options.every(x=>str(x,180,true)))throw Error('原题或科目记录无效');
  let base={subject:s.subject,topic:s.topic,stem:s.stem,original:s.original,origin:s.origin,options:s.options.slice(),kind:s.kind};
  if(s.kind==='practice'){
   if(!qid(s.qid)||!Number.isSafeInteger(s.index)||s.index<0||!validDay(s.day)||!goodStatus.includes(s.status))throw Error('历史作答记录无效');
   return {...base,qid:s.qid,index:s.index,day:s.day,status:s.status};
  }
  if(s.kind!=='manual'||!allowedSource.includes(s.origin)||s.options.length)throw Error('原题来源无效');return base;
 }
 function validResponse(value,objective){return value===null||(objective?Number.isInteger(value)&&value>=-1&&value<=3:Object.hasOwn(selfChoices,value));}
 function validateDraft(d,topics,profiles,finished=false){
  if(!d||typeof d.id!=='string'||!/^d[0-9a-f]{32}$/.test(d.id)||!stamp(d.created)||!d.reflection||!Object.hasOwn(labels,d.reflection.stage)||!['typed','blank','unknown'].includes(d.reflection.work)||!str(d.reflection.process,2500)||d.reflection.work==='typed'&&!d.reflection.process.trim()||d.reflection.work!=='typed'&&d.reflection.process.trim())throw Error('诊断记录无效');
  const source=validateSource(d.source,topics),qs=questions(source,profiles),objective=isObjective(source,profiles);
  if(!Array.isArray(d.answers)||d.answers.length!==qs.length||!d.answers.every(x=>validResponse(x,objective))||!Array.isArray(d.notes)||d.notes.length!==qs.length||!d.notes.every(x=>str(x,350))||!Number.isInteger(d.at)||d.at<0||d.at>=qs.length)throw Error('诊断检查记录无效');
  const out={id:d.id,created:d.created,source,reflection:{stage:d.reflection.stage,work:d.reflection.work,process:d.reflection.process},answers:d.answers.slice(),notes:d.notes.slice(),at:d.at};
  if(finished){if(!stamp(d.finished)||d.finished<d.created||d.answers.some(a=>a===null))throw Error('诊断尚未完整提交');return {...out,finished:d.finished}}return out;
 }
 function validateState(s,topics,profiles){
  if(!s||s.v!==1||!Array.isArray(s.history)||s.history.length>limit)throw Error('诊断备份版本或格式无效');
  const history=s.history.map(d=>validateDraft(d,topics,profiles,true)),draft=s.draft===null?null:validateDraft(s.draft,topics,profiles);
  const ids=[...history.map(d=>d.id),...(draft?[draft.id]:[])];if(new Set(ids).size!==ids.length)throw Error('重复诊断编号');
  return {v:1,draft,history};
 }
 function begin({id,source,reflection,now},topics,profiles){
  source=validateSource(source,topics);const n=questions(source,profiles).length;
  return validateDraft({id,created:now,source,reflection,answers:Array(n).fill(null),notes:Array(n).fill(''),at:0},topics,profiles);
 }
 function finish(d,now,topics,profiles){return validateDraft({...d,finished:Math.max(now,d.created)},topics,profiles,true);}
 function assess(d,profiles){
  const qs=questions(d.source,profiles),objective=isObjective(d.source,profiles);
  const rows=qs.map((q,i)=>({stage:q.stage,stem:q.stem,choices:q.choices,expected:q.answer,reason:q.reason,response:d.answers[i],note:d.notes[i],status:objective?(d.answers[i]===null||d.answers[i]===-1?'unverified':d.answers[i]===q.answer?'right':'wrong'):(d.answers[i]==='blocked'?'reported-block':d.answers[i]==='yes'?'reported-ok':'unverified')}));
  const order=x=>stages.filter(s=>rows.some(r=>r.stage===s&&x(r.status)));
  const failed=order(s=>s==='wrong'),reported=order(s=>s==='reported-block'),unverified=order(s=>s==='unverified');
  const self=d.reflection.stage==='unknown'?null:d.reflection.stage;
  const primary=failed[0]||reported[0]||self||unverified[0]||null;
  return {objective,rows,failed,reported,unverified,self,primary,action:primary?repairs[d.source.subject][stages.indexOf(primary)]:'先回原题复述条件与方法；换一道不同题，独立做完再核对。'};
 }
 function report(d,profiles,topics){
  const a=assess(d,profiles),lines=['【月白卡壳诊断交接】',names[d.source.subject]+' · '+(own(topics,d.source.topic)?.title||'知识点未定位'),'来源：'+d.source.origin,'原题：'+d.source.stem,...d.source.options.map((x,i)=>'选项内容 '+(i+1)+'：'+x),'此前答案：'+(d.source.original||'未提供'),'原来最早卡住：'+labels[d.reflection.stage],'原始思路：'+(d.reflection.work==='typed'?d.reflection.process:d.reflection.work==='blank'?'没有写出步骤':'无法还原'),'',a.objective?'本次独立短检查（非正式验收）：':'本次引导下自述（非自动判分）：'];
  for(const [i,r] of a.rows.entries())lines.push((i+1)+'. '+labels[r.stage]+'｜'+r.stem+'｜'+(a.objective?(r.response===-1?'暂不会':r.choices?.[r.response]||'未答')+'｜'+(r.status==='right'?'答对':r.status==='wrong'?'答错':'未验证'):selfChoices[r.response]||'未验证')+(r.note?'｜补充：'+r.note:''));
  lines.push('','客观检查答错：'+(a.failed.map(s=>labels[s]).join('、')||'无或未进行'),'自述卡住：'+([a.self,...a.reported].filter(Boolean).filter((x,i,all)=>all.indexOf(x)===i).map(s=>labels[s]).join('、')||'尚未定位'),'建议先补：'+a.action,'请老师根据这些证据判断原题实际错因，不要仅靠最终答案推断；讲解后另选新题验收。');
  return lines.join('\n');
 }
 function attemptBlocked(raw,index,k){
  if(raw.micro?.ids?.includes(k)||raw.practiceCursor?.draft?.k===k)return true;
  const r=raw.practiceCursor?.run;
  return !!(r?.ids?.includes(k)&&raw.practiceCursor?.result?.index!==index);
 }
 function practiceSources(raw,meta,requestedIndex=-1){
  if(!raw||raw.v!==1||!Array.isArray(raw.log)||raw.log.length>150000||!Array.isArray(raw.extra)||raw.extra.length>10000)throw Error('普通练习存档无效');
  const extras=new Map();for(const p of raw.extra){
   if(!p||!/^u\d{10,18}$/.test(p.id)||!Object.hasOwn(names,p.sub)||!str(p.title,36,true)||!Array.isArray(p.items)||p.items.length!==5)throw Error('自加题组无效');
   for(const [i,q] of p.items.entries()){if(!q||!str(q.q,500,true)||!str(q.f,180)||!Array.isArray(q.opts)||q.opts.length!==4||!q.opts.every(x=>str(x,180,true)))throw Error('自加题目无效');extras.set(p.id+'.'+(i+1),{subject:p.sub,topic:own(meta.topics,p.node)?.s===p.sub?p.node:'',label:p.title,stem:[q.q,q.f].filter(Boolean).join('\n'),options:q.opts.slice()});}
  }
  const all=[],counts={};
  for(let i=raw.log.length-1;i>=0;i--){
   const e=raw.log[i],base=e&&(own(meta.questions,e.k)||extras.get(e.k));
   if(!e||!base||!qid(e.k)||!validDay(e.d)||!str(e.a,240)||!['first','again','review'].includes(e.kind)||['ok','help','pass','alt'].some(k=>typeof e[k]!=='boolean')||(e.revised!==undefined&&typeof e.revised!=='boolean'))throw Error('作答记录不完整');
   if(e.ok&&!e.help&&!e.revised)continue;
   if((counts[base.subject]||0)>=40&&i!==requestedIndex)continue;
   counts[base.subject]=(counts[base.subject]||0)+1;
   const variant=e.alt?own(meta.twists,e.k):null;if(e.alt&&!variant)throw Error('回测变式缺失');
   const q=variant||base,status=e.pass?'暂不会':!e.ok?'答错':e.revised?'撤销后重答':'使用提示';
   const source=validateSource({kind:'practice',subject:base.subject,topic:base.topic,origin:base.label,stem:q.stem,options:q.options,original:e.a,qid:e.k,index:i,day:e.d,status},meta.topics);
   all.push({source,blocked:attemptBlocked(raw,i,e.k)});
  }
  return all;
 }
 return {key,limit,stages,labels,names,allowedSource,selfChoices,validatesProfiles,blankState,questions,isObjective,validateSource,validateState,begin,finish,assess,report,practiceSources,attemptBlocked};
})();
