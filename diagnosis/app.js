(()=>{
 'use strict';
 const E=DiagnosisEngine,T=DIAG_META.topics,P=E.validatesProfiles(DIAG_PROFILES,T),key=E.key,root=document.getElementById('diagApp'),message=document.getElementById('diagMessage');
 let state=E.blankState(),baseline=null,blocked=false,screen='home',sub='all',page=0;
 const n=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e},add=(p,...c)=>{p.append(...c.filter(Boolean));return p},row=(...c)=>add(n('div',null,'row'),...c),card=(...c)=>add(n('section',null,'card'),...c);
 const notice=(t='')=>{message.textContent=t;message.hidden=!t};
 function btn(t,fn,cls='secondary',disabled=false){const b=n('button',t,cls);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b}
 function link(t,path){const a=n('a',t,'actionlink');a.href=path;return a}
 function reset(name,top=true){screen=name;root.replaceChildren();if(top)window.scrollTo(0,0)}
 function date(ms){try{return new Date(ms).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})}catch{return '日期不明'}}
 function load(){try{baseline=localStorage.getItem(key);if(baseline!==null)state=E.validateState(JSON.parse(baseline),T,P)}catch{blocked=true;notice('诊断存档异常；原存档不覆盖，暂时停止编辑。')}}
 function update(next){
  if(blocked){notice('已暂停编辑，请刷新检查本机记录。');return false}
  try{const normalized=E.validateState(next,T,P);if(localStorage.getItem(key)!==baseline){blocked=true;notice('另一个页面修改了诊断记录。已暂停编辑，刷新后继续。');return false}const json=JSON.stringify(normalized);localStorage.setItem(key,json);baseline=json;state=normalized;return true}
  catch{notice('诊断记录未能保存，保留原存档。请检查浏览器存储并重试。');return false}
 }
 function field(label,value,max,multi=true){const e=n(multi?'textarea':'input');e.value=value||'';e.maxLength=max;e.setAttribute('aria-label',label);if(multi)e.rows=4;return [add(n('label',label,'field'),e),e]}
 function select(label,opts,v,change){const e=n('select');e.setAttribute('aria-label',label);for(const [val,label] of opts){const o=n('option',label);o.value=val;e.append(o)}e.value=v;e.addEventListener('change',()=>change(e.value));return add(n('label',label,'field'),e)}
 const subjects=Object.entries(E.names);
 const topicTitle=s=>T[s.topic]?.title||'知识点待定位';
 function readSources(index=-1){try{const raw=localStorage.getItem('moonroom.quiz.v1');if(raw===null)return{rows:[],status:'本浏览器还没有普通练习记录。',raw:null};if(raw.length>10000000)throw Error('large');const v=JSON.parse(raw);return{rows:E.practiceSources(v,DIAG_META,index),status:'显示每科最近最多40次需复核作答。',raw:v}}catch{return{rows:[],status:'普通练习记录暂不可读，可手工录入；原存档没有改动。',raw:null}}}
 const topicLink=s=>s.topic&&T[s.topic]?link('打开知识点 · 选新题验收','/#topic='+s.topic):link('打开知识树 · 定位知识点','/');
 function sourceSummary(s){return card(n('div',E.names[s.subject]+' · '+topicTitle(s),'small'),n('h2','原题与原作答'),n('p',s.stem,'original'),s.options.length?add(n('div',null,'original-options'),n('small','选项内容（不标参考答案；顺序可能与作答时不同）'),...s.options.map(x=>n('div',x,'original-option'))):null,n('p',s.original?'原作答：'+s.original:'原作答未提供','detail'),n('p',s.kind==='practice'?s.day+' · '+s.status+' · '+s.origin:'手工录入 · '+s.origin,'small'))}
 function home(top=true){
  reset('home',top);const source=readSources(),rows=source.rows.filter(x=>sub==='all'||x.source.subject===sub),pages=Math.max(1,Math.ceil(rows.length/15));page=Math.max(0,Math.min(page,pages-1));
  const hero=card(n('h1','卡壳诊断室'),n('p','把“错了”拆成可检查的步骤。先保留原作答，再检查审题、概念、方法、执行和验算。','small'),add(n('div',null,'diagnostic-flow'),...E.stages.map((s,i)=>n('div',(i+1)+' · '+E.labels[s]))),n('p','检查结果只定位可能的卡点，不能仅凭一题判断整章掌握；不会计入原题成绩。','small'),row(btn('＋ 录入纸笔 / 网课题',()=>manual(),'primary',!!state.draft||blocked),link('返回复习工作台','/review')));
  if(state.draft)hero.append(n('div',E.names[state.draft.source.subject]+' · '+topicTitle(state.draft.source)+' · 未交诊断','detail'),row(btn('继续上次诊断',()=>check(),'primary',blocked),btn('放弃本次诊断',()=>{if(confirm('确定放弃未提交的诊断？原题记录不受影响。')&&update({...state,draft:null}))home()},'quiet',blocked)));
  const recent=card(n('h2','从已有错题开始'),n('p',source.status+' 诊断只使用已提交的题面与作答文字，不取未提交答案。','small'),select('科目筛选',[['all','六科全部'],...subjects],sub,v=>{sub=v;page=0;home(false)}));
  for(const item of rows.slice(page*15,(page+1)*15)){const s=item.source;recent.append(add(n('article',null,'attempt-row'),n('div',E.names[s.subject]+' · '+s.day+' · '+s.status,'small'),n('h3',topicTitle(s)),n('p',s.stem,'preview-stem'),item.blocked?n('p','同题还有未完成练习，请先提交或放弃，再诊断。','small'):null,btn('诊断这一次',()=>startHistorical(s), 'secondary',item.blocked||!!state.draft||blocked)))}
  if(!rows.length)recent.append(n('p','暂无匹配的需复核作答，可以手工录入一道卡住的题。','small'));
  if(pages>1)recent.append(row(btn('上一页',()=>{page--;home(false)},'secondary',page===0),n('span',(page+1)+'/'+pages+' 页','small'),btn('下一页',()=>{page++;home(false)},'secondary',page+1===pages)));
  const hist=card(n('h2','诊断历史'),n('p',state.history.length?state.history.length+' 次已提交诊断（最多100次）':'还没有已提交的诊断。','small'));
  for(const rec of [...state.history].reverse()){const a=E.assess(rec,P);hist.append(add(n('article',null,'attempt-row'),n('div',E.names[rec.source.subject]+' · '+date(rec.finished),'small'),n('h3',topicTitle(rec.source)),n('p',a.primary?'优先核查：'+E.labels[a.primary]:'目前未定位明确阻碍','detail'),row(btn('回看诊断',()=>result(rec.id)),btn('删除本条诊断',()=>{if(confirm('仅删除本条诊断记录，不改原题或成绩。')&&update({...state,history:state.history.filter(x=>x.id!==rec.id)}))home(false)},'quiet',blocked))))}
  hist.append(row(btn('导出诊断 JSON',exportState),btn('导入诊断备份',importState,'secondary',blocked)),n('p','诊断与原答题、回忆卡各自本机保存。没有调用AI、没有云端判分；交给老师的材料由你自己选择复制。','small'));
  root.append(hero,recent,hist);
 }
 function startHistorical(s){if(blocked||state.draft)return;const fresh=readSources(s.index).rows.find(x=>x.source.index===s.index&&x.source.qid===s.qid&&x.source.day===s.day);if(!fresh||fresh.blocked){notice('该历史记录已变化或同题正在作答，暂不能诊断。');home(false);return}reflect(fresh.source)}
 function manual(){
  if(blocked||state.draft)return;reset('manual');let subject=sub==='all'?'m':sub,topic='',origin=E.allowedSource[0];
  const [stem,stemInput]=field('原题或卡住的任务（含关键条件）','',2200),[old,oldInput]=field('原来写出的答案（可选）','',1000),topicHost=n('div');
  const refreshTopics=()=>topicHost.replaceChildren(select('对应知识点（不确定可跳过）',[['','暂未定位'],...Object.entries(T).filter(([,v])=>v.s===subject).map(([id,v])=>[id,v.title+(P[id]?' · 有短检查':'')])],topic,v=>{topic=v}));refreshTopics();
  const err=n('p','','bad');err.setAttribute('role','alert');
  root.append(card(n('h1','录入一道卡住的题'),n('p','适用于纸质卷、网课、已交卷的小卷或主观题。正在进行的独立测验，先提交后再使用诊断。','small'),select('科目',subjects,subject,v=>{subject=v;topic='';refreshTopics()}),topicHost,select('题目来源',E.allowedSource.map(x=>[x,x]),origin,v=>origin=v),stem,old,err,row(btn('记下这个问题',()=>{try{const s=E.validateSource({kind:'manual',subject,topic,origin,stem:stemInput.value.trim(),original:oldInput.value.trim(),options:[]},T);reflect(s)}catch{err.textContent='请填入完整题目或任务，并核对科目、长度。'}},'primary'),btn('取消',()=>home()))));
 }
 function reflect(s){
  if(blocked||state.draft)return;reset('reflect');let stage='unknown',work='unknown';
  const [notes,process]=field('原来的思路 / 草稿：做到哪一步，卡在哪里？','',2500),hint=n('p','如果记不清，选择「无法还原」，不用编造过程。','small');
  process.disabled=true;
  const workSel=select('能否还原原来的思路？',[['unknown','无法还原 / 不确定'],['typed','能写出若干步骤'],['blank','原来完全没有写出步骤']],work,v=>{work=v;process.disabled=work!=='typed';hint.textContent=work==='typed'?'写你原来真正做过的步骤，不必漂亮。':'不用补造过程。'});
  const err=n('p','','bad');err.setAttribute('role','alert');
  const kind=P[s.topic]?P[s.topic].title:'六科通用五步自查';
  const start=btn('开始定位',()=>{try{if(state.history.length>=E.limit)throw Error('诊断历史已满，请先备份并删除不需要的记录。');if(s.kind==='practice'){const current=readSources(s.index).rows.find(x=>x.source.index===s.index&&x.source.qid===s.qid&&x.source.day===s.day);if(!current||current.blocked)throw Error('原题状态已变化，先返回重新选择。')}
   const id='d'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
   const draft=E.begin({id,source:s,reflection:{stage,work,process:work==='typed'?process.value.trim():''},now:Date.now()},T,P);if(update({...state,draft}))check();else err.textContent='未保存，请保留本页并检查存储。'
  }catch(e){err.textContent=String(e.message||'无法开始诊断。')}},'primary');
  root.append(sourceSummary(s),card(n('h1','先保留自己的证据'),select('你记得最早在哪里卡住？',[['unknown','还不确定'],...E.stages.map(s=>[s,E.labels[s]])],stage,v=>stage=v),workSel,notes,hint,n('p',kind,'detail'),n('p',P[s.topic]?'接下来是独立的短检查；全部提交之前不展示答案，不算正式考试。':'该知识点暂无客观短检查，接下来逐步自述能否完成。结果仅供老师复核。','small'),err,row(start,btn('返回',()=>home()))));
 }
 function changeDraft(patch){const draft={...state.draft,...patch};return update({...state,draft})}
 function check(){
  if(!state.draft)return home();reset('check');const d=state.draft,qs=E.questions(d.source,P),objective=E.isObjective(d.source,P),q=qs[d.at],value=d.answers[d.at];
  const sameSource=d.source.kind==='practice'&&readSources(d.source.index).raw;
  const busy=sameSource&&E.attemptBlocked(sameSource,d.source.index,d.source.qid);
  if(busy){root.append(card(n('h1','原题正在独立练习'),n('p','请先完成原题的未提交练习或微测，再继续诊断。诊断草稿仍保留。'),row(link('返回原自习室','/'),btn('返回诊断首页',()=>home()))));return}
  const bar=add(n('div',null,'diag-progress'),...qs.map((x,i)=>btn(String(i+1),()=>{if(changeDraft({at:i}))check()},'number '+(i===d.at?'current ': '')+(d.answers[i]!==null?'done':''),blocked)));
  const choices=objective?[...q.choices.map((x,i)=>[i,x]),[-1,'暂不会 / 无法判断']]:Object.entries(E.selfChoices);
  const options=add(n('div',null,'diag-options'),...choices.map(([v,label])=>{const b=btn(label,()=>{const a=d.answers.slice();a[d.at]=v;if(changeDraft({answers:a}))check()},'diagnostic-option '+(v===value?'selected':''),blocked);b.setAttribute('aria-pressed',String(v===value));return b}));
  const [notes,note]=field(objective?'补充你的思路（可不填）':'补充自述依据（可不填）',d.notes[d.at],350);note.rows=2;note.disabled=blocked;
  // Save textarea on change only; moving or submitting always checkpoints it.
  const saveNote=()=>{const a=state.draft.notes.slice();a[state.draft.at]=note.value.trim();return a};
  // Option selection triggers a render, so capture in-progress notes before it.
  const checkpoint=()=>{if(blocked||!state.draft)return false;if(note.value.trim()===state.draft.notes[state.draft.at])return true;return changeDraft({notes:saveNote()})};
  note.addEventListener('input',()=>{if(!blocked&&state.draft)changeDraft({notes:saveNote()})});
  const completed=d.answers.filter(a=>a!==null).length;
  const finish=btn('提交检查并看诊断',()=>{try{if(!checkpoint())return;const rec=E.finish(state.draft,Date.now(),T,P);if(update({v:1,draft:null,history:[...state.history,rec]}))result(rec.id)}catch{notice('还有检查未完成，请先逐项作答。')}},'primary',blocked||completed!==qs.length);
  root.append(card(n('h1',objective?'独立短检查':'逐步自查'),n('p',topicTitle(d.source)+' · '+(d.at+1)+'/'+qs.length+' · '+E.labels[q.stage],'small'),bar,n('p',q.stem,'question'),options,notes,n('p',objective?'所有检查提交后统一看依据。可以选「暂不会」，不要蒙成已掌握。':'在引导下能说明，只代表你的自述；不等于知道标准答案。','small'),row(btn('上一项',()=>{if(checkpoint()&&changeDraft({at:d.at-1}))check()},'secondary',blocked||d.at===0),btn('下一项',()=>{if(checkpoint()&&changeDraft({at:d.at+1}))check()},'secondary',blocked||value===null||d.at===qs.length-1)),finish,btn('暂存，稍后继续',()=>{if(checkpoint())home()},'quiet')),add(n('details',null,'card'),n('summary','回看原题与原作答（无参考答案）'),sourceSummary(d.source)));
 }
 function result(id){
  const d=state.history.find(x=>x.id===id);if(!d){home();return}reset('result');const raw=d.source.kind==='practice'&&readSources(d.source.index).raw;if(raw&&E.attemptBlocked(raw,d.source.index,d.source.qid)){root.append(card(n('h1','同题正在独立练习'),n('p','先提交或放弃原题的未完成练习，再回看诊断。'),row(link('打开原自习室','/'),btn('返回诊断室',()=>home()))));return}
  const a=E.assess(d,P),labels=x=>x.map(k=>E.labels[k]).join('、');
  const reads=card(n('h1','卡壳诊断结果'),n('p',E.names[d.source.subject]+' · '+topicTitle(d.source)+' · '+date(d.finished),'small'),add(n('div',null,'conclusion'),n('h2',a.primary?'建议先检查：'+E.labels[a.primary]:'尚未定位明确卡点'),n('p',a.action)),n('p','你原来自述最早卡住：'+E.labels[d.reflection.stage]),n('p',a.objective?'实际短检查答错：'+(labels(a.failed)||'无')+'；未验证：'+(labels(a.unverified)||'无'):'在引导下自述卡住：'+(labels(a.reported)||'无')+'；未验证：'+(labels(a.unverified)||'无')),n('p',a.objective?'短检查只支持这些维度的判断；自述与检查不一致时，应请老师看原始推导。即使全对，也不能排除原题漏条件或不稳定。':'自述还没有客观判分，不能据此认定原题错因。','small'),row(topicLink(d.source),link('把防错规则记成回忆卡','/review')));
  if(a.objective&&a.self&&a.failed.length&&!a.failed.includes(a.self))reads.append(n('p','原来自述和本次短检查指向不同的环节：保留两种可能，不直接下结论。','warning'));
  const detail=card(n('h2',a.objective?'短检查证据':'自查证据'));
  for(const r of a.rows){const status=r.status==='right'?'答对':r.status==='wrong'?'答错':r.status==='reported-block'?'自述卡住':r.status==='reported-ok'?'自述能说明':'未验证';detail.append(add(n('article',null,'attempt-row'),row(n('strong',E.labels[r.stage]),n('span',status,r.status==='wrong'||r.status==='reported-block'?'bad':r.status==='right'?'good':'small')),n('p',r.stem),n('p','你的记录：'+(a.objective?r.response===-1?'暂不会':r.choices[r.response]:E.selfChoices[r.response]),'detail'),a.objective?n('p','参考：'+r.choices[r.expected]+'。'+r.reason,'small'):null,r.note?n('p','你的补充：'+r.note,'small'):null))}
  const [copyWrap,copyText]=field('交接给老师的材料',E.report(d,P,T),20000);copyText.readOnly=true;copyText.rows=9;
  const copy=btn('复制诊断交接',async()=>{try{await navigator.clipboard.writeText(copyText.value);notice('已复制，自己选择发给老师。')}catch{copyText.focus();copyText.select();notice('自动复制失败，已选中文本，请手动复制。')}},'primary');
  root.append(reads,sourceSummary(d.source),detail,card(n('h2','请老师帮你核对'),n('p','这份交接含原题、你自己的思路、短检查实际选择和待确认项，不自动发送。','small'),copyWrap,row(copy,btn('返回诊断室',()=>home()))));
 }
 function exportState(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=n('a');a.href=url;a.download='月白卡壳诊断.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function importState(){if(blocked)return;const el=n('input');el.type='file';el.accept='.json,application/json';el.addEventListener('change',async()=>{try{const f=el.files?.[0];if(!f)return;if(f.size>5000000)throw Error('large');const next=E.validateState(JSON.parse(await f.text()),T,P);if(confirm('导入会替换本机诊断历史与草稿，不改变原练习和回忆卡。先确认已备份。继续？')&&update(next))home()}catch{notice('诊断备份无效，现有记录未改动。')}});el.click()}
 window.addEventListener('storage',ev=>{if(ev.key===key||ev.key===null){blocked=true;notice('另一页面修改了诊断存档，已暂停编辑。请刷新。');if(screen==='home')home(false)}});
 load();home();
 // Deep link includes only local attempt index, question ID and date in the fragment.
 // The exact submitted evidence is re-read, not trusted from the URL.
 const m=location.hash?.match(/^#attempt=(\d{1,6}):([a-z]\d{1,18}\.[1-5]):(20\d\d-\d\d-\d\d)$/);
 if(m&&!state.draft&&!blocked){const picked=readSources(Number(m[1])).rows.find(x=>x.source.index===Number(m[1])&&x.source.qid===m[2]&&x.source.day===m[3]);if(picked&&!picked.blocked)startHistorical(picked.source);else notice('无法确认该次已提交的作答，请在列表重新选择。')}
})();
