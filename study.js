
'use strict';
const $=s=>document.getElementById(s), key='moonroom.quiz.v1', seedDay='2026-12-26';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keys=Object.keys(subjects),letters='ABCD';
function today(t=new Date()){return new Date(t.valueOf()+28800000).toISOString().slice(0,10)}
function plus(d,n){return new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)}
function dateCN(d){return +d.slice(5,7)+'月'+ +d.slice(8,10)+'日'}
function weekday(d){return '周'+'日一二三四五六'[new Date(d+'T00:00:00Z').getUTCDay()]}
const icon={
 plan:'M4 4h16v16H4zM4 9h16M8 2v4m8-4v4M8 13h3m2 0h3m-8 4h3',
 cloud:'M7 18H5a4 4 0 0 1 0-8 7 7 0 0 1 14-1 4.5 4.5 0 0 1 0 9h-2M12 21V11m-4 4 4-4 4 4',
 path:'M12 2l5 6h-3l5 6h-3l5 5H3l5-5H5l5-6H7zM12 19v3',
 home:'M3 5c3-1 6-1 9 1 3-2 6-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v15',
 book:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 17h14M9 3v8l2-2 2 2V3',
 time:'M4 10a8.5 8.5 0 1 1 1.7 7M4 4v6h6M12 8v5l3 2',
 diary:'M6 4h12a2 2 0 0 1 2 2v14H4V6a2 2 0 0 1 2-2ZM8 2v4m8-4v4M4 9h16M8 13h3m-3 3h7',
 safe:'M4 4h16l2 5H2zM4 9v11h16V9M9 13h6',
 copy:'M9 8h11v13H9zM15 8V3H4v13h5',close:'m6 6 12 12M6 18 18 6',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M12 16v-5M10 9l2 2 2-2',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',blocks:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 edit:'M16 4l4 4M3 21l5-1L21 7a3 3 0 0 0-4-4L4 16z',
 graph:'M3 12h18M12 3v18M3 4q9 31 18 0',
 m:'M5 5h5M7.5 2.5v5M15 5h5M5 15l5 5m0-5-5 5M15 17h5M17.5 14v.1M17.5 20v.1',
 j:'M4 6h10M9 3C7 10 7 16 10 20M14 9c-1 5-6 11-9 9S7 10 14 10c7 0 8 7 1 10',
 p:'M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M4 4c5-5 21 11 16 16S-1 9 4 4ZM20 4C15-1-1 15 4 20S25 9 20 4Z',
 c:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
 b:'M4 20c1-5 9-9 11-11M6 17C2 5 15 6 20 3c1 13-5 18-14 14Z',
 y:'M3 21h18M5 16 16 3l5 4L9 19l-5 1ZM14 6l4 4M5 16l4 3',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',check:'m4 12 5 5 11-11',
};
function i(k){return `<svg class="i" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85"><path d="${icon[k]}"/></svg>`}
const ico=k=>`<span class="ico s${k}">${i(k)}</span>`;
const logo=`<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="0" y="0" rx="14" width="44" height="44" fill="#7454bf"/><path d="M23 5a10 10 0 1 0 8 14A10 10 0 0 1 23 5" fill="#fff4cc"/><path d="M32 6l1.5 4.5L38 12l-4.5 1.5L32 18l-1.5-4.5L26 12l4.5-1.5Z" fill="#ffde92"/><path d="M6 23q8 0 15 5v10Q14 33 6 33ZM38 23q-8 0-15 5v10q7-5 15-5Z" fill="#fff"/></svg>`;
let studyIndex=null;
let data,storage=true,packs,all,by,view='plan',run=null,feedback=null,day=today(),detailed=false,priorList=[],reviews={},timer,initialDay=today();
const init=makeInitial;
function index(){
 studyIndex=null;packs=base.concat(data.extra);all=new Map();by=new Map();
 for(const n of curriculum)n.match=n.match.filter(k=>!k.startsWith('u'));
 for(const k of groupByQuestion.keys())if(k.startsWith('u'))groupByQuestion.delete(k);
 for(const p of packs){
 if(p.id[0]==='u'&&topicById.get(p.node)?.s===p.sub){const n=topicById.get(p.node);for(const k of groupIds(p)){n.match.push(k);groupByQuestion.set(k,p.node)}}
 by.set(p.id,p);p.items.forEach((question,j)=>all.set(p.id+'.'+(j+1),{...question,p,j,k:p.id+'.'+(j+1)}))}
}
const imported=new Set();
function checkExtra(p){
 if(!p||!/^u[0-9]{10,18}$/.test(p.id)||!keys.includes(p.sub)||!str(p.title,36)||!Array.isArray(p.items)||p.items.length!==5)throw Error('扩展练习格式有误');
 for(const q of p.items){if(!str(q.topic,45)||!str(q.q,500)||typeof q.f!=='string'||q.f.length>180||!str(q.why,520)||!str(q.hint,250)||!Array.isArray(q.opts)||q.opts.length!==4||!q.opts.every(x=>str(x,180))||new Set(q.opts).size!==4||!Array.isArray(q.ans)||q.ans.length!==1||!q.opts.includes(q.ans[0]))throw Error('请检查题干、选项、答案、提示和解析')}
}
const str=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n;
function validDate(x){try{return typeof x==='string'&&/^20\d\d-\d\d-\d\d$/.test(x)&&plus(x,0)===x}catch{return false}}
const practiceMaxMs=86400000;
const validPracticeMs=v=>Number.isSafeInteger(v)&&v>=0&&v<=practiceMaxMs;
function verified(x){
 if(x?.v!==1||!Array.isArray(x.log)||!Array.isArray(x.help)||!Array.isArray(x.extra)||!x.notes||typeof x.notes!=='object'||Array.isArray(x.notes))throw Error('找不到有效的月白存档');
 if(!labValid(x.mathClass))throw Error('互动课堂记录异常');validateSteps(x);x.extra.forEach(checkExtra);plannerValidate(x);museValidate(x);
 const ids=base.concat(x.extra).map(p=>p.id),okid=id=>typeof id==='string'&&ids.includes(id.split('.')[0])&&/^[a-z]\d+\.[1-5]$/.test(id);
 if(new Set(ids).size!==ids.length||!ids.includes(x.active)||!x.help.every(okid)||(x.redo!==undefined&&(!Array.isArray(x.redo)||!x.redo.every(okid))))throw Error('练习编号无效');
 for(const e of x.log)if(!e||!validDate(e.d)||!okid(e.k)||!['first','again','review'].includes(e.kind)||['ok','help','alt','pass'].some(a=>typeof e[a]!=='boolean')||typeof e.a!=='string'||e.a.length>240||typeof e.l!=='string'||!/^[ABCD]?$/.test(e.l)||(e.alt&&!Object.hasOwn(twists,e.k))||(e.batch!==undefined&&(typeof e.batch!=='string'||!/^mt[0-9]{10,18}$/.test(e.batch))))throw Error('作答数据不完整');
 const packsById=new Map(base.concat(x.extra).map(p=>[p.id,p])),history=new Map(x.microHistory.map(r=>[r.id,[]]));
 for(const e of x.log)if(e.batch){if(!history.has(e.batch))throw Error('缺少对应微测记录');history.get(e.batch).push(e)}
 for(const r of x.microHistory){const es=history.get(r.id);if(![5,10].includes(es.length)||new Set(es.map(e=>e.k)).size!==es.length||es.some(e=>e.d!==r.d||packsById.get(e.k.split('.')[0])?.sub!==r.s||e.mode!=='micro'))throw Error('微测题目记录异常')}
 for(const [k,n] of Object.entries(x.notes))if(!keys.includes(k.slice(10))||!validDate(k.slice(0,10))||!n||['mins','work','next'].some(s=>typeof n[s]!=='string'||n[s].length>800)||!/^(?:[0-9]{1,4})?$/.test(n.mins)||+n.mins>1440)throw Error('日报格式无效');
 validatePracticeCursor(x,okid);
 return x
}
function warnStorage(msg='当前浏览器未能保存进度，请在离开前从「存档」下载备份。'){storage=false;$('storage').textContent=msg}
try{
 let raw=localStorage.getItem(key);data=verified(JSON.parse(raw||$('seed').textContent))
}catch{try{data=verified(JSON.parse($('seed').textContent))}catch{data=init()}warnStorage('浏览器存储不可用或原记录格式异常。当前只在本页练习，请另存备份。')}
function save(push=true){if(storage)try{localStorage.setItem(key,JSON.stringify(data))}catch{warnStorage()}if(push)queueCloud()}
/* V21 — local practice resume and read-only answer history. */
let practiceClock=null,practiceAutoTimer=null,practiceLoaded=null;
function validatePracticeCursor(x,okid){
 if(x.practiceAuto!==undefined&&typeof x.practiceAuto!=='boolean')delete x.practiceAuto;
 const c=x.practiceCursor;
 if(c===undefined)return;
 const r=c?.run,f=c?.result,d=c?.draft;
 const runOK=r===null||r&&['first','again','review'].includes(r.kind)&&Array.isArray(r.ids)&&[1,5].includes(r.ids.length)&&new Set(r.ids).size===r.ids.length&&r.ids.every(okid)&&r.ids.every(k=>k.split('.')[0]===r.ids[0].split('.')[0])&&Number.isInteger(r.pos)&&r.pos>=0&&r.pos<r.ids.length&&Number.isInteger(r.start)&&r.start>=0&&r.start<=x.log.length&&(r.kind==='again'||r.ids.length===1);
 if(!c||!runOK){delete x.practiceCursor;return}
 const e=f&&x.log[f.index], resultOK=f===null||f&&Number.isInteger(f.index)&&f.index>=0&&e&&!e.batch&&e.mode!=='micro'&&Number.isInteger(f.before)&&f.before>=0&&f.before<=3&&(r?e.k===r.ids[r.pos]:e.k.split('.')[0]===x.active&&e.kind==='first');
 const draftOK=d===null||d&&okid(d.k)&&typeof d.text==='string'&&d.text.length<=80&&validPracticeMs(d.ms)&&(r?d.k===r.ids[r.pos]:d.k.split('.')[0]===x.active);
 if(!resultOK||!draftOK||f&&d)delete x.practiceCursor;
}
function practiceQuestionFromEvent(e,index){
 const item=all.get(e.k),src=e.alt?twists[e.k]:item;
 const q={...item,...src,alt:e.alt,kind:e.kind,opts:src.opts.slice()};
 const old=data.log.slice(0,index).filter(x=>x.k===e.k&&x.kind!=='first').length;
 if(e.kind!=='first'&&!e.batch&&e.mode!=='micro'&&q.opts.length)q.opts.push(...q.opts.splice(0,1+old%3));
 return q
}
function loadPracticeCursor(){
 if(practiceLoaded===data)return;
 practiceLoaded=data;
 const c=data.practiceCursor;
 if(!c)return;
 run=c.run?{...c.run,ids:c.run.ids.slice()}:null;
 const result=c.result,e=result&&data.log[result.index];
 feedback=e?{e,q:practiceQuestionFromEvent(e,result.index),before:result.before}:null
}
function savePracticeCursor(draft=null){
 const result=feedback?{index:data.log.indexOf(feedback.e),before:feedback.before??0}:null;
 if(result&&result.index<0)return;
 const rr=run?{kind:run.kind,ids:run.ids.slice(),pos:run.pos,start:run.start??data.log.length}:null;
 data.practiceCursor={run:rr,result,draft:result?null:draft};
 save(false)
}
function practicePause(){
 const c=practiceClock;practiceClock=null;
 if(!c||c.data!==data||data.practiceCursor?.draft!==c.draft)return;
 c.draft.ms=Math.min(practiceMaxMs,c.draft.ms+Math.max(0,Math.floor(Date.now()-c.at)));
 save(false)
}
function practiceResume(){
 if(view!=='home'||feedback||document.hidden||$('dlg')?.open||practiceClock)return;
 const a=current();if(!a)return;
 let d=data.practiceCursor?.draft;
 if(!d||d.k!==a.k){d={k:a.k,text:'',ms:0};savePracticeCursor(d)}
 practiceClock={data,draft:d,at:Date.now()};
}
function practiceCheckpoint(){
 if(!practiceClock)return;practicePause();practiceResume()
}
function savePracticeDraft(text){
 const d=data.practiceCursor?.draft;if(!d||feedback||d.k!==current()?.k)return;
 d.text=String(text).slice(0,80);practiceCheckpoint();save(false)
}
function resetPractice(nextRun=null){
 cancelPracticeAuto();practicePause();feedback=null;run=nextRun;
 if(run)run.start=data.log.length;
 savePracticeCursor()
}
function cancelPracticeAuto(){
 if(practiceAutoTimer!==null){clearTimeout(practiceAutoTimer);practiceAutoTimer=null;const el=$('practiceAutoStatus');if(el)el.hidden=true}
}
function schedulePracticeAuto(){
 if(data.practiceAuto===false||!feedback?.e.ok||feedback.e.help||feedback.e.revised||view!=='home'||document.hidden||$('dlg')?.open||typeof setTimeout!=='function')return;
 const e=feedback.e;
 practiceAutoTimer=setTimeout(()=>{
  practiceAutoTimer=null;
  if(view==='home'&&feedback?.e===e&&!document.hidden&&!$('dlg')?.open)nextQ();
 },4000)
}
function togglePracticeAuto(){
 cancelPracticeAuto();data.practiceAuto=data.practiceAuto===false;save(false);render(false)
}
function stopPracticeAuto(){cancelPracticeAuto();render(false)}
function practiceTiming(e){return validPracticeMs(e?.ms)?'用时约 '+Math.round(e.ms/1000)+' 秒':'用时未记录'}
function attemptStatus(e){return !e?'未做':e.pass?'暂不会':!e.ok?'错误':e.help||e.revised?'需回测':'正确'}
function attemptMode(e){return (e.batch||e.mode==='micro'?'微测 · ':'')+({first:'首答',again:'重练',review:'回测'}[e.kind])+(e.alt?' · 变式':'')}
function packAttemptIndex(k,onlyRun=false){
 for(let n=data.log.length-1;n>=0;n--){
  const e=data.log[n];
  if(onlyRun&&(n<(run.start??0)||e.kind!==run.kind||e.batch||e.mode==='micro'))continue;
  if(e.k===k)return n
 }
 return -1
}
function practiceProgress(p,a=null){
 const ids=groupIds(p),inRun=!!run&&run.ids.length===5&&run.kind==='again'&&!!a;
 const states=ids.map((k,j)=>{
  const historic=packAttemptIndex(k,inRun),e=data.log[historic],isCurrent=a?.k===k&&!feedback;
  const importedOnly=!inRun&&historic<0&&imported.has(k);
  const status=e?'done':importedOnly?'imported':isCurrent?'now':'todo';
  const label=e?attemptStatus(e):importedOnly?'聊天已答':isCurrent?'作答中':'未做';
  const clickable=historic>=0||importedOnly;
  return {status,label,clickable,html:`<button class="practice-step ${status} ${e?(e.ok&&!e.help&&!e.revised?'right':'attention'):''} ${a?.k===k?'current':''}" ${clickable?`onclick="${historic>=0?'openAnswerDetail('+historic+')':'historyIntro()'}"`:'disabled'} aria-label="第 ${j+1} 题 · ${label}" ${isCurrent?'aria-current="step"':''}><b>${j+1}</b><span>${importedOnly?'已答':label}</span></button>`};
 });
 return `<div class="practice-progress"><div class="between wrap"><b class="small">${inRun?'本轮重练':'本组作答'} · ${states.filter(x=>x.status==='done'||x.status==='imported').length}/5</b><button class="txt" onclick="openAnswerHistory('${p.sub}','${p.id}')">本组历史</button></div><div class="practice-steps">${states.map(x=>x.html).join('')}</div><small>点已答题回看，不会重新计分。</small></div>`
}
let answerSubject='all',answerGroup='',answerFilter='all',answerSearch='',answerPage=0;
function openAnswerHistory(s='all',p=''){
 answerSubject=keys.includes(s)?s:'all';answerGroup=by.has(p)?p:'';answerFilter='all';answerSearch='';answerPage=0;go('answers')
}
function answerHistoryRows(){
 const query=answerSearch.trim().toLowerCase();
 return data.log.map((e,index)=>({e,index})).reverse().filter(({e})=>{
  const q=all.get(e.k),v=actual(e);
  return q&&(answerSubject==='all'||q.p.sub===answerSubject)&&(!answerGroup||q.p.id===answerGroup)&&
   (answerFilter==='all'||answerFilter==='clean'&&e.ok&&!e.help&&!e.revised||answerFilter==='wrong'&&(!e.ok||e.help||e.revised)||answerFilter==='review'&&e.kind==='review'||answerFilter==='micro'&&(e.batch||e.mode==='micro'))&&
   (!query||[q.p.title,v.topic,v.q,v.f,e.a,e.d].join(' ').toLowerCase().includes(query))
 })
}
function answerHistoryPage(){
 const rows=answerHistoryRows(),pages=Math.max(1,Math.ceil(rows.length/20));answerPage=Math.min(answerPage,pages-1);
 const shown=rows.slice(answerPage*20,answerPage*20+20);
 const recordedGroups=new Set(data.log.map(e=>e.k.split('.')[0]));
 const groups=packs.filter(p=>(answerSubject==='all'||p.sub===answerSubject)&&(recordedGroups.has(p.id)||p.id===answerGroup));
 return `<section class="focus stack"><div class="between wrap"><h1>作答历史</h1><button class="txt" onclick="go('home')">继续练习</button></div><div class="card box stack"><div class="stats"><div><strong>${data.log.length}</strong><small>全部作答</small></div><div><strong>${data.log.filter(e=>e.ok&&!e.help&&!e.revised).length}</strong><small>无提示正确次数</small></div><div><strong>${data.log.filter(e=>!e.ok||e.help||e.revised).length}</strong><small>需复核次数</small></div></div><div class="history-filters"><label>科目<select onchange="answerSubject=this.value;answerGroup='';answerPage=0;render(false)"><option value="all">全部</option>${keys.map(s=>`<option value="${s}" ${answerSubject===s?'selected':''}>${subjects[s]}</option>`).join('')}</select></label><label>题组<select onchange="answerGroup=this.value;answerPage=0;render(false)"><option value="">全部题组</option>${groups.map(p=>`<option value="${p.id}" ${p.id===answerGroup?'selected':''}>${esc(p.title)}</option>`).join('')}</select></label></div><div class="tabs wrap">${[['all','全部'],['clean','无提示正确'],['wrong','需复核'],['review','回测'],['micro','微测']].map(([v,n])=>`<button class="${answerFilter===v?'chosen':''}" onclick="answerFilter='${v}';answerPage=0;render(false)">${n}</button>`).join('')}</div><form class="row" onsubmit="event.preventDefault();answerSearch=$('answerSearch').value;answerPage=0;render(false)"><input class="grow" id="answerSearch" type="search" placeholder="搜索题目、答案、日期" aria-label="搜索作答历史" value="${esc(answerSearch)}"><button class="btn">查询</button></form><p class="small">含首答、重练、回测及已交卷微测。旧记录没有用时就标为未记录；聊天中的作答另有原始记录。</p></div><div class="between"><b>${rows.length} 条匹配记录</b><button class="txt" onclick="go('history')">微测整卷历史</button></div>${shown.map(({e,index})=>{const q=all.get(e.k),v=actual(e);return `<button class="card history-attempt" onclick="openAnswerDetail(${index})"><div class="between wrap"><span class="badge">${subjects[q.p.sub]} · ${esc(q.p.title)}</span><b class="${e.ok&&!e.help&&!e.revised?'success':'warn'}">${attemptStatus(e)}</b></div><b>${esc(v.q)} ${esc(v.f)}</b><small>${e.d} · ${attemptMode(e)} · ${practiceTiming(e)}</small><span class="small">查看答案与解析</span></button>`}).join('')||'<div class="card box">没有匹配的作答记录。</div>'}<div class="between"><button class="outline" onclick="answerPage--;render()" ${answerPage===0?'disabled':''}>上一页</button><span class="small">${answerPage+1}/${pages}</span><button class="outline" onclick="answerPage++;render()" ${answerPage+1>=pages?'disabled':''}>下一页</button></div></section>`
}
function openAnswerDetail(index){
 if(!Number.isInteger(index)||index<0||index>=data.log.length)return;
 const e=data.log[index],q=practiceQuestionFromEvent(e,index);
 if(!q)return;
 // Reading a solution for an unfinished current question is a hint, not new independent evidence.
 const activePractice=!feedback&&data.practiceCursor?.draft?.k===e.k&&current()?.k===e.k;
 const activeMicro=data.micro?.ids.includes(e.k);
 if((activePractice||activeMicro)&&!data.help.includes(e.k)){
  if(!confirm('这道题在未完成的'+(activeMicro?'微测':'练习')+'里。回看答案会被记为使用提示，不计独立答对。仍然查看？'))return;
  data.help.push(e.k);save(false)
 }
 modal('作答详情',`<div class="stack"><div class="between wrap"><span class="badge">${subjects[q.p.sub]} · ${esc(q.p.title)} · 第 ${q.j+1} 题</span><span class="${e.ok&&!e.help&&!e.revised?'success':'warn'}">${attemptStatus(e)}</span></div><p class="small">${e.d} · ${attemptMode(e)} · ${practiceTiming(e)}</p><h2>${esc(q.q)}</h2>${q.f?`<div class="formula">${mathHtml(q.f)}</div>`:''}${q.opts.length?`<div class="stack tight">${q.opts.map((v,i)=>`<div class="history-option ${q.ans.includes(v)?'right':''} ${e.a===v?'picked':''}"><span>${esc(v)}</span><small>${[e.a===v?'你的选择':'',q.ans.includes(v)?'参考答案':''].filter(Boolean).join(' · ')}</small></div>`).join('')}</div>`:''}<div class="notice"><b>你的答案：</b>${esc(valueOf(e))}<p><b>参考答案：</b>${esc(q.ans.join(' / '))}</p>${e.help?'<small>使用过提示</small>':''} ${e.revised?'<small>撤销后重答（看过答案）</small>':''}</div><div><b>解析</b><p>${esc(q.why)}</p></div>${e.cause?`<small>错因：${esc(e.cause)}</small>`:''}${museQuestionAfter(q,e)}<button class="primary" onclick="closeDlg()">关闭详情</button></div>`)
}
function flash(s){$('flash').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('flash').textContent='',2400)}
function sync(){
 priorList=new Set(imported);reviews={};const byNode=new Map(),byDay=new Map(),bySubject=new Map();
 for(const e of data.log){
  const node=groupByQuestion.get(e.k),sub=all.get(e.k)?.p.sub;
  if(node){if(!byNode.has(node))byNode.set(node,[]);byNode.get(node).push(e)}
  if(!byDay.has(e.d))byDay.set(e.d,[]);byDay.get(e.d).push(e);
  if(sub){if(!bySubject.has(sub))bySubject.set(sub,[]);bySubject.get(sub).push(e)}
  const r=reviews[e.k];if(e.kind==='first')priorList.add(e.k);
  if(!e.ok||e.help||e.revised){reviews[e.k]={step:0,due:plus(e.d,1),last:e,reason:e.pass?'暂不会':!e.ok?'答错':e.revised?'看过答案':'用过提示',lastFail:e}}
  else if(e.kind==='review'&&r&&r.due&&e.d>=r.due){
   r.step++;r.last=e;r.due=r.step===3?'':plus(e.d,[1,3,7][r.step])
  }
 }
 const reviewList=Object.keys(reviews).filter(k=>reviews[k].due).sort((a,b)=>reviews[a].due.localeCompare(reviews[b].due)),firstPendingByNode=new Map();
 for(const k of reviewList){const id=groupByQuestion.get(k);if(id&&!firstPendingByNode.has(id))firstPendingByNode.set(id,k)}
 studyIndex={log:data.log,size:data.log.length,byNode,byDay,bySubject,reviewList,firstPendingByNode};
}
function freshIndex(){return studyIndex?.log===data.log&&studyIndex.size===data.log.length}
const groupIds=p=>p.items.map((_,j)=>p.id+'.'+(j+1)),left=p=>groupIds(p).filter(k=>!priorList.has(k));
const pending=()=>freshIndex()?studyIndex.reviewList.slice():Object.keys(reviews).filter(k=>reviews[k].due).sort((a,b)=>reviews[a].due.localeCompare(reviews[b].due));
const due=()=>pending().filter(k=>reviews[k].due<=today());
function nav(){
 $('top').innerHTML=`<button class="brand" onclick="go('plan')">${logo}月白自习室</button><nav aria-label="主导航">${[['plan','今日'],['home','练习'],['path','知识树'],['time','回测'],['diary','日报'],['safe','存档']].map(([id,label])=>`<button onclick="go('${id}')" class="${(view===id||id==='path'&&view==='coverage'||id==='plan'&&['stats','route','micro','notebook','toolbox','history','answers','weekly','classroom','classroom9','physics10','physicsResource','bioResource','vector'].includes(view))?'active':''}" ${(view===id||id==='path'&&view==='coverage'||id==='plan'&&['stats','route','micro','notebook','toolbox','history','answers','weekly','classroom','classroom9','physics10','physicsResource','bioResource','vector'].includes(view))?'aria-current="page"':''}>${i(id)}${label}${id==='time'&&(due().length+dueTopics().length)?'<span class="dot">'+(due().length+dueTopics().length)+'</span>':''}</button>`).join('')}</nav><div class="dateTop"><div class="date">${dateCN(today())}　${weekday(today())}</div>${data.focus?`<button class="timerPill" id="timerPill" onclick="go('plan')">专注 ${timeClock(data.focus.goal*60000-focusElapsed(data.focus))}</button>`:''}${cloudButton()}</div>`
}
function go(x){cancelPracticeAuto();practicePause();if(x==='path'&&view==='home'){subject=by.get(data.active).sub;treeUnit='';treeFilter='all';treeSearch=''}view=x;if(x==='diary')day=today();render()}
function render(top=true){
 practicePause();loadPracticeCursor();vectorDetach();sync();nav();$('app').innerHTML=({plan:planPage,home:desk,path:treePage,time:reviewPage,diary:diaryPage,safe:safePage,route:routePage,stats:statsPage,micro:microPage,notebook:notebookPage,toolbox:toolboxPage,history:microHistoryPage,answers:answerHistoryPage,weekly:weeklyPage,classroom:labClassPage,classroom9:xLabPage,physics10:physPage,physicsResource:resourcePage,bioResource:bioPage,coverage:coveragePage,vector:vectorPage})[view]();if(view==='vector')vectorMount();
 practiceResume();if(top)window.scrollTo(0,0);
}
function modal(title,html){cancelPracticeAuto();practicePause();$('dlg').innerHTML=`<div class="between modalHead"><h2 id="modalTitle">${esc(title)}</h2><button class="ghost" onclick="closeDlg()" aria-label="关闭">${i('close')}</button></div>${html}`;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function closeDlg(){$('dlg').close();practiceResume()}
function shelf(){
 return `<section class="shelf card"><div class="between"><h2>六科练习</h2><button class="txt" onclick="libraryQuery='';libraryMode='all';library('all')">全部 ${packs.length} 组</button></div><div class="subjects">${keys.map(s=>{
 let a=packs.filter(p=>p.sub===s);return `<button class="picker ${s===by.get(data.active).sub?'on':''}" onclick="library('${s}')">${ico(s)}<span class="grow">${subjects[s]}</span><span class="num">${a.filter(p=>!left(p).length).length} / ${a.length} 组</span>${i('next')}</button>`}).join('')}</div></section>`
}
let libraryQuery='',libraryMode='all';
function libraryMatches(s){
 const query=libraryQuery.trim().toLowerCase();
 return packs.filter(p=>(s==='all'||p.sub===s)&&(libraryMode==='all'||(libraryMode==='todo'?left(p).length>0:left(p).length===0))&&(!query||[subjects[p.sub],p.title,...p.items.map((q,j)=>q.topic+' '+(topicById.get(groupByQuestion.get(p.id+'.'+(j+1)))?.title||''))].join(' ').toLowerCase().includes(query)))
}
function libraryList(s){
 const results=libraryMatches(s);
 return `<p class="small">找到 ${results.length} 组</p>${results.map(p=>`<div class="item between"><div class="grow"><b>${esc(p.title)}</b><div class="small">${subjects[p.sub]} · 已答 ${5-left(p).length} / 5 ${p.id==='m1'?'· 含聊天 3 题':p.id[0]==='u'?'· 自加练习':''}</div></div><button class="btn" onclick="openPack('${p.id}')">${left(p).length===5?'开始':left(p).length?'继续':'重练'}</button></div>`).join('')||'<p>没有匹配的题组，请换个关键词。</p>'}`
}
function filterLibrary(s,q){libraryQuery=q;$('libraryList').innerHTML=libraryList(s)}
function library(s=by.get(data.active).sub){
 modal('选择练习',`<div class="stack"><div class="row tabs" style="flex-wrap:wrap">${['all',...keys].map(a=>`<button class="${a===s?'chosen':''}" onclick="library('${a}')">${a==='all'?'全部':subjects[a]}</button>`).join('')}</div><label>搜索题组或知识点<input aria-label="搜索练习" placeholder="比如：单调性、假名、物质的量" value="${esc(libraryQuery)}" oninput="filterLibrary('${s}',this.value)"></label><div class="wrap tabs">${[['all','不限'],['todo','未完成'],['done','已答完']].map(([k,n])=>`<button class="${libraryMode===k?'chosen':''}" onclick="libraryMode='${k}';library('${s}')">${n}</button>`).join('')}</div><div id="libraryList">${libraryList(s)}</div><div class="between line"><span class="small">每组 5 题，随时可以换科。</span><button class="txt" onclick="extraDialog('${s==='all'?by.get(data.active).sub:s}')">添加一组</button></div></div>`)
}
function openPack(id){
 const p=by.get(id);if(!p)return;
 closeDlg();
 // Reopening the same in-flight group continues its cursor; explicit re-practice starts a new round.
 const active=feedback?.q.p.id||current()?.p.id;
 if(active===id&&run?.kind!=='review'&&(feedback||run||data.practiceCursor?.draft)){go('home');return}
 data.active=id;resetPractice(left(p).length?null:{kind:'again',ids:groupIds(p),pos:0});save();view='home';render()
}
function restartPack(id){const p=by.get(id);if(!p)return;closeDlg();data.active=id;resetPractice({kind:'again',ids:groupIds(p),pos:0});save();view='home';render()}
function startReview(k){if(!all.has(k))return;closeDlg();if(run?.kind==='review'&&run.ids[run.pos]===k){go('home');return}resetPractice({kind:'review',ids:[k],pos:0});view='home';render()}
function current(){
 const k=run?run.ids[run.pos]:left(by.get(data.active))[0];if(!k)return null;
 const kind=run?.kind==='first'&&priorList.has(k)?'again':run?.kind||'first',item=all.get(k),old=data.log.filter(e=>e.k===k&&e.kind!=='first').length;
 const alt=kind==='review'&&!!twists[k]&&!(old%2);
 const q={...item,...(alt?twists[k]:{}),alt,kind};q.opts=q.opts.slice();
 if(kind!=='first'&&q.opts.length){q.opts.push(...q.opts.splice(0,1+old%3))}
 return q
}
function mathHtml(f){
 let p=f.match(/^f\(x\) = 1 \/ √\(x − 1\)$|^g\(x\) = 2 \/ √\(5 − x\)$/);
 if(!p)return esc(f);
 let g=f[0]==='g';return `<span aria-hidden="true"><i>${f[0]}</i>(<i>x</i>) =</span><span class="frac" aria-hidden="true"><span>${g?2:1}</span><span><span class="rad"><strong>√</strong><span>${g?'5 − <i>x</i>':'<i>x</i> − 1'}</span></span></span></span><span class="sr">${esc(f)}</span>`
}
function desk(){
 const a=feedback?.q||current(),p=a?.p||by.get(data.active),n=left(p).length,rev=a?.kind==='review',redo=a?.kind==='again';
 const headline=rev?'回测时间':redo?'再来一轮':n===2&&p.id==='m1'?'おかえり。':!n?'这一组做完了。':'今天也来啦。';
 let msg=rev?'换个问法，先别看笔记。':redo?'重练和首答分开记录。':!n?'看一眼错因，再决定下一步。':n===2&&p.id==='m1'?'接着上次，剩下两题。':'这一组还剩 '+n+' 题。';
 if(due().length&&!rev)msg='今天有 '+due().length+' 题到期，去「回测」看看。';
 return `<div class="desk ${feedback?'answered':''}"><section class="exam">${a?questionCard(a):summaryCard(p)}
 ${p.sub!=='m'||(!feedback&&rev)?'':`<button class="graphlink bottom-note" onclick="graph()"><span class="ico">${i('graph')}</span><span class="grow">奇偶性 · 拖动滑块看配对<small style="display:block">看 x 和 −x 的函数值怎样变化</small></span>${i('next')}</button>`}
 <div class="firstGuide"><button class="txt" onclick="howTo()">这里怎么用？</button><button class="txt" onclick="handoff()">给老师的接力档案</button></div></section><aside class="welcome card"><div class="portrait" role="img" aria-label="白发龙角姐姐和书桌上的黑猫玩偶"></div><div class="copy"><h2>${headline}</h2><small>${msg}</small></div></aside>${shelf()}</div>`
}
function questionCard(a){
 const rev=a.kind==='review',redo=a.kind==='again',p=a.p,j=a.j,h=data.help.includes(a.k),opt=a.opts.length;
 const badge=rev?(a.alt?'变式回测':'错题回测'):redo?'重练':subjects[p.sub];
 return `<article class="card pad">
 <div class="between"><div class="course">${ico(p.sub)}<span class="name">${badge}</span><span class="spacer">/</span><span class="name">${esc(p.title)}</span></div>${rev?'<button class="pillbtn" onclick="go(\'time\')">回列表</button>':`<button class="pillbtn" onclick="library('${p.sub}')">${i('blocks')} 换组</button>`}</div>
 ${rev?'<div class="below"><button class="txt" onclick="openAnswerHistory()">作答历史</button></div>':practiceProgress(p,a)}
 <div class="practice-controls"><label class="practice-switch"><input type="checkbox" ${data.practiceAuto!==false?'checked':''} onchange="togglePracticeAuto()"> 独立答对自动下一题</label><button class="txt" onclick="openAnswerHistory()">全部历史</button></div>
 <div class="headq"><span class="badge">${esc(a.topic)} · ${opt?'单选':'填空'}</span><span class="idx">${rev?'第 '+((feedback?.before??reviews[a.k]?.step??0)+1)+' 轮':`<b>0${j+1}</b> / 05`}</span></div>
 <h1 class="question">${esc(a.q)}</h1>${a.f?`<div class="formula">${mathHtml(a.f)}</div>`:''}
 ${feedback?feedbackBlock():`${opt?`<div class="options">${a.opts.map((s,t)=>`<button class="choice" onclick="submitAnswer(${t})"><span class="letter">${letters[t]}</span><span class="${p.sub==='m'&&/x|²|³|[0-9]/.test(s)?'math':''}">${esc(s)}</span></button>`).join('')}</div>`:`<form onsubmit="event.preventDefault();submitAnswer(-1)" class="stack tight"><label class="small" for="typed">${p.sub==='j'?(a.kanaOnly?'本题必须写对应假名，不接受罗马音。':a.kanaKanji?'可用汉字加假名或纯假名，不接受罗马音。':'假名或罗马音均可，记得写出长音。'):'仅填数字，可带负号或小数点，不写单位。'}</label><div class="row"><input id="typed" aria-label="你的答案" class="grow" placeholder="${p.sub==='j'?(a.kanaOnly?'请输入假名':a.kanaKanji?'输入汉字或假名':'输入假名或罗马音'):'输入数字'}" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="80" value="${esc(data.practiceCursor?.draft?.k===a.k?data.practiceCursor.draft.text:'')}" oninput="savePracticeDraft(this.value)" required><button class="primary">提交</button></div></form>`}
 <div class="hints"><button class="txt" onclick="showHint()" ${h?'disabled':''}>${i('bulb')}${h?'已查看提示':'看提示'}</button>${opt?'<span class="mini">点选即批改，可撤销</span>':''}<button class="ghost" onclick="submitAnswer(-2)">暂时不会</button></div>
 ${h?`<div class="tip">${esc(a.hint)}</div>`:''}${musePracticeCard(a)}`}</article>`
}
function showHint(){let q=current();if(!q||feedback)return;const txt=$('typed')?.value;if(!data.help.includes(q.k))data.help.push(q.k);save(false);render(false);if(txt)$('typed').value=txt;document.querySelector('.tip')?.scrollIntoView({block:'nearest'})}
function norm(s){return s.normalize('NFKC').toLowerCase().trim().replace(/[−–]/g,'-').replace(/\s/g,'')}
function submitAnswer(ix){
 if(feedback)return;
 const q=current();if(!q)return;
 let pass=ix===-2,a=pass?'暂时不会':ix===-1?$('typed').value.trim():q.opts[ix];
 if(!a)return flash('先填答案，或点「暂时不会」。');
 const n=norm(a),numeric=q.p.sub!=='j'&&ix===-1;
 if(numeric&&!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(n))return flash('只填数字，不用写单位。');
 let ok=!pass&&q.ans.some(x=>numeric?Number(n)===Number(x):ix===-1?norm(x)===n:a===x),help=data.help.includes(q.k);
 practicePause();
 const measured=data.practiceCursor?.draft?.k===q.k?data.practiceCursor.draft.ms:null;
 const e={d:today(),k:q.k,kind:q.kind,ok,help,pass,alt:q.alt,a,l:letters[ix]||'',...(validPracticeMs(measured)?{ms:measured}:{})};
 const before=reviews[q.k]?.step||0;
 if(data.redo?.includes(q.k))e.revised=true;
 data.redo=(data.redo||[]).filter(k=>k!==q.k);
 data.log.push(e);data.help=data.help.filter(k=>k!==q.k);feedback={e,q,before};savePracticeCursor();save();schedulePracticeAuto();render();
}
function undo(){
 if(!feedback||data.log.at(-1)!==feedback.e)return;
 const e=data.log.pop();cancelPracticeAuto();data.redo=[...(data.redo||[]),e.k];if(e.help)data.help.push(e.k);feedback=null;savePracticeCursor({k:e.k,text:e.pass||e.l?'':e.a.slice(0,80),ms:validPracticeMs(e.ms)?e.ms:0});save();render();if($('typed')&&!e.pass)$('typed').value=e.a;flash('已撤销。因已显示答案，重答后仍安排回测。');
}
function nextQ(){
 if(!feedback)return;
 cancelPracticeAuto();let q=feedback.q,k=q.kind;feedback=null;
 if(k==='review'){run=null;savePracticeCursor();view='time';if(due().length)return startReview(due()[0])}
 else if(run&&++run.pos>=run.ids.length){const repeated=run.kind==='again';data.active=q.p.id;run=null;if(repeated)flash('重练已完成，首答成绩保留。')}
 savePracticeCursor();render()
}
const valueOf=e=>(e.l?e.l+' · ':'')+e.a;
function feedbackBlock(){
 const {q,e}=feedback,t=reviews[q.k],rev=q.kind==='review',next=rev?(due().length?'下一道回测':'回到回测本'):q.j===4?'查看本组结果':'下一题';
 const rec= t?.due?'下次回测 '+dateCN(t.due):rev?'三轮回测已通过':'已记入学习日报';
 let extra=e.ok&&q.p.sub==='j'&&/^[a-zāūōēī]+$/i.test(norm(e.a))?'（罗马音）':'';
 return `${practiceAutoTimer!==null?`<div class="practice-autonext" id="practiceAutoStatus"><small>4 秒后自动继续 · 随时暂停</small><button class="txt" onclick="stopPracticeAuto()">暂停</button></div>`:''}<div aria-live="polite" class="result ${e.ok?'':'no'}"><h2>${e.pass?'先看思路':!e.ok?'这次没选对'.replace('选',q.opts.length?'选':'答'):e.revised?'重答正确':e.help?'在提示下答对了':'答对了！'}</h2><div>你的答案　<b>${esc(valueOf(e))}${extra}</b></div><small>已做完 · ${practiceTiming(e)}</small>
 ${!e.ok||(!q.opts.length&&q.p.sub==='j')?`<div>${e.ok?'常用写法':'参考答案'}　<b>${q.opts.length?letters[q.opts.indexOf(q.ans[0])]+' · ':''}${esc(q.ans[0])}</b></div>`:''}</div>
 <div class="explain">${esc(q.why)}</div>${museQuestionAfter(q,e,'feedback')}
 ${!e.ok||e.help||e.revised?`<label class="small">记录错因（仅本机）<select onchange="causeSet('${e.k}',this.value)"><option value="">暂不分类</option>${causes.map(c=>`<option value="${c}" ${e.cause===c?'selected':''}>${c}</option>`).join('')}</select></label>`:''}
 <div class="navfoot"><button class="txt" onclick="starToggle('${q.k}')">${data.stars.includes(q.k)?'★ 已收藏':'☆ 收藏'}</button><span class="small">${rec}${!e.ok&&e.help?' · 已看提示':''}</span><button class="txt" onclick="undo()" ${data.log.at(-1)!==e?'disabled':''}>撤销本次作答</button></div>
 <button class="primary w100 below" onclick="nextQ()">${next}</button>`
}
function summaryCard(p){
 const ids=groupIds(p),events=data.log.filter(e=>e.kind==='first'&&ids.includes(e.k)),next=packs.find(z=>z.sub===p.sub&&left(z).length);
 return `<article class="card pad stack"><span class="row">${ico(p.sub)}<b>${esc(p.title)}</b></span><h1>这组 5 题完成了</h1><div class="stats notice"><div><strong>${events.filter(e=>e.ok).length}/${events.length}</strong><small>本页首答正确</small></div><div><strong>${events.filter(e=>e.help).length}</strong><small>首答看提示</small></div><div><strong>${pending().filter(k=>ids.includes(k)).length}</strong><small>待回测</small></div></div>
 ${practiceProgress(p)}
 ${ids.map(k=>{const e=events.find(x=>x.k===k);return `<div class="between line"><span>${esc(all.get(k).topic)}</span><span class="small ${e&&!e.ok?'warn':''}">${!e?'未记录':esc(valueOf(e))+(e.ok?' · 对':' · 待复习')+(e.help?' · 看过提示':'')}</span></div>`}).join('')}
 <p class="small">${events.some(e=>!e.ok||e.help||e.revised)?'用自己的话说出错因。回测时，先不看提示。':'合上答案，试着讲一遍理由。答对一组还需要隔天再验证。'}</p>
 <button class="primary" onclick="go('diary')">查看今日交接</button>
 <div class="between"><button class="txt" onclick="restartPack('${p.id}')">重练本组</button>${next?`<button class="txt" onclick="openPack('${next.id}')">继续 · ${esc(next.title)}</button>`:'<button class="txt" onclick="library()">换一科</button>'}</div></article>`
}
function howTo(){modal('自习室怎么用？',`<div class="stack"><p>在聊天里听讲，在这里自己做题。点击选项就会批改，做完可以直接离开。</p><p><b>和姐姐接着学</b>　点右上角「开启同步」，看清范围后选择是否开启。等显示「已同步」再回到对话发「查月白」。只有你发消息后，我才能查。离线版请用交接档案。</p><p><b>明天练什么</b>　先打开回测。做错、点过提示或撤销重答的题，隔天再来一次。其他科目在「换组」里选。</p><p><b>看六科进度</b>　「知识树」里每项都有验收要求。课堂练习可在对应项目点「记录学习」。</p><p><b>告诉其他老师</b>　日报有当天成绩，长期档案包含下次从哪道题接手。两者都由你选择是否转发。</p><button class="primary" onclick="cloudDialog()">查看同步设置</button></div>`)}
function historyIntro(){modal('学习起点',`<div class="stack"><p>此开发副本未预置个人学习记录。请从第一道题开始，或导入自己的存档。</p><button class="primary" onclick="closeDlg()">回到书桌</button></div>`)}


function reviewPage(){
 const list=pending(),d=due(),done=Object.keys(reviews).filter(k=>!reviews[k].due);
 const item=k=>{const r=reviews[k],q=all.get(k),now=d.includes(k);return `<div class="card entry stack tight"><div class="between"><span class="badge">${subjects[q.p.sub]} · ${esc(q.topic)}</span><b class="small ${now?'accent':''}">${now?'已到期':dateCN(r.due)+' 回测'}</b></div><div>${esc(q.q)} ${esc(q.f)}</div><div class="between"><small>${r.reason} · 已通过 ${r.step} / 3 轮</small><button class="${now?'primary':'outline'}" onclick="startReview('${k}')">${now?'开始回测':'提前练习'}</button></div><details><summary class="small">看上次的错因与解析</summary><small>${esc(describe(r.lastFail))}</small><p>${esc(actual(r.lastFail).why)}</p>${museQuestionAfter(q,r.lastFail)}</details></div>`};
 return `<section class="focus stack"><div class="between"><h1>回测本</h1><button class="txt" onclick="go('notebook')">错题与收藏</button></div><div class="card box stack"><div class="stats"><div><strong>${d.length}</strong><small>已到期</small></div><div><strong>${list.length-d.length}</strong><small>未到期</small></div><div><strong>${done.length}</strong><small>通过三轮</small></div></div><p class="notice">答错、暂时不会或看过提示，次日再测。到期后不看提示答对，再分别隔 3 天、7 天回测。提前答对不提前升级，答错则从次日重新开始。下方另列知识点的隔日独立验收，和错题回测分开计算。</p>${!list.length?'<p>暂时没有待回测的题。你还可以在练习页点「换组」，重练已完成的一组。</p>':''}</div>${masteryReviewCard()}${list.map(item).join('')}${done.length?`<div class="card box"><h2>通过三轮</h2>${done.map(k=>`<p class="below">${subjects[all.get(k).p.sub]} · ${esc(all.get(k).topic)}　${dateCN(reviews[k].last.d)}</p>`).join('')}</div>`:''}</section>`
}
function actual(e){return e.alt?twists[e.k]:all.get(e.k)}
function describe(e){
 const a=actual(e);
 return `${a.topic}｜${a.q} ${a.f}　作答 ${valueOf(e)}${e.ok?' ✓':' ×'}${e.help?'（看提示）':''}${e.revised?'（撤销后重答）':''}，参考 ${a.ans[0]}`
}
function makeReport(d,verbose=false){
 let events=data.log.filter(e=>e.d===d),lines=[`${d}｜六科学习交接`],mins=0,filled=0;
 const stats=(es,label)=>es.length?`${label}答对 ${es.filter(e=>e.ok).length}/${es.length}，看提示 ${es.filter(e=>e.help).length} 题`:'';
 for(const s of keys){
 const xs=events.filter(e=>all.get(e.k).p.sub===s),note=data.notes[d+s]||{},parts=[];
 if(xs.length)parts.push('自习室 · '+[...new Set(xs.map(e=>all.get(e.k).p.title))].join('、'));
 for(const [k,label] of [['first','首答'],['again','重练'],['review','回测练习']]){const text=stats(xs.filter(e=>e.kind===k),label);if(text)parts.push(text)}
 if(note.work)parts.push(note.work);
 lines.push('','【'+subjects[s]+'】'+(parts.join('。')||'学习内容未确认'));
 const ev=minuteEvidence(d,s);if(ev.known){mins+=ev.minutes;filled++}
 if(parts.length||ev.known||note.next)lines.push('有效时长 '+(ev.known?ev.minutes+' 分钟（'+ev.source+'）':'未确认'));
 const shaky=xs.filter(e=>!e.ok||e.help||e.revised);
 if(xs.some(e=>e.revised))lines.push('有 '+xs.filter(e=>e.revised).length+' 题在撤销后重答，不作独立掌握依据。');
 if(shaky.length)lines.push('需复核 · '+[...new Set(shaky.map(e=>actual(e).topic))].join('、'));
 if(verbose)xs.forEach(e=>lines.push('• '+({first:'首答',again:'重练',review:'回测练习'})[e.kind]+' '+describe(e)));
 if(note.next)lines.push('下一步 · '+note.next);
 else if(d===today()&&(parts.length||s===by.get(data.active).sub)){
 const r=pending().find(k=>all.get(k).p.sub===s),latest=xs.length?all.get(xs.at(-1).k).p:null,active=by.get(data.active);
 let p=[s===active.sub?active:null,latest,...packs.filter(p=>p.sub===s)].find(p=>p&&left(p).length);
 const next=[];
 if(r)next.push((reviews[r].due<=today()?'已到期':dateCN(reviews[r].due))+'回测「'+all.get(r).topic+'」');
 if(p)next.push('「'+p.title+'」第 '+(all.get(left(p)[0]).j+1)+' 题');
 if(r&&reviews[r].due>today())next.reverse();
 if(next.length)lines.push('建议 · '+next.join('。'))
 }
 }
 lines.push('',filled?'已记录有效时长合计 '+mins+' 分钟（'+filled+'/6 科有记录）':'有效时长未填，不估算。','仅计已记录练习，答对不等于掌握。请从未完成题或到期回测接手。');
 return lines.join('\n')
}
function diaryPage(){
 const events=data.log.filter(e=>e.d===day),rows=keys.filter(s=>data.notes[day+s]||minuteEvidence(day,s).known),raw=makeReport(day,detailed);
 return `<section class="focus stack"><div class="between wrap noPrint"><h1>学习日报</h1><div class="day"><button class="outline" ${day<=seedDay?'disabled':''} aria-label="前一天"  onclick="dayChange(plus(day,-1))">${i('prev')}</button><input type="date" min="2026-12-26" max="${today()}" aria-label="报告日期" value="${day}" onchange="dayChange(this.value)"><button class="outline" aria-label="后一天" onclick="dayChange(plus(day,1))" ${day>=today()?'disabled':''}>${i('next')}</button></div></div>
 <div class="card box stack noPrint"><div class="between"><h2>当天学习记录</h2><button class="btn" onclick="logDialog()">${i('edit')} 补记学习</button></div><p class="small">自习室有 ${events.length} 次作答。纸笔、网课、全天有效学习总时长可补记，已确认的专注时间也会计入，二者取较大值避免重复。未记录不代表没学。</p>
 ${rows.length?`<div class="wrap">${rows.map(s=>`<button class="outline" onclick="logDialog('${s}')">${subjects[s]} ${minuteEvidence(day,s).known?minuteEvidence(day,s).minutes+' 分钟':'已记'}</button>`).join('')}</div>`:''}
 </div><article class="card box stack"><div class="between wrap noPrint"><h2>交给 Muse</h2><div class="row tabs"><button class="${!detailed?'chosen':''}" onclick="detailed=false;render(false)">简报</button><button class="${detailed?'chosen':''}" onclick="detailed=true;render(false)">含逐题记录</button></div></div>
 <div class="wrap noPrint"><button class="primary grow" onclick="copyText($('output').textContent)">${i('copy')} 复制交接内容</button><button class="outline" onclick="download('月白日报-'+day+'.txt',$('output').textContent,'text/plain')">保存文本</button></div>
 <div class="small noPrint">截至你打开日报时的本机记录。复制后自行粘贴，不会自动发送。</div>
 <div class="pre line" id="output">${esc(raw)}</div><button class="btn noPrint" onclick="handoff()">新对话接续 · 长期档案</button></article></section>`
}
function dayChange(d){if(d&&validDate(d)&&d<=today()&&d>=seedDay)day=d;else flash('请选择已有日期');render(false)}
let logSubject;
function logDialog(s=by.get(data.active).sub){
 logSubject=s;const n=data.notes[day+s]||{};
 modal('补记学习 · '+dateCN(day),`<form class="stack" onsubmit="event.preventDefault();record()"><label>科目<select id="noteSubject" onchange="changeNote(this)">${keys.map(k=>`<option value="${k}" ${k===s?'selected':''}>${subjects[k]}</option>`).join('')}</select></label>
 <label>该科全天有效分钟数（可留空）<input type="number" min="0" max="1440" step="1" id="minutes" value="${esc(n.mins)}" placeholder="全天总计，含已确认专注、纸笔和网课"></label>
 <label>学了什么、哪一步卡住了<textarea id="work" rows="3" maxlength="800" placeholder="例：独立做了 5 题；轴在区间外时仍会直接套顶点。">${esc(n.work)}</textarea></label>
 <label>下次从哪里开始<textarea id="next" rows="2" maxlength="800" placeholder="例：先比两个端点的函数值。">${esc(n.next)}</textarea></label><p class="small">会更新这一天该科的整条补记，不改变答题和计时记录。清空三项再保存可移除补记。</p><div id="noteError" class="warn"></div><button class="primary">保存补记</button></form>`)
}
function changeNote(el){
 const n=data.notes[day+logSubject]||{};
 if(($('minutes').value!==(n.mins||'')||$('work').value!==(n.work||'')||$('next').value!==(n.next||''))&&!confirm('放弃未保存的输入，切换科目？')){el.value=logSubject;return}logDialog(el.value)
}
function record(){
 const s=logSubject,mins=$('minutes').value.trim(),work=$('work').value.trim(),next=$('next').value.trim();
 if((mins&&!/^\d{1,4}$/.test(mins))||keys.reduce((a,k)=>k===s?a:a+Number(data.notes[day+k]?.mins||0),+mins)>1440){$('noteError').textContent='请检查分钟数和全天合计。';return}
 if(work||mins||next)data.notes[day+s]={mins,work,next};else delete data.notes[day+s];save();closeDlg();render(false);flash('补记已更新')
}
async function copyText(s){
 try{await navigator.clipboard.writeText(s);if($('dlg').open){if($('copyTag'))$('copyTag').textContent='已复制，可以粘贴到对话里。'}else flash('已复制，粘贴到对话即可。')}
 catch{modal('长按复制',`<textarea id="copyArea" rows="12" readonly>${esc(s)}</textarea>`);$('copyArea').select()}
}
function download(name,text,type){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
function graph(){
 modal('把 x 和 −x 放在一起看',`<div class="stack chart"><div class="row tabs" id="functions">${['x²','x³','x² + x'].map((t,k)=>`<button class="pick" onclick="paint(${k})">${t}</button>`).join('')}</div>
 <label class="row small"><input id="limit" type="checkbox" onchange="paint()">把定义域限制在 [−2, 3]</label>
 <div id="diagram"></div><label> <span class="between"><b id="xt"></b><span class="small">拖动看两点高度</span></span><input type="range" id="slider" max="3" min="0" step="0.5" value="2" oninput="paint()" aria-label="正半轴取值"></label><div class="notice" id="values" aria-live="polite"></div><small>试试勾选区间，再把 x 拖到 3。仅凭一个点对相等不能证明偶性，但缺一个配对点就能排除奇偶性。</small></div>`);paint(0)
}
let curve=0;
function paint(id=curve){
 curve=id;
 const x=+$('slider').value,lim=$('limit').checked,fn=[t=>t*t,t=>t**3,t=>t*t+t][id],z=lim&&x>2;
 [...$('functions').children].forEach((el,t)=>{el.classList.toggle('chosen',t===id);el.setAttribute('aria-pressed',String(t===id))});
 const X=t=>172+t*46,Y=t=>[195,120,193][id]-t*[17,3.45,13][id],pt=t=>X(t)+','+Y(fn(t)),v=Y(0),a='#7251c6',b='#bd5a2b',low=lim?-2:-3;
 let s='';for(let j=-3;j<=3;j++)s+=`<path d="M${X(j)} 11V221" stroke="#e6e4f3"/><text x="${X(j)}" y="${v+17}" font-size="12" fill="#655c7b" text-anchor="middle">${j}</text>`;
 s+=`<path d="M9 ${v}H334M172 12V224" stroke="#9e98b3" stroke-width="1.3"/><text x="331" y="${v-7}">x</text><text x="181" y="19">y</text>`;
 let points=[];for(let t=low*40;t<=120;t++)points.push(pt(t/40));
 s+=`<polyline points="${points.join(' ')}" fill="none" stroke="#413988" stroke-width="2.5" stroke-linecap="round"/>`;
 if(lim)s+=`<circle cx="${X(-2)}" cy="${Y(fn(-2))}" r="3.4" fill="#413988"/><circle cx="${X(3)}" cy="${Y(fn(3))}" r="3.4" fill="#413988"/>`;
 for(const t of [-x,x]){const c=t<0?b:a,yy=lim&&t<low?v:Y(fn(t));s+=`<path d="M${X(t)} ${v}V${yy}H172" fill="none" stroke="${c}" stroke-dasharray="4 3"/><circle cx="${X(t)}" cy="${yy}" r="5.5" stroke="${c}" stroke-width="2.5" fill="${t<low?'white':c}"/>`}
 $('diagram').innerHTML=`<svg viewBox="0 0 344 233" role="img" aria-label="函数图像，配对结果见下方文字" style="background:#faf9ff;border-radius:15px">${s}</svg>`;
 $('xt').textContent='x = '+x;
 $('values').innerHTML=`<b style="color:${a}">f(x) = ${fn(x)}</b>　<b style="color:${b}">f(−x) ${z?'无定义':'= '+fn(-x)}</b><br>${lim?'区间不对称。3 能取到，−3 取不到，所以在这个定义域上非奇非偶。':[
 '偶函数。对任意 x，(−x)² = x²，两点一样高。',
 '奇函数。对任意 x，(−x)³ = −x³，图像绕原点转半圈重合。',
 '非奇非偶。取 x = 1，两个函数值为 2 和 0，既不相等，也不互为相反数。'][id]}`
}


function safePage(){
 return `<section class="focus stack settings"><h1>我的存档</h1><div class="card box stack">
 <div class="between"><h2>把练习带走</h2><button class="btn" onclick="cloudDialog()">同步设置</button></div>
 <p>${storage?'当前保存在这台设备的这个浏览器里。':'当前只能在本页暂存。'}清理数据、换浏览器或换手机前，先下载备份。完整存档在本机。开启同步后，姐姐可按需查看一份限于学习结果的快照，Muse 仍需你转发。</p>
 <div class="notice">已记录 ${data.log.length} 次作答 · ${Object.keys(data.notes).length} 条补记 · ${data.extra.length} 组自加练习。数据文件含个人记录，请自己保管。</div>
 <div class="wrap"><button class="primary" onclick="backup()">${i('save')}下载备份</button><button class="outline" onclick="$('file').click()">导入备份</button><input id="file" type="file" hidden accept=".json,application/json" onchange="restore(this)"></div>
 <div class="line"><h3>不联网也可以做题</h3><p class="small">下载完整 HTML，包含题库、知识树和此刻的进度。离线版不会上传作答。用支持脚本的浏览器打开。离线副本和这里各自记录，不会自动合并。以后选定一个版本继续用。</p><button class="btn" onclick="offlineWithVector()">${i('save')}下载离线自习室</button></div>
 </div><div class="card box"><h2>扩充题库</h2><p>内置 ${base.length} 组、${base.length*5} 道主练习，另有 ${Object.keys(twists).length} 道回测变式。新章节可以带来自己的五道单选题。</p><div class="wrap"><button class="btn" onclick="extraDialog()">添加一组</button><button class="txt" onclick="historyIntro()">查看学习起点</button></div></div>
 <div class="card box"><h2>怎么用最省事</h2><p>做完一组就可以停。第二天先开「回测」，再学新内容。晚上在「日报」补记课堂和纸笔练习，复制给老师。</p><p class="small">日期按北京时间。自习室里的「已答」只表示提交过。提示、首答、重练和回测会分别记下。日语罗马音答对只能证明读音回忆，不能替代假名书写或发音检查。</p></div></section>`
}
function backup(){practiceCheckpoint();download('月白存档-'+today()+'.json',JSON.stringify(data),'application/json')}
async function restore(el){
 const f=el.files?.[0];if(!f)return;
 try{
 if(f.size>1e7)throw Error('请选择 10 MB 以内的月白 JSON 存档');
 const x=verified(JSON.parse(await f.text()));
 if(!confirm('导入 '+x.log.length+' 次作答和 '+x.extra.length+' 组自加练习？将替换本机当前进度，不会合并。如果还想保留本机数据，请取消并先下载备份。'))return;
 data=x;run=feedback=null;microResult=null;index();if(connection.on)stopCloud();storage=true;$('storage').textContent='';save(false);view='plan';render();flash(storage?'已载入并保存存档。':'已载入本页，但浏览器存储仍不可用，请下载备份。')
 }catch{flash('存档格式不匹配，当前记录未替换。')}finally{el.value=''}
}
function offline(vectorRaw=vectorEmbedded()){
 const first='<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>月白自习室 · 离线</title>';
 const tag=(id,body,type='text/javascript')=>'<scr'+'ipt id="'+id+'" type="'+type+'">'+body+'</scr'+'ipt>';
 const html=first+$('theme').outerHTML+$('art').outerHTML+'</head><body>'+$('shell').innerHTML+
 '<template id="shell">'+$('shell').innerHTML+'</template>'+tag('seed',JSON.stringify(data).replaceAll('<','\\u003c'),'application/json')+
 tag('vectorAsset',JSON.stringify(vectorRaw||null).replaceAll('<','\\u003c'),'application/json')+tag('vectorLicense',$('vectorLicense')?.textContent||'','text/plain')+
 tag('bioAssets',$('bioAssets')?.textContent||'{}','application/json')+tag('lessons',$('lessons').textContent)+tag('logic',$('logic').textContent.replace(/key='moonroom\.quiz\.v1[^']*'/,"key='moonroom.quiz.v1-"+Date.now()+"'"))+'</body></html>';
 download('月白自习室-'+today()+'.html',html,'text/html')
}
function extraDialog(s=by.get(data.active).sub){
 modal('添加五题练习',`<div class="stack"><label>科目<select id="extraSub" onchange="setPrompt()">${keys.map(k=>`<option value="${k}" ${k===s?'selected':''}>${subjects[k]}</option>`).join('')}</select></label><label>知识点<input id="extraName" placeholder="例如：二次函数区间最值" maxlength="36" oninput="setPrompt()"></label>
 <details><summary>出题格式与示例</summary><div class="small">每题一行，用半角竖线分成 8 栏。先核对出题者提供的答案和解析。程序只检查格式。</div><p id="example" class="notice">7 的平方是几？|14|21|49|70|C|用相同的两个数相乘|7 × 7 = 49。</p></details>
 <button class="btn" onclick="copyText(promptText())">${i('copy')} 复制给出题助手的要求</button><span id="copyTag" class="small"></span>
 <label>粘贴五行题目<textarea rows="5" id="customText" placeholder="题干|选项A|选项B|选项C|选项D|正确字母|提示|解析"></textarea></label>
 <div class="warn small" id="extraErr" role="alert"></div><button class="primary" onclick="addPack()">保存并开始</button></div>`)
}
function setPrompt(){delete $('extraName').dataset.node;$('copyTag').textContent=''}
function promptText(){return `请为一名基础薄弱的高中复读生写 5 道原创${subjects[$('extraSub').value]}单选题，题目范围为「${$('extraName').value.trim()||'本次课上正在练习的知识点'}」。${topicById.get($('extraName').dataset.node)?.target||''}从基础到应用，包含一道容易误判的变式。逐题核验答案，只有一个正确选项，四个选项都不加编号。只输出 5 行纯文本，每行依次为：题干|选项A|选项B|选项C|选项D|正确字母|提示|解析。分隔符用半角竖线，共 7 个。字段内不要用竖线或换行。数学符号用可读的普通文本。提示不揭晓答案，解析写出推理。`}
function parsePack(s,t,raw){
 if(!t)throw Error('请先填写知识点。');
 let lines=raw.trim().split(/\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('```'));
 if(lines.length!==5)throw Error('需要 5 行题目，当前识别到 '+lines.length+' 行。');
 const items=lines.map((l,j)=>{
 let a=l.replaceAll('｜','|').split('|').map(x=>x.trim()),ans=letters.indexOf(a[5]?.normalize('NFKC').toUpperCase());
 if(a.length!==8||!a.every(x=>x)||ans<0||a[5].length!==1)throw Error('第 '+(j+1)+' 行需 8 栏，正确字母只填 A 到 D。');
 const opts=a.slice(1,5);return {topic:t,q:a[0],f:'',opts,ans:[opts[ans]],hint:a[6],why:a[7]}
 });const p={id:'u'+Date.now(),title:t,sub:s,items};checkExtra(p);return p
}
function addPack(){
 try{let p=parsePack($('extraSub').value,$('extraName').value.trim(),$('customText').value);if(topicById.get($('extraName').dataset.node)?.s===p.sub)p.node=$('extraName').dataset.node;data.extra.push(p);index();sync();openPack(p.id);flash('已添加。建议做完后下载新备份。')}
 catch(e){$('extraErr').textContent=e.message}
}
function refreshDay(){if(today()===initialDay)return;let prev=initialDay;initialDay=today();if($('dlg').open){initialDay=prev;return}if(day===prev)day=today();if(view==='home')nav();else render(false);queueCloudIfChanged()}
index();render();setupSync();setInterval(tickStudy,1000);setInterval(practiceCheckpoint,5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelPracticeAuto();practicePause()}else{refreshDay();practiceResume()}});
document.addEventListener('close',e=>{if(e.target===$('dlg'))practiceResume()},true);
window.addEventListener('pagehide',()=>{cancelPracticeAuto();practicePause()});window.addEventListener('focus',()=>{refreshDay();practiceResume()});
window.addEventListener('storage',ev=>{if(ev.key===key&&ev.newValue!==JSON.stringify(data))warnStorage('另一个页面修改了进度。请先下载本页备份，再刷新此页以载入那边的记录。')});

