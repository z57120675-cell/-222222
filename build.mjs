
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
const get=f=>read(f,'utf8');
const catalog=vm.runInNewContext(get('resources.js')+'\nresourceCatalog');
const images={};
for(const [id,r] of Object.entries(catalog)){
 if(r.status!=='vendored')continue;
 if(!/^assets\/nhgri\/[a-z_]+\.jpg$/.test(r.localFile)||r.mime!=='image/jpeg')throw Error('Unrecognized asset '+id);
 const bytes=read(r.localFile);
 if(bytes.length!==r.bytes||bytes[0]!==255||bytes[1]!==216||createHash('sha256').update(bytes).digest('hex')!==r.sha256)throw Error('Asset integrity check failed: '+id);
 images[id]='data:image/jpeg;base64,'+bytes.toString('base64')
}
const vectorManifest=JSON.parse(get('assets/jsxgraph/manifest.json'));
if(vectorManifest.name!=='jsxgraph'||vectorManifest.version!=='1.14.4')throw Error('Unexpected JSXGraph version');
const vectorExpected=['jsxgraphcore.js','jsxgraph.css','LICENSE.MIT','LICENSE.LGPL','jsxgraphcore.js.LICENSE.txt'];
if(Object.keys(vectorManifest.files).sort().join()!==vectorExpected.slice().sort().join())throw Error('Unexpected JSXGraph content');
for(const f of vectorExpected){
 const bytes=read('assets/jsxgraph/'+f),m=vectorManifest.files[f];
 if(bytes.length!==m.bytes||createHash('sha256').update(bytes).digest('hex')!==m.sha256)throw Error('JSXGraph asset integrity failure '+f)
}
const vectorCore=get('assets/jsxgraph/jsxgraphcore.js');
if(vectorManifest.files['jsxgraphcore.js'].sha256!==catalog.jsxgraph.sha256||catalog.jsxgraph.version!==vectorManifest.version)throw Error('Registry mismatch');
const vectorLicense=get('assets/jsxgraph/LICENSE.MIT')+'\n\n'+get('assets/jsxgraph/jsxgraphcore.js.LICENSE.txt');
// No external requests when loading the home page. The asset is a separate same-origin response.
const shell=`<header><div id="top" class="top frame"></div></header><div id="storage" role="status"></div><main id="app" class="frame"></main><div id="flash" role="status"></div><dialog id="dlg" aria-labelledby="modalTitle"></dialog>`;
const src=`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f5f5fc"><title>月白自习室 · 六科短练</title>
<style id="theme">${get('theme.css')}${get('tree.css')}${get('upgrade.css')}${get('classroom.css')}${get('muse.css')}${get('lab9.css')}${get('phys10.css')}${get('resources.css')}${get('externalCourseware.css')}${get('bioGuide.css')}${get('coverage.css')}${get('assets/jsxgraph/jsxgraph.css')}${get('vector.css')}</style><style id="art">.labPic{background-image:url(data:image/webp;base64,${read('comics.webp').toString('base64')})}.portrait{background-image:url(data:image/webp;base64,${read('art.webp').toString('base64')})}</style></head><body>${shell}<template id="shell">${shell}</template>
<script id="vectorAsset" type="application/json">null</script><script id="vectorLicense" type="text/plain">${vectorLicense.replaceAll("<","&lt;")}</script><script id="bioAssets" type="application/json">${JSON.stringify(images)}</script><script id="seed" type="application/json">{"v":1,"active":"m1","log":[],"notes":{},"help":[],"extra":[]}</script>
<script id="lessons">${get('lessons.js')}\n${get('topics.js')}\n${get('expansion.js')}\n${get('more.js')}\n${get('labquestions.js')}\n${get('v8math.js')}\n${get('v8japanese.js')}\n${get('v9math.js')}\n${get('v10physics.js')}\n${get('v11physics.js')}\n${get('v12biology.js')}
${get('v13foundations.js')}\n${get('v14geometry.js')}\n${get('v15review.js')}\n${get('v16japanese.js')}\n${get('v20log.js')}</script><script id="logic">${get('cloud.js')}\n${get('track.js')}\n${get('guides.js')}\n${get('planner.js')}\n${get('journey.js')}\n${get('practice.js')}\n${get('toolbox.js')}\n${get('weekly.js')}\n${get('classroom.js')}\n${get('labplot.js')}\n${get('labview.js')}\n${get('lab9.js')}\n${get('phys10.js')}\n${get('resources.js')}\n${get('externalCourseware.js')}\n${get('bioGuide.js')}\n${get('coverage.js')}\n${get('vector.js')}\n${get('muse.js')}\n${get('study.js')}\nif(location.protocol!=='file:'&&location.hash==='#review')go('time');\n${get('diagnosis/bridge.js')}</script></body></html>`
// Separate, self-contained courseware page: no progress or storage code.
const deckDefinitions=[
 ['functions','function-foundations','数学 · 函数基础查漏'],
 ['exp-log','exponential-logarithm','数学 · 指数与对数入门'],
 ['motion-graphs','motion-graphs','物理 · 位移、速度、加速度'],
 ['japanese-mora','japanese-mora','日语 · 特殊音拍'],
 ['sets','sets-intervals','数学 · 集合与区间（复习）'],
 ['motion','physics-motion','物理 · 匀速直线运动（复习）'],
 ["log-inequality","log-inequality","数学 · 对数不等式：真数与反号"],
 ["quadratic-zeros","quadratic-zeros","数学 · 零点与二次不等式"],
 ["complex-basic","complex-basic","数学 · 复数快速入口"],
 ["trig-circle","trig-circle","数学 · 弧度与单位圆"],
 ["trig-graphs","trig-graphs","数学 · 三角恒等式与图像"],
 ["vector-triangle","vector-triangle","数学 · 平面向量与解三角形入口"],
 ["probability-entry","probability-entry","数学 · 统计与古典概型基础"],
 ["sequence-start","sequence-start","数学 · 等差与等比数列"],
 ["accel-force","accel-force","物理 · 匀变速与受力入门"],
 ["japanese-judgement","japanese-judgement","日语 · 日语判断句与指示词"]
];
const decks=deckDefinitions.map(([id,name,label])=>({
 id,name:label,data:JSON.parse(get('courseware/courseware-'+name+'.json'))
}));
const courseContext={window:{}};
vm.runInNewContext(get('courseware/models.js')+'\n'+get('courseware/player.js'),courseContext);
const deckIds=new Set();
for(const deck of decks){
 if(!/^[a-z][a-z0-9-]*$/.test(deck.id)||deckIds.has(deck.id))throw Error('Invalid courseware ID: '+deck.id);
 deckIds.add(deck.id);
 const validation=courseContext.window.YuebaiPlayerValidate(deck.data);
 if(validation.length)throw Error(deck.id+': '+validation.join(';'));
 if(new Set(deck.data.pages.map(p=>p.id)).size!==deck.data.pages.length)throw Error('Duplicate page ID: '+deck.id);
}
const deckJSON=JSON.stringify(decks).replaceAll('<','\\u003c');
const courseScript=get('courseware/models.js')+'\n'+get('courseware/player.js')+'\n'+`
const decks=${deckJSON};
const query=new URLSearchParams(location.search);
const selected=decks.find(d=>d.id===query.get('lesson'))||decks[0];
const player=new YuebaiPlayer('#player',{builtIn:decks,initialData:selected.data});
const requested=Number(query.get('page'));
if(Number.isInteger(requested)&&requested>0){player.els.pageInput.value=requested;player.jump();}
if(location.protocol==='file:'){document.querySelector('#siteLinks').hidden=true;document.querySelector('#offlineLabel').hidden=false;}
`;
const courseCSP="default-src 'none'; script-src 'sha256-"+createHash('sha256').update(courseScript).digest('base64')+"'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const courseHTML=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="${courseCSP}"><title>月白自习室 · 双屏课件</title><style>html,body{height:100%;margin:0}body{display:flex;flex-direction:column;background:#faf8ff;font-family:system-ui,sans-serif}#player{flex:1;min-height:0}#siteLinks,#offlineLabel{max-width:900px;width:100%;margin:0 auto;padding:6px 12px;box-sizing:border-box;font-size:13px;color:#61518c}#siteLinks:not([hidden]){display:flex;justify-content:space-between;gap:12px}a{color:#6341b1;text-decoration:none}a:focus-visible{outline:2px solid #6543b2}${get('courseware/player.css')}</style></head><body><nav id="siteLinks"><a href="/">返回月白自习室</a><a href="/courseware/offline.html" download="月白自习室-课件播放器.html">下载离线课件</a></nav><div id="offlineLabel" hidden>月白自习室 · 离线课件</div><div id="player"></div><script>${courseScript}</script></body></html>`;
// Separate exam application. The question bank, storage API and existing
// practice records remain unchanged; exam storage is browser-local.
const examPapers=JSON.parse(get('exams/papers.json'));
const examContext=vm.createContext({});
vm.runInContext(get('exams/engine.js')+'\nExamEngine.validatePapers('+JSON.stringify(examPapers)+');',examContext);
const examTopics=vm.runInNewContext(get('topics.js')+'\nObject.fromEntries(curriculum.map(t=>[t.id,t.title]))');
for(const p of examPapers)for(const q of p.questions)for(const id of q.topicIds)if(!Object.hasOwn(examTopics,id))throw Error('Unknown exam topic '+id);
const safeJSON=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const examScript='const EXAM_PAPERS='+safeJSON(examPapers)+';\nconst EXAM_TOPICS='+safeJSON(examTopics)+';\n'+get('exams/engine.js')+'\n'+get('exams/app.js');
const examCSP="default-src 'none'; script-src 'sha256-"+createHash('sha256').update(examScript).digest('base64')+"'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const examHTML=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f6f4fc"><meta http-equiv="Content-Security-Policy" content="${examCSP}"><title>月白自习室 · 高考专项限时小卷</title><style>${get('exams/style.css')}</style></head><body><header><nav id="examLinks"><a href="/">返回月白自习室</a><a href="/written">主观题训练</a><a href="/exams/offline.html" download="月白限时小卷.html">下载离线小卷</a></nav><nav id="offlineLabel" hidden>月白自习室 · 离线小卷</nav></header><main><div id="examMessage" role="status" class="warning" hidden></div><div id="examApp" style="display:grid;gap:16px"></div><noscript>请启用 JavaScript 后使用。</noscript></main><script>${examScript}</script></body></html>`;
// V23: separate manual rubric training with immutable learner responses.
const writtenTasks=JSON.parse(get('written/tasks.json'));
const writtenContext=vm.createContext({});
vm.runInContext(get('written/engine.js')+'\nWrittenEngine.validateTasks('+JSON.stringify(writtenTasks)+');',writtenContext);
const writtenSubject=vm.runInNewContext(get('topics.js')+'\nObject.fromEntries(curriculum.map(t=>[t.id,t.s]))');
const subjectKey={'数学':'m','物理':'p','化学':'c','生物':'b','语文':'y','日语':'j'};
for(const t of writtenTasks)for(const id of t.topicIds)if(writtenSubject[id]!==subjectKey[t.subject])throw Error('Unknown or mismatched written topic '+id);
const writtenScript='const WRITTEN_TASKS='+safeJSON(writtenTasks)+';\nconst WRITTEN_TOPICS='+safeJSON(examTopics)+';\n'+get('written/engine.js')+'\n'+get('written/app.js');
const writtenCSP="default-src 'none'; script-src 'sha256-"+createHash('sha256').update(writtenScript).digest('base64')+"'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const writtenHTML=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f6f4fc"><meta http-equiv="Content-Security-Policy" content="${writtenCSP}"><title>月白自习室 · 主观题分步训练</title><style>${get('exams/style.css')}${get('written/style.css')}</style></head><body><header><nav id="writtenLinks"><a href="/">返回月白自习室</a><a href="/exams">限时小卷</a><a href="/written/offline.html" download="月白主观题训练.html">下载离线训练</a></nav><nav id="writtenOffline" hidden>月白自习室 · 离线主观题</nav></header><main><div id="writtenMessage" role="status" class="warning" hidden></div><div id="writtenApp" style="display:grid;gap:16px"></div><noscript>请启用 JavaScript 后使用。</noscript></main><script>${writtenScript}</script></body></html>`;
// V24: independent review workspace reads browser-local evidence without exposing answers in the UI.
const reviewBankFiles=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js','v16japanese.js','v20log.js'];
const reviewMeta=vm.runInNewContext(reviewBankFiles.map(get).join('\n')+'\n'+`({topics:Object.fromEntries(curriculum.map(t=>[t.id,{s:t.s,title:t.title}])),questions:Object.fromEntries(base.flatMap(p=>p.items.map((q,i)=>{const k=p.id+'.'+(i+1);return [k,{s:p.sub,node:groupByQuestion.get(k)||null,label:q.topic||p.title}]})))})`);
const reviewScript='const REVIEW_META='+safeJSON(reviewMeta)+';\nconst REVIEW_PAPERS='+safeJSON(examPapers)+';\nconst REVIEW_WRITTEN='+safeJSON(writtenTasks)+';\n'+get('exams/engine.js')+'\n'+get('written/engine.js')+'\n'+get('review/engine.js')+'\n'+get('review/app.js');
const reviewCSP="default-src 'none'; script-src 'sha256-"+createHash('sha256').update(reviewScript).digest('base64')+"'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const reviewHTML=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="${reviewCSP}"><meta name="theme-color" content="#f6f4fc"><title>月白自习室 · 复习工作台</title><style>${get('exams/style.css')}${get('review/style.css')}</style></head><body><header><nav class="review-nav"><a href="/">月白自习室</a><a href="/exams">限时小卷</a><a href="/written">主观题</a><a href="/diagnosis">卡壳诊断</a></nav></header><main><div id="reviewMessage" role="status" class="warning" hidden></div><div id="reviewApp"></div><noscript>请启用 JavaScript 后使用。</noscript></main><script>${reviewScript}</script></body></html>`;
// V25 diagnostic metadata contains question stems and choice text, not the old answer bank.
const diagnosisMeta=vm.runInNewContext(reviewBankFiles.map(get).join('\n')+'\n'+`({topics:Object.fromEntries(curriculum.map(t=>[t.id,{s:t.s,title:t.title}])),questions:Object.fromEntries(base.flatMap(p=>p.items.map((q,i)=>{const k=p.id+'.'+(i+1);return [k,{subject:p.sub,topic:groupByQuestion.get(k)||'',label:q.topic||p.title,stem:[q.q,q.f].filter(Boolean).join('\\n'),options:q.opts}]}))),twists:Object.fromEntries(Object.entries(twists).map(([k,q])=>[k,{stem:[q.q,q.f].filter(Boolean).join('\\n'),options:q.opts}]))})`);
const diagData=get('diagnosis/profiles.js'),diagLogic=get('diagnosis/engine.js');
vm.runInNewContext(diagData+'\n'+diagLogic+'\nDiagnosisEngine.validatesProfiles(DIAG_PROFILES,'+safeJSON(diagnosisMeta.topics)+');');
const diagScript='const DIAG_META='+safeJSON(diagnosisMeta)+';\n'+diagData+'\n'+diagLogic+'\n'+get('diagnosis/app.js');
const diagCSP="default-src 'none'; script-src 'sha256-"+createHash('sha256').update(diagScript).digest('base64')+"'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const diagHTML=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="${diagCSP}"><meta name="theme-color" content="#f6f4fc"><title>月白自习室 · 卡壳诊断室</title><style>${get('exams/style.css')}${get('diagnosis/style.css')}</style></head><body><header><nav><a href="/">月白自习室</a><a href="/review">复习工作台</a></nav></header><main><div id="diagMessage" role="status" class="warning" hidden></div><div id="diagApp"></div><noscript>请启用 JavaScript 后使用。</noscript></main><script>${diagScript}</script></body></html>`;
const originalWorker=get('worker/progress.mjs');
const examRouteAnchor=" if(pathname==='/courseware'||pathname==='/courseware/offline.html'){";
if(originalWorker.split(examRouteAnchor).length!==2)throw Error('Exam route anchor changed');
const withExamRoute=originalWorker.replace(examRouteAnchor,get('exams/route.js')+examRouteAnchor);
if(process.argv.includes('--preview'))write('dist/index.html',src.replace('<script id="vectorAsset" type="application/json">null</script>','<script id="vectorAsset" type="application/json">'+JSON.stringify(vectorCore).replaceAll('<','\\u003c')+'</script>'));
else write('worker/index.js',withExamRoute+'\nconst pageHTML='+JSON.stringify(src)+';\nconst vectorAssetJS='+JSON.stringify(vectorCore)+';\nconst coursewareHTML='+JSON.stringify(courseHTML)+';\nconst coursewareCSP='+JSON.stringify(courseCSP)+';\nconst examHTML='+JSON.stringify(examHTML)+';\nconst examCSP='+JSON.stringify(examCSP)+';\nconst writtenHTML='+JSON.stringify(writtenHTML)+';\nconst writtenCSP='+JSON.stringify(writtenCSP)+';\nconst reviewHTML='+JSON.stringify(reviewHTML)+';\nconst reviewCSP='+JSON.stringify(reviewCSP)+';\nconst diagHTML='+JSON.stringify(diagHTML)+';\nconst diagCSP='+JSON.stringify(diagCSP)+';\n');

