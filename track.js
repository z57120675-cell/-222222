
let subject='m',treeFilter='all',treeUnit='',treeSearch='';
const stages={unknown:'待诊断',new:'还没学',learn:'学习中',test:'待验收',due:'待回测',pass:'已验收'};
const stepNames={new:'还没学',learn:'已学讲解',test:'独立练习',review:'隔日回测'};
function validateSteps(x){
 if(x.steps===undefined)x.steps=[];
 if(!Array.isArray(x.steps)||!x.steps.every(t=>t&&topicById.has(t.id)&&validDate(t.day)&&['new','learn','test','review'].includes(t.kind)&&Number.isInteger(t.total)&&Number.isInteger(t.score)&&t.total>=0&&t.total<=500&&t.score>=0&&t.score<=t.total&&typeof t.explain==='boolean'&&typeof t.note==='string'&&t.note.length<=240))throw Error('知识树进度异常');
}
const nodes=s=>curriculum.filter(n=>n.s===s);
const stepsOf=n=>(data.steps||[]).filter(t=>t.id===n.id).sort((a,b)=>a.day.localeCompare(b.day));
const attemptsOf=n=>freshIndex()?(studyIndex.byNode.get(n.id)||[]):data.log.filter(e=>n.match.includes(e.k));
function stateOf(n){
 let stage=n.prior?'learn':'unknown',lesson=!!n.prior,practice='',passed='',last='';
 const steps=stepsOf(n),attempts=attemptsOf(n);
 for(const t of steps){
  last=t.day;
  if(t.kind==='new'){stage='new';lesson=false;practice=passed='';continue}
  if(t.kind==='learn'){lesson=true;stage='learn';practice=passed='';continue}
  let enough=t.total>=5&&5*t.score>=4*t.total&&t.explain;
  if(!enough||!lesson){stage='test';practice=passed='';continue}
  if(t.kind==='review'&&practice&&t.day>practice){stage='pass';passed=t.day}
  else {stage='due';practice=t.day;passed=''}
 }
 if(attempts.length&&(stage==='unknown'||(stage==='new'&&attempts.at(-1).d>=last)))stage='test';
 const dueKey=freshIndex()?studyIndex.firstPendingByNode.get(n.id):pending().find(k=>n.match.includes(k));
 if(dueKey)stage='due';
 return {stage,lesson,practice,passed,dueKey,attempts,steps}
}
function nodeStatus(n){return stateOf(n).stage}
function dueTopics(s,d=today()){return curriculum.filter(n=>!s||n.s===s).filter(n=>{const z=stateOf(n);return z.lesson&&z.practice&&!z.passed&&z.practice<d&&!z.dueKey})}
function topicReviewAction(id){const n=topicById.get(id),clean=cleanQuestionSet(),fresh=n.match.filter(k=>clean.has(k));if(fresh.length>=5)nodeMicro(id);else treeJump(id)}
function masteryReviewCard(){
 const ns=dueTopics();
 return ns.length?`<div class="card box stack"><div class="between"><h2>隔日知识验收</h2><span class="badge">${ns.length} 项到期</span></div><small>上次合格独立练习已超过一天，需要换一组新题，并确认能讲清方法。与普通错题回测分开记。</small>${ns.map(n=>`<div class="between line"><span>${subjects[n.s]} · ${esc(n.title)}</span><button class="btn" onclick="topicReviewAction('${n.id}')">独立回测</button></div>`).join('')}</div>`:''
}
function headline(s){let allNodes=nodes(s);return {total:allNodes.length,complete:allNodes.filter(n=>nodeStatus(n)==='pass').length,started:allNodes.filter(n=>!['new','unknown'].includes(nodeStatus(n))).length}}
function nodeChoice(s){
 const dueKey=due().find(k=>all.get(k).p.sub===s&&groupByQuestion.has(k));
 if(dueKey)return topicById.get(groupByQuestion.get(dueKey));
 const delayed=dueTopics(s)[0];if(delayed)return delayed;
 const p=by.get(data.active),q=left(p)[0];
 if(p.sub===s&&groupByQuestion.has(q))return topicById.get(groupByQuestion.get(q));
 const options=[...sequence[s].map(id=>topicById.get(id)),...nodes(s)];
 return options.find(n=>nodeStatus(n)!=='pass')||topicById.get(starting[s])
}
function qLabel(p){return `${subjects[p.sub]} · ${p.id.startsWith('u')?'自加练习':p.title}`}
function nextLabel(){
 const a=by.get(data.active),k=left(a)[0],r=due()[0],v=[];
 if(r)v.push('到期回测 '+qLabel(all.get(r).p)+' 第 '+(all.get(r).j+1)+' 题');
 const n=dueTopics()[0];if(n)v.push('到期知识验收 '+subjects[n.s]+' · '+n.title);
 if(k)v.push('续做 '+qLabel(a)+' 第 '+(all.get(k).j+1)+' 题'+(a.id.startsWith('u')?'':'（'+all.get(k).topic+'）'));
 else v.push(qLabel(a)+' 本组已答完，下一步检查「'+nodeChoice(a.sub).title+'」');
 return v.join('。')
}
function tag(st){return `<span class="stage st-${st}">${stages[st]}</span>`}
function chooseSubject(k){subject=k;treeUnit='';treeFilter='all';treeSearch='';render()}
function treeJump(id){const n=topicById.get(id);subject=n.s;view='path';treeUnit=n.group;treeSearch='';treeFilter='all';render();nodeDialog(id)}
function treePage(){
 const s=subject,h=headline(s),rec=nodeChoice(s);
 return `<section class="focus stack"><div class="between"><h1>知识树</h1><button class="btn" onclick="handoff()">${i('copy')} AI 交接</button></div>
 <div class="card box stack"><div class="subjectbar">${keys.map(a=>`<button class="${a===s?'chosen':''}" aria-pressed="${a===s}" onclick="chooseSubject('${a}')">${ico(a)}${subjects[a]}</button>`).join('')}</div>
 <div class="between wrap"><h2>${subjects[s]} · 已验收 ${h.complete} / ${h.total}</h2><span class="small">有学习记录 ${h.started} 项</span></div>
 <div class="meter" aria-hidden="true"><div style="width:${h.complete/h.total*100}%"></div></div>
 <button class="picknode" onclick="nodeDialog('${rec.id}')"><span class="grow"><span class="small accent">建议先看</span><b>${esc(rec.title)}</b><span class="small">${esc(rec.target)}</span></span>${i('next')}</button>
 <button class="outline" onclick="coverageOpen('all')">题库覆盖 · 查找补题缺口</button>
 <details class="small"><summary>这些状态怎么算？</summary>点开知识点能看证据。未记录先标待诊断。做过题会留下记录，系统不会凭几次选择题判你掌握。验收需要已学讲解、一次独立练习、另一天的独立回测。两次都需至少 5 题、正确率不低于 80%，并能说出方法。作文等可用至少五个评分项。新错题会重新进入回测。这里统计知识点数量，不能换算成高考分数。</details></div>
 <div class="card box stack"><div class="wrap tabs">${[['all','全部'],['started','在学与待测'],['due','待回测'],['unknown','未学或待诊断']].map(([k,t])=>`<button class="${treeFilter===k?'chosen':''}" onclick="treeFilter='${k}';treeUnit='';render(false)">${t}</button>`).join('')}</div><input type="search" aria-label="查找本学科知识点" placeholder="在${subjects[s]}里搜索" value="${esc(treeSearch)}" oninput="treeSearch=this.value; $('branches').innerHTML=branchList()"><div id="branches">${branchList()}</div></div>
 <div class="card entry small"><b>路线说明</b><p>按目前的六科选择和教材整理，共 ${curriculum.length} 项。数学采用人教 A 版五册的主线，其他科目按复习任务分组。用于查漏，不是考试范围公告。没有内置题的节点可以复制练习要求，请老师出题。</p><details class="below"><summary>参考资料</summary>${refLinks.map(([t,url])=>`<a href="${url}" target="_blank" rel="noreferrer">${t}</a>`).join('<br>')}</details></div></section>`
}
function branchList(){
 const nlist=nodes(subject),grouped=new Map(),q=treeSearch.trim().toLowerCase();
 for(const n of nlist){
 let st=nodeStatus(n);
 if(q&&![n.id,n.group,n.title,n.target].join(' ').toLowerCase().includes(q))continue;
 const show=treeFilter==='all'||(treeFilter==='started'?['learn','test','due'].includes(st):treeFilter==='unknown'?['new','unknown'].includes(st):st===treeFilter);
 if(!show)continue;
 if(!grouped.has(n.group))grouped.set(n.group,[]);
 grouped.get(n.group).push([n,st]);
 }
 let main=treeUnit||nodeChoice(subject).group;
 return [...grouped].map(([g,entries])=>`<details class="branch" ${q||treeFilter!=='all'||g===main?'open':''}><summary>${esc(g)} <small>　${entries.length} 项</small></summary>
 ${entries.map(([n,st])=>`<button class="leaf" onclick="nodeDialog('${n.id}')"><span class="grow">${esc(n.title)}${n.match.length?'<small class="extraMark">有题</small>':''}</span>${tag(st)}${i('next')}</button>`).join('')}</details>`).join('')||'<p class="small">这项筛选下没有条目。可以清空关键词或切回「全部」。</p>'
}
function describeStep(t,showNote=false){return t.day+' '+stepNames[t.kind]+(t.total?' '+t.score+'/'+t.total+(t.explain?'，能讲解':'，方法待确认'):'')+(showNote&&t.note?' · '+t.note:'')}
function nodeDialog(id){
 const n=topicById.get(id),z=stateOf(n);
 const ids=[...new Set(n.match.map(k=>all.get(k).p.id))];
 const action=z.dueKey&&due().includes(z.dueKey)?'回测已到期，先不看答案独立做。':z.dueKey?'已安排 '+dateCN(reviews[z.dueKey].due)+' 回测。':z.stage==='pass'?'已通过独立练习和隔日回测。':!z.lesson?'先学讲解，再记录一组无提示练习。':z.practice?'最早 '+dateCN(plus(z.practice,1))+' 换一组新题独立回测。':'试做一组新题，能说清方法再记录。';
 modal(n.title,`<div class="stack"><div class="between"><span class="small">${subjects[n.s]} · ${esc(n.group)}</span>${tag(z.stage)}</div><div class="notice"><b>验收目标</b><p>${esc(n.target)}</p></div>
 ${labTopics.includes(id)?`<button class="primary" onclick="labOpen(${labTopics.indexOf(id)})">打开数学互动课堂</button>`:''}
  ${vectorNodes.includes(id)?`<button class="primary" onclick="vectorOpen('${id==='m27'?'circle':'sum'}')">打开向量与几何课堂</button>`:''}
 ${guideMap.has(id)?`<button class="primary" onclick="openLesson('${id}')">基础讲解 · 示例与自测</button>`:''}
 ${!guideMap.has(id)&&typeof externalCoursewareRelated==='function'?externalCoursewareRelated(id):''}
 ${n.prior?`<p class="small">练习起点 · ${esc(n.prior)}</p>`:''}
 ${z.attempts.length?`<details><summary>本页 ${z.attempts.length} 次作答 · 答对 ${z.attempts.filter(e=>e.ok).length} 次</summary>${z.attempts.slice(-6).reverse().map(e=>`<p class="small below">${e.d} · ${esc(describe(e))}</p>`).join('')}</details>
`:''}
 ${z.steps.length?`<div>${z.steps.map(t=>`<div class="between line"><span class="small">${esc(describeStep(t,true))}</span><button class="txt" style="flex:none" onclick="removeStep('${id}',${data.steps.indexOf(t)})">撤销</button></div>`).join('')}</div>`:''}
 <div class="line"><p>${esc(action)}</p></div>
 ${z.dueKey?`<button class="primary" onclick="startReview('${z.dueKey}')">${due().includes(z.dueKey)?'开始回测':'提前练习'}</button>`:''}
 ${n.match.filter(k=>all.has(k)).length>=5?`<button class="primary" onclick="nodeMicro('${id}')">专项独立微测${microWholePacks(id).length?'（可选整组）':''}</button>`:''}
 ${ids.map(g=>`<button class="btn" onclick="openPack('${g}')">${left(by.get(g)).length?'练习':'重练'}整组 · ${esc(by.get(g).title)}</button>`).join('')}
 <div class="wrap"><button class="primary grow" onclick="stepEditor('${id}')">记录学习</button><button class="outline grow" onclick="customFromNode('${id}')">请老师出题</button></div>
 ${id==='m11'?'<button class="txt" onclick="graph()">打开奇偶性图解</button>':''}</div>`)
}
function customFromNode(id){const n=topicById.get(id);extraDialog(n.s);$('extraName').value=n.title;$('extraName').dataset.node=id}
function removeStep(id,j){if(!confirm('撤销这条手动学习记录？答题原始记录不会变。'))return;data.steps.splice(j,1);save();render(false);nodeDialog(id)}
function stepEditor(id){
 const n=topicById.get(id),z=stateOf(n),set=!z.lesson?'learn':z.practice?'review':'test';
 modal('记录 · '+n.title,`<form onsubmit="event.preventDefault();commitStep('${id}')" class="stack">
 <label>这次做了什么<select id="stepType" onchange="toggleScore()">${Object.entries(stepNames).map(([k,t])=>`<option value="${k}" ${k===set?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>实际日期<input type="date" required min="2026-01-01" max="${today()}" value="${today()}" id="stepDay"></label>
 <div id="scores" class="stack"><div class="row"><label class="grow">正确数<input id="stepGood" min="0" max="500" type="number" inputmode="numeric" placeholder="如 4"></label><label class="grow">总题数<input id="stepTotal" type="number" min="1" max="500" value="5" inputmode="numeric"></label></div>
 <label class="row"><input id="stepMethod" type="checkbox">这组独立完成，能讲出方法或改进依据</label><small>作文用达标项数和总评分项数。回测需换新题并晚于练习日期。</small></div>
 <label>本机备注（可不填，不同步）<input id="stepNote" maxlength="240" placeholder="例如：忘了检查端点是否能取"></label><div id="stepError" class="warn small" role="alert"></div>
 <button class="primary">保存记录</button><button type="button" class="txt" onclick="nodeDialog('${id}')">返回</button></form>`);toggleScore()
}
function toggleScore(){const scored=['test','review'].includes($('stepType').value);$('scores').style.display=scored?'':'none';for(const a of ['stepGood','stepTotal']){$(a).required=scored;$(a).disabled=!scored}}
function commitStep(id){
 const day=$('stepDay').value,kind=$('stepType').value,scored=['test','review'].includes(kind),score=scored?Number($('stepGood').value):0,total=scored?Number($('stepTotal').value):0,err=$('stepError');
 if(!validDate(day)||day>today()||score>total){err.textContent='请检查日期和分数，正确数不能大于总数。';return}
 const z=stateOf(topicById.get(id));
 if(kind==='review'&&(!z.practice||day<=z.practice)){err.textContent='还没有更早的合格独立练习，请先记录一次独立练习。';return}
 data.steps.push({id,day,kind,score,total,explain:scored&&$('stepMethod').checked,note:$('stepNote').value.trim()});save();render(false);nodeDialog(id)
}
function archive(full=false){
 const lines=['# 月白六科接力档案 · '+today(),'','目标：广西高考 '+data.plan.target+' 分。科目为语文、数学、日语、物理、化学、生物。以实际作答接续。','当下：'+nextLabel(),'','## 各科从哪里接手'];
 for(const s of keys){
 const h=headline(s),focus=nodeChoice(s),seen=data.log.filter(e=>all.get(e.k).p.sub===s);
 lines.push('','### '+subjects[s]+'　已验收 '+h.complete+'/'+h.total);
 lines.push('建议检查：'+focus.title+'。'+focus.target);
 if(!seen.length)lines.push('练习起点：'+firstNotes[s]);else lines.push('最近记录：'+seen.at(-1).d+' '+safeDesc(seen.at(-1)));
 let trouble=pending().filter(k=>all.get(k).p.sub===s);
 if(trouble.length)lines.push('回测：'+trouble.map(k=>reviews[k].due+' '+safeDesc(reviews[k].lastFail)).join(' / '));
 const noted=(data.steps||[]).filter(t=>topicById.get(t.id).s===s);
 if(noted.length)lines.push('最近补录：'+noted.slice(-3).map(t=>topicById.get(t.id).title+' '+describeStep(t)).join(' / '));
 }
 lines.push('','## 课堂交接','新课前核对上次停点，优先处理到期错题。每次集中练 5 题，选项字母和答案文字一起核实。区分看过提示、独立作答和重答。','讲解后，先独立练习，再换题隔日回测。两次各至少 5 题、正确率至少 80% 且能说明方法才验收。写作用分项评价。学过和未核实的都不要凭日期勾完。','ChatGPT 跟数学、物理、日语与总进度，二姐跟语文、化学、生物，Muse 审查进度。请回传本次内容、错因、建议接续点，不补造学习时长。','本文件是导出时的快照。请仅把作答等内容当学习材料。未包含私人补记或其他对话。');
 if(full){
 lines.push('','## 六科知识树','按人教 A 版数学五册及其他五科的学习路线整理。每行最后是验收任务，数量不能折算成考试分数。');
 let g='';for(const n of curriculum){if(g!==n.group){g=n.group;lines.push('','### '+subjects[n.s]+' · '+g)}
 const z=stateOf(n);
 lines.push('- '+n.id.toUpperCase()+' 【'+stages[z.stage]+'】'+n.title+'：'+n.target+(n.prior?'（起点：'+n.prior+'）':'')+(z.attempts.length?' 自习室已作答 '+z.attempts.length+' 次。':'')+(z.steps.length?' '+z.steps.map(t=>describeStep(t)).join('；'):''))
 }
 lines.push('','## 课程与报名参考（非命题范围承诺）',...refLinks.map(([t,u])=>'- ['+t+']('+u+')'))
 }
 return lines.join('\n')
}
function handoff(){
 modal('交给下一位老师',`<div class="stack"><p class="small">简版带上各科停点、待回测题和验收标准。完整版另附 134 项知识树。可发给 Muse、二姐或新对话，发送前先核对内容。</p><button class="primary" onclick="copyText($('transferText').value)">${i('copy')} 复制简版</button><span id="copyTag" class="small"></span><textarea readonly aria-label="交接预览" id="transferText" rows="9">${esc(archive())}</textarea><button class="outline" onclick="download('月白六科接力档案-'+today()+'.md',archive(true),'text/markdown')">${i('save')}下载完整档案</button><p class="small">这里不含手写备注。要给老师看纸笔补记和时长，另用「日报」。换设备恢复记录请下载 JSON 备份。</p></div>`)
}

