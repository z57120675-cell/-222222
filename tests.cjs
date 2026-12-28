
const fs=require('node:fs'),assert=require('node:assert/strict');
const vm=require('node:vm')
let src=fs.readFileSync('study.js','utf8');
const core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const questions=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js','v16japanese.js','v20log.js','track.js','guides.js','cloud.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const test=`
index();sync();
assert.equal(all.size,base.length*5);
assert.equal(Object.keys(twists).length,14);
assert.equal(current().k,"m1.4");assert.equal(current().opts[1],current().ans[0]);
assert.equal(left(by.get("m1")).length,2);
assert.equal(today(new Date("2026-12-25T16:00:00Z")),"2026-12-26");
assert.equal(plus(seedDay,11),"2027-01-06");
for(const [k,q] of [...all,...Object.entries(twists)]) {
 assert(q.ans.length&&q.ans.every(Boolean),k);assert(q.topic&&q.q&&q.hint&&q.why,k);
 if(q.opts.length) {assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert(q.opts.includes(q.ans[0]),k)}
 if(q.p&&q.p.sub!=='j'&&!q.opts.length)assert(Number.isFinite(Number(q.ans[0])),k);
}
const bad={d:seedDay,k:"m1.4",l:"A",a:"x ≥ 1",ok:false,alt:false,help:false,pass:false,kind:'first'};
data.log.push(bad);sync();assert.equal(current().k,'m1.5');
assert.equal(reviews['m1.4'].due,'2026-12-27');assert(makeReport(seedDay,true).includes('A · x ≥ 1'));
let good={...bad,l:'D',a:'x < 5',ok:true,alt:true,kind:'review'};
run={pos:0,ids:['m1.4'],kind:'review'};
assert(current().alt);assert.equal(current().opts.indexOf('x < 5'),2);
data.log.push(good);sync();assert.equal(reviews['m1.4'].step,0);
for(let step=1;step<=3;step++){
 let d=reviews['m1.4'].due;data.log.push({...good,d});sync();assert.equal(reviews['m1.4'].step,step);
 assert.equal(reviews['m1.4'].due,['','2026-12-30','2027-01-06',''][step]);
}
assert(!pending().length);
data.log.push({...good,d:"2027-01-07",help:true});sync();assert.equal(reviews['m1.4'].due,'2027-01-08');
data.log.push({...good,k:'m1.5',alt:false,kind:'first',revised:true});sync();assert.equal(reviews['m1.5'].due,'2026-12-27');
assert.equal(left(by.get('m1')).length,0);
assert(!makeReport(seedDay,false).includes('首答答对 5/5'));
assert(makeReport(seedDay,false).includes('撤销后重答'));
assert.equal(norm(' ＫＡＮＯＪＯ '),'kanojo');
let sample='7 的平方是几？|14|21|49|70|C|相乘|7 × 7 = 49。';
assert.throws(()=>parsePack('m','五题',sample));
const extra=parsePack('m','练习',Array(5).fill(sample).join('\\n'));
assert.equal(extra.items[1].ans[0],'49');
data.extra.push(extra);index();data.active=extra.id;sync();
assert.equal(verified(JSON.parse(JSON.stringify(data))).extra.length,1);
assert.throws(()=>verified({v:12}));
assert(esc('<img src=x>').startsWith('&lt;'));
assert.equal(all.size,base.length*5+5);

assert.equal(curriculum.length,134);
assert.equal([...groupByQuestion.keys()].filter(k=>!k.startsWith('u')).length,base.length*5);
assert(curriculum.every(n=>n.target && n.group));assert([...groupByQuestion.keys()].every(k=>all.has(k)));
assert(Object.values(sequence).flat().every(k=>topicById.has(k)));
assert.equal(data.steps.length,0);
assert(verified({v:1,active:'m1',log:[],notes:{},help:[],extra:[]}).steps.length===0);
const trial=(kind,day,score)=>({kind,day,score,total:5,explain:true,id:'p02',note:'LOCAL_NOTE'});
data.steps.push(trial('test',seedDay,4));assert.equal(nodeStatus(topicById.get('p02')),'due');
data.steps.push(trial('review',seedDay,4));assert.notEqual(nodeStatus(topicById.get('p02')),'pass');
data.steps.push(trial('review',plus(seedDay,1),4));assert.equal(nodeStatus(topicById.get('p02')),'pass');
data.notes[seedDay+'p']={mins:'29',work:'PRIVATE_TEXT',next:'LOCAL_PLAN'};
assert.equal(Object.keys(snapshot()).length,15);
assert(!/LOCAL_NOTE|PRIVATE_TEXT|LOCAL_PLAN|练习\\s*7 的平方/.test(JSON.stringify(snapshot())));
assert(!/LOCAL_NOTE|PRIVATE_TEXT|LOCAL_PLAN/.test(archive(true)));
assert(archive(true).includes('M07'));
assert(treePage().includes('函数概念与定义域'));
assert.equal(verified(JSON.parse(JSON.stringify(data))).steps.length,3);
const eCustom={...bad,k:extra.id+'.1',a:'PRIVATE_PROMPT'}; data.log.push(eCustom);
assert(!JSON.stringify(snapshot()).includes('PRIVATE_PROMPT'));data.log.pop();
data=init();run=null;index();sync();
assert.equal(snapshot().latest_answer,'');assert.equal(nodeChoice('m').id,'m07');assert(snapshot().next_step.includes('第 4 题'));
assert(archive().includes('第 4 题'));
assert(archive(true).includes(today()));
console.log('PASS: six subject mappings, prior data compatibility, reports, delayed assessment, cloud privacy');


assert.equal(totalTarget(),300);assert(Object.values(dailyPreset).every(p=>keys.every(k=>p[k]>=0)));
assert(weekRoad.every(w=>w.length===12&&w.slice(0,6).every((id,j)=>topicById.get(id)?.s===keys[j])));
assert(mathUnits.flat().every(id=>topicById.has(id)));assert.equal(mathUnits.length,30);
assert(planPage().includes('六科今日任务'));assert(routePage().includes('24 周'));assert(statsPage().includes('模考成绩'));assert(notebookPage().includes('错题'));assert(toolboxPage().includes('学习工具箱'));
for(let w=0;w<24;w++){roadWeek=w;assert(routePage().includes('第 '+(w+1)+' 周'))}
data.sessions.push({d:seedDay,s:'m',min:25,id:1});assert.equal(minuteEvidence(seedDay,'m').minutes,25);
data.notes[seedDay+'m']={mins:'40',work:'',next:''};assert.equal(minuteEvidence(seedDay,'m').minutes,40);
assert(makeReport(seedDay).includes('40 分钟'));assert(!JSON.stringify(snapshot()).includes('计时过程'));
assert.equal(focusElapsed({goal:25,elapsed:60000,started:1},2000000),1500000);
let ids=chooseMicro('m',10);assert.equal(new Set(ids).size,10);assert(ids.every(k=>!imported.has(k)));
const t={s:'m',ids,answers:ids.map(k=>all.get(k).ans[0]),at:0,start:Date.now(),limit:10};
data.micro=t;assert(!microPage().includes('参考答案'));assert(gradeMicro(t).every(e=>e.ok&&e.kind==='first'));assert(verified(JSON.parse(JSON.stringify(data))).micro.ids.length===10);
t.answers[0]=null;assert(gradeMicro(t)[0].pass&&!gradeMicro(t)[0].ok);data.micro=null;
assert.equal(quadValues(1,3,2,-1,1).min,6);assert.equal(motionValues(4,-2,4).path,8);assert.equal(motionValues(4,-2,4).x,0);
assert.deepEqual([data.plan.target,data.scores.length,data.stars.length],[400,0,0]);
console.log('PASS: 24-week route, 30 modules, planner, micro-tests, dashboards, timer and backward compatible storage');

// V6 regression suite: previously recorded IDs, new study flows and private data.
assert.equal(base.length,136);assert.equal(all.size,680);
assert(guideMap.size>=40);assert([...guideMap.keys()].every(k=>topicById.has(k)));
assert.equal(all.get('j7.1').ans[0],'ぬ');assert(all.get('j7.1').kanaOnly);
assert.equal(groupByQuestion.get('m20.5'),'m09');
assert.equal(groupByQuestion.get('m9.5'),'m09');
assert.equal(groupByQuestion.get('b4.5'),'b04');
assert.equal(libraryMatches('all').length,base.length);
libraryQuery='单调性';assert(libraryMatches('m').some(p=>p.id==='m20'));assert.equal(libraryMatches('j').length,0);libraryQuery='';
let before=structuredClone(data);delete before.microHistory;assert.equal(verified(before).microHistory.length,0);
const priorV5=init();delete priorV5.microHistory;priorV5.log=[{d:seedDay,k:'m1.4',a:'x > 1',l:'B',kind:'first',ok:true,alt:false,help:false,pass:false},{d:seedDay,k:'m1.5',a:'非奇非偶',l:'D',kind:'first',ok:true,alt:false,help:false,pass:false}];
assert.equal(verified(priorV5).log.length,2);
const kanaIds=['j7.1','j7.2','j7.3','j7.4','j7.5'];
const kt={s:'j',ids:kanaIds,answers:['nu','め','ね','れ','わ'],at:0,start:Date.now(),limit:10};
const ke=gradeMicro(kt);assert(!ke[0].ok);assert(ke.slice(1).every(e=>e.ok));
data=init();index();sync();
const now=today(),yday=plus(now,-1);data.steps.push({kind:'learn',day:yday,id:'m07',score:0,total:0,explain:false,note:''},{kind:'test',day:yday,id:'m07',score:5,total:5,explain:true,note:''});sync();
assert(dueTopics('m').some(n=>n.id==='m07'));assert(masteryReviewCard().includes('隔日知识验收'));assert.equal(nodeChoice('m').id,'m07');assert(planPage().includes('隔日验收'));
data.steps.push({kind:'review',day:now,id:'m07',score:4,total:5,explain:true,note:''});assert(!dueTopics('m').some(n=>n.id==='m07'));
const batch='mt'+Date.now(),es=gradeMicro(kt).map(e=>({...e,batch}));data.log.push(...es);data.microHistory.push({id:batch,d:now,s:'j',node:'j01',elapsed:100000,recorded:false});sync();
assert.equal(verified(JSON.parse(JSON.stringify(data))).microHistory.length,1);assert(microHistoryPage().includes('4/5'));
let corrupt=JSON.parse(JSON.stringify(data));corrupt.log.pop();assert.throws(()=>verified(corrupt));
data.notes[now+'j']={mins:'27',work:'PRIVATE_WEEKLY_NOTE',next:'LOCAL_PLAN'};
const week=weeklyEvidence(now);assert.equal(week.by.find(x=>x.s==='j').t,27);assert.equal(week.es.length,5);assert(weeklyText(week).includes('27'));assert(!weeklyText(week).includes('PRIVATE_WEEKLY_NOTE'));assert(weeklyPage().includes('七日'));
assert(!JSON.stringify(snapshot()).includes(batch));assert(!JSON.stringify(snapshot()).includes('PRIVATE_WEEKLY_NOTE'));
console.log('PASS: V6 guide coverage, kana scoring, catalog filters, V5 backup migration, mastery deadlines, micro-result integrity, weekly evidence and private snapshot separation');
data=init();index();sync();const v6Snap=snapshot();
assert(planPage().includes('数学互动课堂'));assert(toolboxPage().includes('数学互动课堂'));
for(const u of [0,1,2]){
 assert(topicById.get(labTopics[u]).match.length>=10);
 for(const c of [0,1,2]){
  lab=labNew(u,c);
  assert(!labCases[u][c][4](lab));
  const viewHTML=labClassPage();assert(!/NaN|undefined|Infinity/.test(viewHTML));assert(viewHTML.includes(labCases[u][c][2]));
  const targets=[[{h:2,k:-1},{a:-1},{a:2,h:-2}],[{l:-2,r:1},{r:2},{r:1}],[{t:2},{f:1,t:1.5},{t:3}]];
  Object.assign(lab,targets[u][c]);assert(labCases[u][c][4](lab));assert(labResult(lab).includes('这一幕已解开'));assert(labValid(labProgress()));
 }
}
assert.equal(labExpr({...labNew(),a:-1,h:-2,k:1}),'−(x + 2)² + 1');
assert.equal(labExpr({...labNew(),a:1,h:0,k:0}),'x²');
let cases=0;
for(let h=-4;h<=4;h++)for(let k=-3;k<=4;k++)for(const a of [-2,-1,-.5,.5,1,2])for(let l=-5;l<=4;l++)for(let r=l+1;r<=5;r++){
 const s={...labNew(1),a,h,k,l,r},z=labInfo(s),plane=labPlane(s,z);
 const ys=Array.from({length:2*(r-l)+1},(_,i)=>a*((l+i/2)-h)**2+k);
 assert.equal(z.lo,Math.min(...ys));assert.equal(z.hi,Math.max(...ys));
 assert.equal(z.sense,ys.every((v,j)=>!j||v>ys[j-1])?'递增':ys.every((v,j)=>!j||v<ys[j-1])?'递减':a>0?'先递减后递增':'先递增后递减');
 assert(plane.Y(z.lo)<=295&&plane.Y(z.hi)>=25);
 assert(Math.abs(plane.xAt(plane.X(h))-h)<1e-7);
 assert(Math.abs(plane.yAt(plane.Y(k))-k)<1e-7);
 cases++
}
assert.deepEqual(labInfo({...labNew(1),l:-2,r:4,h:1}).maxAt,[-2,4]);
for(let f=0;f<5;f++)for(let d=0;d<3;d++)for(let t=0;t<=(d===2?2:3);t+=.5){
 const s={...labNew(2),f,d,t},z=labInfo(s);assert.equal(z.b===null,d===1&&t>2);
 for(const q of [false,1,2]){labCompare=q;const svg=labDrawing(s,z,true);assert(!/NaN|undefined|Infinity/.test(svg));if(q)assert(svg.includes(q===2?'spinLab':'foldLab'))}
}
assert.equal(labInfo({...labNew(2),t:1.5,f:1}).b,-3.375);
assert.equal(labInfo({...labNew(2),t:1,f:2}).a,2);
assert.equal(labInfo({...labNew(2),t:1,f:2}).b,0);
assert(labValid(undefined));assert(!labValid({u:0,c:4}));assert(!labValid({u:1,c:1,done:[1,1],checks:[]}));
data.mathClass={u:1,c:1,done:[0,1,2,3],checks:[0]};assert.equal(verified(JSON.parse(JSON.stringify(data))).mathClass.done.length,4);assert.deepEqual(snapshot(),v6Snap);
console.log("PASS: 9 scenes, "+cases+" quadratic intervals, 5 parity functions, classroom progress and private data.");
console.log('OK: expanded main, 14 parallel, first-answer continuity, time zone, review stages, early practice, rescheduling, report, custom pack, backup validation');
`;
vm.runInNewContext(questions+'\n'+core+'\n'+test,{assert,console,structuredClone})

