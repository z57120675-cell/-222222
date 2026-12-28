const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const read=f=>fs.readFileSync(f,'utf8');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js'];
const serial='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const before=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','111ee59d8cd3f042eb01efbd7518fbb027793735:'+f],{encoding:'utf8'})).join('\n')+serial));
const after=JSON.parse(vm.runInNewContext(bank.concat('v15review.js').map(read).join('\n')+serial));
const expected={m53:['不能，通常需x>0','8','18','16','10/3'],m54:['2和3','至少一个零点位于(−1,3)','仅凭条件无法确定','(2,4)','6'],c11:['BaSO₄（沉淀）','CH₃COOH+OH⁻→CH₃COO⁻+H₂O','CO₃²⁻+2H⁺→CO₂↑+H₂O','Na⁺、NO₃⁻','0.1'],c12:['4','Mg失去电子被氧化','Fe','0.6','NaOH+HCl→NaCl+H₂O']};
const nodes={m53:'m05',m54:'m15',c11:'c04',c12:'c05'};
assert.equal(before.base.length,124);assert.equal(after.base.length,128);
assert.deepEqual(after.base.slice(0,124),before.base);assert.deepEqual(after.mapping.slice(0,620),before.mapping);assert.deepEqual(after.twists,before.twists);
assert.deepEqual(after.curriculum.map(n=>({...n,match:n.match.filter(k=>!Object.hasOwn(expected,k.split('.')[0]))})),before.curriculum);
assert.deepEqual(after.base.slice(-4).map(p=>p.id),Object.keys(expected));
const mapping=new Map(after.mapping),seen=new Set(before.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
for(const p of after.base.slice(-4))for(const [j,q] of p.items.entries()){
 const id=p.id+'.'+(j+1);assert(!seen.has(q.q+' '+q.f),id);seen.add(q.q+' '+q.f);
 assert.equal(q.ans[0],expected[p.id][j],id);assert.equal(mapping.get(id),nodes[p.id]);assert(q.why&&q.hint);
 if(q.opts.length){assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]))}else assert(Number.isFinite(Number(q.ans[0])));
}
const src=read('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v15review.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const oldAnswers=before.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(read).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,640);assert.equal(curriculum.length,134);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));assert.equal(data.log.length,620);index();sync();assert.equal(priorList.size,620);assert.equal(cleanQuestionSet().size,20);
 for(const [pack,node] of Object.entries(newNodes)){
  const ids=chooseMicro(node[0],5,node,pack);
  assert(ids.length===5&&ids.every(k=>k.startsWith(pack+'.')));
  assert(gradeMicro({ids,answers:ids.map(k=>all.get(k).ans[0])}).every(e=>e.ok&&e.kind==='first'));
  const row=coverageRows().find(r=>r.n.id===node);assert.equal(row.builtWhole,2);
 }
 assert.equal(coverageSummary(coverageRows()).paired,37);
 console.log('PASS: 620 previous records, 20 new answers/mappings, 4 exact fresh sets, 37 paired nodes')
`,{assert,console,oldAnswers,newNodes:nodes,structuredClone,window:{scrollTo(){}},setTimeout(){},clearTimeout(){}});
