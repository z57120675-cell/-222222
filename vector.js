/* V14: lightweight JSXGraph adapter, pure geometry separate from view and progress. */
const vectorNodes=['m19','m27'];
const vectorModes=Object.freeze({
 sum:{title:'向量加法',node:'m19',intro:'把两个向量平移到同一起点，连成平行四边形。拖动 A、B，玫紫色对角线表示 a+b；虚线是把原向量平移后的对应边。',task:'先设 a=(2,1)、b=(−2,−1)，猜一猜对角线会怎样。拖动或调整坐标验证，再把两个向量变成同向。',quiz:['a=(1,2)，b=(3,−2)，a+b 的坐标是什么？',['(4,0)','(2,4)','(4,4)'],0,'对应分量相加：(1+3,2−2)=(4,0)。']},
 dot:{title:'数量积与夹角',node:'m19',intro:'数量积是一个数，不是第三个向量。拖动 A、B，观察数量积的符号和夹角。粉色 H 是 B 到 a 所在直线的垂足；零向量没有确定方向，夹角不定义。',task:'先使 a=(2,1)，b=(1,−2)，观察数量积。再把 b 调为 (−2,−1)，解释夹角为何为 180°。',quiz:['两个非零向量的数量积等于零，那么它们怎样？',['一定同向','一定垂直','一定有一个为零向量'],1,'非零向量满足 a·b=|a||b|cosθ，等于零时 cosθ=0，即 θ=90°。']},
 circle:{title:'直线与圆',node:'m27',intro:'圆心固定在原点，拖动 P、Q 确定一条直线；调整圆半径。圆心到直线的垂足 H 与距离 d 决定交点个数。竖直直线也适用。',task:'设 P(−4,3)、Q(4,3)，圆半径 r=3，猜交点数量。接着让两点的 y 坐标都为 2 或 4，再对照距离。',quiz:['圆心到直线的距离是 5，半径是 3，它们的位置关系？',['相切','相交两点','相离'],2,'d>r，直线上的任一点到圆心都大于半径，因此没有交点。']}
});
const vecDefaults=mode=>mode==='circle'?{px:-4,py:2,qx:4,qy:2,r:3}:mode==='dot'?{ax:2,ay:1,bx:1,by:-2}:{ax:2,ay:1,bx:1,by:2};
const vectorFields=mode=>mode==='circle'?[['px','P 横坐标',-5,5],['py','P 纵坐标',-5,5],['qx','Q 横坐标',-5,5],['qy','Q 纵坐标',-5,5],['r','半径 r',1,5]]:[['ax','A 横坐标',-4,4],['ay','A 纵坐标',-4,4],['bx','B 横坐标',-4,4],['by','B 纵坐标',-4,4]];
const vecFmt=n=>Number.isFinite(n)?String(Math.abs(n)<1e-9?0:Math.round(n*1000)/1000).replace('-','−'):'未定义';
const vecPair=p=>'('+vecFmt(p[0])+', '+vecFmt(p[1])+')';
const vecN=n=>n<0?'('+vecFmt(n)+')':vecFmt(n);
function vectorMath(s){
 const a=[s.ax,s.ay],b=[s.bx,s.by],aa=a[0]**2+a[1]**2,bb=b[0]**2+b[1]**2,dot=a[0]*b[0]+a[1]*b[1],cross=a[0]*b[1]-a[1]*b[0];
 const cos=aa&&bb?Math.max(-1,Math.min(1,dot/Math.sqrt(aa*bb))):null;
 return {a,b,sum:[a[0]+b[0],a[1]+b[1]],diff:[a[0]-b[0],a[1]-b[1]],aa,bb,dot,cross,angle:cos===null?null:Math.acos(cos)*180/Math.PI,cos,angleType:cos===null?'未定义':cross===0?(dot>0?'同向（0°）':'反向（180°）'):dot===0?'直角':dot>0?'锐角':'钝角'}
}
function circleMath(s){
 let A=s.py-s.qy,B=s.qx-s.px,C=s.px*s.qy-s.qx*s.py;const r=s.r;
 if(!A&&!B)return {valid:false,A,B,C,r,count:null,h:[0,0],hits:[]};
 const gcd=(a,b)=>b?gcd(b,a%b):a,scale=gcd(gcd(Math.abs(A),Math.abs(B)),Math.abs(C))*((A||B)<0?-1:1);A/=scale;B/=scale;C/=scale;const n=A*A+B*B;
 const d=Math.abs(C)/Math.sqrt(n),h=[-C*A/n,-C*B/n],delta=r*r*n-C*C,count=delta<0?0:delta===0?1:2;
 const length=Math.sqrt(Math.max(0,delta))/n,dx=-B*length,dy=A*length;
 const hits=count===1?[h]:count===2?[[h[0]+dx,h[1]+dy],[h[0]-dx,h[1]-dy]]:[];
 return {valid:true,A,B,C,r,d,h,count,hits,delta}
}
function vecLineExpr(A,B,C){let parts='';for(const [n,x] of [[A,'x'],[B,'y'],[C,'']]){if(!n)continue;const m=Math.abs(n),body=(x&&m===1?'':String(m))+x;parts+=parts?(n<0?' − ':' + ')+body:(n<0?'−':'')+body}return parts+' = 0'}
let vecMode='sum',vecState=vecDefaults('sum'),vecAnswer=-1,vecBoard=null,vecHandles=[],vecLoad=null,vecToken=0,vecResize=null,vecUpdating=false;
const vectorPresets={sum:[['相反', {ax:2,ay:1,bx:-2,by:-1}],['同向',{ax:1,ay:1,bx:2,by:2}]],dot:[['垂直',{ax:2,ay:1,bx:1,by:-2}],['反向',{ax:2,ay:1,bx:-2,by:-1}],['零向量',{ax:0,ay:0,bx:1,by:2}]],circle:[['相交',{px:-4,py:2,qx:4,qy:2,r:3}],['相切',{px:-4,py:3,qx:4,qy:3,r:3}],['相离',{px:-4,py:4,qx:4,qy:4,r:3}],['竖直',{px:2,py:-3,qx:2,qy:3,r:3}],['两点重合',{px:1,py:1,qx:1,qy:1,r:3}]]};
function vectorResults(){
 if(vecMode==='circle'){
  const m=circleMath(vecState);
  if(!m.valid)return '<b>两点重合，直线未定义</b><p>P、Q 必须是不同的点。请拖开其中一个点。</p><p>圆仍为 x² + y² = '+vecState.r**2+'。</p>';
  const title=['相离 · 0 个交点','相切 · 1 个交点','相交 · 2 个交点'][m.count];
  return `<b>${title}</b><div class="vectorFormula">${esc(vecLineExpr(m.A,m.B,m.C))}</div><p>圆：x² + y² = ${m.r*m.r}</p><p>圆心到直线 d = |${vecFmt(m.C)}| / √(${m.A*m.A}+${m.B*m.B}) ≈ ${vecFmt(m.d)}；r = ${m.r}</p><p>垂足 H ≈ ${vecPair(m.h)}${m.hits.length?'；交点 '+m.hits.map(vecPair).join('、'):''}</p><small>用 d 与 r 比较：小于时两点相交，等于时相切（垂足 H 即唯一交点），大于时相离。小数为近似值。</small>`
 }
 const m=vectorMath(vecState);
 if(vecMode==='sum')return `<b>a + b = ${vecPair(m.sum)}</b><div class="vectorFormula">(${vecN(m.a[0])} + ${vecN(m.b[0])}, ${vecN(m.a[1])} + ${vecN(m.b[1])})</div><p>a − b = ${vecPair(m.diff)}</p><small>${m.sum.every(x=>x===0)?'和向量是零向量，起点和终点重合。':'玫紫色箭头对应两个坐标分量相加；若其中一个向量为零，和向量与另一个向量重合。'}</small>`;
 return `<b>a · b = ${vecFmt(m.dot)} · ${m.angleType}</b><div class="vectorFormula">${vecN(m.a[0])} × ${vecN(m.b[0])} + ${vecN(m.a[1])} × ${vecN(m.b[1])}</div><p>|a| ≈ ${vecFmt(Math.sqrt(m.aa))}，|b| ≈ ${vecFmt(Math.sqrt(m.bb))}</p><p>${m.cos===null?'至少一个是零向量，不能用 cosθ = a·b / (|a||b|) 求夹角。':'cosθ ≈ '+vecFmt(m.cos)+'，θ ≈ '+vecFmt(m.angle)+'°'}</p><small>仅在两个非零向量之间用数量积判断夹角。${m.aa>0?(m.dot===0?' 垂足 H 与 O 重合。':m.dot===m.aa?' 垂足 H 与 A 重合。':m.cross===0?' 垂足 H 与 B 重合。':''):''}</small>`
}
function vectorEntry(){return `<button class="labEntry physEntry vectorEntry" onclick="vectorOpen()"><span class="physEntryIcon" aria-hidden="true">${i('graph')}</span><span><b>向量与几何课堂</b><small>拖动坐标 · 数量积 · 直线和圆</small></span>${i('next')}</button>`}
function vectorOpen(mode='sum'){if(!Object.hasOwn(vectorModes,mode))return;closeDlg();vecMode=mode;vecState=vecDefaults(mode);vecAnswer=-1;go('vector')}
function vectorQuiz(){const [q,choices,correct,why]=vectorModes[vecMode].quiz;return `<h2>随堂判断</h2><p>${esc(q)}</p><div class="labAnswers">${choices.map((c,k)=>`<button class="${vecAnswer===k?(k===correct?'right':'wrong'):''}" aria-pressed="${vecAnswer===k}" onclick="vectorChoose(${k})">${esc(c)}</button>`).join('')}</div>${vecAnswer<0?'<small>先思考，再选择。</small>':`<div class="notice" role="status"><b>${vecAnswer===correct?'正确':'再想想'}</b><p>${esc(why)}</p></div>`}`}
function vectorChoose(k){if(!Number.isInteger(k)||k<0||k>=vectorModes[vecMode].quiz[1].length)return;vecAnswer=k;$('vectorQuiz').innerHTML=vectorQuiz()}
function vectorInputs(){return vectorFields(vecMode).map(([k,label,min,max])=>`<label class="vecControl"><span>${label} <output id="vecv_${k}">${vecFmt(vecState[k])}</output></span><input id="vec_${k}" type="range" min="${min}" max="${max}" step="1" aria-label="${label}" value="${vecState[k]}" oninput="vectorChange('${k}',this.value)"></label>`).join('')}
function vectorPage(){
 const l=vectorModes[vecMode],n=topicById.get(l.node),fresh=cleanQuestionSet(),count=n.match.filter(k=>fresh.has(k)).length,credit=$('vectorLicense')?.textContent||'';
 return `<section class="mathLab stack xLab vectorLab"><div class="between"><h1>向量与几何课堂</h1><button class="txt" onclick="go('plan')">回今日</button></div>
 <div class="physTabs vectorTabs" aria-label="课堂主题">${Object.entries(vectorModes).map(([k,item])=>`<button aria-pressed="${vecMode===k}" onclick="vectorOpen('${k}')">${item.title}</button>`).join('')}</div>
 <article class="card box stack"><h2>${l.title}</h2><p>${esc(l.intro)}</p>
 <div class="vectorLegend">${vecMode==='circle'?'<span class="vecA">● P/Q 直线端点</span><span class="vecB">● 圆</span><span class="vecC">● 垂足与交点</span>':'<span class="vecA">● a · A</span><span class="vecB">● b · B</span>'+(vecMode==='sum'?'<span class="vecC">● a+b · C</span>':'<span class="vecC">● 垂足 H</span>')}</div>
 <div id="vectorBoard" class="jxgbox vectorBoard" role="img" aria-label="可拖动点的坐标图；使用下方坐标滑杆也可控制"></div><p id="vecStatus" role="status" class="small">正在加载图形组件… 坐标控制始终可用。</p>
 <div class="vectorControls">${vectorInputs()}</div>
 <div class="wrap vecPresets">${vectorPresets[vecMode].map(([name],j)=>`<button class="outline" onclick="vectorPreset(${j})">${esc(name)}</button>`).join('')}<button class="txt" onclick="vectorReset()">复位</button></div>
 <div id="vectorResult" class="notice vectorResult" aria-live="polite">${vectorResults()}</div>
 <details class="small"><summary>图形组件：JSXGraph 1.14.4 · MIT</summary><p>上图使用本地化的开源图形引擎，教学内容是月白原创。<a target="_blank" href="https://github.com/jsxgraph/jsxgraph" rel="noopener noreferrer">查看项目源码</a>（联网）。</p><pre class="vectorLicense">${esc(credit)}</pre></details></article>
 <article class="card box stack"><h2>动手验证</h2><p>${esc(l.task)}</p></article><article class="card box stack" id="vectorQuiz">${vectorQuiz()}</article>
 <article class="card box stack"><h2>独立练习 · ${esc(n.title)}</h2><p>图解和随堂判断不记录学习时长或正式成绩。完成讲解后做五题独立练习，隔日换另一题组验收。</p><div class="xTestRow"><div><b>${count} 道独立新题</b><small>${microWholePacks(n.id).length} 个专属五题组</small></div><button class="primary" onclick="nodeMicro('${n.id}')">专项微测</button></div><button class="outline" onclick="treeJump('${n.id}')">看知识点与验收记录</button></article></section>`
}
function vectorNorm(key,v){const f=vectorFields(vecMode).find(a=>a[0]===key);if(!f||!Number.isFinite(Number(v)))return null;return Math.max(f[2],Math.min(f[3],Math.round(Number(v))))}
function vectorChange(k,v){const x=vectorNorm(k,v);if(x===null)return;vecState[k]=x;vectorUpdate()}
function vectorPreset(j){const preset=vectorPresets[vecMode][j];if(!preset)return;vecState={...preset[1]};vectorUpdate()}
function vectorReset(){vecState=vecDefaults(vecMode);vectorUpdate()}
function vectorUpdate(){
 if(vecUpdating)return;
 vecUpdating=true;
 try{
  for(const [k] of vectorFields(vecMode)){const elm=$('vec_'+k),val=$('vecv_'+k);if(elm)elm.value=String(vecState[k]);if(val)val.textContent=vecFmt(vecState[k])}
  if($('vectorResult'))$('vectorResult').innerHTML=vectorResults();
  if(vecBoard){for(const {p,x,y} of vecHandles){if(Math.abs(p.X()-vecState[x])>1e-7||Math.abs(p.Y()-vecState[y])>1e-7)p.setPosition(window.JXG.COORDS_BY_USER,[vecState[x],vecState[y]])}vecBoard.update()}
 }finally{vecUpdating=false}
}
function vectorEmbedded(){try{const v=JSON.parse($('vectorAsset')?.textContent||'null');return typeof v==='string'?v:''}catch{return ''}}
const vectorAssetPath='/assets/jsxgraph-1.14.4.js';
const vectorAssetHash='b45b9040a63b888f90eefb3514f47b25be94e0f785379452ccacffcf924e26b6';
const vectorAssetSRI='sha256-tFuQQKY7iI+Q7vs1FPR7Jb6U4PeFN5RSzKz/z5JOJrY=';
function vectorHttp(){return typeof location!=='undefined'&&['http:','https:'].includes(location.protocol)}
async function vectorSource(){
 const embedded=vectorEmbedded();if(embedded)return embedded;
 if(!vectorHttp())return '';
 const response=await fetch(vectorAssetPath,{credentials:'same-origin',redirect:'error',cache:'force-cache'});
 if(!response.ok)throw Error('图形组件下载失败');
 const raw=await response.text(),bytes=new TextEncoder().encode(raw);
 if(bytes.length!==996717||!globalThis.crypto?.subtle)throw Error('图形组件无法验证');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==vectorAssetHash)throw Error('图形组件校验失败');
 return raw
}
function vectorLibrary(){
 if(window.JXG?.JSXGraph)return Promise.resolve(window.JXG);
 if(vecLoad)return vecLoad;
 vecLoad=new Promise((resolve,reject)=>{
  const script=document.createElement('script'),embedded=vectorEmbedded();
  const done=()=>window.JXG?.JSXGraph?resolve(window.JXG):reject(Error('图形库未初始化'));
  if(embedded){script.textContent=embedded;document.head.appendChild(script);done()}
  else if(vectorHttp()){script.src=vectorAssetPath;script.integrity=vectorAssetSRI;script.onload=done;script.onerror=()=>{script.remove();reject(Error('图形库加载失败'))};document.head.appendChild(script)}
  else reject(Error('此离线副本未内置图形组件'))
 }).catch(e=>{vecLoad=null;throw e});
 return vecLoad
}
function vectorDetach(){
 ++vecToken;if(vecResize){vecResize.disconnect();vecResize=null}
 if(vecBoard){try{window.JXG.JSXGraph.freeBoard(vecBoard)}catch{}}
 vecBoard=null;vecHandles=[];
}
function vectorMount(){
 const container=$('vectorBoard');if(!container||typeof document.createElement!=='function')return;
 const token=++vecToken;
 vectorLibrary().then(J=>{
  if(view!=='vector'||token!==vecToken||$('vectorBoard')!==container)return;
  vectorDraw(J,container);
  $('vecStatus').textContent='拖动彩色端点，或使用下方滑杆。';
 }).catch(()=>{
  if(view!=='vector'||token!==vecToken||$('vectorBoard')!==container)return;
  vectorDetach();container.hidden=true;$('vecStatus').textContent='图形组件未加载。仍可调整坐标、查看计算，并按坐标在纸上作图。'
 })
}
function vectorDraw(J,container){
 const circle=vecMode==='circle',bound=circle?6:vecMode==='sum'?9:5;
 const board=J.JSXGraph.initBoard(container.id,{boundingbox:[-bound,bound,bound,-bound],axis:true,grid:true,keepaspectratio:true,showNavigation:false,showCopyright:false,pan:{enabled:false},zoom:{enabled:false,wheel:false,pinch:false},renderer:'svg',defaultAxes:{x:{strokeColor:'#a5a2bc',ticks:{strokeColor:'#bcb8d1',minorTicks:0}},y:{strokeColor:'#a5a2bc',ticks:{strokeColor:'#bcb8d1',minorTicks:0}}}});
 vecBoard=board;const A='#694ac4',B='#008677',C='#b24c86';
 const fixed=(x,y,attrs={})=>board.create('point',[x,y],{name:'',size:2,fixed:true,withLabel:false,visible:false,...attrs});
 const handle=(x,y,name,color)=>{
  const p=board.create('point',[vecState[x],vecState[y]],{name,size:6,strokeColor:color,fillColor:color,highlightFillColor:color,snapToGrid:true,snapSizeX:1,snapSizeY:1,label:{strokeColor:color,fontSize:14,offset:name==='A'||name==='P'?[8,10]:[8,-15]},showInfobox:false});
  vecHandles.push({p,x,y});p.on('drag',()=>{if(vecUpdating)return;const px=vectorNorm(x,p.X()),py=vectorNorm(y,p.Y());if(px===null||py===null)return;vecState[x]=px;vecState[y]=py;vectorUpdate()});return p
 };
 const arrow=(p,q,color,extra={})=>board.create('arrow',[p,q],{strokeColor:color,strokeWidth:3,highlight:false,fixed:true,...extra});
 const seg=(p,q,color,extra={})=>board.create('segment',[p,q],{strokeColor:color,strokeWidth:2,highlight:false,fixed:true,dash:2,...extra});
 const O=fixed(0,0,{name:'O',withLabel:true,visible:true,label:{offset:[-16,-12]},fillColor:'#77738d',strokeColor:'#77738d'});
 if(circle){
  const P=handle('px','py','P',A),Q=handle('qx','qy','Q',A);
  const qSafe=fixed(()=>circleMath(vecState).valid?vecState.qx:vecState.px+1,()=>circleMath(vecState).valid?vecState.qy:vecState.py);
  board.create('line',[P,qSafe],{strokeColor:A,strokeWidth:3,highlight:false,fixed:true,visible:()=>circleMath(vecState).valid});
  const R=fixed(()=>vecState.r,0);
  board.create('circle',[O,R],{strokeColor:B,strokeWidth:3,highlight:false,fillColor:B,fillOpacity:.06,fixed:true});
  const H=fixed(()=>circleMath(vecState).h[0],()=>circleMath(vecState).h[1],{name:'H',withLabel:true,visible:()=>{const m=circleMath(vecState);return m.valid&&m.C!==0},strokeColor:C,fillColor:C});
  seg(O,H,C,{visible:()=>circleMath(vecState).valid});
  for(let j=0;j<2;j++)fixed(()=>circleMath(vecState).hits[j]?.[0]??0,()=>circleMath(vecState).hits[j]?.[1]??0,{name:j?'N':'M',visible:()=>circleMath(vecState).count===2,withLabel:true,size:4,strokeColor:C,fillColor:C});
 }else{
  const P=handle('ax','ay','A',A),Q=handle('bx','by','B',B);
  arrow(O,P,A,{visible:()=>vectorMath(vecState).aa>0});arrow(O,Q,B,{visible:()=>vectorMath(vecState).bb>0});
  if(vecMode==='sum'){
   const S=fixed(()=>vectorMath(vecState).sum[0],()=>vectorMath(vecState).sum[1],{name:'C',withLabel:true,visible:()=>{const m=vectorMath(vecState);return m.aa>0&&m.bb>0&&m.sum.some(x=>x!==0)},strokeColor:C,fillColor:C});
   seg(P,S,B,{visible:()=>vectorMath(vecState).bb>0});seg(Q,S,A,{visible:()=>vectorMath(vecState).aa>0});
   arrow(O,S,C,{visible:()=>vectorMath(vecState).sum.some(x=>x!==0)})
  }else{
   // Project b on a; direction hidden when a is zero.
   const H=fixed(()=>{const m=vectorMath(vecState);return m.aa?m.dot*m.a[0]/m.aa:0},()=>{const m=vectorMath(vecState);return m.aa?m.dot*m.a[1]/m.aa:0},{name:'H',withLabel:true,visible:()=>{const m=vectorMath(vecState);return m.aa>0&&m.dot!==0&&m.dot!==m.aa&&m.cross!==0},strokeColor:C,fillColor:C});
   seg(Q,H,C,{visible:()=>vectorMath(vecState).aa>0&&vectorMath(vecState).bb>0});
   // Right projection segment and signed scalar are a visual aid; angle computed algebraically.
  }
 }
 if(typeof ResizeObserver==='function'){vecResize=new ResizeObserver(()=>{if(vecBoard!==board)return;const w=Math.round(container.clientWidth),h=Math.round(container.clientHeight);if(w>20&&h>20&&(Math.abs(w-board.canvasWidth)>2||Math.abs(h-board.canvasHeight)>2))board.resizeContainer(w,h,true)});vecResize.observe(container)}
 vectorUpdate()
}
async function offlineWithVector(){
 try{flash('正在准备完整离线自习室…');const raw=await vectorSource();offline(raw);if(!raw)flash('此副本未内置图形组件，保留坐标计算与练习。');else flash('离线自习室已准备好，含图形组件。')}
 catch{offline('');flash('图形组件未能校验，已导出基础离线版。')}
}
