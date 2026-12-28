/* V12: source bytes, provenance, question history, no grade mutation, isolated reader. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8'), sha=b=>createHash('sha256').update(b).digest('hex');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js'];
const serialization='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const before=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','19a68a75076b0871f64ffc599393f20d352102a0:'+f],{encoding:'utf8'})).join('\n')+serialization));
const after=JSON.parse(vm.runInNewContext(bank.concat('v12biology.js').map(read).join('\n')+serialization));
assert.equal(before.base.length,108);assert.equal(after.base.length,112);
assert.deepEqual(after.base.slice(0,108),before.base);
assert.deepEqual(after.mapping.slice(0,540),before.mapping);
assert.deepEqual(after.twists,before.twists);
assert.deepEqual(after.curriculum.map(n=>({...n,match:n.match.filter(k=>!/^b(?:8|9|10|11)\./.test(k))})),before.curriculum);
const expected={b8:['核糖体','高尔基体','核糖体','线粒体','具有核糖体和DNA'],b9:['核糖体 RNA 合成及核糖体亚基组装','粗面内质网','溶酶体','第一种可能是植物细胞','线粒体中也有DNA'],b10:['亲水头朝水、疏水尾相对','部分膜蛋白参与物质运输，也有蛋白参与信号识别','自由扩散','主动运输','从细胞内向外'],b11:['膜具有一定流动性','自由扩散、协助扩散','可用载体数量和周转速率有限','依赖 ATP 水解的离子泵','两侧仍有随机跨膜运动，但无净扩散']};
assert.deepEqual(after.base.slice(-4).map(p=>p.id),Object.keys(expected));
const mapping=new Map(after.mapping),seen=new Set(before.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
for(const p of after.base.slice(-4))for(const [j,q] of p.items.entries()){
 assert(!seen.has(q.q+' '+q.f));seen.add(q.q+' '+q.f);
 assert.equal(q.ans[0],expected[p.id][j],p.id+'.'+(j+1));
 assert.equal(mapping.get(p.id+'.'+(j+1)),['b8','b9'].includes(p.id)?'b02':'b03');
 assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]));assert(q.why&&q.hint);
}
const registry=vm.runInNewContext(read('resources.js')+'\nresourceCatalog'), assetData={};
assert.equal(Object.keys(registry).length,10);
for(const [id,r] of Object.entries(registry)){
 if(r.status!=='vendored')continue;
 assert(r.evidence.startsWith('https://www.genome.gov/about-nhgri/'));
 assert(r.sourceFile.startsWith('https://www.genome.gov/sites/'));
 const bytes=fs.readFileSync(r.localFile);assert.equal(bytes.length,r.bytes);assert.equal(sha(bytes),r.sha256);
 assetData[id]='data:image/jpeg;base64,'+bytes.toString('base64')
}
assert.equal(Object.keys(assetData).length,2);
const src=read('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v12biology.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const els=new Map(),storage=new Map();
const document={getElementById(id){if(id==='microTyped')return null;if(!els.has(id))els.set(id,{id,innerHTML:'',textContent:id==='bioAssets'?JSON.stringify(assetData):'',value:'',options:[{},{}],style:{},classList:{toggle(){}},clientWidth:id==='bioPicture'?780:320,clientHeight:id==='bioPicture'?700:400,scrollLeft:0,scrollTop:0,close(){},showModal(){this.open=true},focus(){},setAttribute(){}});return els.get(id)},querySelectorAll(){return []}};
const oldAnswers=before.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(read).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,560);assert.equal(curriculum.length,134);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));assert.equal(data.log.length,540);index();sync();assert.equal(priorList.size,540);
 data=init();index();sync();const beforeReader=JSON.stringify(data),beforePublic=JSON.stringify(snapshot());
 assert(planPage().includes('生物图解课堂'));assert(toolboxPage().includes('生物图解课堂'));
 for(const [id,l] of Object.entries(bioLessons)){
  bioOpen(id);assert.equal(view,'bioResource');const h=bioPage();
  assert(h.includes(bioImage(l.asset)));assert(h.includes('读图任务'));assert(h.includes('专项微测'));assert(h.includes('NHGRI'));assert(!h.includes('src="https://')&&!h.includes('<iframe')&&!h.includes('<script'));
  assert(resourceLessonExtras(id).includes('bioOpen'));assert(l.labels.length>=6);
  const expectedCount=id==='b02'?23:15;assert.equal(topicById.get(id).match.length,expectedCount);
  for(let j=0;j<l.labels.length;j++){
   const a=l.labels[j];assert(a[2]>0&&a[2]<100&&a[3]>0&&a[3]<100);
   bioSelect(j);assert.equal(bioIndex,j);assert($('bioExplain').innerHTML.includes(a[0]));assert.equal($('bioMarker').style.left,a[2]+'%');
  }
  bioSelect(-1);assert.equal(bioIndex,l.labels.length-1);
  bioZoom();assert(bioZoomed);bioZoom();assert(!bioZoomed);assert.equal($('bioViewport').scrollLeft,0);assert.equal($('bioViewport').scrollTop,0);assert.equal($('bioPicker').value,String(l.labels.length-1));assert($('bioNext').disabled);
  assert(!h.includes(l.quiz[3]));bioChoose((l.quiz[2]+1)%l.quiz[1].length);assert($('bioQuiz').innerHTML.includes('再想想'));assert(!$('bioQuiz').innerHTML.includes(l.quiz[3]));
  bioChoose(l.quiz[2]);assert($('bioQuiz').innerHTML.includes(l.quiz[3]));
  assert(microWholePacks(id).some(p=>p.id===(id==='b02'?'b8':'b10')));
 }
 assert.equal(JSON.stringify(data),beforeReader);assert.equal(JSON.stringify(snapshot()),beforePublic);
 assert.equal(testWrites(),0);
 for(const [node,pack] of [['b02','b8'],['b02','b9'],['b03','b10'],['b03','b11']]){
  data.micro=null;nodeMicro(node);$('microSubject').value='b';$('microCount').value='5';$('microLimit').value='10';$('microPack').value=pack;startMicro();
  assert.equal(data.micro.ids.length,5);assert(data.micro.ids.every(k=>k.startsWith(pack+'.')));assert(!microPage().includes(all.get(data.micro.ids[0]).why));assert.equal(data.log.length,0)
 }
 console.log('PASS: V11 540 questions/14 variants/mappings retained, 540 historical results, 20 independently checked new items, exact A/B, source bytes, 15 teaching labels, zoom and feedback, no score or cloud snapshot change');
`,{assert,console,document,testWrites:()=>storage.size,localStorage:{setItem(k,v){storage.set(k,v)}},structuredClone,oldAnswers,window:{scrollTo(){}},setTimeout(){},clearTimeout(){}});
(async()=>{
 const site=(await import('./dist/server/index.js')).default;
 const page=await (await site.fetch(new Request('http://127.0.0.1:4173/'),{})).text();
 const match=page.match(/<script id="bioAssets" type="application\/json">([^]*?)<\/script>/);assert(match);
 assert.deepEqual(JSON.parse(match[1]),assetData);assert(!page.includes('_qa_inner'));
 console.log('PASS: actual built Worker HTML contains exactly the two checksum-verified JPEG payloads, no QA wrapper')
})().catch(e=>{console.error(e);process.exitCode=1})
