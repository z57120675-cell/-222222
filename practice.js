
let microResult=null,microSubject='m',microNode='',microScope='progress',notebookSubject='all',notebookFilter='all',notebookQuery='';
const wrongs=()=>{const m=new Map();for(const e of data.log)if(!e.ok||e.help||e.revised)m.set(e.k,{last:e,count:(m.get(e.k)?.count||0)+1,cause:e.cause||''});return m};
const causes=['概念不清','公式没记住','审题漏条件','计算或符号','词义或假名','方法选择','其他'];
function starToggle(k){if(!all.has(k))return;data.stars=data.stars.includes(k)?data.stars.filter(x=>x!==k):[...data.stars,k];save(false);render(false)}
function causeSet(k,c,batch=''){let e=[...data.log].reverse().find(e=>e.k===k&&(!batch||e.batch===batch)&&(!e.ok||e.help||e.revised));if(e&&(!c||causes.includes(c))){e.cause=c;save(false);if(view==='notebook')render(false);else flash('已记录错因')}}
function notebookPage(){
 const m=wrongs(),dueIDs=new Set(due()),search=notebookQuery.trim().toLowerCase();
 const ids=[...new Set([...m.keys(),...data.stars])].filter(k=>all.has(k)).filter(k=>{
  const q=all.get(k),v=m.get(k),r=reviews[k];
  return (notebookSubject==='all'||q.p.sub===notebookSubject)&&(notebookFilter==='all'||notebookFilter==='star'&&data.stars.includes(k)||notebookFilter==='due'&&r?.due||notebookFilter==='wrong'&&v)&&(!search||[q.topic,q.q,q.f,q.p.title,v?.cause].join(' ').toLowerCase().includes(search))
 }).sort((a,b)=>Number(dueIDs.has(b))-Number(dueIDs.has(a))||(m.get(b)?.last.d||'').localeCompare(m.get(a)?.last.d||''));
 return `<section class="focus stack"><div class="between"><h1>错题与收藏</h1><button class="txt" onclick="go('plan')">回今日</button></div><div class="card box stack"><div class="stats"><div><strong>${m.size}</strong><small>曾错或提示</small></div><div><strong>${pending().length}</strong><small>待回测</small></div><div><strong>${data.stars.length}</strong><small>收藏</small></div></div><select aria-label="筛选科目" onchange="notebookSubject=this.value;render(false)"><option value="all">全部科目</option>${keys.map(s=>`<option value="${s}" ${notebookSubject===s?'selected':''}>${subjects[s]}</option>`).join('')}</select><div class="wrap tabs">${[['all','全部'],['wrong','曾错/提示'],['due','待回测'],['star','收藏']].map(([k,n])=>`<button class="${notebookFilter===k?'chosen':''}" onclick="notebookFilter='${k}';render(false)">${n}</button>`).join('')}</div><form class="row" onsubmit="event.preventDefault();notebookQuery=$('nbSearch').value;render(false)"><input id="nbSearch" class="grow" type="search" value="${esc(notebookQuery)}" placeholder="搜知识点、错因"><button class="btn">查询</button></form></div>${ids.map(k=>{const q=all.get(k),w=m.get(k),r=reviews[k];return `<article class="card box stack tight"><div class="between"><span class="badge">${subjects[q.p.sub]} · ${esc(q.topic)}</span><button class="txt" onclick="starToggle('${k}')">${data.stars.includes(k)?'★ 已收藏':'☆ 收藏'}</button></div><b>${esc(q.q)}</b><span>${esc(q.f)}</span><small>${w?'曾有 '+w.count+' 次需复核 · '+w.last.d:'收藏题'} ${r?.due?'· '+dateCN(r.due)+' 回测':''}</small>
 ${w?`<label>错因（本机）<select onchange="causeSet('${k}',this.value)"><option value="">未归类</option>${causes.map(c=>`<option value="${c}" ${w.cause===c?'selected':''}>${c}</option>`).join('')}</select></label><details><summary>查看曾经的答法及解析</summary><p>${esc(describe(w.last))}</p><p>${esc(actual(w.last).why)}</p>${museQuestionAfter(q,w.last)}</details>`:''}<button class="primary" onclick="${r?.due?'startReview':'practiceSingle'}('${k}')">${r?.due?'去回测':'重练这道题'}</button></article>`}).join('')||'<div class="card box"><p>这个筛选下暂时没有题目。做过的错题会自动整理在这里，你也可以收藏典型题。</p></div>'}</section>`
}
function practiceSingle(k){if(!all.has(k))return;closeDlg();data.active=all.get(k).p.id;resetPractice({kind:priorList.has(k)?'again':'first',ids:[k],pos:0});view='home';render()}
function mixShuffle(xs){const a=xs.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function microPool(s){return [...all.values()].filter(q=>q.p.sub===s)}
function chooseMicro(s,n,node='',group=''){
 const pool=microPool(s).filter(q=>(!node||topicById.get(node)?.match.includes(q.k))&&(!group||q.p.id===group));const clean=cleanQuestionSet();return [...mixShuffle(pool.filter(q=>clean.has(q.k))),...mixShuffle(pool.filter(q=>!clean.has(q.k)&&!priorList.has(q.k))),...mixShuffle(pool.filter(q=>priorList.has(q.k)))].slice(0,n).map(q=>q.k)
}
function nodeMicro(id){
 const n=topicById.get(id);if(!n||n.match.filter(k=>all.has(k)).length<5)return flash('这个知识点独立题量不足，请老师补题。');
 if(data.micro){closeDlg();go('micro');flash('你有一场未完成的微测，先交卷或放弃。');return}
 microResult=null;microSubject=n.s;microNode=id;microScope='progress';closeDlg();go('micro')
}
function microWholePacks(id){
 const n=topicById.get(id);if(!n)return [];
 return packs.filter(p=>p.sub===n.s&&groupIds(p).length===5&&groupIds(p).every(k=>n.match.includes(k)));
}
function microPackOptions(id){
 const groups=microWholePacks(id);if(!groups.length)return '';
 const clean=cleanQuestionSet(),fresh=p=>groupIds(p).filter(k=>clean.has(k)).length;
 return `<label>选择题组<select id="microPack" onchange="microPackChanged(this.value)"><option value="">随机抽题（优先新题）</option>${groups.map(p=>`<option value="${esc(p.id)}">${esc(p.title)} · ${fresh(p)}/5 道独立新题</option>`).join('')}</select></label><small>选整组会一次测完 5 题，避免 A/B 两组混做。完成一组后隔天选另一组；已有提示或作答的题不会计作独立首答。</small>`
}
function microPackChanged(group){
 const count=$('microCount');if(!count)return;
 const whole=!!group&&microWholePacks(microNode).some(p=>p.id===group);
 if(whole)count.value='5';
 count.options[1].disabled=whole||topicById.get(microNode).match.length<10
}
function microPage(){
 if(microResult)return microResultPage();
 if(!data.micro)return `<section class="focus stack"><div class="between"><h1>独立限时微测</h1><div class="wrap"><button class="txt" onclick="go('history')">历史记录</button><button class="txt" onclick="go('plan')">回今日</button></div></div><div class="card box stack"><h2>一次做完，再统一批改</h2><p>优先随机抽取未答题，数量不足才选已做题。测试中不提供提示或解析，每道题的首答和重练仍保留各自记录。到时提醒可交卷，不强制判错。</p>${microNode?`<div class="notice">专项 · ${esc(topicById.get(microNode).title)} <button class="txt" onclick="microNode='';render(false)">取消专项</button></div>`:''}<label>科目<select id="microSubject" onchange="microSubject=this.value;microNode='';render(false)">${keys.map(k=>`<option value="${k}" ${k===microSubject?'selected':''}>${subjects[k]}</option>`).join('')}</select></label>${microNode?microPackOptions(microNode):''}${!microNode?`<label>抽题范围<select id="microScope" onchange="microScope=this.value;render(false)"><option value="progress" ${microScope==='progress'?'selected':''}>紧跟当前知识点 · ${esc(nodeChoice(microSubject).title)}</option><option value="all" ${microScope==='all'?'selected':''}>全科随机摸底（可能含未学内容）</option></select></label>`:''}<label>题量<select id="microCount"><option value="5">5 题</option><option value="10" ${(microNode?topicById.get(microNode).match.length<10:microScope==='progress'&&nodeChoice(microSubject).match.length<10)?'disabled':''}>10 题</option></select></label><label>建议用时<select id="microLimit"><option value="10">10 分钟</option><option value="20">20 分钟</option><option value="30">30 分钟</option></select></label><button class="primary" onclick="startMicro()">开始微测</button><p class="small">微测可以暂时退出，回到本页继续。已看过提示的题会如实标记。这里只验收抽中的题，不自动通过整个知识点。</p></div></section>`;
 const t=data.micro,q=all.get(t.ids[t.at]),a=t.answers[t.at],n=t.answers.filter(x=>x!==null).length,leftMs=Math.max(0,t.limit*60000-(Date.now()-t.start));
 return `<section class="focus stack"><div class="between"><h1>${subjects[t.s]}微测</h1><span class="badge" id="microClock">${timeClock(leftMs)}</span></div><div class="card pad stack"><div class="between"><span class="small">已填写 ${n}/${t.ids.length}</span><button class="txt" onclick="go('plan')">稍后继续</button></div><div class="sheetNav">${t.ids.map((_,j)=>`<button class="${j===t.at?'at':''} ${t.answers[j]!==null?'filled':''}" onclick="microJump(${j})" aria-label="第 ${j+1} 题 · ${t.answers[j]!==null?'已填写':'未填写'}" ${j===t.at?'aria-current="step"':''}><b>${j+1}</b><small>${t.answers[j]!==null?'已填写':'未填'}</small></button>`).join('')}</div><span class="badge">${esc(q.topic)} · 第 ${t.at+1} 题</span><h2>${esc(q.q)}</h2>${q.f?`<div class="formula">${mathHtml(q.f)}</div>`:''}
 ${q.opts.length?`<div class="options">${q.opts.map((x,j)=>`<button class="choice ${a===x?'selectedChoice':''}" onclick="microSelect(${j})"><span class="letter">${letters[j]}</span><span>${esc(x)}</span></button>`).join('')}</div>`:`<form class="row" onsubmit="event.preventDefault();microTyped()"><input class="grow" id="microTyped" oninput="saveMicroDraft(this.value)" maxlength="80" aria-label="输入答案" value="${esc(a??'')}" placeholder="${q.p.sub==='j'?(q.kanaOnly?'只输入假名':q.kanaKanji?'汉字或假名':'假名或罗马音'):'仅输入数字'}"><button class="primary">保存答案</button></form>`}
 <div class="between wrap"><button class="outline" onclick="microJump(${t.at-1})" ${!t.at?'disabled':''}>上一题</button><button class="txt" onclick="microSkip()">留空本题</button><button class="outline" onclick="microJump(${t.at+1})" ${t.at===t.ids.length-1?'disabled':''}>下一题</button></div><button class="primary" onclick="confirmMicro()">交卷并统一批改</button><button class="txt" onclick="abandonMicro()">放弃微测</button></div></section>`
}
function startMicro(){
 const s=$('microSubject').value,n=Number($('microCount').value),limit=Number($('microLimit').value);const target=microNode||(microScope==='progress'&&nodeChoice(s).match.length>=n?nodeChoice(s).id:'');const exact=microNode?$('microPack')?.value||'':'';
 if(exact&&(n!==5||!microWholePacks(microNode).some(p=>p.id===exact&&p.sub===s)))return flash('整组独立测必须是本知识点的 5 题。');
 const group=exact||(!target&&microScope==='progress'?suggestedPack(s)?.id||'':'');if(!target&&!group&&microScope==='progress')return flash('当前课题还缺练习题，请先选择全科摸底或在知识树请老师补题。');const ids=chooseMicro(s,n,target,group);
 if(ids.length!==n)return flash('当前范围题量不足，请减少题数或选择全科摸底。');
 microResult=null;data.micro={s,ids,answers:Array(n).fill(null),at:0,start:Date.now(),limit,node:target};save(false);render()
}
function microJump(j){
 if(!data.micro||j<0||j>=data.micro.ids.length)return;
 if($('microTyped')&&!microStoreTyped())return;
 data.micro.at=j;save(false);render(false)
}
function microSelect(j){const t=data.micro,q=all.get(t.ids[t.at]);if(!q.opts[j])return;t.answers[t.at]=q.opts[j];save(false);render(false)}
function saveMicroDraft(v){if(!data.micro)return;data.micro.answers[data.micro.at]=v.trim().slice(0,80)||null;save(false)}
function microStoreTyped(){
 const t=data.micro,q=all.get(t.ids[t.at]),v=$('microTyped').value.trim();
 if(v&&q.p.sub!=='j'&&!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(norm(v))){flash('这道填空题只需数字。');return false}
 t.answers[t.at]=v||null;save(false);return true
}
function microTyped(){if(microStoreTyped()){render(false);flash('已保存，交卷后批改')}}
function microSkip(){data.micro.answers[data.micro.at]=null;save(false);render(false)}
function gradeMicro(t,d=today()){
 const known=new Set([...priorList,...data.log.map(e=>e.k)]);
 return t.ids.map((k,j)=>{const q=all.get(k),a=t.answers[j],pass=a===null,kind=known.has(k)?'again':'first';known.add(k);return {d,k,kind,ok:!pass&&q.ans.some(x=>q.opts.length?a===x:q.p.sub==='j'?norm(a)===norm(x):/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(norm(a))&&Number(norm(a))===Number(x)),help:data.help.includes(k),pass,alt:false,a:pass?'暂时不会':a,l:letters[q.opts.indexOf(a)]||'',revised:!!data.redo?.includes(k),mode:'micro'}})
}
function confirmMicro(){
 if($('microTyped')&&!microStoreTyped())return;
 const t=data.micro,bad=t.ids.findIndex((k,j)=>{const q=all.get(k),v=t.answers[j];return v!==null&&(q.opts.length?!q.opts.includes(v):q.p.sub!=='j'&&!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(norm(v)))});if(bad>=0){t.at=bad;save(false);render(false);return flash('第 '+(bad+1)+' 题格式需检查。')}const blank=t.answers.filter(a=>a===null).length;
 if(!confirm('确认交卷？'+(blank?'还有 '+blank+' 道留空，将记录为暂时不会。':'交卷后统一显示答案。')))return;
 let id='mt'+Date.now();while(data.microHistory.some(r=>r.id===id))id='mt'+(Number(id.slice(2))+1);const events=gradeMicro(t).map(e=>({...e,batch:id}));const hist={id,d:events[0].d,s:t.s,node:t.node||'',elapsed:Math.max(0,Date.now()-t.start),recorded:false};data.microHistory.push(hist);
 data.log.push(...events);data.help=data.help.filter(k=>!t.ids.includes(k));data.redo=(data.redo||[]).filter(k=>!t.ids.includes(k));data.micro=null;
 // Preserve any separate practice cursor; its old feedback is read-only if a later answer exists.
 microResult={...hist,events};save();render()
}
function abandonMicro(){if(!confirm('放弃这次未交卷微测？已作答尚未计入正式记录。'))return;data.micro=null;save(false);render()}
function microEvidenceEligible(a){
 const n=topicById.get(a?.node);
 return !!n&&stateOf(n).lesson&&a.events.length>=5&&a.events.every(e=>n.match.includes(e.k)&&e.kind==='first'&&!e.help&&!e.revised)&&a.events.filter(e=>e.ok).length/a.events.length>=.8&&!a.recorded&&a.events[0].d===today()&&!stepsOf(n).some(t=>t.day>a.events[0].d);
}
function creditMicro(){
 const a=microResult;if(!microEvidenceEligible(a))return flash('本组暂不能作为独立验收证据。');
 if(!confirm('确认你没有借助外部提示，并能独立说出这组题的方法？'))return;
 const n=topicById.get(a.node),z=stateOf(n),d=a.events[0].d,kind=z.practice&&z.practice<d?'review':'test';
 data.steps.push({id:n.id,day:d,kind,score:a.events.filter(e=>e.ok).length,total:a.events.length,explain:true,note:''});
 a.recorded=true;const hist=data.microHistory.find(r=>r.id===a.id);if(hist)hist.recorded=true;save();render(false);flash('已记入'+(kind==='review'?'隔日回测':'独立练习')+'证据')
}
function microResultPage(){
 const a=microResult,es=a.events,first=es.filter(e=>e.kind==='first'),clean=first.filter(e=>e.ok&&!e.help&&!e.revised);
 return `<section class="focus stack"><div class="card box stack"><h1>${subjects[a.s]} · 微测结果</h1><div class="stats notice"><div><strong>${es.filter(e=>e.ok).length}/${es.length}</strong><small>整卷正确</small></div><div><strong>${clean.length}/${first.length}</strong><small>独立首答正确</small></div><div><strong>${es.filter(e=>!e.ok||e.help||e.revised).length}</strong><small>需回测</small></div></div>${a.node?`<div class="notice"><b>专项 · ${esc(topicById.get(a.node)?.title||'知识点')}</b><p class="small">${a.recorded?'此次证据已记录。':microEvidenceEligible(a)?'达到 5 题、80% 和无提示的新题条件。只有你确认能讲清方法后才记入验收证据。':'没有满足讲解、新题或独立正确率条件。本卷仅记录作答，不自动验收。'}</p>${microEvidenceEligible(a)?'<button class="primary" onclick="creditMicro()">确认方法并记录验收证据</button>':''}</div>`:''}<p class="small">打开测试到交卷约 ${timeClock(a.elapsed)}，包含离开或暂停时间，尚未计入有效学习时长。</p><div class="wrap"><button class="primary grow" onclick="microResult=null;go('time')">回测本</button><button class="outline grow" onclick="microResult=null;go('micro')">再测一组</button><button class="txt" onclick="microResult=null;go('history')">微测历史</button></div></div>${es.map((e,j)=>{const q=all.get(e.k);return `<article class="card box stack tight"><div class="between"><b>第 ${j+1} 题 · ${esc(q.topic)}</b><span class="${e.ok?'success':'warn'}">${e.ok?'正确':'待复习'}</span></div><div>${esc(q.q)} ${esc(q.f)}</div><small>你的答案 ${esc(valueOf(e))}　参考 ${esc(q.ans[0])}</small><div class="explain">${esc(q.why)}</div>${museQuestionAfter(q,e)}${!e.ok||e.help||e.revised?`<label>错因<select onchange="causeSet('${e.k}',this.value,'${e.batch||''}')"><option value="">未归类</option>${causes.map(c=>`<option value="${c}" ${e.cause===c?'selected':''}>${c}</option>`).join('')}</select></label>`:''}<button class="txt" onclick="starToggle('${e.k}')">${data.stars.includes(e.k)?'★ 已收藏':'☆ 收藏此题'}</button></article>`}).join('')}</section>`
}


function microHistoryPage(){
 const rs=data.microHistory.slice().reverse();
 return `<section class="focus stack"><div class="between"><h1>微测历史</h1><button class="txt" onclick="go('plan')">回今日</button></div><div class="card box"><p>新版本的每次正式交卷都保留一份结果。以前的微测题目仍在日报和错题本，但无法补造当时的组卷信息。</p></div>${rs.map(r=>{const es=data.log.filter(e=>e.batch===r.id),n=topicById.get(r.node);return `<button class="card quick" onclick="openMicroHistory('${r.id}')"> ${ico(r.s)}<div><b>${r.d} · ${subjects[r.s]} ${n?'· '+esc(n.title):''}</b><small>${es.filter(e=>e.ok).length}/${es.length} · ${r.recorded?'已记录验收证据':'练习记录'} · ${timeClock(r.elapsed)}</small></div>${i('next')}</button>`}).join('')||'<div class="card box">暂无微测历史，交卷后会自动记录。</div>'}</section>`
}
function openMicroHistory(id){const r=data.microHistory.find(x=>x.id===id);if(!r)return;const es=data.log.filter(e=>e.batch===id);if(!es.length)return flash('该次历史没有题目记录');microResult={...r,events:es};go('micro')}
