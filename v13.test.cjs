/* V13: immutable historical facts, original question keys, inventory/read-only behaviour. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),read=f=>fs.readFileSync(f,'utf8');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js'];
const serialization='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const before=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','547f40f811538388746e819a4d96714f59f36ac9:'+f],{encoding:'utf8'})).join('\n')+serialization));
const after=JSON.parse(vm.runInNewContext(bank.concat('v13foundations.js').map(read).join('\n')+serialization));
const expected={m44:['x²−8x+16','(3x−5)(3x+5)','3x(2x−3)','(x+5)(x−4)','2x²−5x−12'],m45:['(x+6)²','(2a−b)(2a+b)','5y²(2y+3)','(x−5)(x+3)','(2x+1)(x+3)'],m46:['0.0625','9','27','1/16','y=x^(3/2)'],m47:['0.4','前者大','x≥2','(1,0.8)','10'],m48:['3','6','x<5/2','0<x<9','b/a'],c8:['1.2','0.25','0.9','1.0Nₐ','98'],c9:['0.08','2','0.2','0.4','不能，需相应条件'],c10:['0.2','0.5','4','溶质物质的量不变、浓度减小','72']};
const nodes={m44:'m01',m45:'m01',m46:'m12',m47:'m13',m48:'m14',c8:'c02',c9:'c03',c10:'c03'};
assert.equal(before.base.length,112);assert.equal(after.base.length,120);
assert.deepEqual(after.base.slice(0,112),before.base);assert.deepEqual(after.mapping.slice(0,560),before.mapping);assert.deepEqual(after.twists,before.twists);
assert.deepEqual(after.curriculum.map(n=>({...n,match:n.match.filter(k=>!Object.hasOwn(expected,k.split('.')[0]))})),before.curriculum);
assert.deepEqual(after.base.slice(-8).map(p=>p.id),Object.keys(expected));
const mapping=new Map(after.mapping),seen=new Set(before.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
for(const p of after.base.slice(-8))for(const [j,q] of p.items.entries()){
 assert(!seen.has(q.q+' '+q.f),p.id+'.'+(j+1));seen.add(q.q+' '+q.f);
 assert.equal(q.ans[0],expected[p.id][j],p.id+'.'+(j+1));assert.equal(mapping.get(p.id+'.'+(j+1)),nodes[p.id]);assert(q.why&&q.hint);
 if(q.opts.length){assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]))}else assert(Number.isFinite(Number(q.ans[0])));
}
const src=read('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v13foundations.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const els=new Map(),storage=new Map();
const document={getElementById(id){if(id==='microTyped')return null;if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',value:'',options:[{},{}],dataset:{},style:{},classList:{toggle(){}},close(){this.open=false},showModal(){this.open=true},focus(){},setAttribute(){}});return els.get(id)},querySelectorAll(){return []}};
const oldAnswers=before.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(read).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,600);assert.equal(curriculum.length,134);
 const beforeStats=coverageSummary(coverageRows());
 console.log('覆盖分类：',JSON.stringify(beforeStats));
 console.log('六科：',JSON.stringify(keys.map(s=>[subjects[s],coverageSummary(coverageRows(s))])));
 assert.equal(Object.values(beforeStats).reduce((a,b)=>a+b,0),134);assert.equal(JSON.stringify(beforeStats),JSON.stringify({none:77,few:13,one:12,mixed:1,paired:31}));
 for(const id of ['m01','m12','m13','m14','c02','c03'])assert(coverageRows().find(r=>r.n.id===id).builtWhole>=2,id);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));assert.equal(data.log.length,560);index();sync();assert.equal(priorList.size,560);assert.equal(cleanQuestionSet().size,40);
 assert.equal(coverageRows().reduce((a,r)=>a+r.fresh,0),40);
 data=init();index();sync();
 data.help=['m44.1'];data.redo=['m45.1'];data.log=[{k:'m44.2',kind:'review',d:seedDay,a:'past-private-answer',l:'',ok:true,pass:false,help:false,alt:false}];sync();
 const clean=cleanQuestionSet();
 for(const k of ['m1.1','m1.2','m1.3','m44.1','m44.2','m45.1'])assert(!clean.has(k),k);
 for(let i=0;i<100;i++)assert(chooseMicro('m',5,'m01').every(k=>clean.has(k)));
 assert(!microPackOptions('m01').includes('代数运算与分解 · A 组 · 5/5'));
 const choiceBefore=coverageRows().find(r=>r.n.id==='m01');
 data.micro={ids:['m45.2','m45.3','m45.4','m45.5','m4.1']};
 const reserved=coverageRows().find(r=>r.n.id==='m01');assert.equal(choiceBefore.fresh-reserved.fresh,5);
 data.micro=null;
 const p=structuredClone(by.get('m44'));p.id='u1234567890';p.node='m01';data.extra.push(p);index();sync();
 const custom=coverageRows().find(r=>r.n.id==='m01');assert.equal(custom.extra,5);assert.equal(custom.built,choiceBefore.built);assert.equal(custom.builtWhole,choiceBefore.builtWhole);assert.equal(custom.fresh,choiceBefore.fresh+5);assert.equal(custom.freshWhole,choiceBefore.freshWhole+1);
 const old=JSON.stringify(data),publicState=JSON.stringify(snapshot()),report=coverageReport('c');assert(report.includes('c01'));assert(!report.includes('m01'));assert(!report.includes('past-private-answer'));assert(!report.includes('u1234567890'));assert(!report.includes('c03｜'));assert(report.includes('专项真实任务'));
 coverageOpen('c');assert.equal(view,'coverage');assert($('app').innerHTML.includes('题库覆盖'));assert($('app').innerHTML.includes('气体与溶液'));coverageFilter='paired';coverageQuery='浓度';assert(coverageList().includes('c03')||coverageList().includes('气体与溶液'));assert(!coverageList().includes('物质的量 ·'));coverageFilter='all';coverageQuery='&<script>';assert(coverageList().includes('没有符合条件'));
 coverageBack();assert.equal(view,'path');assert.equal(subject,'c');assert.equal(JSON.stringify(data),old);assert.equal(JSON.stringify(snapshot()),publicState);assert.equal(testWrites(),0);
 data=init();index();sync();for(const [pack,node] of Object.entries(newNodes)){
  const ids=chooseMicro(pack[0],5,node,pack);assert.equal(ids.length,5);assert(ids.every(k=>k.startsWith(pack+'.')));
  const result=gradeMicro({ids,answers:ids.map(k=>all.get(k).ans[0])});assert(result.every(e=>e.ok&&e.kind==='first'&&!e.help));
 }
 console.log('PASS: V12 560 questions/14 variants/mappings preserved, all historical answers loaded, 40 new answers independently checked, coverage structure and reserved/clean/custom distinctions, privacy and read-only navigation, exact groups and grading.')
`,{assert,console,document,testWrites:()=>storage.size,localStorage:{setItem(k,v){storage.set(k,v)}},structuredClone,oldAnswers,newNodes:nodes,window:{scrollTo(){}},setTimeout(){},clearTimeout(){}});
