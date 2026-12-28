/* V14: immutable bank, exact original answers, independently checked models, pinned engine. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const read=f=>fs.readFileSync(f,'utf8');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js'];
const serialization='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const before=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','768a1c9d52bdba69e40ffa5fe56e1f2ff742b825:'+f],{encoding:'utf8'})).join('\n')+serialization));
const after=JSON.parse(vm.runInNewContext(bank.concat('v14geometry.js').map(read).join('\n')+serialization));
const expected={m49:['(5,−2)','(1,1)','(4,−6)','2','-2'],m50:['(−3,7)','(−4,3)','10','(−4,6)','钝角'],m51:['(x−2)²+(y+1)²=9','2','相切','2','x=−2'],m52:['圆心(−1,4)，半径4','2','相离','8','(2,0)']};
const nodes={m49:'m19',m50:'m19',m51:'m27',m52:'m27'};
assert.equal(before.base.length,120);assert.equal(after.base.length,124);
assert.deepEqual(after.base.slice(0,120),before.base);assert.deepEqual(after.mapping.slice(0,600),before.mapping);assert.deepEqual(after.twists,before.twists);
assert.deepEqual(after.curriculum.map(n=>({...n,match:n.match.filter(k=>!Object.hasOwn(expected,k.split('.')[0]))})),before.curriculum);
assert.deepEqual(after.base.slice(-4).map(p=>p.id),Object.keys(expected));
const mapping=new Map(after.mapping),seen=new Set(before.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
for(const p of after.base.slice(-4))for(const [j,q] of p.items.entries()){
 assert(!seen.has(q.q+' '+q.f),p.id+'.'+(j+1));seen.add(q.q+' '+q.f);
 assert.equal(q.ans[0],expected[p.id][j],p.id+'.'+(j+1));assert.equal(mapping.get(p.id+'.'+(j+1)),nodes[p.id]);assert(q.why&&q.hint);
 if(q.opts.length){assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]))}else assert(Number.isFinite(Number(q.ans[0])));
}
const manifest=JSON.parse(read('assets/jsxgraph/manifest.json'));
assert.equal(manifest.version,'1.14.4');assert.equal(manifest.integrity,'sha512-RefWP1eJxgbOdKXCXbEUnwb+t+CX9kzqg6zWblTSVPa9liBSCS805WdfY7XRxv0wnpdMMkJUGkXf/FJHa54Qxw==');
for(const [f,m] of Object.entries(manifest.files)){const b=fs.readFileSync('assets/jsxgraph/'+f);assert.equal(b.length,m.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256)}
assert(read('assets/jsxgraph/LICENSE.MIT').includes('Permission is hereby granted'));
const src=read('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v14geometry.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const els=new Map(),storage=new Map();
const document={getElementById(id){if(id==='microTyped')return null;if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:'',value:'',options:[{},{}],dataset:{},style:{},classList:{toggle(){}},close(){this.open=false},showModal(){this.open=true},focus(){},setAttribute(){}});return els.get(id)},querySelectorAll(){return []}};
const oldAnswers=before.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(read).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,620);assert.equal(curriculum.length,134);
 assert.equal(vectorAssetSRI,knownSRI);assert.equal(vectorAssetHash,knownHash);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));assert.equal(data.log.length,600);index();sync();assert.equal(priorList.size,600);assert.equal(cleanQuestionSet().size,20);
 data=init();index();sync();const saved=JSON.stringify(data),pub=JSON.stringify(snapshot());
 let vc=0,cc=0;
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,String(a)+' != '+String(b));
 for(let ax=-4;ax<=4;ax++)for(let ay=-4;ay<=4;ay++)for(let bx=-4;bx<=4;bx++)for(let by=-4;by<=4;by++){
  const m=vectorMath({ax,ay,bx,by});vc++;near(m.sum[0],ax+bx);near(m.sum[1],ay+by);near(m.dot,(Math.hypot(ax+bx,ay+by)**2-Math.hypot(ax,ay)**2-Math.hypot(bx,by)**2)/2);
  if(Math.hypot(ax,ay)*Math.hypot(bx,by)===0)assert.equal(m.angle,null);
  else {const fromAngles=Math.abs(Math.atan2(ay,ax)-Math.atan2(by,bx));near(m.angle,Math.min(fromAngles,Math.PI*2-fromAngles)*180/Math.PI)}
 }
 for(let px=-5;px<=5;px++)for(let py=-5;py<=5;py++)for(let qx=-5;qx<=5;qx++)for(let qy=-5;qy<=5;qy++)for(let r=1;r<=5;r++){
  const m=circleMath({px,py,qx,qy,r});cc++;if(px===qx&&py===qy){assert.equal(m.valid,false);assert.equal(m.count,null);continue}
  const dx=qx-px,dy=qy-py;
  // independent parameterization, P+t(Q-P), solve quadratic discriminant.
  const a=dx*dx+dy*dy,b=2*(px*dx+py*dy),c=px*px+py*py-r*r,disc=b*b-4*a*c;
  assert.equal(m.count,disc<0?0:disc===0?1:2);assert.equal(m.hits.length,m.count);
  near(m.h[0]*dx+m.h[1]*dy,0);near((m.h[0]-px)*dy-(m.h[1]-py)*dx,0);near(m.d,Math.hypot(...m.h));
  for(const h of m.hits){near(Math.hypot(...h),r);near((h[0]-px)*dy-(h[1]-py)*dx,0)}
 }
 assert.equal(vc,6561);assert.equal(cc,73205);
 vectorOpen('sum');assert($('app').innerHTML.includes('向量加法'));vectorPreset(0);assert(vectorResults().includes('零向量'));vectorChange('ax',999);assert.equal(vecState.ax,4);
 vectorOpen('dot');vectorPreset(2);assert(vectorResults().includes('零向量'));vectorPreset(0);assert(vectorResults().includes('90°'));vectorPreset(1);assert(vectorResults().includes('180°'));
 vectorChoose(1);assert($('vectorQuiz').innerHTML.includes('正确'));
 vectorOpen('circle');for(let j=0;j<3;j++){vectorPreset(j);assert(vectorResults().includes(['2 个交点','1 个交点','0 个交点'][j]))}vectorPreset(3);assert(vectorResults().includes('x − 2 = 0'));vectorPreset(4);assert(vectorResults().includes('直线未定义'));
 assert.equal(JSON.stringify(data),saved);assert.equal(JSON.stringify(snapshot()),pub);assert.equal(testWrites(),0);
 for(const [pack,node] of Object.entries(newNodes)){const ids=chooseMicro('m',5,node,pack);assert(ids.length===5&&ids.every(k=>k.startsWith(pack+'.')));const events=gradeMicro({ids,answers:ids.map(k=>all.get(k).ans[0])});assert(events.every(e=>e.ok&&e.kind==='first'))}
 assert(coverageRows().find(r=>r.n.id==='m19').builtWhole>=2);assert(coverageRows().find(r=>r.n.id==='m27').builtWhole>=2);
 console.log('PASS:',vc,'vector cases,',cc,'line-circle cases, 600 history, 20 new answers, A/B and view state isolation, pinned library')
`,{assert,console,document,testWrites:()=>storage.size,localStorage:{setItem(k,v){storage.set(k,v)}},structuredClone,oldAnswers,newNodes:nodes,knownHash:manifest.files['jsxgraphcore.js'].sha256,knownSRI:'sha256-'+crypto.createHash('sha256').update(fs.readFileSync('assets/jsxgraph/jsxgraphcore.js')).digest('base64'),window:{scrollTo(){}},setTimeout(){},clearTimeout(){}});
(async()=>{
 const site=(await import('./dist/server/index.js')).default,origin='http://127.0.0.1:4173';
 const html=await(await site.fetch(new Request(origin),{})).text();
 assert(html.includes('<script id="vectorAsset" type="application/json">null</script>'));assert(!html.includes(read('assets/jsxgraph/jsxgraphcore.js').slice(0,4096)));assert(html.includes('Permission is hereby granted'));assert(!html.includes('_qa_inner'));
 const rsp=await site.fetch(new Request(origin+'/assets/jsxgraph-1.14.4.js'),{});
 assert.equal(rsp.status,200);assert(rsp.headers.get('content-type').includes('javascript'));assert(rsp.headers.get('cache-control').includes('immutable'));
 const data=Buffer.from(await rsp.arrayBuffer());assert.equal(crypto.createHash('sha256').update(data).digest('hex'),manifest.files['jsxgraphcore.js'].sha256);
 const head=await site.fetch(new Request(origin+'/assets/jsxgraph-1.14.4.js',{method:'HEAD'}),{});assert.equal((await head.arrayBuffer()).byteLength,0);assert.equal((await site.fetch(new Request(origin+'/assets/jsxgraph-1.14.4.js',{method:'POST'}),{})).status,405);
 console.log('PASS: lazy same-origin engine route returns byte-for-byte package; no library core in initial HTML, licence present, no QA wrapper');
})().catch(e=>{console.error(e);process.exitCode=1});
