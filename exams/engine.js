/* Pure scoring and persistence validation for original diagnostic papers. */
const ExamEngine=(()=>{
 const version=1,limit=100,types=['single','multiple','fill'];
 const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const text=(s,max=1500)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
 const id=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9.-]{0,59}$/.test(s);
 const unique=a=>new Set(a).size===a.length;
 function normalized(s){return typeof s==='string'?s.normalize('NFKC').trim().replace(/[−–]/g,'-').replace(/\s+/g,''):''}
 function validatePapers(papers){
  if(!Array.isArray(papers)||!papers.length||!unique(papers.map(p=>p?.id)))throw Error('试卷 ID 无效');
  const allIds=new Set();
  for(const p of papers){
   if(!p||!id(p.id)||!text(p.title,100)||!text(p.subject,20)||!integer(p.durationMinutes,1,180)||!Array.isArray(p.questions)||!integer(p.questions.length,1,100))throw Error('试卷格式无效');
   for(const q of p.questions){
    if(!q||!id(q.id)||allIds.has(q.id)||!types.includes(q.type)||!text(q.stem)||!text(q.explanation,3000)||!integer(q.points,1,100)||!Array.isArray(q.topicIds)||!q.topicIds.length||!unique(q.topicIds)||!q.topicIds.every(id))throw Error('题目格式或 ID 无效: '+q?.id);
    allIds.add(q.id);
    if(q.type==='fill'){
     if(q.options!==undefined||!Array.isArray(q.answer)||!q.answer.length||!q.answer.every(a=>text(a,120)&&normalized(a)))throw Error('填空答案无效: '+q.id);
    }else{
     if(!Array.isArray(q.options)||q.options.length!==4||!q.options.every(s=>text(s,500))||!unique(q.options.map(normalized)))throw Error('选项无效: '+q.id);
     if(q.type==='single'&&!integer(q.answer,0,3))throw Error('单选答案无效: '+q.id);
     if(q.type==='multiple'&&(!Array.isArray(q.answer)||!integer(q.answer.length,2,4)||!unique(q.answer)||!q.answer.every(n=>integer(n,0,3))))throw Error('多选答案无效: '+q.id);
    }
   }
  }
  return papers;
 }
 const blank=a=>a===null||a===''||(Array.isArray(a)&&!a.length)||(typeof a==='string'&&!a.trim());
 function validAnswer(q,a){return a===null||(q.type==='single'?integer(a,0,3):q.type==='multiple'?Array.isArray(a)&&a.length<=4&&unique(a)&&a.every(n=>integer(n,0,3)):typeof a==='string'&&a.length<=120)}
 const sameSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&unique(a)&&a.every(n=>b.includes(n));
 const correct=(q,a)=>!blank(a)&&validAnswer(q,a)&&(q.type==='single'?a===q.answer:q.type==='multiple'?sameSet(a,q.answer):q.answer.some(s=>normalized(s)===normalized(a)));
 function grade(paper,answers){
  const rows=paper.questions.map((q,i)=>({id:q.id,answer:answers[i],status:blank(answers[i])?'blank':correct(q,answers[i])?'correct':'wrong',points:q.points,earned:correct(q,answers[i])?q.points:0}));
  return {rows,total:rows.reduce((n,r)=>n+r.points,0),earned:rows.reduce((n,r)=>n+r.earned,0),correct:rows.filter(r=>r.status==='correct').length,wrong:rows.filter(r=>r.status==='wrong').length,blank:rows.filter(r=>r.status==='blank').length};
 }
 function remaining(draft,now=Date.now()){return Math.max(0,Math.min(draft.durationMs, draft.started+draft.durationMs-now))}
 function start(paper,now=Date.now()){return {paperId:paper.id,started:now,durationMs:paper.durationMinutes*60000,answers:paper.questions.map(()=>null),at:0}}
 function finish(draft,now=Date.now(),reason='manual'){
  return {paperId:draft.paperId,started:draft.started,finished:Math.max(draft.started,Math.min(now,draft.started+draft.durationMs)),durationMs:draft.durationMs,answers:draft.answers.map(a=>Array.isArray(a)?a.slice():a),reason};
 }
 function empty(){return {v:version,draft:null,history:[]}}
 function validateState(raw,papers){
  if(!raw||raw.v!==version||!Array.isArray(raw.history)||raw.history.length>limit)throw Error('存档格式或版本错误');
  const select=pid=>papers.find(p=>p.id===pid);
  function validateEntry(e,draft){
   const p=e&&select(e.paperId);
   if(!p||!Number.isSafeInteger(e.started)||e.started<0||e.durationMs!==p.durationMinutes*60000||!Array.isArray(e.answers)||e.answers.length!==p.questions.length||!p.questions.every((q,i)=>validAnswer(q,e.answers[i])))throw Error('存档答题记录无效');
   const row={paperId:p.id,started:e.started,durationMs:e.durationMs,answers:e.answers.map(a=>Array.isArray(a)?a.slice():a)};
   if(draft){if(!integer(e.at,0,p.questions.length-1))throw Error('续做位置无效');return {...row,at:e.at}}
   if(!Number.isSafeInteger(e.finished)||e.finished<e.started||e.finished>e.started+e.durationMs||!['manual','timeout'].includes(e.reason))throw Error('交卷记录无效');
   return {...row,finished:e.finished,reason:e.reason};
  }
  return {v:version,draft:raw.draft===null?null:validateEntry(raw.draft,true),history:raw.history.map(e=>validateEntry(e,false))};
 }
 return {version,limit,validatePapers,validateState,normalized,blank,correct,grade,remaining,start,finish,empty};
})();
