/* The original public-domain pictures are byte-for-byte embedded; these
 * separately authored Chinese annotations support, not replace, learning. */
const bioLessons=Object.freeze({
 b02:{asset:'nhgri-cell',title:'细胞结构',intro:'把细胞看作分工协作的整体。先辨认典型动物细胞的结构，再想它们各自做什么。不同类型的细胞形状、细胞器数量与位置可以不同。',task:'选择图旁的中文名称，观察图中的圈选位置。先找细胞核和核糖体，再沿粗面内质网 → 高尔基体追踪分泌蛋白的加工路径。',labels:[
  ['细胞核','Nucleus',44,36,'遗传信息的主要储存场所；核膜将核内与细胞质分隔。'],
  ['核仁','Nucleolus',40.4,41,'与核糖体 RNA 合成和核糖体亚基组装有关；不要把核仁与细胞核、核糖体混为一谈。'],
  ['核糖体','Ribosomes',33.9,46.2,'图中细小红点。合成蛋白质的场所，本身无膜，某些附着在粗面内质网上。'],
  ['粗面内质网','Rough endoplasmic reticulum',36,56.8,'附着核糖体的膜系统，可参与分泌蛋白、膜蛋白的合成与初步加工。'],
  ['光面内质网','Smooth endoplasmic reticulum',34.5,66.7,'表面没有附着核糖体，与脂质合成等功能有关。'],
  ['高尔基体','Golgi body',57.7,62.8,'进一步加工、分选和运输多种蛋白质，是细胞内的重要运输环节。'],
  ['线粒体','Mitochondrion',64.3,50.3,'有氧呼吸后续阶段的主要场所；内膜向内折叠形成嵴。'],
  ['溶酶体','Lysosomes',57.3,48.6,'含有多种水解酶，可参与细胞内物质及衰老细胞器的降解。'],
  ['细胞膜','Cell membrane',69.2,48.8,'包围细胞并控制物质进出。细胞膜不是细胞壁；动物细胞没有细胞壁。']
 ],quiz:['一段在粗面内质网上合成并进入内质网的分泌蛋白，之后通常还要去哪一结构进一步加工与分选？',['线粒体','高尔基体','核仁'],1,'分泌蛋白通常经内质网进入高尔基体，进一步加工和分选。']},
 b03:{asset:'nhgri-membrane',title:'物质跨膜运输',intro:'细胞膜以磷脂双分子层为基本支架，镶嵌、贯穿或附着多种蛋白质。图中没有画出所有可能的膜成分。先理解结构，再判断运输是否顺梯度、是否需要蛋白、是否直接或间接消耗能量。',task:'选择亲水头、疏水尾和跨膜蛋白。比较氧气直接通过脂质双层与物质经转运蛋白通过膜的区别。结构图不是具体运输过程的动画，不能仅凭有蛋白就判断主动运输。',labels:[
  ['亲水头','Phospholipid heads',49.3,52.7,'黄色球状部分。两层磷脂的亲水头分别朝向细胞内外的水环境。'],
  ['疏水尾','Phospholipid tails',50.7,58.5,'中间细长部分。疏水尾相对排列，形成膜内部的疏水区域。'],
  ['跨膜蛋白','Transmembrane protein',63.3,46.7,'图中贯穿膜的蓝紫色结构。部分跨膜蛋白形成通道或作为载体，也有其他功能；并非全部都消耗 ATP。'],
  ['膜表面蛋白','Membrane-associated protein',41.3,31.5,'图中贴近膜表面的蓝色蛋白。并非所有膜蛋白都贯穿双层。'],
  ['细胞外','Outside cell',75.2,18.6,'膜外的水环境。物质可随条件进出细胞，图中没有规定浓度或运输方向。'],
  ['细胞质侧','Cytoplasm',75.5,55.6,'膜内侧。判断跨膜运输，要结合两侧浓度、蛋白参与情况和能量条件，而不是只看颜色。']
 ],quiz:['某物质经通道蛋白顺浓度梯度净移动，不直接消耗 ATP。这属于？',['主动运输','自由扩散','协助扩散'],2,'顺梯度且依赖转运蛋白，不直接消耗 ATP，符合协助扩散。']}
});
let bioId='b02',bioIndex=0,bioZoomed=false,bioAnswer=-1,bioDataCache=null;
function bioImage(id){
 const r=resourceCatalog[id];
 if(!r||r.status!=='vendored')return '';
 try{if(!bioDataCache)bioDataCache=JSON.parse($('bioAssets').textContent);const value=bioDataCache[id];return typeof value==='string'&&value.startsWith('data:image/jpeg;base64,')?value:''}catch{return ''}
}
function bioEntry(){return `<button class="labEntry physEntry bioEntry" onclick="bioOpen('b02')"><span class="physEntryIcon" aria-hidden="true">${i('b')}</span><span><b>生物图解课堂</b><small>细胞器 · 细胞膜 · 跨膜运输</small></span></button>`}
function bioOpen(id='b02'){
 if(!Object.hasOwn(bioLessons,id))return;
 closeDlg();bioId=id;bioIndex=0;bioZoomed=false;bioAnswer=-1;go('bioResource')
}
function bioExplanation(l,n){const a=l.labels[n];return `<b>${esc(a[0])}</b><span class="small"> ${esc(a[1])}</span><p>${esc(a[4])}</p>`}
function bioNav(l){return `<div class="bioPickerRow"><button class="outline" id="bioPrev" aria-label="上一个结构" onclick="bioSelect(bioIndex-1)" ${bioIndex===0?'disabled':''}>上一个</button><select id="bioPicker" aria-label="选择中文结构" onchange="bioSelect(Number(this.value))">${l.labels.map((a,n)=>`<option value="${n}" ${bioIndex===n?'selected':''}>${esc(a[0])}</option>`).join('')}</select><button class="outline" id="bioNext" aria-label="下一个结构" onclick="bioSelect(bioIndex+1)" ${bioIndex===l.labels.length-1?'disabled':''}>下一个</button></div>`}
function bioQuiz(l){const [q,opts,correct,explain]=l.quiz;return `<h2>随堂判断 · 不计正式成绩</h2><p>${esc(q)}</p><div class="labAnswers">${opts.map((o,n)=>`<button class="${bioAnswer===n?(n===correct?'right':'miss'):''}" aria-pressed="${bioAnswer===n}" onclick="bioChoose(${n})"><b>${letters[n]}</b>${esc(o)}</button>`).join('')}</div><div class="labGrade" id="bioGrade" role="status" tabindex="-1">${bioAnswer<0?'':`<p><b class="${bioAnswer===correct?'success':'warn'}">${bioAnswer===correct?'正确！':'再想想。'}</b>${bioAnswer===correct?esc(explain):'先观察图和概念，再作判断。'}</p>`}</div>`}
function bioPage(){
 const l=bioLessons[bioId],r=resourceCatalog[l.asset],a=l.labels[bioIndex],src=bioImage(l.asset),n=topicById.get(bioId),fresh=n.match.filter(k=>!priorList.has(k)&&!data.help.includes(k)&&!data.redo?.includes(k)).length;
 return `<section class="mathLab stack xLab bioLab"><div class="between"><h1>生物图解课堂</h1><button class="txt" onclick="go('plan')">回今日</button></div>
 <div class="bioTabs physTabs" aria-label="生物课">${Object.entries(bioLessons).map(([id,b])=>`<button aria-pressed="${bioId===id}" onclick="bioOpen('${id}')">${esc(b.title)}</button>`).join('')}</div>
 <article class="card box stack"><div class="between wrap"><h2>${esc(l.title)}</h2><span class="small">离线原图</span></div><p>${esc(l.intro)}</p>
 <div class="bioFigureTools between wrap"><b>${esc(r.title)}</b>${src?`<button class="outline" id="bioZoomBtn" aria-pressed="${bioZoomed}" onclick="bioZoom()">${bioZoomed?'恢复全图':'放大图解'}</button>`:''}</div>
 <div>${bioNav(l)}</div>
 ${src?`<div class="bioViewport${bioZoomed?' bioIsZoomed':''}" id="bioViewport" tabindex="0" aria-label="可滚动的科学图"><div id="bioPicture" class="bioPicture${bioZoomed?' bioZoomed':''}"><img class="bioPhoto" src="${src}" width="${r.width}" height="${r.height}" alt="${esc(r.title)}，原图英文标注，中文释义见图旁选择器" draggable="false"><span id="bioMarker" class="bioMarker" style="left:${a[2]}%;top:${a[3]}%" aria-hidden="true"></span></div></div>`:`<p class="notice">本地原图未载入。仍可阅读下方中文说明，联网时从原始来源查看。</p>`}
 <p class="small">示意模型，不是显微照片；结构颜色、位置与大小不代表真实比例。${src?'放大时可上下左右滑动。':''}</p>
 <div id="bioExplain" class="bioExplain notice" role="status">${bioExplanation(l,bioIndex)}</div>
 ${resourceCredit(l.asset)}${resourceAnchor(l.asset,'查看 NHGRI 原始出处（联网）')}</article>
 <article class="card box stack"><h2>读图任务</h2><p>${esc(l.task)}</p></article>
 <article class="card box stack" id="bioQuiz">${bioQuiz(l)}</article>
 <article class="card box stack"><h2>独立练习 · ${esc(l.title)}</h2><p>关闭图解后做独立五题。图解浏览及随堂题不记录成绩、时长或掌握；隔日用另一整组回测。</p><div class="xTestRow"><div><b>${fresh} 道独立新题</b><small>可选择 A、B 整组</small></div><button class="primary" onclick="nodeMicro('${bioId}')">${data.micro?'继续未交卷':'专项微测'}</button><button class="txt" onclick="treeJump('${bioId}')">知识点</button></div>${bioId==='b02'?'<button class="outline" onclick="bioOpen(\'b03\')">下一课 · 物质跨膜运输</button>':''}</article></section>`
}
function bioCenter(){
 const box=$('bioViewport'),pic=$('bioPicture');
 if(box&&pic&&bioZoomed){const a=bioLessons[bioId].labels[bioIndex];box.scrollLeft=Math.max(0,pic.clientWidth*a[2]/100-box.clientWidth/2);box.scrollTop=Math.max(0,pic.clientHeight*a[3]/100-box.clientHeight/2)}
}
function bioSelect(n){
 const l=bioLessons[bioId];if(!Number.isInteger(n)||!l.labels[n])return;bioIndex=n;const a=l.labels[n],marker=$('bioMarker');
 if(marker){marker.style.left=a[2]+'%';marker.style.top=a[3]+'%'}
 $('bioExplain').innerHTML=bioExplanation(l,n);
 $('bioPicker').value=String(n);$('bioPrev').disabled=n===0;$('bioNext').disabled=n===l.labels.length-1;
 bioCenter()
}
function bioZoom(){
 const pic=$('bioPicture'),btn=$('bioZoomBtn'),box=$('bioViewport');if(!pic||!btn||!box)return;
 bioZoomed=!bioZoomed;pic.classList.toggle('bioZoomed',bioZoomed);box.classList.toggle('bioIsZoomed',bioZoomed);btn.textContent=bioZoomed?'恢复全图':'放大图解';btn.setAttribute('aria-pressed',String(bioZoomed));if(bioZoomed)bioCenter();else {box.scrollLeft=0;box.scrollTop=0}
}
function bioChoose(n){const l=bioLessons[bioId];if(!Number.isInteger(n)||n<0||n>=l.quiz[1].length)return;bioAnswer=n;$('bioQuiz').innerHTML=bioQuiz(l);$('bioGrade').focus()}
