/* Permission-checked reusable resources. External pages are user-opened links.
 * Vendored originals are checksum-pinned and embedded at build time, not remotely loaded. */
const resourceCatalog=Object.freeze({
 'phet-force':{title:'PhET · 力和运动：基础',url:'https://phet.colorado.edu/zh_CN/simulations/forces-and-motion-basics',creator:'PhET Interactive Simulations, University of Colorado Boulder',license:'CC BY-NC 4.0',evidence:'https://phet.colorado.edu/en/licensing/',checked:'2026-12-27',status:'link-only',topics:['p04','p05'],kind:'实验'},
 'commons-cell':{title:'动物细胞（无标签图）',url:'https://commons.wikimedia.org/wiki/File:Unlabeled_Animal_Cell.png',creator:'Conrad 7',license:'CC0 1.0',evidence:'https://commons.wikimedia.org/wiki/File:Unlabeled_Animal_Cell.png',checked:'2026-12-27',status:'link-only',topics:['b02'],kind:'图解'},
 'commons-membrane':{title:'细胞膜结构图',url:'https://commons.wikimedia.org/wiki/File:Cell_Membrane.png',creator:'Blackout Sea',license:'CC0 1.0',evidence:'https://commons.wikimedia.org/wiki/File:Cell_Membrane.png',checked:'2026-12-27',status:'link-only',topics:['b02','b03'],kind:'图解'},
 'nhgri-cell':{title:'典型动物细胞结构',url:'https://www.genome.gov/genetics-glossary/Cell',creator:'National Human Genome Research Institute (NHGRI)',license:'Public domain · NHGRI',evidence:'https://www.genome.gov/about-nhgri/Policies-Guidance/Copyright',checked:'2026-12-27',status:'vendored',topics:['b02'],kind:'图解',sourceFile:'https://www.genome.gov/sites/default/files/tg/en/illustration/cell.jpg',localFile:'assets/nhgri/cell.jpg',sha256:'e0784a1085be20bccf31f2af6d056c6ae6c2036e22e0265d95cca5431ea47e26',bytes:646404,width:1600,height:1533,mime:'image/jpeg'},
 'nhgri-membrane':{title:'细胞膜的磷脂双层和蛋白质',url:'https://www.genome.gov/genetics-glossary/Cell-Membrane-Plasma-Membrane',creator:'National Human Genome Research Institute (NHGRI)',license:'Public domain · NHGRI',evidence:'https://www.genome.gov/about-nhgri/Policies-Guidance/Copyright',checked:'2026-12-27',status:'vendored',topics:['b03'],kind:'图解',sourceFile:'https://www.genome.gov/sites/default/files/tg/en/illustration/plasma_membrane.jpg',localFile:'assets/nhgri/plasma_membrane.jpg',sha256:'fbe360d56205d9346a27dca06ff5b90c95d08d89a5744949e6227cefc4accc84',bytes:526558,width:1601,height:862,mime:'image/jpeg'},
 'jsxgraph':{title:'JSXGraph',url:'https://github.com/jsxgraph/jsxgraph',creator:'JSXGraph contributors',license:'MIT OR LGPL-3.0-or-later',evidence:'https://github.com/jsxgraph/jsxgraph/blob/main/LICENSE.MIT',checked:'2026-12-27',status:'vendored-library',topics:['m19','m27'],kind:'组件',version:'1.14.4',selectedLicense:'MIT',sourceFile:'https://registry.npmjs.org/jsxgraph/-/jsxgraph-1.14.4.tgz',localFile:'assets/jsxgraph/jsxgraphcore.js',sha256:'b45b9040a63b888f90eefb3514f47b25be94e0f785379452ccacffcf924e26b6',bytes:996717},
 'myphysicslab':{title:'myPhysicsLab',url:'https://github.com/myphysicslab/myphysicslab',creator:'Erik Neumann',license:'Apache-2.0',evidence:'https://github.com/myphysicslab/myphysicslab/blob/master/LICENSE',checked:'2026-12-27',status:'candidate',topics:['p11','p12'],kind:'组件'},
 'katex':{title:'KaTeX',url:'https://github.com/KaTeX/KaTeX',creator:'Khan Academy and contributors',license:'MIT',evidence:'https://github.com/KaTeX/KaTeX/blob/main/LICENSE',checked:'2026-12-27',status:'candidate',topics:['m01','m12'],kind:'组件'},
 'jmdict':{title:'JMdict',url:'https://www.edrdg.org/jmdict/j_jmdict.html',creator:'Electronic Dictionary Research and Development Group',license:'CC BY-SA 4.0',evidence:'https://www.edrdg.org/edrdg/licence.html',checked:'2026-12-27',status:'candidate',topics:['j03','j05'],kind:'数据'},
 'kanjivg':{title:'KanjiVG',url:'https://github.com/KanjiVG/kanjivg',creator:'KanjiVG contributors',license:'CC BY-SA 3.0',evidence:'https://github.com/KanjiVG/kanjivg/blob/master/README.md',checked:'2026-12-27',status:'candidate',topics:['j05'],kind:'图解'}
});
const forceLessons={
 p04:{title:'力与平衡',subtitle:'先猜、再用拔河实验验证',source:'phet-force',idea:'选同一个研究对象，逐个画出它受到的力。物体的合力是各力的矢量和。静止或匀速直线运动时，合外力为零；合外力为零并不意味着没有力。',steps:[
  {title:'相反方向的两个力',task:'进入 PhET 后，找拔河/合力场景。把同样大小的力放在两侧，开启合力或数值显示。先判断合力是否为零，再启动观察。',paper:'若向右 30 N、向左 30 N，取右为正，合力 = 30 − 30 = 0 N。若小车原来静止，会继续静止。'},
  {title:'改变其中一侧',task:'让一侧施力更大，观察合力箭头指向何方。注意观察的是同一研究对象。',paper:'向右 50 N、向左 20 N，合力 = 50 − 20 = 30 N，方向向右；合力的方向是加速度的方向。'},
  {title:'不要混淆平衡与相互作用',task:'回到纸笔：画静止在水平桌面上的书，只画书所受的力。再另画书对桌的压力。',paper:'重力和支持力都作用于书，是平衡力；书对桌的压力与桌对书的支持力分属两个物体，才是一对相互作用力。'}
 ],quiz:['书静止放在水平桌面上，下面哪一组是作用力与反作用力？',['书受到的重力和支持力','书对桌的压力和桌对书的支持力','桌的重力和书的重力'],1,'这两个力来自同一相互作用，作用在不同物体上。重力与桌面支持力不是相互作用力。']},
 p05:{title:'牛顿运动定律',subtitle:'把合力、质量与加速度联系起来',source:'phet-force',idea:'牛顿第二定律 F合 = ma。统一方向和单位，找的是合外力而不是某一个拉力。加速度与合力同向，速度的方向不一定与合力同向。',steps:[
  {title:'固定质量，改变合力',task:'在 PhET 的运动/加速度场景中选一个物体。优先用无摩擦设置（若有），改变推力，观察加速度；比较时质量和其他条件须相同。',paper:'无摩擦水平面，质量 4 kg，合力由 8 N 增至 16 N，加速度从 2 m/s² 增至 4 m/s²。'},
  {title:'固定合力，改变质量',task:'用相同的合力推动质量不同的物体，比较速度改变快慢。如果有摩擦，要比较所显示的合力，而不能只比较推力。',paper:'合力 12 N，质量分别 3 kg 和 6 kg，加速度分别 4 m/s² 和 2 m/s²。'},
  {title:'保持运动不需要向前的合力',task:'让物体已具有速度；若实验支持，关闭摩擦并取消推力。观察速度是否保持。若不能设置，就做下方纸笔等价判断。',paper:'水平面无摩擦，小车向右以 4 m/s 匀速运动，水平合力为零、加速度为零。若合力向左，开始时速率减小，不会立即向左运动。'}
 ],quiz:['质量 5 kg，取右为正。物体此刻速度向右，合力为 −15 N。此刻加速度及速率怎样？',['−3 m/s²，速率减小','+3 m/s²，速率增大','−3 m/s²，速率增大'],0,'a = −15/5 = −3 m/s²，方向向左；此刻速度向右，速率减小。']}
};
const pictureTasks={
 b02:[['commons-cell','先试着指出细胞膜、细胞核，以及你认识的细胞器；不认识的结构先记下，回到本课核对。'],['commons-membrane','对照膜结构：磷脂双分子层是基本支架，膜蛋白有不同作用。']],
 b03:[['commons-membrane','观察磷脂双分子层和蛋白质的相对位置，思考哪些物质需要转运蛋白。图只展示结构，不直接证明运输方式。']]
};
let resourceTopic='p04',resourceAnswer=-1;
function resourceAnchor(id,caption='打开原始资源'){
 const r=resourceCatalog[id];if(!r||!['link-only','vendored','vendored-library'].includes(r.status))return '';
 return `<a class="primary resourceLink" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(caption)}</a>`
}
function resourceCredit(id){
 const r=resourceCatalog[id];
 return `<p class="resourceCredit">来源：${esc(r.creator)} · <a href="${esc(r.evidence)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(r.license)}</a> · ${r.status==='vendored'?'原图已内置 · 来源页联网':r.status==='vendored-library'?'固定版本组件 · 来源页联网':'原站资源（联网）'}</p>`
}
function resourceLessonExtras(id){
 const external=typeof externalCoursewareRelated==='function'?externalCoursewareRelated(id):'';
 if(forceLessons[id])return `<button class="outline" onclick="resourceOpen('${id}')">打开物理实验导学 · PhET</button>`+external;
 const local=['b02','b03'].includes(id)?`<button class="primary" onclick="bioOpen('${id}')">打开生物图解课堂 · 离线可看</button>`:'';
 return local+(pictureTasks[id]||[]).map(([rid,task])=>`<div class="resourceMini stack"><b>${esc(resourceCatalog[rid].title)}</b><p>${esc(task)}</p>${resourceAnchor(rid,'查看原图（新窗口）')}${resourceCredit(rid)}</div>`).join('')+external
}
function physAllTabs(active){
 return `<div class="physTabs physAllTabs" aria-label="物理课">${physNames.map((n,u)=>`<button aria-pressed="${active===physNodes[u]}" onclick="physOpen(${u})">${n}</button>`).join('')}${Object.entries(forceLessons).map(([id,o])=>`<button aria-pressed="${active===id}" onclick="resourceOpen('${id}')">${id==='p04'?'力与平衡':'牛顿第二定律'}</button>`).join('')}</div>`
}
function resourceOpen(id='p04'){
 if(!Object.hasOwn(forceLessons,id))return;
 closeDlg();resourceTopic=id;resourceAnswer=-1;go('physicsResource')
}
function resourceQuiz(){
 const [q,opts,answer,reason]=forceLessons[resourceTopic].quiz,a=resourceAnswer;
 return `<h2>随堂自测 · 不计正式成绩</h2><p>${esc(q)}</p><div class="labAnswers">${opts.map((o,j)=>`<button class="${a===j?(j===answer?'right':'miss'):''}" aria-pressed="${a===j}" onclick="resourceChoose(${j})"><b>${letters[j]}</b>${esc(o)}</button>`).join('')}</div><div id="resourceGrade" tabindex="-1" class="labGrade" aria-live="polite">${a<0?'':`<p><b class="${a===answer?'success':'warn'}">${a===answer?'正确！':'再想一想。'}</b>${a===answer?esc(reason):' 先找研究对象与合力方向，再判断。'}</p>`}</div>`
}
function resourceChoose(j){
 if(!Number.isInteger(j)||j<0||j>=forceLessons[resourceTopic].quiz[1].length)return;
 resourceAnswer=j;$('resourceQuiz').innerHTML=resourceQuiz();$('resourceGrade').focus({preventScroll:true})
}
function resourcePage(){
 const id=resourceTopic,l=forceLessons[id],n=topicById.get(id),fresh=n.match.filter(k=>all.has(k)&&!priorList.has(k)&&!data.help.includes(k)&&!data.redo?.includes(k)).length;
 return `<section class="mathLab stack"><div class="between"><h1>物理互动课堂</h1><button class="txt" onclick="go('plan')">回今日</button></div>${physAllTabs(id)}
 <article class="card box stack resourceIntro"><div class="between wrap"><h2>${esc(l.title)}</h2><span class="small">官方外部实验</span></div><p>${esc(l.idea)}</p><h3>${esc(l.subtitle)}</h3><p>先阅读下方三个任务，再到官方实验操作；保持月白页面，回来独立验收。在线模拟及原图需要联网，不能打开时用每个任务的纸笔等价分析。</p>${resourceAnchor(l.source,'打开 PhET 官方实验（新窗口）')}${resourceCredit(l.source)}</article>
 <article class="card box stack"><h2>动手任务</h2>${l.steps.map((s,j)=>`<div class="resourceTask stack"><h3>${j+1}. ${esc(s.title)}</h3><p>${esc(s.task)}</p><details><summary>纸笔推演 / 实验打不开时</summary><p>${esc(s.paper)}</p></details></div>`).join('')}</article>
 <article class="card box stack labQuiz" id="resourceQuiz">${resourceQuiz()}</article>
 <article class="card box stack"><h2>独立练习 · ${esc(n.title)}</h2><p>浏览外站、动手任务和随堂自测不改变学习记录。完成无提示 5 题后，再按知识树规则隔日回测。</p><div class="xTestRow"><div><b>${fresh} 道独立新题</b><small>A、B 整组可选</small></div><button class="primary" onclick="nodeMicro('${id}')">${data.micro?'继续未交卷':'专项微测'}</button><button class="txt" onclick="treeJump('${id}')">知识点</button></div>${id==='p04'?'<button class="outline" onclick="resourceOpen(\'p05\')">下一课 · 牛顿第二定律</button>':''}</article></section>`
}
