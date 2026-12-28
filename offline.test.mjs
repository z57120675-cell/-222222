
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import site from './dist/server/index.js';
const livePage=await (await site.fetch(new Request('http://127.0.0.1:4173/'),{})).text();
function boot(html) {
 const els={};
 for(const t of html.matchAll(/<(style|template|script) id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)){
  els[t[2]]={outerHTML:t[0],textContent:t[3],innerHTML:t[3]};
 }
 const document={getElementById:id=>els[id]??(els[id]={close(){}}),addEventListener(){}};
 const ctx=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{protocol:'file:'},setInterval(){},localStorage:{getItem(){return null},setItem(){}},assert});
 const run=s=>vm.runInContext(s,ctx);
 run(els.lessons.textContent);run(els.logic.textContent);
 assert(els.app.innerHTML.includes('数学互动课堂'));
 assert(els.app.innerHTML.includes('物理互动课堂'));assert(els.app.innerHTML.includes('生物图解课堂'));
 assert(els.art.textContent.includes('.labPic{background-image:url(data:image/webp;base64,'));
 return run
}
const run=boot(livePage);
run("labOpen(2,2); labMark(); assert(!onlineEdition); data.notes[today()+'m']={mins:'15',work:'测试 <标签>',next:'下次'}");
const engine=readFileSync('assets/jsxgraph/jsxgraphcore.js','utf8');
const html=run("let exported='';download=(name,text)=>exported=text;offline("+JSON.stringify(engine)+");exported");
const resume=boot(html);
assert.equal(resume('vectorEmbedded()'),engine);
assert(!html.includes('<script id="vectorAsset" type="application/json">null</script>'));
resume("const beforeVector=JSON.stringify(data);vectorOpen('circle');vectorPreset(1);assert(vectorResults().includes('1 个交点'));assert.equal(JSON.stringify(data),beforeVector)");
resume("assert(!onlineEdition);assert.equal(all.size,680);assert.equal(data.notes[today()+'m'].work,'测试 <标签>');assert.equal(labProgress().done[0],8);labOpen();assert.equal(lab.u,2);assert.equal(lab.c,2);labStartTest();assert.equal(data.micro.ids.length,5);assert(data.micro.ids.every(k=>groupByQuestion.get(k)==='m11'));assert.equal(data.log.length,0);data.micro=null;xLabOpen(3);assert(xLabPage().includes('动态单位圆'));assert.equal(microWholePacks('m16').length,3);assert.equal(data.log.length,0);const saved=JSON.stringify(data);physOpen(2);assert(physPage().includes('匀变速与图像'));assert.equal(physMotion({v0:4,a:-2,t:4,brake:1}).path,4);assert.equal(microWholePacks('p03').length,3);assert.equal(JSON.stringify(data),saved);resourceOpen('p04');assert(resourcePage().includes('PhET'));assert(resourcePage().includes('纸笔推演'));assert.equal(microWholePacks('p04').length,3);assert.equal(JSON.stringify(data),saved);bioId='b02';assert(bioPage().includes('data:image/jpeg;base64,'));bioId='b03';assert(bioPage().includes('data:image/jpeg;base64,'));assert.equal(JSON.stringify(data),saved);coverageOpen('c');assert(coveragePage().includes('题库覆盖'));assert.equal(coverageSummary(coverageRows('c')).paired,4);assert(coverageReport('c').includes('专项真实任务'));assert.equal(JSON.stringify(data),saved)");
console.log('PASS: built page export, offline re-load with saved scene and notes, five-question quiz, no online sync');

