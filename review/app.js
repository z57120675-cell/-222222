(()=>{
 'use strict';
 const E=ReviewEngine,root=document.getElementById('reviewApp'),message=document.getElementById('reviewMessage'),key=E.cardKey;
 let state=E.empty(),baseline=null,blocked=false,subject='all',budget=20,kind='all',evidence=[],report=[],screen='home',page=0;
 const d=()=>E.today(),node=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==null&&txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e},add=(p,...cs)=>{p.append(...cs.filter(Boolean));return p},row=(...cs)=>add(node('div',null,'row'),...cs),card=(...cs)=>add(node('section',null,'card'),...cs);
 function button(t,f,cls='secondary',disabled=false){const b=node('button',t,cls);b.type='button';b.disabled=disabled;b.addEventListener('click',f);return b}
 const link=(t,url)=>{const a=node('a',t,'actionlink');a.href=url;return a};
 const notice=(s='')=>{message.textContent=s;message.hidden=!s};
 const reset=(name,top=true)=>{screen=name;root.replaceChildren();if(top)window.scrollTo(0,0)};
 function load(){try{baseline=localStorage.getItem(key);if(baseline!==null)state=E.validateState(JSON.parse(baseline))}catch{blocked=true;notice('回忆卡存档无法读取，已暂停编辑，原存档不会被覆盖。')}}
 function update(next){
  if(blocked){notice('已暂停编辑，请先备份并刷新。');return false}
  try{const checked=E.validateState(next);if(localStorage.getItem(key)!==baseline){blocked=true;notice('另一页面已更新回忆卡，已暂停编辑，请刷新后再继续。');return false}const json=JSON.stringify(checked);localStorage.setItem(key,json);baseline=json;state=checked;return true}catch{notice('未能保存回忆卡，原记录未被替换。请保持页面开启并检查本机存储。');return false}
 }
 function loadEvidence(){
  evidence=[];report=[];for(const [source,k,read] of [
   ['practice','moonroom.quiz.v1',r=>E.practice(r,REVIEW_META,d())],
   ['exam','yuebai_exam_v1',r=>E.exams(r,REVIEW_PAPERS,REVIEW_META,ExamEngine)],
   ['written','yuebai_written_v1',r=>E.written(r,REVIEW_WRITTEN,REVIEW_META,WrittenEngine)]
  ]){try{const raw=localStorage.getItem(k);if(raw===null){report.push({source,text:'本浏览器无记录'});continue}if(raw.length>10000000)throw Error('large');const x=read(JSON.parse(raw));evidence.push(...x.items);report.push({source,text:`${x.records} ${source==='practice'?'次作答':'份已提交'}${x.draft?' · 有未提交草稿（未纳入）':''}`})}catch{report.push({source,text:'记录不可读，未纳入分析',error:true})}}
 }
 function select(label,options,value,change){const s=node('select');s.setAttribute('aria-label',label);for(const [v,t] of options){const o=node('option',t);o.value=v;s.append(o)}s.value=value;s.addEventListener('change',()=>change(s.value));return add(node('label',label,'field'),s)}
 const subOptions=[['all','全部科目'],...E.subjects.map(s=>[s,E.names[s]])];
 const sourceLink={practice:['打开原回测本','/#review'],exam:['打开限时卷历史','/exams'],written:['打开主观题历史','/written']};
 function item(x,{inPlan=false}={}){
  const parts=add(node('div',null,'evidence-body'),node('div',E.names[x.subject]+' · '+E.sources[x.source],'small'),node('h3',x.title),node('p',x.detail,'detail'),x.causes?.length?node('p','错因 / 作答状态：'+x.causes.map(([s,n])=>`${s} ${n}题`).join(' · '),'small'):null,node('p',x.action,'small'));
  const actions=node('div',null,'row');
  if(x.source==='card')actions.append(button(x.priority===0?'开始回忆':'查看卡片',()=>recall(x.cardId),x.priority===0?'primary':'secondary'));
  else{actions.append(link(...sourceLink[x.source]));if(!inPlan)actions.append(button('记一个防错规则',()=>editor({subject:x.subject,origin:x.title.slice(0,100)}),'quiet',blocked));}
  return add(node('article',null,'evidence-item'),parts,inPlan?node('span',`约 ${x.minutes} 分钟`,'estimate'):null,actions);
 }
 function home(top=true){
  reset('home',top);loadEvidence();const all=[...evidence,...E.recall(state.cards,d())],items=all.filter(x=>subject==='all'||x.subject===subject),today=items.filter(x=>x.priority<5),chosen=E.plan(today,budget),rows=E.ordered(items.filter(x=>kind==='all'||kind===x.source)),pages=Math.max(1,Math.ceil(rows.length/25));page=Math.max(0,Math.min(page,pages-1));
  const overview=card(node('h1','复习工作台'),node('p','先处理真实失分，再做新题。这里读取本机已有记录，不替你判定知识点已掌握。','small'),add(node('div',null,'recap-stats'),...[[today.filter(x=>x.source==='practice').reduce((n,x)=>n+x.dueCount,0),'到期错题'],[today.filter(x=>x.source==='card').length,'到期回忆卡'],[today.filter(x=>x.source==='exam'||x.source==='written').length,'小卷 / 主观题待处理项']].map(([n,t])=>add(node('div'),node('strong',n),node('span',t,'small')))),select('复习科目',subOptions,subject,v=>{subject=v;page=0;home(false)}),row(button('＋ 记录纸笔 / 网课卡点',()=>editor({subject:subject==='all'?'m':subject,origin:''}),'primary',blocked),button('刷新记录',()=>home(false))));
  const plan=card(node('h2','本次怎么复习'),node('p','按到期回忆、到期错题、失分项目、待评分项目排序。时间是建议上限，不是实际学习时长。','small'),select('可用时间',[[10,'10 分钟'],[20,'20 分钟'],[30,'30 分钟'],[45,'45 分钟']],String(budget),v=>{budget=Number(v);home(false)}),node('p',`建议 ${chosen.rows.length} 项 · 约 ${chosen.used}/${budget} 分钟${today.length>chosen.rows.length?' · 其余留到下一次':''}`,'detail'),...chosen.rows.map(x=>item(x,{inPlan:true})),chosen.rows.length?null:node('p','当前筛选没有可安排的到期或待处理项目。可以继续独立练习，也可以记录课堂卡点。','small'));
  const history=card(node('h2','复习证据与回忆卡'),select('记录来源',[['all','全部来源'],...Object.entries(E.sources)],kind,v=>{kind=v;page=0;home(false)}),node('p','小卷按主要考点归类，小卷和主观题以同题最近一次交卷为准；待人工评分不是已失分。重复答对不等于正式验收。普通练习沿用原有三轮回测计划。','small'),...rows.slice(page*25,(page+1)*25).map(x=>item(x)),rows.length>25?row(button('上一页',()=>{page--;home(false)},'secondary',page===0),node('span',`第 ${page+1}/${pages} 页 · 共 ${rows.length} 项`,'small'),button('下一页',()=>{page++;home(false)},'secondary',page+1>=pages)):null,rows.length?null:node('p','暂无匹配记录。做题后回来刷新，或手动添加自己的易错点。','small'));
  const source=card(node('h2','数据来源与备份'),...report.map(r=>add(node('div',null,'source-row'),node('span',E.sources[r.source]),node('span',r.text,r.error?'bad':'small'))),node('p','不读取或展示未提交草稿的答案。回忆卡只存于当前浏览器，不会发送给老师或写入原答题记录；换设备请单独导出回忆卡。','small'),row(button('导出回忆卡 JSON',exportCards),button('导入回忆卡',importCards,'secondary',blocked)));
  root.append(overview,plan,history,source);
 }
 function field(label,value,max,multiline=true){const f=node(multiline?'textarea':'input');f.value=value||'';f.maxLength=max;f.setAttribute('aria-label',label);if(multiline)f.rows=3;return [add(node('label',label,'field'),f),f]}
 function editor({subject:s='m',origin='',existing=null}){
  if(blocked)return;reset('edit');let selected=s;
  const [o,oInput]=field('来源 / 章节（可选）',origin,100,false),[p,pInput]=field('卡片正面：看到什么就要想起规则？',existing?.prompt,600),[r,rInput]=field('卡片背面：用自己的话写下防错规则或关键步骤',existing?.rule,1000),err=node('div',null,'bad');err.setAttribute('role','alert');
  const save=button('保存回忆卡',()=>{try{const id=existing?.id||'r'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),c=E.makeCard({id,subject:selected,origin:oInput.value.trim(),prompt:pInput.value.trim(),rule:rInput.value.trim()},d());if(existing&&!confirm('修改卡片会重新安排首次回忆，原题成绩不变。确定吗？'))return;if(!existing&&state.cards.length>=E.maxCards)throw Error('已达 500 张卡，请先备份并删除不需要的卡片。');const next={v:1,cards:existing?state.cards.map(x=>x.id===id?c:x):[...state.cards,c]};if(update(next))home();else err.textContent='没有保存成功，输入仍保留。'}catch(e){err.textContent='请完整填写正反面；'+String(e.message||e)}},'primary');
  root.append(card(node('h1',existing?'修改回忆卡':'记录一个真正的卡点'),node('p','例如正面：「对数真数的范围为什么不能包含 0？」背面：「真数必须严格大于 0，端点用开区间。」不要整段抄解析，只写能在下一题提醒自己的规则。','small'),select('科目',subOptions.slice(1),selected,v=>{selected=v}),o,p,r,err,row(save,button('取消',()=>home()))));
 }
 function recall(id,revealed=false){
  const c=state.cards.find(x=>x.id===id);if(!c)return home();reset('recall');const due=c.due<=d();
  const take=remember=>{const latest=state.cards.find(x=>x.id===id);if(!latest||latest.due>d()||blocked)return;if(update({v:1,cards:state.cards.map(x=>x===latest?E.rate(x,remember,d()):x)})){notice('已更新下次回忆日期。只记录自评，不计正式验收。');home()}};
  const reveal=card(node('div',E.names[c.subject]+(c.origin?' · '+c.origin:''),'small'),node('h1','闭卷回忆'),node('p',c.prompt,'recall-question'),node('p',due?'先在纸上写出关键步骤，或者完整复述。':'尚未到期，可以看卡，但不提前推进间隔。','small'),revealed?add(node('div',null,'recall-answer'),node('h2','自己的防错规则'),node('p',c.rule)):button('想好了，翻看背面',()=>recall(id,true),'primary'),revealed&&due?row(button('没有完整想起来',()=>take(false),'secondary',blocked),button('独立想完整了',()=>take(true),'primary',blocked)):null,node('p',`下次日期 ${c.due} · 已自评 ${c.attempts} 次。连续回忆成功按 1、3、7 天间隔提醒；失败次日再来。`,'small'));
  root.append(reveal,card(row(button('返回复习工作台',()=>home()),button('修改卡片',()=>editor({subject:c.subject,origin:c.origin,existing:c}),'quiet',blocked),button('删除卡片',()=>{if(!confirm('仅删除这张个人回忆卡，不删除原答题记录。确定吗？'))return;if(update({v:1,cards:state.cards.filter(x=>x.id!==id)}))home()},'quiet',blocked))));
 }
 function exportCards(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='月白个人回忆卡-'+d()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function importCards(){if(blocked)return;const input=node('input');input.type='file';input.accept='.json,application/json';input.addEventListener('change',async()=>{try{const f=input.files?.[0];if(!f)return;if(f.size>5000000)throw Error('文件过大');const next=E.validateState(JSON.parse(await f.text()));if(!confirm(`导入 ${next.cards.length} 张卡，将替换本机回忆卡，不会更改原题记录。请先导出旧卡。继续？`))return;if(update(next))home()}catch{notice('回忆卡备份格式不匹配，未替换任何记录。')}});input.click()}
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){blocked=true;notice('另一页面更新了浏览器存档。为防止覆盖，已暂停回忆卡编辑；请刷新。');if(screen==='home')home(false)}});
 load();home();
})();
