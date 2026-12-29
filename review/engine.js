/* V24: read-only evidence aggregation and separate self-rated recall cards. */
const ReviewEngine=(()=>{
 const names={m:'数学',j:'日语',p:'物理',c:'化学',b:'生物',y:'语文'},subjects=Object.keys(names),sources={practice:'普通练习 / 微测',exam:'限时小卷',written:'主观题',card:'个人回忆卡'};
 const DAY=86400000,maxCards=500,cardKey='yuebai_recall_v1';
 const today=(now=Date.now())=>new Date(now+8*3600000).toISOString().slice(0,10);
 const validDay=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(Date.parse(d+'T00:00:00Z')).toISOString().slice(0,10)===d;
 const plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
 const text=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
 const cleanText=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
 const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 const own=(obj,k)=>Object.hasOwn(obj,k)?obj[k]:null;
 const empty=()=>({v:1,cards:[]});
 function validateState(raw){
  if(!raw||raw.v!==1||!Array.isArray(raw.cards)||raw.cards.length>maxCards)throw Error('回忆卡备份格式无效');
  const ids=new Set();return {v:1,cards:raw.cards.map(c=>{
   if(!c||typeof c.id!=='string'||!/^r[0-9a-f]{32}$/.test(c.id)||ids.has(c.id)||!subjects.includes(c.subject)||!text(c.prompt,600)||!text(c.rule,1000)||typeof c.origin!=='string'||c.origin.length>100||!validDay(c.created)||!validDay(c.due)||c.due<c.created||!int(c.streak,0,3)||!int(c.attempts,0,1000000)||c.streak>c.attempts||!(c.last===null||validDay(c.last)&&c.last>=c.created&&c.last<=c.due)||((c.attempts===0)!==(c.last===null))||c.streak===3&&c.last===null)throw Error('回忆卡记录无效');
   if(c.due!==(c.last===null?c.created:plus(c.last,[1,1,3,7][c.streak])))throw Error('回忆日期无效');
   ids.add(c.id);return {id:c.id,subject:c.subject,prompt:c.prompt,rule:c.rule,origin:c.origin,created:c.created,due:c.due,streak:c.streak,attempts:c.attempts,last:c.last};
  })};
 }
 function makeCard({id,subject,prompt,rule,origin=''},d){return validateState({v:1,cards:[{id,subject,prompt,rule,origin,created:d,due:d,streak:0,attempts:0,last:null}]}).cards[0]}
 function rate(c,remember,d){
  if(!validDay(d)||d<c.due||typeof remember!=='boolean'||c.attempts>=1000000)throw Error('请在到期日后再记录回忆结果');
  const streak=remember?Math.min(c.streak+1,3):0;
  return {...c,streak,attempts:c.attempts+1,last:d,due:plus(d,[1,1,3,7][streak])};
 }
 function practice(raw,metadata,d){
  if(!raw||raw.v!==1||!Array.isArray(raw.log)||raw.log.length>150000||!Array.isArray(raw.extra)||raw.extra.length>10000)throw Error('普通练习存档格式异常');
  const extra=new Map();for(const p of raw.extra){if(!p||!/^u\d{10,18}$/.test(p.id)||!subjects.includes(p.sub)||!text(p.title,36)||!Array.isArray(p.items)||p.items.length!==5)throw Error('自加题组记录异常');for(let j=0;j<5;j++)extra.set(p.id+'.'+(j+1),{s:p.sub,node:own(metadata.topics,p.node)?.s===p.sub?p.node:null,label:p.title});}
  const pending=new Map();let records=0;
  for(const e of raw.log){
   const q=e&&(own(metadata.questions,e.k)||extra.get(e.k));
   if(!q||!validDay(e.d)||!['first','again','review'].includes(e.kind)||['ok','help','pass','alt'].some(k=>typeof e[k]!=='boolean')||(e.revised!==undefined&&typeof e.revised!=='boolean'))throw Error('普通练习作答记录异常');
   records++;const prev=pending.get(e.k);
   if(!e.ok||e.help||e.revised){pending.set(e.k,{q,step:0,due:plus(e.d,1),day:e.d,count:(prev?.count||0)+1,reason:e.pass?'暂不会':!e.ok?'答错':e.revised?'看过答案':'看过提示',cause:cleanText(e.cause,40)});}
   else if(e.kind==='review'&&prev?.due&&e.d>=prev.due){prev.step++;prev.due=prev.step===3?'':plus(e.d,[1,3,7][prev.step]);}
  }
  const groups=new Map();for(const r of pending.values())if(r.due){const {q}=r,id=q.node||'unmapped-'+q.s+'-'+q.label,topic=own(metadata.topics,q.node),g=groups.get(id)||{source:'practice',subject:q.s,title:topic?.title||q.label,node:q.node,count:0,dueCount:0,events:0,nextDue:r.due,causes:new Map()};g.count++;g.events+=r.count;g.dueCount+=Number(r.due<=d);if(r.due<g.nextDue)g.nextDue=r.due;const c=r.cause||r.reason;g.causes.set(c,(g.causes.get(c)||0)+1);groups.set(id,g)}
  return {records,items:[...groups.values()].map(g=>({...g,causes:[...g.causes],priority:g.dueCount?1:5,minutes:Math.min(10,Math.max(3,(g.dueCount||g.count)*2)),detail:`${g.dueCount} 道到期 / ${g.count} 道待回测 · ${g.events} 次需复核记录`,action:g.dueCount?'去原回测本无提示复练；先说思路再动笔。':'按原回测日期再做，不必提前把答案背熟。'}))};
 }
 function exams(raw,papers,metadata,E){
  const state=E.validateState(raw,papers),latest=new Map(),groups=new Map();
  for(const h of [...state.history].sort((a,b)=>a.finished-b.finished)){const p=papers.find(x=>x.id===h.paperId);for(const [i,row] of E.grade(p,h.answers).rows.entries())latest.set(row.id,{row,q:p.questions[i],day:today(h.finished)})}
  for(const {row,q,day} of latest.values())if(row.status!=='correct'){
   // Each question counts once, even if it touches several topics.
   const id=q.topicIds[0],t=own(metadata.topics,id);if(!t)continue;const g=groups.get(id)||{source:'exam',subject:t.s,title:t.title,node:id,count:0,blank:0,lost:0,day,priority:2,minutes:6};g.count++;g.blank+=Number(row.status==='blank');g.lost+=row.points-row.earned;if(day>g.day)g.day=day;groups.set(id,g);
  }
  return {records:state.history.length,draft:!!state.draft,items:[...groups.values()].map(g=>({...g,detail:`最近作答 ${g.count} 道未得分（含 ${g.blank} 道空白），失 ${g.lost} 分`,action:'回限时卷查看已交卷结果，归纳失分步骤，再用不同题检验。'}))};
 }
 function written(raw,tasks,metadata,E){
  const state=E.validateState(raw,tasks),latest=new Map();for(const h of [...state.history].sort((a,b)=>a.submitted-b.submitted))latest.set(h.taskId,h);
  return {records:state.history.length,draft:!!state.draft,items:[...latest.values()].flatMap(h=>{const t=tasks.find(t=>t.id===h.taskId),s=E.summary(t,h.assessment),sub=Object.keys(names).find(k=>names[k]===t.subject),g={source:'written',subject:sub,title:t.title,node:t.topicIds[0],day:today(h.submitted),minutes:6};if(!s.complete)return [{...g,priority:3,detail:`待人工评分 · ${s.rated}/${t.rubric.length} 项已填`,action:'先完成自评或录入老师评分，才能判断实际失分。'}];if(s.earned===s.total)return [];return [{...g,priority:2,lost:s.total-s.earned,detail:`${h.assessment.by==='teacher'?'老师评分':'自评'} ${s.earned}/${s.total} 分`,action:'挑实际失分项，对照评分要求重写关键一步。'}];})};
 }
 const recall=(cards,d)=>cards.map(c=>({source:'card',subject:c.subject,title:c.prompt,cardId:c.id,priority:c.due<=d?0:5,minutes:2,nextDue:c.due,detail:c.due<=d?'回忆卡已到期':c.due+' 再回忆',action:'不看背面，先在纸上写或口头复述。'}));
 const ordered=items=>[...items].sort((a,b)=>a.priority-b.priority||((b.dueCount||0)-(a.dueCount||0))||((b.lost||0)-(a.lost||0))||String(a.nextDue||a.day||'').localeCompare(String(b.nextDue||b.day||''))||a.title.localeCompare(b.title));
 function plan(items,budget){let left=budget;const rows=[];for(const x of ordered(items))if(x.priority<5&&x.minutes<=left){rows.push(x);left-=x.minutes;}return {rows,used:budget-left}}
 return {names,subjects,sources,cardKey,maxCards,today,validDay,plus,empty,validateState,makeCard,rate,practice,exams,written,recall,ordered,plan};
})();
