
/* Local study cockpit: all durations are confirmed by the learner, plans never grant mastery. */
const dailyPreset={
 light:{m:90,j:45,p:30,c:20,b:15,y:10},
 stable:{m:135,j:60,p:45,c:25,b:20,y:15},
 long:{m:180,j:75,p:60,c:45,b:35,y:25}
};
const scoreMax={m:150,j:150,p:100,c:100,b:100,y:150};
const defaultPlan=()=>({start:'2026-12-27',exam:'2027-06-07',target:400,minutes:{...dailyPreset.stable}});
function plannerValidate(x){
 if(x.plan===undefined)x.plan=defaultPlan();
 const p=x.plan;
 if(!p||!validDate(p.start)||!validDate(p.exam)||p.exam<=p.start||!Number.isInteger(p.target)||p.target<1||p.target>750||!p.minutes||!keys.every(k=>Number.isInteger(p.minutes[k])&&p.minutes[k]>=0&&p.minutes[k]<=600)||keys.reduce((a,k)=>a+p.minutes[k],0)>900)throw Error('计划数据异常');
 if(x.sessions===undefined)x.sessions=[];
 if(!Array.isArray(x.sessions)||!x.sessions.every(t=>t&&validDate(t.d)&&keys.includes(t.s)&&Number.isInteger(t.min)&&t.min>=1&&t.min<=240&&Number.isSafeInteger(t.id)&&t.id>0))throw Error('专注记录异常');
 if(new Set(x.sessions.map(t=>t.id)).size!==x.sessions.length)throw Error('重复计时记录');
 if(x.focus===undefined)x.focus=null;
 if(x.focus!==null){const t=x.focus;if(!t||!keys.includes(t.s)||!validDate(t.d)||!Number.isInteger(t.goal)||t.goal<5||t.goal>180||!Number.isFinite(t.elapsed)||t.elapsed<0||t.elapsed>t.goal*60000||!(t.started===null||Number.isSafeInteger(t.started)&&t.started>0))throw Error('计时状态异常')}
 if(x.scores===undefined)x.scores=[];
 if(!Array.isArray(x.scores)||!x.scores.every(t=>t&&validDate(t.d)&&typeof t.label==='string'&&t.label.length<=36&&t.values&&keys.every(k=>t.values[k]===null||typeof t.values[k]==='number'&&Number.isFinite(t.values[k])&&t.values[k]>=0&&t.values[k]<=scoreMax[k])&&keys.some(k=>t.values[k]!==null)&&Number.isSafeInteger(t.id)&&t.id>0))throw Error('成绩记录异常');
 if(x.stars===undefined)x.stars=[];
 if(!Array.isArray(x.stars)||!x.stars.every(k=>typeof k==='string'&&/^[a-z]\d+\.[1-5]$/.test(k)))throw Error('收藏异常');
 if(x.microHistory===undefined)x.microHistory=[];
 if(!Array.isArray(x.microHistory)||!x.microHistory.every(r=>r&&typeof r.id==='string'&&/^mt[0-9]{10,18}$/.test(r.id)&&validDate(r.d)&&keys.includes(r.s)&&typeof r.node==='string'&&(!r.node||topicById.get(r.node)?.s===r.s)&&Number.isFinite(r.elapsed)&&r.elapsed>=0&&typeof r.recorded==='boolean'))throw Error('微测历史异常');
 if(new Set(x.microHistory.map(r=>r.id)).size!==x.microHistory.length)throw Error('重复微测记录');
 if(x.micro===undefined)x.micro=null;
 if(x.micro!==null){const t=x.micro,ids=new Set(base.concat(x.extra).map(p=>p.id));if(!t||!keys.includes(t.s)||!Array.isArray(t.ids)||![5,10].includes(t.ids.length)||new Set(t.ids).size!==t.ids.length||!t.ids.every(k=>typeof k==='string'&&/^[a-z]\d+\.[1-5]$/.test(k)&&ids.has(k.split('.')[0]))||!Array.isArray(t.answers)||t.answers.length!==t.ids.length||!t.answers.every(a=>a===null||typeof a==='string'&&a.length<=80)||!Number.isInteger(t.at)||t.at<0||t.at>=t.ids.length||!Number.isSafeInteger(t.start)||!Number.isInteger(t.limit)||![10,20,30].includes(t.limit)||(t.node!==undefined&&t.node!==''&&topicById.get(t.node)?.s!==t.s))throw Error('微测存档异常')}
}
function makeInitial(){return {v:1,active:'m1',log:[],notes:{},help:[],extra:[],steps:[],plan:defaultPlan(),sessions:[],focus:null,scores:[],stars:[],micro:null,microHistory:[],museActivity:{}}}
function sessionMinutes(d,s){return data.sessions.filter(t=>t.d===d&&t.s===s).reduce((a,t)=>a+t.min,0)}
function minuteEvidence(d,s){
 const logged=sessionMinutes(d,s),note=data.notes[d+s]?.mins,manual=note!==undefined&&note!==''?Number(note):null;
 return {minutes:Math.max(logged,manual??0),known:logged>0||manual!==null,source:logged&&manual!==null?'全天补记与专注记录取较大值':logged?'已确认专注':manual!==null?'自报':'未确认',logged,manual}
}
function totalMinutes(d){return keys.reduce((a,s)=>a+minuteEvidence(d,s).minutes,0)}
function totalTarget(){return keys.reduce((a,k)=>a+data.plan.minutes[k],0)}
function dayGap(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)}
function examDays(){return Math.max(0,dayGap(today(),data.plan.exam))}
function timeText(m){return m>=60?Math.floor(m/60)+'h '+(m%60?m%60+'m':''):m+' 分钟'}
function boundedPct(a,b){return b?Math.min(100,Math.round(a/b*100)):0}
function countToday(s,d=today()){let es=data.log.filter(e=>e.d===d&&(!s||all.get(e.k).p.sub===s));return {all:es.length,first:es.filter(e=>e.kind==='first').length,clean:es.filter(e=>e.kind==='first'&&e.ok&&!e.help&&!e.revised).length,correct:es.filter(e=>e.ok).length}}
function suggestedPack(s){
 const n=nodeChoice(s),p=by.get(data.active);
 const linked=[...new Set(n.match.map(k=>all.get(k)?.p.id).filter(Boolean))].map(k=>by.get(k)).find(p=>p&&left(p).length);
 return linked||(p.sub===s&&left(p).length?p:packs.find(p=>p.sub===s&&left(p).length));
}
function subjectTask(s){
 const n=nodeChoice(s),h=headline(s),p=suggestedPack(s),z=stateOf(n),r=due().find(k=>all.get(k).p.sub===s),delayed=dueTopics(s).find(v=>v.id===n.id),t=minuteEvidence(today(),s),goal=data.plan.minutes[s],ct=countToday(s);
 const action=r?'startReview('+JSON.stringify(r)+')':delayed?'topicReviewAction('+JSON.stringify(n.id)+')':(!z.lesson||!p?'treeJump('+JSON.stringify(n.id)+')':'openPack('+JSON.stringify(p.id)+')');
 const task=r?'先回测：'+all.get(r).topic:delayed?'隔日验收到期：'+n.title:!z.lesson?'先看讲解：'+n.title:z.practice?'核对隔日验收：'+n.title:'练习：'+(p?.title||n.title);
 return `<div class="task"><div class="between"><span class="row">${ico(s)}<b>${subjects[s]}</b></span><small>${t.known?timeText(t.minutes):'未记时长'} / ${goal} 分钟</small></div><div class="task-meter"><span style="width:${boundedPct(t.minutes,goal)}%"></span></div><div class="tasktask">${esc(task)}</div><small>${ct.all?'本日 '+ct.all+' 次练习 · 独立首答正确 '+ct.clean+'/'+ct.first:'今天网站还没有练习记录'} · 已验收 ${h.complete}/${h.total}</small><div class="wrap taskactions"><button class="primary" onclick='${action}'>${r?'回测':delayed?'独立回测':!z.lesson||!p?'看知识点':'开始练习'}</button><button class="outline" onclick="openFocus('${s}')">${i('time')} 专注</button><button class="txt" onclick="day=today(); logDialog('${s}')">补记</button></div></div>`
}
function planPage(){
 const d=today(),done=totalMinutes(d),target=totalTarget(),ct=countToday(),h=keys.map(headline),passed=h.reduce((a,v)=>a+v.complete,0),curr=h.reduce((a,v)=>a+v.total,0);
 return `<section class="studyBoard stack">
 <div class="dashhero card"><div><span class="small">${dateCN(d)} · ${weekday(d)} · 广西高考</span><h1>今天，向 ${data.plan.target} 分前进</h1><p>先清到期回测，再完成各科下一项。只按实际记录结算。</p><div class="wrap"><button class="primary" onclick="startToday()">${due().length||dueTopics().length?'开始到期回测':'接着上次学'} ${i('next')}</button><button class="outline" onclick="go('route')">完整冲刺路线</button></div></div><div class="countdown"><b>${examDays()}</b><small>天 · 目标考试日</small><button class="txt" onclick="planSettings()">修改</button></div></div>
 ${labEntry()}
 ${physEntry()}
 ${bioEntry()}
 ${vectorEntry()}
 ${coursewareEntry()}
 ${v8Entry()}
 ${data.practiceCursor&&(run||feedback||data.practiceCursor.draft)?`<div class="card focuscard"><div class="between wrap"><div><b>上次练习</b><small>${esc((feedback?.q||current())?.p.title||by.get(data.active).title)} · ${feedback?'已作答，待看解析':'未完成'}</small></div><button class="primary" onclick="go('home')">继续练习</button></div></div>`:''}
 <div class="metricGrid">
 <div class="card metric"><small>已记录学习时长</small><strong>${keys.some(s=>minuteEvidence(d,s).known)?done:'—'}<small> / ${target} 分钟</small></strong><div class="task-meter"><span style="width:${boundedPct(done,target)}%"></span></div><small>按补记和已确认专注</small></div>
 <div class="card metric"><small>今日作答</small><strong>${ct.all}<small> 次</small></strong><small>独立首答正确 ${ct.clean}/${ct.first}</small></div>
 <button class="card metric" onclick="go('time')"><small>待回测</small><strong>${due().length}<small> 到期</small></strong><small>${dueTopics().length} 个知识点待隔日验收 · 共 ${pending().length} 道错题待回测</small></button>
 <button class="card metric" onclick="go('path')"><small>六科知识验收</small><strong>${passed}<small> / ${curr} 项</small></strong><div class="task-meter"><span style="width:${boundedPct(passed,curr)}%"></span></div></button></div>
 <div id="focusPanel">${focusPanel()}</div>
 <div class="card box stack"><div class="between wrap"><h2>六科今日任务</h2><button class="txt" onclick="planSettings()">自定义时间</button></div><div class="tasks">${keys.map(subjectTask).join('')}</div><p class="small">建议时间可调整。题目做完或时间用尽，都不等于已掌握。没有记录的科目保留待确认状态。</p></div>
 <div class="quickGrid"><button class="card quick" onclick="go('micro')"><span class="ico">${i('check')}</span><div><b>限时微测</b><small>5 / 10 题，交卷后一起批改</small></div>${i('next')}</button><button class="card quick" onclick="go('stats')"><span class="ico">${i('graph')}</span><div><b>成长记录</b><small>七日统计 · 模考成绩</small></div>${i('next')}</button><button class="card quick" onclick="go('notebook')"><span class="ico">${i('book')}</span><div><b>错题与收藏</b><small>按错因整理，复习收藏题</small></div>${i('next')}</button><button class="card quick" onclick="go('toolbox')"><span class="ico">${i('bulb')}</span><div><b>学习工具箱</b><small>函数、运动、公式和词汇卡</small></div>${i('next')}</button></div>
 <div class="quickGrid"><button class="card quick" onclick="openAnswerHistory()"><span class="ico">${i('book')}</span><div><b>作答历史</b><small>回看每次首答、重练与回测</small></div>${i('next')}</button><button class="card quick" onclick="go('history')"><span class="ico">${i('diary')}</span><div><b>微测历史</b><small>找回历次交卷结果</small></div>${i('next')}</button><button class="card quick" onclick="go('weekly')"><span class="ico">${i('graph')}</span><div><b>七日复盘</b><small>学习证据与下一周补救</small></div>${i('next')}</button></div>
 <div class="card box stack compact"><div class="between wrap"><h2>今日交接</h2><span class="small">可直接给 Muse</span></div><div class="wrap"><button class="primary grow" onclick="day=today();go('diary')">生成日报</button><button class="outline grow" onclick="handoff()">长期接力档案</button></div></div>
 </section>`
}
function continueStudy(){if(data.micro)return go('micro');if(run||feedback||left(by.get(data.active)).length)return go('home');const p=suggestedPack(by.get(data.active).sub);if(p)return openPack(p.id);treeJump(nodeChoice(by.get(data.active).sub).id)}
function planSettings(){
 modal('学习计划设置',`<form class="stack" onsubmit="event.preventDefault();savePlan()"><div class="notice">建议从稳定版开始。考试日先按 2027-06-07 作倒计时目标，请按实际考试安排调整。计划与成绩始终保存在本机。</div><div class="wrap">${[['light','轻量 3.5h'],['stable','稳定 5h'],['long','冲刺 7h']].map(([k,t])=>`<button type="button" class="outline" onclick="applyPreset('${k}')">${t}</button>`).join('')}</div><div class="planfields">${keys.map(k=>`<label>${subjects[k]} · 分钟<input type="number" id="plan_${k}" min="0" max="600" step="5" value="${data.plan.minutes[k]}" oninput="planSum()" required></label>`).join('')}</div><b id="planTotal">每天 ${totalTarget()} 分钟</b><label>目标总分（满分 750）<input id="planScore" type="number" min="1" max="750" value="${data.plan.target}" required></label><label>路线起始日<input id="planStart" type="date" value="${data.plan.start}" required></label><label>目标考试日<input id="planExam" type="date" value="${data.plan.exam}" required></label><div id="planError" class="warn" role="alert"></div><button class="primary">保存计划</button></form>`)
}
function planSum(){$('planTotal').textContent='每天 '+keys.reduce((a,k)=>a+Number($('plan_'+k).value||0),0)+' 分钟'}
function applyPreset(k){for(const s of keys)$('plan_'+s).value=dailyPreset[k][s];planSum()}
function savePlan(){
 const p={start:$('planStart').value,exam:$('planExam').value,target:Number($('planScore').value),minutes:Object.fromEntries(keys.map(k=>[k,Number($('plan_'+k).value)]))};
 try{plannerValidate({...data,plan:p})}catch{$('planError').textContent='核对日期、分数、每科分钟数，全天计划不超过 900 分钟。';return}
 data.plan=p;save(false);closeDlg();render(false);flash('学习计划已更新')
}
function focusElapsed(t,now=Date.now()){return Math.min(t.goal*60000,t.elapsed+(t.started===null?0:Math.max(0,now-t.started)))}
function timeClock(ms){const n=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function focusPanel(){
 const t=data.focus;
 if(!t)return `<div class="card focuscard"><div class="row"><span class="ico">${i('time')}</span><div class="grow"><b>专注计时</b><small>开始学习后计时，结束时确认有效分钟。</small></div><button class="primary" onclick="openFocus()">开始</button></div></div>`;
 const ms=focusElapsed(t),finished=ms>=t.goal*60000;
 return `<div class="card focuscard"><div class="between"><div><small>${subjects[t.s]} · ${t.goal} 分钟目标</small><div id="focusTime" class="focusClock">${timeClock(t.goal*60000-ms)}</div><small id="focusStatus">${finished?'计时已到目标，请确认实际时长':t.started===null?'已暂停':'专注中 · 切换页面也能继续'}</small></div><div class="wrap"><button class="outline" id="focusToggle" onclick="toggleFocus()" ${finished?'disabled':''}>${t.started===null?'继续':'暂停'}</button><button class="primary" onclick="finishFocus()">结算</button></div></div></div>`
}
function refreshFocus(){
 const t=data.focus;if(!t)return;
 const ms=focusElapsed(t),done=ms>=t.goal*60000,el=$('focusTime'),badge=$('focusStatus');
 if(el)el.textContent=timeClock(t.goal*60000-ms);
 if(done){if(badge)badge.textContent='已到目标，请确认实际时长';if($('focusToggle'))$('focusToggle').disabled=true}
 const pill=$('timerPill');if(pill)pill.textContent='专注 '+timeClock(t.goal*60000-ms);
 const test=$('microClock');if(test&&data.micro)test.textContent=timeClock(data.micro.limit*60000-Math.max(0,Date.now()-data.micro.start))
}
function tickStudy(){
 refreshFocus();
 if(data.micro&&$('microClock'))$('microClock').textContent=timeClock(data.micro.limit*60000-Math.max(0,Date.now()-data.micro.start))
}
function openFocus(s=by.get(data.active).sub){
 if(data.focus){if(data.focus.s===s){go('plan');return}flash('已有 '+subjects[data.focus.s]+' 的计时，先结算再换科。');go('plan');return}
 modal('开始专注',`<form class="stack" onsubmit="event.preventDefault();startFocus()"><label>科目<select id="focusSub">${keys.map(k=>`<option value="${k}" ${k===s?'selected':''}>${subjects[k]}</option>`).join('')}</select></label><div class="wrap">${[15,25,45,50,90].map(m=>`<button type="button" class="outline" onclick="$('focusGoal').value=${m}">${m} 分钟</button>`).join('')}</div><label>目标分钟<input id="focusGoal" type="number" min="5" max="180" required value="25"></label><p class="small">倒计时不自动转换成有效学习时长。结束后由你确认，休息或走神的时间要扣除。</p><button class="primary">开始计时</button></form>`)
}
function startFocus(){
 const goal=Number($('focusGoal').value),s=$('focusSub').value;if(data.focus||!keys.includes(s)||!Number.isInteger(goal)||goal<5||goal>180)return;
 data.focus={s,d:today(),goal,elapsed:0,started:Date.now()};save(false);closeDlg();go('plan')
}
function toggleFocus(){const t=data.focus;if(!t)return;const ms=focusElapsed(t);if(ms>=t.goal*60000)return;if(t.started===null)t.started=Date.now();else{t.elapsed=ms;t.started=null}save(false);render(false)}
function finishFocus(){
 const t=data.focus;if(!t)return;t.elapsed=focusElapsed(t);t.started=null;save(false);render(false);
 modal('确认有效学习时长',`<form class="stack" onsubmit="event.preventDefault();commitFocus()"><p>本次计时 ${timeClock(t.elapsed)}（${subjects[t.s]}）。扣除中途休息、离开和无关操作，只确认实际学习时间。</p><label>有效分钟数<input type="number" id="actualMins" min="0" max="240" step="1" required value="${Math.floor(t.elapsed/60000)}"></label><label>归属日期<input type="date" id="focusDay" value="${t.d}" min="${seedDay}" max="${today()}" required></label><small>已填写当天该科总时长时，统计取两套记录中较大值，避免重复计算。</small><div class="warn" id="focusError"></div><button class="primary">确认并记入日报</button><button type="button" class="outline" onclick="discardFocus()">放弃本次计时</button></form>`)
}
function commitFocus(){
 const t=data.focus,d=$('focusDay').value,min=Number($('actualMins').value);
 if(!t||!validDate(d)||d>today()||d<seedDay||!Number.isInteger(min)||min<0||min>240||sessionMinutes(d,t.s)+min>1440){$('focusError').textContent='请核对日期与有效分钟。';return}
 if(min){let id=Date.now();while(data.sessions.some(t=>t.id===id))id++;data.sessions.push({d,s:t.s,min,id})}
 data.focus=null;save();closeDlg();go('plan');flash(min?'已记录 '+min+' 分钟有效学习':'已结束计时，未记录时长')
}
function discardFocus(){if(!confirm('结束这次计时，不记录任何时长？'))return;data.focus=null;save(false);closeDlg();go('plan')}
function removeSession(id){if(!confirm('撤销这条专注记录？不会改动其他补记。'))return;data.sessions=data.sessions.filter(t=>t.id!==id);save();render(false)}


function startToday(){if(due().length||dueTopics().length)go('time');else continueStudy()}
