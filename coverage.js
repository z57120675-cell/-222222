/* V13: read-only bank inventory; not a mastery score. */
let coverageSubject='all',coverageFilter='all',coverageQuery='';
const coverageLabels={none:'无内置题',few:'1–4 道',one:'5–9 道',mixed:'≥10 道但缺两整组',paired:'有两套专属整组'};
const coverageManual=new Set(['j01','j02','j15','j18','j19','y03','y04','y07','y08','y09','y11','y12','y13','y14','y15']);
const builtPackIds=new Set(base.map(p=>p.id));
// Conservative inventory: recognized history, viewed hints and withdrawn answers are not unseen.
function cleanQuestionSet(){
 const exposed=new Set([...priorList,...data.log.map(e=>e.k),...data.help,...(data.redo||[])]);
 return new Set([...all.keys()].filter(k=>!exposed.has(k)));
}
function coverageRows(s='all'){
 const clean=cleanQuestionSet();
 // In-progress microtest items are reserved, without changing saved progress.
 for(const k of data.micro?.ids||[])clean.delete(k);
 return curriculum.filter(n=>s==='all'||n.s===s).map(n=>{
  const valid=[...new Set(n.match.filter(k=>all.has(k)))],
    built=valid.filter(k=>builtPackIds.has(all.get(k).p.id)),
    whole=microWholePacks(n.id),builtWhole=whole.filter(p=>builtPackIds.has(p.id)).length,
    fresh=valid.filter(k=>clean.has(k)).length,freshWhole=whole.filter(p=>groupIds(p).every(k=>clean.has(k))).length;
  return {n,built:built.length,extra:valid.length-built.length,builtWhole,fresh,freshWhole,manual:coverageManual.has(n.id),
    status:builtWhole>=2?'paired':!built.length?'none':built.length<5?'few':built.length<10?'one':'mixed'};
 });
}
function coverageSummary(rows){
 const counts=Object.fromEntries(Object.keys(coverageLabels).map(k=>[k,0]));
 for(const r of rows)counts[r.status]++;
 return counts
}
function coverageOpen(s='all'){coverageSubject=keys.includes(s)?s:'all';coverageFilter='all';coverageQuery='';go('coverage')}
function coverageBack(){if(coverageSubject!=='all')subject=coverageSubject;treeUnit='';treeSearch='';treeFilter='all';go('path')}
function coverageVisible(rows){
 const q=coverageQuery.trim().toLowerCase();
 return rows.filter(r=>(coverageFilter==='all'||coverageFilter==='first'&&r.built<5||coverageFilter==='pair'&&r.builtWhole<2||coverageFilter==='paired'&&r.builtWhole>=2||coverageFilter==='fresh'&&r.fresh<5||coverageFilter==='manual'&&r.manual)
 &&(!q||[r.n.id,r.n.title,r.n.group,subjects[r.n.s]].join(' ').toLowerCase().includes(q)))
}
function coverageReport(s=coverageSubject){
 const rows=coverageRows(s).filter(r=>r.builtWhole<2);
 return ['月白自习室 · 题库补缺清单（仅统计内置题）','范围：'+(s==='all'?'六科':subjects[s])+'；缺两套专属五题的知识点 '+rows.length+' 项。',
  '客观练习每套5道不同新题，严格只考所属知识点；A/B组不重复题干，不用熟题换序充数；优先已学前置知识。网站「请老师出题」提供单选五题导入格式，逐批核验答案、提示与解析后导入。','听力、听写、翻译、诗文鉴赏与作文等需要原音、真实输出或独立评分；优先补专项真实任务及评分项，不强行凑选择题。客观题数只供查漏，不代表掌握。',
  ...rows.map(r=>r.n.id+' '+subjects[r.n.s]+'｜'+r.n.title+'｜内置 '+r.built+' 道，整组 '+r.builtWhole+'，缺 '+(2-r.builtWhole)+' 组'+(r.manual?'（须另做真实任务验收）':'')+'\n目标：'+r.n.target)].join('\n')
}
function coverageList(rows=coverageRows(coverageSubject)){
 const list=coverageVisible(rows);
 return '<p class="small" aria-live="polite">显示 '+list.length+' / '+rows.length+' 个知识点</p>'+ (list.map(r=>`<article class="coverageRow"><div class="between wrap"><div class="coverageName"><small>${subjects[r.n.s]} · ${esc(r.n.group)}</small><b>${esc(r.n.title)}</b></div><span class="coverageStatus cs-${r.status}">${coverageLabels[r.status]}</span></div><div class="coverageMetrics"><span>内置 <b>${r.built}</b> 道</span><span>专属整组 <b>${r.builtWhole}</b></span><span>本机新题 <b>${r.fresh}</b> 道</span><span>新整组 <b>${r.freshWhole}</b></span></div>${r.extra?`<small>含自加 ${r.extra} 道（只计本机可用）</small>`:''}${r.manual?'<small class="coverageManual">需原音、真实输出或主观评分；客观题仅辅助。</small>':''}<div class="wrap"><button class="txt" onclick="treeJump('${r.n.id}')">看知识点</button>${r.fresh>=5&&!data.micro?`<button class="outline" onclick="nodeMicro('${r.n.id}')">专项新题</button>`:''}${r.builtWhole<2?`<button class="txt" onclick="customFromNode('${r.n.id}')">请老师补题</button>`:''}</div></article>`).join('')||'<div class="notice">没有符合条件的知识点。试试其他科目或筛选。</div>')
}
function coveragePage(){
 const rows=coverageRows(coverageSubject),counts=coverageSummary(rows);
 return `<section class="focus stack coverage"><div class="between"><h1>题库覆盖</h1><button class="txt" onclick="coverageBack()">回知识树</button></div>
 <div class="card box stack"><label>科目<select aria-label="覆盖科目" onchange="coverageSubject=this.value;render(false)"><option value="all">六科总览</option>${keys.map(s=>`<option value="${s}" ${coverageSubject===s?'selected':''}>${subjects[s]}</option>`).join('')}</select></label>
 <div class="coverageHero"><div><strong>${rows.reduce((a,r)=>a+r.built,0)}</strong><small>已映射内置题</small></div><div><strong>${counts.paired}/${rows.length}</strong><small>知识点有双整组</small></div></div>
 <div class="coverageBreakdown">${Object.entries(coverageLabels).map(([k,label])=>`<div class="coverageCount"><span><i class="cs-${k}"></i>${label}</span><b>${counts[k]} 项</b></div>`).join('')}</div>
 <p class="small">这是题库结构，不是掌握状态。专属整组必须是同一知识点的完整 5 题。本机新题排除已记录作答、已知历史、提示、撤销答案和未交卷微测；无法知道你在网站之外见过哪些题。</p>
 ${data.micro?'<button class="outline" onclick="go(\'micro\')">继续未交卷微测</button>':''}
 <button class="outline" onclick="copyText(coverageReport())">复制补题清单</button><small>清单只含内置题缺口与学习目标，不含个人答题记录。</small></div>
 <div class="card box stack"><label>筛选<select aria-label="覆盖筛选" onchange="coverageFilter=this.value;render(false)">${[['all','全部知识点'],['first','内置不足 5 道'],['pair','缺两套专属整组'],['paired','已有双整组'],['fresh','本机新题不足 5 道'],['manual','需要专项能力验收']].map(([k,t])=>`<option value="${k}" ${coverageFilter===k?'selected':''}>${t}</option>`).join('')}</select></label>
 <input type="search" aria-label="搜索覆盖知识点" placeholder="搜索知识点、章节" value="${esc(coverageQuery)}" oninput="coverageQuery=this.value;$('coverageList').innerHTML=coverageList()"><div id="coverageList" class="stack tight">${coverageList(rows)}</div></div></section>`
}
