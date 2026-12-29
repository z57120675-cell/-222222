/* Subjective answers are frozen on submit. Rubrics are manually scored; no AI claims. */
const WrittenEngine=(()=>{
 const version=1,limit=100,maxResponse=6000,subjects=['数学','物理','化学','生物','语文','日语'];
 const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const text=(s,max=2000)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
 const id=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9.-]{0,59}$/.test(s);
 const unique=a=>new Set(a).size===a.length;
 const time=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000;
 const modes=['typed','paper'];
 function validateTasks(tasks){
  if(!Array.isArray(tasks)||!tasks.length||!unique(tasks.map(t=>t?.id)))throw Error('主观题 ID 无效');
  for(const t of tasks){
   if(!t||!id(t.id)||!subjects.includes(t.subject)||!text(t.title,100)||!text(t.stem,3500)||!integer(t.suggestedMinutes,1,60)||!Array.isArray(t.topicIds)||!t.topicIds.length||!t.topicIds.every(id)||!unique(t.topicIds)||!text(t.referenceAnswer,5000)||!Array.isArray(t.commonMistakes)||!t.commonMistakes.length||!t.commonMistakes.every(s=>text(s,500))||!Array.isArray(t.rubric)||!integer(t.rubric.length,1,20)||!unique(t.rubric.map(r=>r?.id)))throw Error('主观题格式无效: '+t?.id);
   for(const r of t.rubric)if(!r||!id(r.id)||!text(r.label,100)||!integer(r.points,1,3)||!text(r.criterion,1000))throw Error('分步评分项无效: '+r?.id);
  }
  return tasks;
 }
 const total=t=>t.rubric.reduce((n,r)=>n+r.points,0);
 const empty=()=>({v:version,draft:null,history:[]});
 const start=(task,now=Date.now())=>({taskId:task.id,started:now,mode:'typed',answer:''});
 function submit(draft,kind,task,now=Date.now()){
  if(!['typed','paper','blank'].includes(kind)||draft.taskId!==task.id||typeof draft.answer!=='string'||draft.answer.length>maxResponse)throw Error('提交格式错误');
  if(kind==='typed'&&(!draft.answer.trim()||draft.mode!=='typed'))throw Error('请先输入你的答题过程');
  if(kind==='paper'&&draft.mode!=='paper')throw Error('请先选择纸笔作答');
  return {taskId:task.id,started:draft.started,submitted:Math.max(now,draft.started),kind,answer:kind==='blank'?'':draft.answer,assessment:{by:null,scores:task.rubric.map(()=>null),note:''}};
 }
 const validScores=(t,s)=>Array.isArray(s)&&s.length===t.rubric.length&&s.every((a,i)=>a===null||integer(a,0,t.rubric[i].points));
 function summary(t,assessment){
  if(!assessment||!validScores(t,assessment.scores))throw Error('分步评分格式错误');
  const rated=assessment.scores.filter(n=>n!==null).length,complete=rated===t.rubric.length&&['self','teacher'].includes(assessment.by);
  return {total:total(t),rated,complete,earned:complete?assessment.scores.reduce((n,v)=>n+v,0):null};
 }
 function validateState(raw,tasks){
  if(!raw||raw.v!==version||!Array.isArray(raw.history)||raw.history.length>limit)throw Error('主观题存档格式错误');
  const find=taskId=>tasks.find(t=>t.id===taskId);
  function validateEntry(e,draft){
   const t=e&&find(e.taskId);if(!t||!time(e.started)||typeof e.answer!=='string'||e.answer.length>maxResponse)throw Error('主观题记录格式错误');
   const row={taskId:e.taskId,started:e.started,answer:e.answer};
   if(draft){if(!modes.includes(e.mode))throw Error('作答方式无效');return {...row,mode:e.mode}}
   if(!time(e.submitted)||e.submitted<e.started||!['typed','paper','blank'].includes(e.kind)||(e.kind==='typed'&&!e.answer.trim())||(e.kind==='blank'&&e.answer!==''))throw Error('已提交记录无效');
   const a=e.assessment;if(!a||![null,'self','teacher'].includes(a.by)||!validScores(t,a.scores)||typeof a.note!=='string'||a.note.length>2000)throw Error('评分记录无效');
   if(e.kind==='blank'&&a.scores.some(s=>s!==null&&s!==0))throw Error('空白卷不可给非零分');
   return {...row,submitted:e.submitted,kind:e.kind,assessment:{by:a.by,scores:a.scores.slice(),note:a.note}};
  }
  return {v:version,draft:raw.draft===null?null:validateEntry(raw.draft,true),history:raw.history.map(e=>validateEntry(e,false))};
 }
 return {version,limit,maxResponse,subjects,validateTasks,validateState,total,empty,start,submit,summary};
})();
