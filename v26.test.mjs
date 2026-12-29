import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import worker from './dist/server/index.js';
import sourceWorker from './worker/index.js';
const read=f=>fs.readFileSync(f,'utf8');
const baseline=JSON.parse(fs.readFileSync('v21-public-baseline.json','utf8'));
const unchanged=f=>assert.equal(createHash('sha256').update(fs.readFileSync(f)).digest('hex'),baseline[f],f);
const old=['function-foundations','exponential-logarithm','motion-graphs','japanese-mora','sets-intervals','physics-motion'];
const keys={
 'log-inequality':{2:'x>3',4:'后者',6:'x>8',8:'x<1',9:'[3,5)'},
 'quadratic-zeros':{3:'(−∞,−1)∪(4,+∞)',5:'{3}',6:'R'},
 'complex-basic':{2:'4',4:'3−i',5:'5，3+4i'},
 'trig-circle':{2:'5π/6',4:'sin正、cos负',6:'1/2',7:'−1/2'},
 'trig-graphs':{2:'−4/5',4:'−1',6:'3，π',7:'[2,6]'},
 'vector-triangle':{2:'(−1,4)',4:'垂直',6:'5',7:'4'},
 'probability-entry':{2:'5',4:'1/2',5:'0.65'},
 'sequence-start':{2:'−4',3:'24',5:'40',6:'40'},
 'accel-force':{2:'−4 m/s',4:'9 m',6:'2 m/s²右'},
 'japanese-judgement':{2:'大学生',4:'は',6:'これは ほんです',7:'わたしは せんせいではありません'}
};
const ctx=vm.createContext({window:{}});
vm.runInContext(read('courseware/models.js')+'\n'+read('courseware/player.js'),ctx);
let pageCount=0, questionCount=0;
for (const [id,answers] of Object.entries(keys)){
 const deck=JSON.parse(read('courseware/courseware-'+id+'.json'));
 assert.deepEqual([...ctx.window.YuebaiPlayerValidate(deck)],[],id);
 assert.deepEqual(deck.pages.map(p=>p.id),Array.from({length:deck.pages.length},(_,i)=>i+1));
 assert.ok(deck.pages.at(-1).content.includes('不代表结课'),id);
 const questions=deck.pages.filter(p=>p.type==='question');
 assert.equal(questions.length,Object.keys(answers).length,id);
 for(const p of questions){
  assert.equal(new Set(p.options).size,4,id+'/'+p.id);
  assert.equal(p.options[p.correct],answers[p.id],id+'/'+p.id);
  assert.ok(p.explanation.length>5);
 }
 pageCount+=deck.pages.length;questionCount+=questions.length;
}
assert.equal(pageCount,76);assert.equal(questionCount,37);
for(const stem of old){
 const f='courseware/courseware-'+stem+'.json';
 unchanged(f);
}
for(const f of ['courseware/models.js','courseware/player.js','courseware/player.css','study.js','topics.js','lessons.js','track.js','practice.js','journey.js','cloud.js','planner.js','worker/progress.mjs','drizzle/0000_study_summary.sql','.openai/hosting.json']) unchanged(f);
const req=(p,service=worker)=>service.fetch(new Request('https://example.test'+p),{});
const response=await req('/courseware'), html=await response.text();
assert.equal(response.status,200);
assert.equal(await (await req('/courseware/offline.html')).text(),html);
assert.equal(await (await req('/courseware',sourceWorker)).text(),html);
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const digest=createHash('sha256').update(script).digest('base64');
assert.ok(response.headers.get('content-security-policy').includes('sha256-'+digest));
const bootstrap=script.slice(script.indexOf('const decks='));
assert.ok(bootstrap.startsWith('const decks='));
function open(id,pg){
 let selected;
 class Stub{constructor(_el,options){this.builtIn=options.builtIn;this.data=options.initialData;this.pages=this.data.pages;this.current=0;this.els={pageInput:{value:1}};selected=this;}jump(){this.current=Math.min(this.pages.length,Number(this.els.pageInput.value))-1;}}
 vm.runInNewContext(bootstrap,{YuebaiPlayer:Stub,URLSearchParams,location:{search:'?lesson='+id+'&page='+pg,protocol:'https:'},document:{}});
 return selected;
}
for(const id of Object.keys(keys)){
 const p=open(id,2);
 assert.equal(p.builtIn.length,16);
 assert.equal(p.builtIn.find(d=>d.data===p.data).id,id);
 assert.equal(p.current,1);
 assert.deepEqual(JSON.parse(JSON.stringify(p.data)),JSON.parse(read('courseware/courseware-'+id+'.json')));
}
console.log('PASS: 10 new decks, 76 pages, 37 independently checked answer keys; 6 old decks unchanged; deep links, CSP and offline parity; core data, auth and player unchanged.');
