/* V9 regression: preserve V8 data exactly, verify interval arithmetic, trig and graphs,
   and prove interactive changes do not count as assessed learning. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js'];
const load=f=>fs.readFileSync(f,'utf8');
const serialize='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const prior=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','957acf0757950b263151aab989bdd367a823ecbc:'+f],{encoding:'utf8'})).join('\n')+serialize));
const next=JSON.parse(vm.runInNewContext(bank.concat('v9math.js').map(load).join('\n')+serialize));
assert.equal(prior.base.length,96);assert.equal(next.base.length,98);
assert.deepEqual(next.base.slice(0,96),prior.base);assert.deepEqual(next.mapping.slice(0,480),prior.mapping);
assert.deepEqual(next.twists,prior.twists);
assert.deepEqual(next.curriculum.map(n=>({...n,match:n.match.filter(k=>!/^m4[23]\./.test(k))})),prior.curriculum);
assert.deepEqual(next.base.slice(-2).map(p=>p.id),['m42','m43']);
const stems=new Set(prior.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
for(const p of next.base.slice(-2))for(const [i,q] of p.items.entries()){
 assert(!stems.has(q.q+' '+q.f));stems.add(q.q+' '+q.f);
 assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]));assert(q.why&&q.hint);
 assert.equal(new Map(next.mapping).get(p.id+'.'+(i+1)),'m16');
}
const src=load('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v9math.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const els=new Map();
const document={getElementById(id){if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',value:'',close(){},focus(){},setAttribute(){}});return els.get(id)},querySelectorAll(){return []}};
const storage=new Map();
vm.runInNewContext(files.map(load).join('\n')+'\n'+core+`
 index();sync();
 assert.equal(all.size,490);assert.equal(topicById.get('m16').match.length,15);
 assert.deepEqual(microWholePacks('m16').map(p=>p.id),['m13','m42','m43']);
 const before=JSON.stringify(data),publicBefore=JSON.stringify(snapshot());
 let count=0;
 // All finite endpoint configurations on a small lattice; sample endpoints AND interior points.
 for(let al=-3;al<3;al++)for(let ar=al+1;ar<=3;ar++)for(let bl=-3;bl<3;bl++)for(let br=bl+1;br<=3;br++)
 for(let bits=0;bits<16;bits++)for(let op=0;op<3;op++){
  const s={al,ar,bl,br,ac:bits&1,ad:bits&2,bc:bits&4,bd:bits&8,op},z=xSets(s);
  for(let p=-4;p<=4;p+=.5){
   const A=(al<p||al===p&&!!s.ac)&&(p<ar||ar===p&&!!s.ad),B=(bl<p||bl===p&&!!s.bc)&&(p<br||br===p&&!!s.bd);
   assert.equal(z.C.some(q=>xContains(q,p)),[A&&B,A||B,!A][op]);
  }
  count++;
 }
 assert.equal(xSetText(xSets({al:-3,ar:1,bl:1,br:4,ac:1,ad:0,bc:0,bd:1,op:1}).C),'[−3, 1) ∪ (1, 4]');
 assert.equal(xSetText(xSets({al:-3,ar:1,bl:1,br:4,ac:1,ad:1,bc:1,bd:1,op:0}).C),'{1}');
 const invalid=/NaN|undefined|Infinity/;
 for(let r=-4;r<=3;r++)for(let s=r+1;s<=4;s++)for(const a of [-1,1])for(const mode of [0,1,2])for(let op=0;op<4;op++){
  const q={r,s,a,mode,op},z=xQuad(q);
  for(let p=-6;p<=6;p+=.25){const y=a*(mode===0?(p-r)**2+1:mode===1?(p-r)**2:(p-r)*(p-s));assert.equal(z.result.some(q=>xContains(q,p)),[y>0,y>=0,y<0,y<=0][op])}
  assert(!invalid.test(xLabRead(1,q).plot));
 }
 assert.equal(xSetText(xQuad({r:2,s:3,a:1,mode:1,op:3}).result),'{2}');
 assert.equal(xSetText(xQuad({r:2,s:3,a:1,mode:0,op:2}).result),'∅');
 assert.equal(xSetText(xQuad({r:2,s:3,a:1,mode:0,op:0}).result),'(−∞, +∞)');
 for(const base of [2,3,.5,1/3])for(let t=-2;t<=2;t++){const z=xPower(base,t);assert(Math.abs(Math.log(z.val)/Math.log(base)-t)<1e-10);assert(!invalid.test(xLabRead(2,{base,t}).plot))}
 for(let angle=-360;angle<=360;angle+=15){const z=xTrig(angle);assert(Math.abs(z.dx**2+z.dy**2-1)<1e-12);assert(!invalid.test(xLabRead(3,{angle}).plot))}
 assert.equal(xTrig(-150).sin,'−1/2');assert.equal(xTrig(-150).cos,'−√3/2');assert.equal(xTrig(90).cos,'0');assert.equal(xRadians(-270),'−3π/2');
 for(let u=0;u<4;u++){xLabOpen(u);assert(view==='classroom9');const html=xLabPage();assert(html.includes(xLabNames[u]));assert(!invalid.test(html));assert(html.includes('专项微测'));xLabChoose(+xLabChecks[u][2]);assert($('xLabQuiz').innerHTML.includes('正确！'));xLabReset()}
 assert.equal(JSON.stringify(data),before);assert.equal(JSON.stringify(snapshot()),publicBefore);assert.equal(data.log.length,0);
 assert.equal(verified(JSON.parse(before)).log.length,0);
 console.log('PASS: 480 V8 questions unchanged, two new m16 sets; '+count+' set combinations, quadratic signs including degenerate cases, inverse coords, trig, renders, no progress mutation.');
`,{assert,console,document,structuredClone,window:{scrollTo(){}},localStorage:{setItem(k,v){storage.set(k,v)}},setTimeout(){},clearTimeout(){}})
