/* Independent V19 regression: static resource catalog, UI filters, safe links,
   knowledge-node entry points and offline persistence isolation. No live URL,
   user account, real storage, credential, or external service is contacted. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import worker from './dist/server/index.js';
import sourceWorker from './worker/index.js';

// V21 intentionally edits these three modules for local practice history/resume.
const v21Edited=new Set(['study.js','practice.js','planner.js']);
const v20Bytes=f=>execFileSync('git',['show','2197adb0436900b5e90eb744c6ea4c1e39fc4079:'+f],{cwd:new URL('.',import.meta.url)});
const baseline='fc74419288c24bd27352ae7257aec8d7cdc51ac1';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const original=f=>execFileSync('git',['show',baseline+':'+f],{cwd:new URL('.',import.meta.url)});
const request=(path,service=worker,method='GET')=>service.fetch(new Request('https://example.test'+path,{method}),{});
const home=await request('/');assert.equal(home.status,200);
const html=await home.text();
assert.equal(await (await request('/',sourceWorker)).text(),html,'source and built worker not synchronized; rebuild first');
assert.equal(home.headers.get('referrer-policy'),'no-referrer');
assert.ok(html.includes(read('externalCourseware.js')),'stale build: external directory script missing');
assert.ok(html.includes(read('externalCourseware.css')),'stale build: external directory css missing');
assert.ok(!/<(?:script|iframe|embed|object|img)\b[^>]*\b(?:src|data)=["']https?:/i.test(html),'unexpected remote asset on initial document');
assert.ok(!/<link\b[^>]*\b(?:href)=["']https?:/i.test(html),'unexpected external stylesheet/prefetch');
assert.equal((await request('/api/study')).status,401);
assert.equal((await request('/',worker,'POST')).status,405);
const player=await (await request('/courseware')).text();
assert.ok(!player.includes('externalCoursewareCatalog'),'isolated courseware route accidentally includes directory');
assert.equal(await (await request('/courseware',sourceWorker)).text(),player);
assert.equal(await (await request('/courseware/offline.html')).text(),player);
console.log('PASS: actual built/source Worker home parity, CSS/JS inclusion, isolated courseware, unauthorized API still rejected.');

// Boot the actual delivered scripts in a tiny DOM fixture that deliberately
// has no network transport or real browser storage. Test output and handlers,
// not physical device layout, external link reachability, or pointer gestures.
function boot(page){
 const els={},storageCalls=[],networkCalls=[];
 const element=()=>({innerHTML:'',value:'',textContent:'',open:false,scrollTop:0,close(){this.open=false;},showModal(){this.open=true;},focus(){}});
 for(const m of page.matchAll(/<(style|template|script) id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g))els[m[2]]={...element(),outerHTML:m[0],textContent:m[3],innerHTML:m[3]};
 const sandbox={console,URL,document:{getElementById:id=>els[id]??(els[id]=element()),addEventListener(){}},window:{scrollTo(){},addEventListener(){}},location:{protocol:'file:',hostname:''},setInterval(){},setTimeout(){},clearTimeout(){},localStorage:{getItem(k){storageCalls.push(['get',k]);return null},setItem(k){storageCalls.push(['set',k])},removeItem(k){storageCalls.push(['remove',k])}},fetch(...a){networkCalls.push('fetch');throw Error('network forbidden in fixture')},XMLHttpRequest(){networkCalls.push('xhr');throw Error('network forbidden in fixture')},WebSocket(){networkCalls.push('ws');throw Error('network forbidden in fixture')},navigator:{sendBeacon(){networkCalls.push('beacon');throw Error('network forbidden in fixture')}}};
 const ctx=vm.createContext(sandbox),run=s=>vm.runInContext(s,ctx);
 run(els.lessons.textContent);run(els.logic.textContent);
 const json=s=>JSON.parse(run('JSON.stringify('+s+')'));
 return {run,json,els,storageCalls,networkCalls};
}
const {run,json,els,storageCalls,networkCalls}=boot(html);
assert.ok(els.app.innerHTML.includes('精选学习资源')&&els.app.innerHTML.includes('externalCoursewareOpen()'),'today/plan entry missing');
assert.ok(run('toolboxPage()').includes('externalCoursewareOpen()'),'toolbox entry missing');
assert.equal(run('curriculum.length'),134);assert.equal(run('all.size'),680);
assert.equal(run('onlineEdition'),false);

// Independent expected mapping: topic IDs are taken from the syllabus, not
// computed from the implementation under test. Both tier and source are fixed.
const expected=[
 ['quadratic-phet','phet','core','m10 m09'],['kana-jp','jp','core','j01 j02'],['grammar-jp','jp','core','j06 j07'],['word-jp','jp','core','j03 j05'],
 ['force-phet','phet','core','p04 p05'],['molarity-phet','phet','core','c03'],['atom-phet','phet','core','c08'],['cell-nhgri','nhgri','core','b02'],['membrane-nhgri','nhgri','core','b02 b03'],
 ['te-jp','jp','later','j10'],['anki-jp','jp','later','j06 j07 j10'],['projectile-phet','phet','later','p07'],['circuit-phet','phet','later','p16'],['acid-phet','phet','later','c13'],
 ['math-reference','math','teacher','m07 m09 m11 m15'],['tong-acceleration','tong','pending','p05 p06'],['tong-transport','tong','pending','b03'],['tong-enzyme','tong','pending','b04'],['tong-mitosis','tong','pending','b07'],['tong-projectile','tong','pending','p07'],['tong-emf','tong','pending','p17'],['tong-conductivity','tong','pending','c04'],['tong-flame','tong','pending','c06 c08'],['tong-organic','tong','pending','c15 c09'],['tong-rate','tong','pending','c12']
].map(([id,source,tier,nodes])=>({id,source,tier,nodes:nodes.split(' ')}));
const rows=json('externalCoursewareCatalog'),sources=json('externalCoursewareSources'),topics=json('curriculum.map(({id,s,title})=>({id,s,title}))');
const byNode=new Map(topics.map(t=>[t.id,t]));
assert.equal(rows.length,25);assert.deepEqual(rows.map(({id,source,tier,nodes})=>({id,source,tier,nodes})),expected);
assert.equal(new Set(rows.map(r=>r.id)).size,25);assert.equal(new Set(rows.map(r=>r.url)).size,25);
assert.equal(new Set(rows.flatMap(r=>r.nodes)).size,30);
assert.equal(run('Object.isFrozen(externalCoursewareCatalog)&&externalCoursewareCatalog.every(r=>Object.isFrozen(r)&&Object.isFrozen(r.nodes))'),true);
const hostFor={phet:'phet.colorado.edu',jp:'jpnotes.dev',nhgri:'www.genome.gov',math:'github.com',tong:'lab.tongjiang.app'};
for(const r of rows){
 assert.ok(Object.hasOwn(sources,r.source));assert.ok(/^[a-z][a-z0-9-]+$/.test(r.id));
 assert.ok(r.nodes.length&&new Set(r.nodes).size===r.nodes.length);
 for(const n of r.nodes)assert.ok(byNode.has(n),`orphan node ${n}`);
 assert.equal(new Set(r.nodes.map(n=>byNode.get(n).s)).size,1,`${r.id} mixed subjects`);
 assert.ok(Number.isInteger(r.minutes)&&r.minutes>=5&&r.minutes<=20,r.id+' unreasonable task length');
 for(const field of ['title','task','check','answer'])assert.ok(typeof r[field]==='string'&&r[field].trim().length>0,r.id+' '+field);
 assert.equal(new URL(r.url).hostname,hostFor[r.source],r.id+' source domain mismatch');
 assert.equal(run('externalCoursewareSafeUrl('+JSON.stringify(r.url)+')'),r.url);
 assert.equal(r.source==='tong',r.tier==='pending','unverified Tongjiang promoted to checked tier');
 for(const f of ['name','license','evidence','offline','limits'])assert.ok(typeof sources[r.source][f]==='string'&&sources[r.source][f].trim());
}
for(const s of Object.values(sources))assert.ok(run('externalCoursewareSafeUrl('+JSON.stringify(s.evidence)+')'));
assert.match(sources.tong.offline,/未审计|不建议/);assert.match(sources.tong.limits,/访问未确认|未确认/);
assert.match(sources.math.license,/另核|待核/);
assert.match(sources.jp.license,/CC BY-NC 4\.0/);
assert.match(sources.jp.offline,/AnkiDroid/);
console.log('PASS: 25 exact resource mappings / 30 valid nodes, 9 core + 5 later + 1 teacher + 10 pending, sources and license/offline descriptions.');

// Exhaustively compare selectors against independently spelled-out mapping.
const subjectSet=['all','m','j','p','c','b','y'],tiers=['all','reviewed','core','later','teacher','pending'];
const nodeSet=['',...topics.map(t=>t.id),'invalid'];let combinations=0;
function selectOracle(s,t,n){return expected.filter(r=>(s==='all'||r.nodes.some(a=>a.startsWith(s)))&&(t==='all'||(t==='reviewed'?r.tier!=='pending':r.tier===t))&&(!n||r.nodes.includes(n))).map(r=>r.id);}
for(const s of subjectSet)for(const t of tiers)for(const n of nodeSet){
 const got=json('externalCoursewareSelect('+[s,t,n].map(JSON.stringify).join(',')+').map(r=>r.id)');
 assert.deepEqual(got,selectOracle(s,t,n),`${s}/${t}/${n}`);combinations++;
}
assert.equal(json('externalCoursewareSelect().map(r=>r.id)').length,15);
assert.deepEqual(json("externalCoursewareSelect('j','pending')"),[]);
console.log(`PASS: ${combinations} subject × tier × node filter combinations against independent mapping.`);

// Actual card rendering should contain only explicit, HTTPS, credential-free
// new-tab links. Never open the external destinations during the test.
const unsafe=['javascript:alert(1)','data:text/html,<script>1</script>','file:///tmp/test','//jpnotes.dev/','http://jpnotes.dev/','https://evil.test/','https://jpnotes.dev.evil.test/','https://jpnotes.dev@evil.test/','https://evil.test@jpnotes.dev/','https://user:secret@jpnotes.dev/','https://jpnotes.dev:8443/','https://jpnotes.dev./','https://www.genome.gov.evil.test/','https://phet.colorado.edu%2eevil.test/','https://github.com:444/','not-a-url','',null,undefined];
for(const value of unsafe){
 const expr=value===undefined?'undefined':JSON.stringify(value);
 assert.equal(run('externalCoursewareSafeUrl('+expr+')'),'',`bad URL accepted: ${value}`);
 assert.equal(run('externalCoursewareLink('+expr+',"test")'),'',`bad link rendered: ${value}`);
}
const escaped=run('externalCoursewareLink("https://jpnotes.dev/?a=1&b=2", "<img src=x onerror=alert(1)>", "x\\\" onmouseover=\\\"evil")');
assert.ok(escaped.includes('&lt;img')&&escaped.includes('&amp;b=2')&&escaped.includes('&quot;')&&!escaped.includes('<img'));
function assertCard(card,r){
 const anchors=[...card.matchAll(/<a\b[^>]*>/g)].map(m=>m[0]);assert.equal(anchors.length,2,r.id+': source and attribution link');
 for(const tag of anchors){
  assert.match(tag,/href="https:\/\//);assert.match(tag,/target="_blank"/);assert.match(tag,/rel="noopener noreferrer"/);assert.match(tag,/referrerpolicy="no-referrer"/);
  assert.ok(!/\b(?:on\w+|ping|download)=/i.test(tag),`unsafe anchor attributes in ${r.id}`);
 }
 assert.ok(card.includes(`href="${r.url}"`));assert.ok(card.includes('关掉外站再回答'));
 assert.ok(/<details><summary>核对答案 \/ 检查要求<\/summary>/.test(card),'answer should be folded by default');
 assert.ok(!/<(?:script|iframe|img|embed|object|form)\b/i.test(card),r.id+' remote execution/media element');
 for(const n of r.nodes)assert.ok(card.includes(`treeJump('${n}')`)&&card.includes(byNode.get(n).title),r.id+' node return link');
 if(r.id==='force-phet'){assert.ok(card.includes("resourceOpen('p04')")&&card.includes("resourceOpen('p05')"),'both local force lessons must be reachable');}
 if(r.id==='membrane-nhgri'){assert.ok(card.includes("bioOpen('b02')")&&card.includes("bioOpen('b03')"),'both local biology lessons must be reachable');}
 if(r.tier==='pending'){assert.ok(card.includes('实时访问未确认')&&card.includes('可能失效'));assert.ok(!card.includes('来源页已核查'));}
 else assert.ok(card.includes('设备运行未实测'));
}
for(const r of rows){const card=run(`externalCoursewareCard(externalCoursewareCatalog.find(r=>r.id===${JSON.stringify(r.id)}))`);assertCard(card,r);}
// Escaped strings remain literal even when a test-only synthetic title/task is malicious.
const injected=run(`externalCoursewareCard({...externalCoursewareCatalog[0],title:'<img src=x onerror=alert(1)>',task:'<script>bad</script>',answer:'<svg onload=run()>'})`);
assert.ok(injected.includes('&lt;img')&&injected.includes('&lt;script')&&injected.includes('&lt;svg'));
assert.ok(!/<(?:img|script|svg)\b/.test(injected));
console.log('PASS: hostile URLs rejected, labels escaped, every card has explicit safe external links, collapsed answers and node return buttons.');

// Filter state, pending-only entry, invalid inputs and no-match guidance.
const before=run('JSON.stringify(data)'),beforeWrites=storageCalls.length;
const listCards=()=>[...els.externalMatches.innerHTML.matchAll(/<article\b/g)].length;
run('externalCoursewareOpen()');assert.equal(els.dlg.open,true);assert.equal(listCards(),15);assert.equal(els.externalTier.value,'reviewed');
assert.ok(els.externalMatches.innerHTML.includes('查看待复核项目'));
run("externalCoursewareChange('p','core')");assert.equal(listCards(),1);
assert.ok(els.externalMatches.innerHTML.includes('力和运动：基础'));
run("externalCoursewareChange('invalid','__proto__')");assert.deepEqual(json('externalCoursewareFilter'),{subject:'p',tier:'core',node:''});assert.equal(listCards(),1);
run("externalCoursewareChange('y','pending')");assert.equal(listCards(),0);assert.ok(els.externalMatches.innerHTML.includes('此筛选下没有合适'));
run("externalCoursewareOpen('b07')");assert.equal(listCards(),1);assert.ok(['all','pending'].includes(els.externalTier.value));
assert.ok(els.externalMatches.innerHTML.includes('有丝分裂')&&els.externalMatches.innerHTML.includes('知识点：')&&els.externalMatches.innerHTML.includes('待复核'));
run('externalCoursewareClearNode()');assert.equal(json('externalCoursewareFilter').node,'');assert.ok(!els.externalMatches.innerHTML.includes('知识点：'));
run("externalCoursewareOpen('p05')");assert.equal(listCards(),1);assert.equal(els.externalTier.value,'reviewed');
run("externalCoursewareChange(null,'pending')");assert.equal(listCards(),1);assert.ok(els.externalMatches.innerHTML.includes('探究加速度与力、质量'));
run("externalCoursewareOpen('not-a-node')");assert.equal(listCards(),15);assert.equal(json('externalCoursewareFilter').node,'');
run('closeDlg()');assert.equal(els.dlg.open,false);
assert.equal(run('JSON.stringify(data)'),before,'catalog browsing changed learning data');
assert.equal(storageCalls.length,beforeWrites,'catalog browsing wrote storage');assert.deepEqual(networkCalls,[]);
console.log('PASS: opening, filtering, pending-only fallback, clearing, empty state and close leave learning state and local storage unchanged.');

// Check existing resource extras are preserved, and entry points reachable
// on the corresponding actual short lessons/node dialogs. Audit omissions
// separately so remaining regression checks still execute if a UI hole exists.
assert.ok(run("resourceLessonExtras('p04')").includes('物理实验导学'));
assert.ok(run("resourceLessonExtras('b02')").includes('生物图解课堂'));
assert.ok(run("resourceLessonExtras('b03')").includes('离线可看'));
assert.equal(run("resourceLessonExtras('y01')"),'');
const missing=[],noGuide=[];let related=0;
for(const n of topics.map(t=>t.id)){
 const relevant=expected.some(r=>r.nodes.includes(n));
 const inExtras=run(`resourceLessonExtras(${JSON.stringify(n)})`);
 assert.equal(inExtras.includes('externalCoursewareOpen('),relevant,n+' extras should contain exactly relevant resource links');
 if(!relevant)continue;related++;
 if(expected.filter(r=>r.nodes.includes(n)).every(r=>r.tier==='teacher'))assert.ok(inExtras.includes('仅备课'),n+' teacher-only resource must not be treated as mandatory study');
 run(`nodeDialog(${JSON.stringify(n)})`);
 let linked=els.dlg.innerHTML.includes(`externalCoursewareOpen('${n}')`);
 const guided=run(`guideMap.has(${JSON.stringify(n)})`);
 if(!guided){noGuide.push(n);assert.ok(linked,n+' no-guide node must have a direct external resource entry');}
 if(!linked&&guided){
  assert.ok(els.dlg.innerHTML.includes('openLesson('),n+' cannot reach existing short lesson');run(`openLesson(${JSON.stringify(n)})`);
  linked=els.dlg.innerHTML.includes(`externalCoursewareOpen('${n}')`);
 }
 if(!linked)missing.push(n);
}
assert.equal(run('JSON.stringify(data)'),before,'node/lesson traversal changed study records');assert.equal(storageCalls.length,beforeWrites);assert.deepEqual(networkCalls,[]);
assert.equal(related,30);assert.deepEqual(noGuide.slice().sort(),['p07','c13','p06','b07','p17','c06','c15','c09','c12'].sort());
console.log(`PASS: ${related} related node mappings including all 9 previously unreachable (no guide) nodes, and existing PhET/biology extras.`);

// Exercise the actual offline export, no on-disk writing: replace existing
// download function only in the fixture and reload generated synthetic HTML.
run("data.notes[today()+'m']={mins:'8',work:'synthetic V19 audit',next:'no real record'}");
const saved=run('JSON.stringify(data)');
const exported=run("let captured='';download=(name,body)=>{captured=body};offline(null);captured");
assert.ok(exported.includes(read('externalCourseware.js'))&&exported.includes(read('externalCourseware.css')));
const offline=boot(exported),o=offline.run;
assert.equal(o('JSON.stringify(data)'),saved,'synthetic saved record changed by offline re-load');
const offlineWrites=offline.storageCalls.length;
o("externalCoursewareOpen('c04')");assert.ok(offline.els.externalMatches.innerHTML.includes('导电性'));
o("externalCoursewareChange('c','pending')");assert.ok(offline.els.externalMatches.innerHTML.includes('可能失效'));
o("externalCoursewareOpen('b02')");assert.ok(offline.els.externalMatches.innerHTML.includes('月白细胞结构图解'));
assert.equal(o('onlineEdition'),false);assert.equal(o('JSON.stringify(data)'),saved);assert.equal(offline.storageCalls.length,offlineWrites);assert.deepEqual(offline.networkCalls,[]);
console.log('PASS: actual offline export/reload preserves synthetic study records, directory and local image fallback, no automatic network.');

// V19 must not alter question bank, storage/auth, backend, isolated courseware
// or existing core study logic. Only known resource/entry/build modules may vary.
for(const f of ['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js','v16japanese.js','worker/progress.mjs','cloud.js','study.js','practice.js','journey.js','coverage.js','planner.js','drizzle/0000_study_summary.sql','courseware/player.js','courseware/models.js','courseware/player.css']){
 assert.deepEqual(v21Edited.has(f)?v20Bytes(f):fs.readFileSync(new URL(f,import.meta.url)),original(f),f+' changed unexpectedly from V18');
}
const presentationHook=" ${!guideMap.has(id)&&typeof externalCoursewareRelated==='function'?externalCoursewareRelated(id):''}\n";
const track=read('track.js');assert.equal(track.split(presentationHook).length,2,'track.js must contain exactly one read-only presentation hook');
assert.deepEqual(Buffer.from(track.replace(presentationHook,'')),original('track.js'),'track.js changes beyond presentation hook');
console.log('PASS: protected V18 question bank, auth/storage/migrations, core study and courseware sources unchanged; track.js differs by one read-only node presentation hook only.');
assert.deepEqual(missing,[],'Related resources lack a reachable node/short-lesson entry');
console.log('PASS: every related node has reachable direct or short-lesson resource entry.');
