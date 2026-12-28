/* V10 mechanics regression and strict V9 preservation. No real user data. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js'];
const load=f=>fs.readFileSync(f,'utf8');
const serialize='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const prior=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','4a545d7b4ab989fd0427a677a32c968ca800301c:'+f],{encoding:'utf8'})).join('\n')+serialize));
const next=JSON.parse(vm.runInNewContext(bank.concat('v10physics.js').map(load).join('\n')+serialize));
assert.equal(prior.base.length,98);assert.equal(next.base.length,104);
assert.deepEqual(next.base.slice(0,98),prior.base);assert.deepEqual(next.mapping.slice(0,490),prior.mapping);
assert.deepEqual(next.twists,prior.twists);
assert.deepEqual(next.curriculum.map(n=>({...n,match:n.match.filter(k=>!/^p(?:9|1[0-4])\./.test(k))})),prior.curriculum);
assert.deepEqual(next.base.slice(-6).map(p=>p.id),['p9','p10','p11','p12','p13','p14']);
const stems=new Set(prior.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
const expected={
 p9:['45 分钟','-6','−4 m、10 m','列车尺寸对所研究的城际运动问题影响可忽略时','位移的坐标分量符号'],
 p10:['向东','8','4','+5 m、13 m','位移大小 0 m，路程 12 m'],
 p11:['+2/3 m/s、2 m/s','2','减小','-7','加速度为零'],
 p12:['-1','3','-2','减小','速度为零、加速度为正'],
 p13:['5','-12','0 m、9 m','24','速度为负且恒定'],
 p14:['10','-2','−8 m、10 m','0','先沿正方向运动，再沿负方向运动']
};
for(const p of next.base.slice(-6))for(const [i,q] of p.items.entries()){
 assert(!stems.has(q.q+' '+q.f));stems.add(q.q+' '+q.f);
 if(q.opts.length){assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]))}
 else assert(Number.isFinite(Number(q.ans[0])));
 assert.equal(q.ans[0],expected[p.id][i],p.id+'.'+(i+1));assert(q.why&&q.hint);
 assert.equal(new Map(next.mapping).get(p.id+'.'+(i+1)),['p01','p02','p03'][Math.floor(next.base.slice(-6).indexOf(p)/2)]);
}
const src=load('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v10physics.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const els=new Map(), storage=new Map();
const document={getElementById(id){
 if(id==='microTyped')return null;
 if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',value:'',options:[{},{}],close(){},focus(){},setAttribute(){}});
 return els.get(id)},querySelectorAll(){return []}};
const oldQuestions=prior.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(load).join('\n')+'\n'+core+`
 index();sync();
 const approx=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
 assert.equal(all.size,520);assert.equal(topicById.get('p01').match.length,19);assert.equal(topicById.get('p02').match.length,14);assert.equal(topicById.get('p03').match.length,17);
 for(const [node,a,b] of [['p01','p9','p10'],['p02','p11','p12'],['p03','p13','p14']]){
  const groups=microWholePacks(node).map(p=>p.id);
  assert(groups.includes(a)&&groups.includes(b));
  assert.equal(chooseMicro('p',5,node,a).length,5);
  assert(chooseMicro('p',5,node,a).every(k=>k.startsWith(a+'.')));
  assert(chooseMicro('p',5,node,b).every(k=>k.startsWith(b+'.')));
 }
 const old=init();old.active='p3';old.log=oldQuestions.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));
 old.notes[seedDay+'p']={mins:'16',work:'PRIVATE_OLD',next:'NEXT_OLD'};
 data=verified(JSON.parse(JSON.stringify(old)));index();sync();assert.equal(data.log.length,490);assert.equal(priorList.size,490);
 assert(chooseMicro('p',5,'p01').every(k=>/^p(9|10)\\./.test(k)));assert(!JSON.stringify(snapshot()).includes('PRIVATE_OLD'));
 data=init();index();sync();const before=JSON.stringify(data),publicBefore=JSON.stringify(snapshot()),invalid=/NaN|undefined|Infinity/;
 let paths=0,vels=0,motions=0;
 for(let d1=0;d1<=8;d1++)for(let d2=0;d2<=8;d2++)for(const dir1 of [-1,1])for(const dir2 of [-1,1])for(const positive of [-1,1]){
  const s={d1,d2,dir1,dir2,positive,t:4},z=physPath(s),flip=physPath({...s,positive:-positive});
  approx(z.dx,positive*(d1*dir1+d2*dir2));approx(z.path,d1+d2);assert(z.path>=Math.abs(z.dx));
  approx(flip.dx,-z.dx);approx(flip.path,z.path);approx(z.avg,z.dx/4);approx(z.speed,z.path/4);
  assert(!invalid.test(physRead(0,s).plot));paths++;
 }
 for(let v0=-8;v0<=8;v0++)for(let v1=-8;v1<=8;v1++)for(let t=1;t<=8;t++){
  const s={v0,v1,t},z=physVelocity(s);approx(z.a,(v1-v0)/t);
  assert.equal(z.cross,v0*v1<0);if(z.cross){approx(v0+z.a*z.zero,0);assert(z.zero>0&&z.zero<t)}
  assert(!invalid.test(physRead(1,s).plot));vels++;
 }
 for(let v0=-8;v0<=8;v0++)for(let a=-4;a<=4;a++)for(let t=1;t<=8;t++)for(const brake of [0,1]){
  const s={v0,a,t,brake,graph:0},z=physMotion(s),shouldStop=brake&&v0*a<0&&-v0/a<t;
  const actualT=shouldStop?-v0/a:t,legacy=motionValues(v0,a,actualT);
  approx(z.dx,legacy.x);approx(z.end,shouldStop?0:legacy.end);approx(z.path,legacy.path);
  approx(z.dx,z.xAt(t));approx(z.path,z.plus-z.minus);assert(z.plus>=-1e-9&&z.minus<=1e-9);assert(z.path+1e-9>=Math.abs(z.dx));
  assert(!invalid.test(physRead(2,s).plot));assert(!invalid.test(physRead(2,{...s,graph:1}).plot));motions++;
 }
 const turn=physMotion({v0:4,a:-2,t:4,brake:0});approx(turn.dx,0);approx(turn.path,8);approx(turn.minus,-4);assert(turn.turned);
 const stop=physMotion({v0:4,a:-2,t:4,brake:1});approx(stop.dx,4);approx(stop.path,4);approx(stop.end,0);assert(!stop.turned);approx(stop.xAt(3),stop.xAt(4));
 const west=physMotion({v0:-6,a:2,t:5,brake:1});approx(west.dx,-9);approx(west.path,9);approx(west.end,0);
 assert(planPage().includes('物理互动课堂'));assert(toolboxPage().includes('物理互动课堂'));
 for(let u=0;u<3;u++){
  physOpen(u);assert.equal(view,'physics10');const html=physPage();assert(html.includes(physNames[u])&&html.includes('专项微测'));assert(!invalid.test(html));
  physChoose(physChecks[u][2]);assert($('physQuiz').innerHTML.includes('正确！'));physReset();
 }
 physOpen(2);physPreset(2);assert.equal(physState.brake,1);physChange('a',2);assert.equal(physState.brake,0);physChange('graph',1);assert($('physFormula').textContent.includes('x–t'));
 assert.equal(JSON.stringify(data),before);assert.equal(JSON.stringify(snapshot()),publicBefore);assert.equal(data.log.length,0);
 // A fixed independent P02 group, answers hidden before submitting.
 nodeMicro('p02');$('microSubject').value='p';$('microCount').value='5';$('microLimit').value='10';$('microPack').value='p11';startMicro();
 assert.equal(data.micro.ids.length,5);assert(data.micro.ids.every(k=>k.startsWith('p11.')));
 assert(!microPage().includes(all.get(data.micro.ids[0]).why));assert.equal(data.log.length,0);
 console.log('PASS: V9 490-question history and mappings intact, 30 new answer-checked questions; '+paths+' paths, '+vels+' velocity configurations, '+motions+' motion models including x–t / v–t; no simulated mastery; fixed new-group microtest.');
`,{assert,console,document,oldQuestions,structuredClone,window:{scrollTo(){}},localStorage:{setItem(k,v){storage.set(k,v)}},setTimeout(){},clearTimeout(){}})
