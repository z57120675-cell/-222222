/* V11 resource integration: verified links only, no remote code/no mastery;
 * all previous data and source mappings must remain unchanged. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js'];
const load=f=>fs.readFileSync(f,'utf8');
const serialize='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const old=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','2008d0d233727baae7814d394417b382e8a8a84c:'+f],{encoding:'utf8'})).join('\n')+serialize));
const now=JSON.parse(vm.runInNewContext(bank.concat('v11physics.js').map(load).join('\n')+serialize));
assert.equal(old.base.length,104);assert.equal(now.base.length,108);
assert.deepEqual(now.base.slice(0,104),old.base);
assert.deepEqual(now.mapping.slice(0,520),old.mapping);
assert.deepEqual(now.twists,old.twists);
assert.deepEqual(now.curriculum.map(n=>({...n,match:n.match.filter(k=>!/^p1[5-8]\./.test(k))})),old.curriculum);
const stems=new Set(old.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
const answers={p15:['8','向左 6 N','5','4','向右'],p16:['10','为零','人对墙的推力','6','2'],p17:['3','4','减小','600','继续匀速向右'],p18:['-3','变为原来的 3 倍','360','3','向右开始运动']};
assert.deepEqual(now.base.slice(-4).map(p=>p.id),Object.keys(answers));
const mapping=new Map(now.mapping);
for(const p of now.base.slice(-4))for(const [j,q] of p.items.entries()){
 assert(!stems.has(q.q+' '+q.f));stems.add(q.q+' '+q.f);
 assert.equal(q.ans[0],answers[p.id][j],p.id+'.'+(j+1));
 assert.equal(mapping.get(p.id+'.'+(j+1)),['p15','p16'].includes(p.id)?'p04':'p05');
 if(q.opts.length){assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]))}
 else assert(Number.isFinite(Number(q.ans[0])));
}
const src=load('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v11physics.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const els=new Map(),storage=new Map();
const document={getElementById(id){if(id==='microTyped')return null;if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',value:'',options:[{},{}],close(){},showModal(){this.open=true},focus(){},setAttribute(){}});return els.get(id)},querySelectorAll(){return []}};
const oldAnswers=old.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(load).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,540);assert.equal(curriculum.length,134);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));assert.equal(data.log.length,520);index();sync();assert.equal(priorList.size,520);
 data=init();index();sync();
 const priorData=JSON.stringify(data),priorPublic=JSON.stringify(snapshot());
 for(const [id,r] of Object.entries(resourceCatalog)){
  assert(r.title&&r.creator&&r.license&&r.url.startsWith('https://')&&r.evidence.startsWith('https://'));
  assert(r.topics.every(x=>topicById.has(x)));assert(['candidate','link-only','vendored','vendored-library'].includes(r.status));
  if(r.status==='candidate')assert.equal(resourceAnchor(id),'');
  else {assert(resourceAnchor(id).includes('target="_blank"'));assert(resourceAnchor(id).includes('rel="noopener noreferrer"'));assert(resourceAnchor(id).includes('referrerpolicy="no-referrer"'))}
 }
 assert.equal(Object.keys(resourceCatalog).length,10);
 for(const node of ['p04','p05']){
  resourceOpen(node);assert.equal(view,'physicsResource');const h=resourcePage();
  assert(h.includes('PhET'));assert(h.includes('纸笔推演'));assert(h.includes('专项微测'));assert(!h.includes('src="https://')&&!h.includes('<iframe')&&!h.includes('<script'));
  assert(h.includes(resourceCatalog['phet-force'].url));assert.equal(forceLessons[node].steps.length,3);
  assert.equal(topicById.get(node).match.length,15);
  assert.equal(microWholePacks(node).length,3);
  assert(!h.includes(forceLessons[node].quiz[3]));
  resourceChoose((forceLessons[node].quiz[2]+1)%3);assert($('resourceQuiz').innerHTML.includes('再想一想'));assert(!$('resourceQuiz').innerHTML.includes(forceLessons[node].quiz[3]));
  resourceChoose(forceLessons[node].quiz[2]);assert($('resourceQuiz').innerHTML.includes('正确！'));
  assert(resourceLessonExtras(node).includes('PhET'));
 }
 assert(resourceLessonExtras('b02').includes('Unlabeled_Animal_Cell.png'));assert(resourceLessonExtras('b03').includes('Cell_Membrane.png'));
 assert(!resourceLessonExtras('b02').includes('<img'));assert.equal(resourceLessonExtras('m07'),'');
 physOpen(2);assert(physPage().includes('力与平衡'));assert(physPage().includes('牛顿第二定律'));
 assert.equal(JSON.stringify(data),priorData);assert.equal(JSON.stringify(snapshot()),priorPublic);
 nodeMicro('p05');$('microSubject').value='p';$('microCount').value='5';$('microLimit').value='10';$('microPack').value='p17';startMicro();
 assert.equal(data.micro.ids.length,5);assert(data.micro.ids.every(k=>k.startsWith('p17.')));assert(!microPage().includes(all.get(data.micro.ids[0]).why));assert.equal(data.log.length,0);
 console.log('PASS: all 520 V10 questions and 14 review variants retained; 20 original checked answers; 8 original sources + 2 newer public-domain resources, link-only privacy, paper fallback, session-only feedback, A/B exact test, 520-history migration.');
`,{assert,console,document,structuredClone,oldAnswers,window:{scrollTo(){}},localStorage:{setItem(k,v){storage.set(k,v)}},setTimeout(){},clearTimeout(){}})
