/* V9: four reversible, in-session experiments. No assessment or progress is written by exploring. */
const xLabNames=['集合数轴','二次不等式','指数与对数','动态单位圆'];
const xLabNodes=[['m02'],['m06'],['m12','m13','m14'],['m16']];
const xLabIntro=[
 ['给集合画一条数轴','移动 A、B 的端点并切换开闭，再选交集、并集或补集。重点看只接触一个端点时发生什么。','并集别漏两边；交集要同时满足；补集先确定全集。'],
 ['把不等式变成看图','调节零点、开口和不等号，比较曲线上下与数轴上的解集。试试两个根、重根和没有实根。','先求根，再分区判符号，最后检查等号。'],
 ['指数和对数互换','切换底数，移动指数。观察两个点的坐标交换，以及曲线关于 y = x 的对称关系。','指数值始终大于 0；对数真数必须大于 0，底数不能等于 1。'],
 ['转动单位圆','滑动角度，让半径绕一圈或往回转，读出横纵坐标。先猜符号，再看图验证。','余弦看横坐标，正弦看纵坐标；逆时针是正角，顺时针是负角。']
];
const xLabChecks=[
 ['A=[−3,1)，B=(1,4]，那么 A ∪ B 是？',['[−3,4]','[−3,1) ∪ (1,4]','∅'],'1','1 两边都不包含，故仍有缺口。A 与 B 都要保留。'],
 ['解 −(x−2)(x+1) ≥ 0。',['(−∞,−1] ∪ [2,+∞)','(−1,2)','[−1,2]'],'2','开口向下，两根之间非负；含等号，两个零点都要保留。'],
 ['若 y = log₂ x，点 (8,3) 的对应指数函数点是？',['(3,8)','(8,3)','(−3,8)'],'0','2³=8，交换横纵坐标，指数图上的点为 (3,8)。'],
 ['角 −150° 的正弦、余弦分别是什么符号？',['正、负','负、正','负、负'],'2','−150° 加 360° 是 210°，终边落在第三象限，横纵坐标都为负。']
];
let xLabU=0, xLabAnswer=-1;
const xLabFresh=u=>[
 {al:-3,ar:1,bl:0,br:3,ac:1,ad:0,bc:1,bd:1,op:0},
 {mode:2,a:1,r:-2,s:2,op:0},
 {base:2,t:1},
 {angle:30}
][u];
let xLabState=xLabFresh(0);
const xN=n=>String(+n.toFixed(5)).replace('-','−');
const xColors={purple:'#6942bd',teal:'#087c73',orange:'#bd591f',ink:'#58516d',light:'#e5e1f0',gray:'#a7a0b8'};
const xSeg=(l,r,lc=false,rc=false)=>({l,r,lc:!!lc,rc:!!rc});
const xContains=(q,x)=>(q.l<x||q.l===x&&q.lc)&&(x<q.r||x===q.r&&q.rc);
function xIntervals(edges,predicate){
 const e=[...new Set(edges)].sort((a,b)=>a-b), b=[-Infinity,...e,Infinity], out=[];
 function add(q){
  const prev=out.at(-1);
  if(prev&&prev.r===q.l&&(prev.rc||q.lc)){prev.r=q.r;prev.rc=q.rc}
  else out.push(q);
 }
 for(let i=0;i<b.length-1;i++){
  const l=b[i],r=b[i+1],probe=!Number.isFinite(l)?(Number.isFinite(r)?r-1:0):!Number.isFinite(r)?l+1:(l+r)/2;
  if(predicate(probe))add(xSeg(l,r));
  if(Number.isFinite(r)&&predicate(r))add(xSeg(r,r,true,true));
 }
 return out;
}
function xIntervalText(q){
 if(q.l===q.r)return '{'+xN(q.l)+'}';
 return (q.lc?'[':'(')+(q.l===-Infinity?'−∞':xN(q.l))+', '+(q.r===Infinity?'+∞':xN(q.r))+(q.rc?']':')');
}
const xSetText=a=>a.length?a.map(xIntervalText).join(' ∪ '):'∅';
function xSets(s){
 const A=xSeg(s.al,s.ar,s.ac,s.ad),B=xSeg(s.bl,s.br,s.bc,s.bd);
 return {A,B,C:xIntervals([A.l,A.r,B.l,B.r],x=>s.op===0?xContains(A,x)&&xContains(B,x):s.op===1?xContains(A,x)||xContains(B,x):!xContains(A,x))};
}
const xOps=['>','≥','<','≤'];
function xQuad(s){
 const {mode,a,r,s:root,op}=s;
 const roots=mode===2?[r,root]:mode===1?[r]:[];
 const fn=x=>a*(mode===2?(x-r)*(x-root):mode===1?(x-r)**2:(x-r)**2+1);
 const match=y=>[y>0,y>=0,y<0,y<=0][op];
 const result=xIntervals(roots,x=>match(fn(x)));
 const factor=n=>n===0?'x':'(x '+(n>0?'−':'+')+' '+Math.abs(n)+')';
 const expr=(a===-1?'−':'')+(mode===2?factor(r)+factor(root):mode===1?factor(r)+'²':'['+factor(r)+'² + 1]');
 return {fn,roots,result,expr}
}
const xGcd=(a,b)=>b===0?Math.abs(a):xGcd(b,a%b);
function xRadians(deg){
 if(!deg)return '0';
 const g=xGcd(deg,180),n=deg/g,d=180/g;
 return (n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π'+(d===1?'':'/'+d)
}
function xTrig(deg){
 const rad=deg*Math.PI/180,dx=Math.cos(rad),dy=Math.sin(rad);
 const exact=v=>{
  const abs=Math.abs(v), special=[[0,'0'],[.5,'1/2'],[Math.SQRT1_2,'√2/2'],[Math.sqrt(3)/2,'√3/2'],[1,'1']].find(([n])=>Math.abs(n-abs)<1e-9);
  return special?(v<-1e-9?'−':'')+special[1]:'≈ '+xN(v)
 };
 const quadrant=((deg%360)+360)%360;
 return {rad,dx,dy,cos:exact(dx),sin:exact(dy),radian:xRadians(deg),where:quadrant%90===0?['正 x 轴','正 y 轴','负 x 轴','负 y 轴'][quadrant/90]:'第'+['一','二','三','四'][Math.floor(quadrant/90)]+'象限'}
}
function xPower(base,t){
 const val=base**t,n=base<1?Math.round(1/base):base,p=base<1?-t:t;
 return {val,exact:p<0?'1/'+n**(-p):String(n**p),label:base<1?'1/'+n:String(n),direction:base<1?'递减':'递增'}
}
const xLine=(x1,y1,x2,y2,c,w=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''} stroke-linecap="round"/>`;
const xLabel=(x,y,t,c=xColors.ink,size=18,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}" font-weight="600">${t}</text>`;
const xPoint=(x,y,c,closed=true,r=5.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${closed?c:'#fff'}" stroke="${c}" stroke-width="2.5"/>`;
function xSvg(body,h,description){return `<svg viewBox="0 0 480 ${h}" role="img" aria-label="${esc(description)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`}
const xNumber=x=>240+x*34;
function xAxis(y,segments,c,label){
 const X=xNumber;let v=xLine(27,y,453,y,xColors.gray,1.4)+xLabel(14,y+5,label,c,16);
 for(let j=-5;j<=5;j++)v+=xLine(X(j),y-3,X(j),y+3,xColors.gray)+xLabel(X(j),y+23,xN(j),xColors.ink,17);
 for(const {l,r,lc,rc} of segments){
  const left=Number.isFinite(l),right=Number.isFinite(r),L=left?X(l):29,R=right?X(r):451;
  if(L!==R)v+=xLine(L,y,R,y,c,6);
  if(left)v+=xPoint(L,y,c,lc);else v+=`<path d="M40 ${y-7}L26 ${y}L40 ${y+7}" fill="none" stroke="${c}" stroke-width="3"/>`;
  if(right&&R!==L)v+=xPoint(R,y,c,rc);else if(!right)v+=`<path d="M440 ${y-7}L454 ${y}L440 ${y+7}" fill="none" stroke="${c}" stroke-width="3"/>`;
 }
 return v;
}
function xSetDrawing(s,z){
 return xSvg(xAxis(34,[z.A],xColors.purple,'A')+xAxis(100,[z.B],xColors.orange,'B')+xAxis(166,z.C,xColors.teal,['交','并','补'][s.op]),205,'A、B 与结果数轴；空心端点不含，实心端点包含。结果 '+xSetText(z.C));
}
function xCurve(fn,L,R,X,Y,c,w=3.5){
 const points=Array.from({length:301},(_,i)=>{const x=L+(R-L)*i/300;return X(x).toFixed(2)+','+Y(fn(x)).toFixed(2)}).join(' ');
 return `<polyline points="${points}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
}
function xQuadDrawing(s,z){
 const X=xNumber,Y=y=>117-y*11;let axes='', sign='';
 for(let i=-5;i<=5;i++)axes+=xLine(X(i),14,X(i),220,xColors.light)+xLabel(X(i),132,xN(i),xColors.ink,16);
 for(let i=-8;i<=8;i+=4)if(i)axes+=xLine(29,Y(i),451,Y(i),xColors.light)+xLabel(233,Y(i)-4,xN(i),xColors.ink,16,'end');
 axes+=xLine(26,Y(0),454,Y(0),xColors.gray,1.7)+xLine(240,10,240,223,xColors.gray,1.7)+xLabel(464,110,'x')+xLabel(252,20,'y');
 const bounds=[-6,...z.roots,6];
 for(let j=0;j<bounds.length-1;j++){const mid=(bounds[j]+bounds[j+1])/2;sign+=xLabel(X(mid),245,z.fn(mid)>0?'+':'−',z.fn(mid)>0?xColors.teal:xColors.orange,20)}
 for(const r of z.roots){axes+=xPoint(X(r),Y(0),xColors.purple,true,4.5);sign+=xLabel(X(r),245,'0',xColors.ink,17)}
 return xSvg(axes+`<defs><clipPath id="xQuadClip"><rect x="26" y="9" width="428" height="213"/></clipPath></defs><g clip-path="url(#xQuadClip)">${xCurve(z.fn,-6.3,6.3,X,Y,xColors.purple)}</g>`+sign+xAxis(271,z.result,xColors.teal,'解'),308,'抛物线符号与解集 '+xSetText(z.result));
}
function xExpDrawing(s,z){
 // Equally scaled axes are essential for geometric reflection.
 const X=x=>132+x*30,Y=y=>322-y*30;let g='';
 for(let i=-3;i<=10;i++){g+=xLine(X(i),15,X(i),420,xColors.light)+xLine(30,Y(i),448,Y(i),xColors.light);if(i!==0&&i%2===0){g+=xLabel(X(i),Y(0)+17,xN(i),xColors.ink,16)+xLabel(X(0)-7,Y(i)+4,xN(i),xColors.ink,16,'end')}}
 g+=xLine(29,Y(0),452,Y(0),xColors.gray,1.6)+xLine(X(0),13,X(0),420,xColors.gray,1.6)+xLabel(464,Y(0)+4,'x')+xLabel(X(0)+10,14,'y');
 g+=xLine(X(-3),Y(-3),X(10),Y(10),xColors.gray,2,'5 4');
 // Construct log via inverse coordinate pairs to avoid log(0).
 const inverse=Array.from({length:301},(_,i)=>{const t=-3.25+i*6.5/300;return X(s.base**t).toFixed(2)+','+Y(t).toFixed(2)}).join(' ');
 g+=`<defs><clipPath id="xExpClip"><rect x="29" y="12" width="423" height="408"/></clipPath></defs><g clip-path="url(#xExpClip)">${xCurve(t=>s.base**t,-3.25,3.25,X,Y,xColors.purple)}<polyline points="${inverse}" fill="none" stroke="${xColors.teal}" stroke-width="3.5"/>${xLine(X(s.t),Y(z.val),X(z.val),Y(s.t),xColors.orange,1.8,'4 4')}${xPoint(X(s.t),Y(z.val),xColors.purple)}${xPoint(X(z.val),Y(s.t),xColors.teal)}</g>`;
 return xSvg(g,430,'紫色指数曲线、绿色对数曲线，灰色虚线 y=x。对应点 '+xN(s.t)+', '+z.exact+' 与 '+z.exact+', '+xN(s.t));
}
function xCircleDrawing(s,z){
 const cx=240,cy=154,R=119,X=v=>cx+v*R,Y=v=>cy-v*R,p=X(z.dx),q=Y(z.dy);
 let g=xLine(85,cy,405,cy,xColors.gray,1.5)+xLine(cx,12,cx,299,xColors.gray,1.5)+`<circle cx="${cx}" cy="${cy}" r="${R}" stroke="${xColors.light}" stroke-width="3" fill="#fff"/>`+xLine(85,cy,405,cy,xColors.gray,1.5)+xLine(cx,12,cx,299,xColors.gray,1.5);
 for(const d of [0,90,180,270]){const a=d*Math.PI/180;g+=xLabel(X(Math.cos(a)*1.18),Y(Math.sin(a)*1.18)+5,d+'°',xColors.ink,18)}
 const arcR=36, steps=Math.max(1,Math.ceil(Math.abs(s.angle)/5)),points=Array.from({length:steps+1},(_,i)=>{const a=z.rad*i/steps;return (cx+arcR*Math.cos(a)).toFixed(2)+','+(cy-arcR*Math.sin(a)).toFixed(2)}).join(' ');
 g+=xLine(cx,cy,p,cy,xColors.purple,5)+xLine(p,cy,p,q,xColors.teal,5)+xLine(cx,cy,p,q,xColors.orange,3)+`<polyline points="${points}" fill="none" stroke="${xColors.orange}" stroke-width="2.5" />`+xPoint(p,q,xColors.orange,true,6);
 return xSvg(g,310,'单位圆。角 '+s.angle+' 度，'+z.where+'，余弦 '+z.cos+'，正弦 '+z.sin);
}
function xLabRead(u,s){
 const c=xColors;
 if(u===0){const z=xSets(s);return {plot:xSetDrawing(s,z),formula:['A ∩ B','A ∪ B','ℝ ∖ A'][s.op]+' = '+xSetText(z.C),note:`<b>A = ${xIntervalText(z.A)}　 B = ${xIntervalText(z.B)}</b><p>${['紫色橙色都有的地方才保留。','紫色或橙色任一覆盖就保留；两边都不含的接触点仍是缺口。','从全体实数中去掉 A；B 不参与这次运算。'][s.op]} 实心包含端点，空心不包含。</p>`,proof:'逐个检查区间中间及端点：'+['属于 A 且属于 B','属于 A 或属于 B（至少一边）','不属于 A'][s.op]+'，就留下对应的数。'+(z.C.length?'用括号写清开闭，单独的点写成集合。':'没有数字满足条件，结果为空集。')}}
 if(u===1){const z=xQuad(s);return {plot:xQuadDrawing(s,z),formula:z.expr+' '+xOps[s.op]+' 0',note:`<b>解集：${xSetText(z.result)}</b><p>${z.roots.length===2?'两个不同零点 '+z.roots.map(xN).join(' 和 ')+'；中间为'+(s.a===1?'负':'正')+'，外侧为'+(s.a===1?'正':'负')+'。':z.roots.length===1?'重根 '+xN(s.r)+'；根两侧同为'+(s.a===1?'正':'负')+'，根处为零。':'无实根；所有实数处都为'+(s.a===1?'正':'负')+'。'}<br>上方曲线和下方绿色解集对应。</p>`,proof:'先令二次式等于 0 → '+(z.roots.length?'找到零点 '+z.roots.map(xN).join('、'):'平方加 1 不可能为零')+' → 从各区间任选一点判正负。'+([1,3].includes(s.op)?'不等号有等号，零点也满足。':'严格不等号不允许零点。')}}
 if(u===2){const z=xPower(s.base,s.t);return {plot:xExpDrawing(s,z),formula:`(${z.label})^(${xN(s.t)}) = ${z.exact}`,note:`<b>log<sub>${z.label}</sub>(${z.exact}) = ${xN(s.t)}</b><p>指数点 (${xN(s.t)}, ${z.exact}) ↔ 对数点 (${z.exact}, ${xN(s.t)})。两个函数都${z.direction}。</p><p class="xLegend"><span style="color:${c.purple}">● 指数</span><span style="color:${c.teal}">● 对数</span><span>┄ y = x</span></p>`,proof:'指数式和对数式是同一个关系：a^t=b ⇔ logₐ b=t。指数定义域为 ℝ、值域为 (0,+∞)；对数正好交换定义域和值域。底数大于 1 时递增，介于 0 与 1 时递减。'}}
 const z=xTrig(s.angle);return {plot:xCircleDrawing(s,z),formula:xN(s.angle)+'° = '+z.radian,note:`<b>${z.where}　 P = (${z.cos}, ${z.sin})</b><p class="xLegend"><span style="color:${c.purple}">cos θ = ${z.cos}</span><span style="color:${c.teal}">sin θ = ${z.sin}</span></p><p>橙线长 1；紫色水平投影是余弦的有符号长度，绿色竖直投影对应正弦。</p>`,proof:'单位圆半径是 1，所以 P=(cosθ,sinθ)，且 cos²θ+sin²θ=1。180° = π 弧度，360° = 2π。同终边的角相差整圈，三角函数值相同。'}
}
function xLabTabs(active=-1){
 return `<div class="xLabNav" aria-label="课堂实验">${labTitles.map((name,u)=>`<button aria-pressed="${active===u}" onclick="labOpen(${u})">${name}</button>`).join('')}${xLabNames.map((name,u)=>`<button aria-pressed="${active===u+3}" onclick="xLabOpen(${u})">${name}</button>`).join('')}</div>`
}
function xLabOpen(u=0){closeDlg();xLabU=u;xLabState=xLabFresh(u);xLabAnswer=-1;go('classroom9')}
function xLabRange(n,label,min,max,step=1){
 return `<label class="labRange"><span>${label}</span><input id="xRange_${n}" type="range" min="${min}" max="${max}" step="${step}" value="${xLabState[n]}" oninput="xLabChange('${n}',+this.value)" aria-label="${label}"><output id="xOut_${n}">${xN(xLabState[n])}</output></label>`
}
function xLabPick(n,values,labels,title){
 return `<div class="labField">${title}<div class="labPicks xPicks">${values.map((v,i)=>`<button data-xkey="${n}" data-xvalue="${v}" aria-pressed="${xLabState[n]===v}" onclick="xLabChange('${n}',${v})">${esc(labels[i])}</button>`).join('')}</div></div>`
}
function xLabControls(){
 const s=xLabState;
 if(xLabU===0)return xLabPick('op',[0,1,2],['交集','并集','A 补集（ℝ）'],'运算')+
  `<div class="xGroup"><b style="color:${xColors.purple}">集合 A</b>${xLabRange('al','A 左端',-5,s.ar-1)}${xLabRange('ar','A 右端',s.al+1,5)}${xLabPick('ac',[0,1],['左开 ○','左闭 ●'],'左端')}${xLabPick('ad',[0,1],['右开 ○','右闭 ●'],'右端')}</div><div class="xGroup"><b style="color:${xColors.orange}">集合 B</b>${xLabRange('bl','B 左端',-5,s.br-1)}${xLabRange('br','B 右端',s.bl+1,5)}${xLabPick('bc',[0,1],['左开 ○','左闭 ●'],'左端')}${xLabPick('bd',[0,1],['右开 ○','右闭 ●'],'右端')}</div>`;
 if(xLabU===1)return xLabPick('mode',[2,1,0],['两个根','重根','无实根'],'根的情况')+xLabPick('a',[1,-1],['向上','向下'],'开口')+xLabRange('r','左根 / 轴',-4,3)+`<div id="xSecond" ${s.mode===2?'':'hidden'}>${xLabRange('s','右根',s.r+1,4)}</div>`+xLabPick('op',[0,1,2,3],['> 0','≥ 0','< 0','≤ 0'],'不等号');
 if(xLabU===2)return xLabPick('base',[2,3,0.5,1/3],['2','3','1/2','1/3'],'底数 a')+xLabRange('t','指数 t',-2,2);
 return xLabRange('angle','角度 θ',-360,360,15)+xLabPick('angle',[-90,0,30,45,90,150,180,270,360],['−90°','0°','30°','45°','90°','150°','180°','270°','360°'],'常见角');
}
function xLabChange(n,v){
 const s=xLabState;s[n]=v;
 if(xLabU===1&&s.s<=s.r)s.s=s.r+1;
 xLabPaint()
}
function xLabPaint(){
 const s=xLabState,z=xLabRead(xLabU,s);
 $('xLabPlot').innerHTML=z.plot;$('xLabFormula').textContent=z.formula;$('xLabReading').innerHTML=z.note;$('xLabProof').textContent=z.proof;
 if(xLabU===0){for(const k of ['a','b']){$('xRange_'+k+'l').max=s[k+'r']-1;$('xRange_'+k+'r').min=s[k+'l']+1}}
 if(xLabU===1){$('xRange_s').min=s.r+1;$('xSecond').hidden=s.mode!==2}
 for(const n of Object.keys(s)){const el=$('xRange_'+n);if(el){el.value=s[n];$('xOut_'+n).textContent=xN(s[n])}}
 for(const el of document.querySelectorAll('[data-xkey]'))el.setAttribute('aria-pressed',String(s[el.dataset.xkey]===+el.dataset.xvalue))
}
function xLabReset(){xLabState=xLabFresh(xLabU);xLabPaint()}
function xLabQuiz(){
 const [q,opts,right,why]=xLabChecks[xLabU],a=xLabAnswer;
 return `<h2>合上图，自己想一题</h2><p>${q}</p><div class="labAnswers">${opts.map((v,i)=>`<button aria-pressed="${a===i}" class="${a===i?(a===+right?'right':'miss'):''}" onclick="xLabChoose(${i})"><b>${letters[i]}</b>${v}</button>`).join('')}</div><div id="xLabGrade" class="labGrade" aria-live="polite" tabindex="-1">${a<0?'':`<p><b class="${a===+right?'success':'warn'}">${a===+right?'正确！':'再想一想。'}</b> ${a===+right?why:'先回忆上方的方法，自己再判断一次。'}</p>`}</div>`
}
function xLabChoose(i){xLabAnswer=i;$('xLabQuiz').innerHTML=xLabQuiz();$('xLabGrade').focus({preventScroll:true})}
function xLabPage(){
 const u=xLabU,s=xLabState,z=xLabRead(u,s),[title,desc,method]=xLabIntro[u];
 return `<section class="mathLab stack xLab"><div class="between"><h1>数学互动课堂</h1><button class="txt" onclick="go('plan')">回今日</button></div>${xLabTabs(u+3)}
 <article class="card xStudio"><div class="labPrompt"><span><strong>${title}</strong><p>${desc}</p></span><button class="outline" onclick="xLabReset()">复位</button></div><div class="labGrid"><div class="labLeft"><div class="labFormula" id="xLabFormula">${esc(z.formula)}</div><div id="xLabPlot" class="xPlot">${z.plot}</div><div id="xLabReading" class="labReading" aria-live="polite">${z.note}</div></div><div class="labRight stack"><div class="labInputs">${xLabControls()}</div><div class="notice">${method}</div><details class="labWhy"><summary>为什么？看推导</summary><p id="xLabProof">${z.proof}</p></details></div></div></article>
 <div class="card box stack labQuiz" id="xLabQuiz">${xLabQuiz()}</div>
 <div class="card box stack"><h2>独立练习</h2><p>互动和随堂自测仅用于理解，不记录成绩，也不代表已掌握。正式练习可选择五道新题；隔日另选一组回测。</p>${xLabNodes[u].map(id=>{const n=topicById.get(id),fresh=n.match.filter(k=>all.has(k)&&!priorList.has(k)&&!data.help.includes(k)&&!data.redo?.includes(k)).length;return `<div class="xTestRow"><div><b>${n.title}</b><small>${fresh} 道独立新题</small></div><button class="primary" onclick="nodeMicro('${id}')">${data.micro?'继续未交卷':'专项微测'}</button><button class="txt" onclick="treeJump('${id}')">知识点</button></div>`}).join('')}${u<3?`<button class="outline" onclick="xLabOpen(${u+1})">下一课 · ${xLabNames[u+1]}</button>`:''}</div></section>`
}
