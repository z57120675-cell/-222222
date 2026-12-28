/* V16 external contribution: independent check of selected grammar forms, exact answers and old storage. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const read=f=>fs.readFileSync(f,'utf8');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js'];
const serial='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const before=JSON.parse(vm.runInNewContext(bank.map(f=>execFileSync('git',['show','7c20486feb9c1810bcd7d3eda1aa61d4b0583738:'+f],{encoding:'utf8'})).join('\n')+serial));
const after=JSON.parse(vm.runInNewContext(bank.concat('v16japanese.js').map(read).join('\n')+serial));
const answers={
 j29:[['な形容词／静かではない'],['なかった'],['親切な先生'],['便利ではなかった','便利じゃなかった','べんりではなかった','べんりじゃなかった'],['大きかった／大きい犬']],
 j30:[['な形容词／きれいではない'],['なかった'],['有名な人'],['静かではなかった','静かじゃなかった','しずかではなかった','しずかじゃなかった'],['寒かった／寒い朝']],
 j31:[['一类动词（五段活用）'],['して'],['見た'],['買わない','かわない'],['食べます']],
 j32:[['一类动词（五段活用）'],['んで'],['来ます'],['会わない','あわない'],['待った']]
};
const nodes={j29:'j09',j30:'j09',j31:'j10',j32:'j10'};
const positions=[0,0,0,0],mapping=new Map(after.mapping),seen=new Set(before.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f)));
assert.equal(before.base.length,128);assert.equal(after.base.length,132);
assert.deepEqual(after.base.slice(0,128),before.base);assert.deepEqual(after.mapping.slice(0,640),before.mapping);assert.deepEqual(after.twists,before.twists);
assert.deepEqual(after.curriculum.map(n=>({...n,match:n.match.filter(k=>!Object.hasOwn(answers,k.split('.')[0]))})),before.curriculum);
for(const p of after.base.slice(-4))for(const [i,q] of p.items.entries()){
 const k=p.id+'.'+(i+1);
 assert(!seen.has(q.q+' '+q.f),k);seen.add(q.q+' '+q.f);
 assert.deepEqual(q.ans,answers[p.id][i],k);assert.equal(mapping.get(k),nodes[p.id]);assert(q.why&&q.hint);
 if(q.opts.length){assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]));positions[q.opts.indexOf(q.ans[0])]++}
 else if(i===1){assert(q.kanaOnly&&!q.kanaKanji);assert(q.ans.every(a=>/^[\p{Script=Hiragana}ー]+$/u.test(a)))}
 else assert(q.kanaKanji&&!q.kanaOnly);
}
assert.deepEqual(positions,[3,3,3,3]);
assert.deepEqual(after.base.slice(-4).map(p=>p.id),Object.keys(answers));
const src=read('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v16japanese.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const oldAnswers=before.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(read).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,660);assert.equal(curriculum.length,134);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));assert.equal(data.log.length,640);index();sync();assert.equal(priorList.size,640);assert.equal(cleanQuestionSet().size,20);
 for(const [p,node] of Object.entries(nodes)){
   const ids=chooseMicro('j',5,node,p);assert(ids.length===5&&ids.every(k=>k.startsWith(p+'.')));
   const t={ids,answers:ids.map(k=>all.get(k).ans[0])};assert(gradeMicro(t).every(e=>e.ok&&e.kind==='first'));
   for(const n of all.get(ids[3]).ans){t.answers[3]=n;assert(gradeMicro(t)[3].ok)}
   t.answers[3]='romaji';assert(!gradeMicro(t)[3].ok);
   t.answers[1]='romaji';assert(!gradeMicro(t)[1].ok);
   assert.equal(coverageRows().find(r=>r.n.id===node).builtWhole,2);
 }
 assert.equal(coverageSummary(coverageRows()).paired,39);
 console.log('PASS: 640 original questions and historical results; 20 teacher-checked new questions, all choices evenly distributed; kana and kanji grading, exact A/B, 39 paired nodes.');
`,{assert,console,oldAnswers,nodes,structuredClone,window:{scrollTo(){}},setTimeout(){},clearTimeout(){}});
assert(src.includes("a.kanaKanji?'输入汉字或假名'"));
assert(read('practice.js').includes("q.kanaKanji?'汉字或假名'"));
