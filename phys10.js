/* V10: a three-lesson one-dimensional mechanics classroom.
   Exploratory state and checkpoint answers remain in this session only. */
const physNames=['位置与位移','速度与加速度','匀变速与图像'];
const physNodes=['p01','p02','p03'];
const physIntro=[
 ['沿小路走两段','调两段的距离和方向，再反转坐标正方向。试着回到起点，观察路程和位移是否一起归零。','位移是末位置减初位置，路程是沿轨迹累计的长度。规定正方向不改变真实运动。'],
 ['负速度不一定在减速','假设沿直线匀变速，改变初速度、末速度与经历时间。看速度差的箭头，再判断速率怎么变。','a = (v − v₀) / Δt。速度与加速度同向时速率增大，反向时速率减小；跨零后需要分段判断。'],
 ['速度图像的面积与刹车','改变初速度、加速度和时间。对照 v–t 与 x–t 图：若速度过零，带符号面积相加和面积绝对值相加会得出什么？','v–t 图的斜率是加速度，带符号面积是位移；x–t 图的斜率是速度。刹停后静止不等于继续匀变速。']
];
const physChecks=[
 ['取西为正。先向东 6 m，再向西 1 m，位移与路程分别是多少？',['+5 m、7 m','−5 m、7 m','−7 m、5 m'],1,'向东是负，位移 −6+1=−5 m；路程 6+1=7 m。'],
 ['速度为 −4 m/s，加速度为 −1 m/s²，此刻速率如何？',['增大','减小','不变'],0,'二者均为负，方向相同，速度的绝对值增大。'],
 ['v₀=8 m/s、a=−4 m/s² 的车制动，2 s 末停稳后保持静止。5 s 末位移是多少？',['5 m','8 m','10 m'],1,'停稳时间 2 s，前两秒三角形面积 8×2/2=8 m；后三秒位移 0。']
];
const physFresh=u=>[
 {d1:5,dir1:1,d2:2,dir2:-1,positive:-1,t:4},
 {v0:-4,v1:-8,t:2},
 {v0:4,a:-2,t:4,brake:0,graph:0}
][u];
let physU=0,physState=physFresh(0),physAnswer=-1;
const pc={pos:'#087c73',neg:'#bd591f',line:'#6942bd',gray:'#8c849e',ink:'#514967',light:'#e6e2f0'};
const pf=v=>xN(Math.abs(v)<1e-10?0:v);
const pfSign=v=>v>1e-10?'+'+pf(v):pf(v);
const pfApprox=v=>Math.abs(v-Number(v.toFixed(2)))>1e-8?'≈ '+String(+v.toFixed(2)).replace('-','−'):pf(v);
function physPath(s){
 const b=s.d1*s.dir1, c=b+s.d2*s.dir2, dx=s.positive*c, path=s.d1+s.d2;
 return {b,c,dx,path,avg:dx/s.t,speed:path/s.t,first:s.positive*b,second:s.positive*(c-b)};
}
function physVelocity(s){
 const dv=s.v1-s.v0,a=dv/s.t,cross=s.v0*s.v1<0;
 const sense=a===0?(s.v0===0?'全程静止':'速率不变'):cross?'先减小到 0，再反向增大':Math.abs(s.v1)>Math.abs(s.v0)?'速率增大':'速率减小';
 return {dv,a,cross,sense,zero:cross?-s.v0/a:null};
}
function physMotion(s){
 const {v0,a,t}=s,zero=a!==0?-v0/a:null,canBrake=v0*a<0;
 const stop=!!s.brake&&canBrake?zero:null, moving=stop===null?t:Math.min(t,stop);
 const fn=v=>v0+a*v;
 const integral=v=>v0*v+a*v*v/2;
 const vAt=q=>q>=moving&&stop!==null&&q>=stop?0:fn(q);
 const xAt=q=>integral(Math.min(q,moving));
 const cut=[0];if(zero!==null&&zero>0&&zero<moving)cut.push(zero);cut.push(moving);
 if(moving<t)cut.push(t);
 const segments=[];
 let plus=0,minus=0;
 for(let i=0;i<cut.length-1;i++){
  const lo=cut[i],hi=cut[i+1],vl=vAt(lo),vh=vAt(hi),area=(vl+vh)*(hi-lo)/2;
  if(area>=0)plus+=area;else minus+=area;
  segments.push({lo,hi,vl,vh,area});
 }
 const end=vAt(t),dx=plus+minus,path=plus-minus;
 return {zero,stop,moving,end,dx,path,plus,minus,segments,canBrake,turned:stop===null&&zero!==null&&zero>0&&zero<t,vAt,xAt};
}
function physArrow(x1,y,x2,color,w=4){
 if(Math.abs(x2-x1)<.5)return xPoint(x1,y,color,true,5);
 const d=Math.sign(x2-x1);
 return xLine(x1,y,x2,y,color,w)+`<path d="M${x2-d*10} ${y-6}L${x2} ${y}L${x2-d*10} ${y+6}" fill="none" stroke="${color}" stroke-width="${w-1}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function physPathPlot(s,z){
 const span=Math.max(4,Math.ceil(Math.max(Math.abs(z.b),Math.abs(z.c))/4)*4),X=v=>240+v*175/span;
 let g=xLabel(53,31,'西',pc.ink,18)+xLabel(426,31,'东',pc.ink,18)+xLine(X(0),40,X(0),224,pc.gray,1.5,'5 5');
 const lanes=[[0,z.b,74,pc.line,'第一段'],[z.b,z.c,127,pc.neg,'第二段'],[0,z.c,180,pc.pos,'位移']];
 for(const [l,r,y,col,label] of lanes){
  g+=xLabel(10,y-12,label,col,17,'start')+xLine(59,y,421,y,pc.light,1.5)+physArrow(X(l),y,X(r),col)+xPoint(X(l),y,col,false,4);
 }
 g+=xLine(57,228,423,228,pc.gray,1.6);
 for(let j=-2;j<=2;j++){const w=j*span/2;g+=xLine(X(w),224,X(w),232,pc.gray,1.5)+xLabel(X(w),252,pfSign(s.positive*w),pc.ink,18)}
 g+=xLabel(463,251,'x/m',pc.ink,16,'end');
 g+=physArrow(240,23,240+s.positive*62,pc.pos,3)+xLabel(240+s.positive*64,12,'正方向',pc.pos,16);
 return xSvg(g,270,'物理西在左、东在右；取'+(s.positive===1?'东':'西')+'为正。第一段 '+pfSign(z.first)+' m，第二段 '+pfSign(z.second)+' m，位移 '+pfSign(z.dx)+' m，路程 '+pf(z.path)+' m。');
}
function physVelPlot(s,z){
 const span=Math.max(2,Math.ceil(Math.max(Math.abs(s.v0),Math.abs(s.v1),Math.abs(z.dv))/2)*2),X=v=>240+v*172/span;
 let g=xLabel(61,26,'负方向',pc.ink,17)+xLabel(419,26,'正方向',pc.ink,17)+xLine(240,38,240,222,pc.gray,1.5,'5 4');
 for(const [v,y,col,title] of [[s.v0,75,pc.line,'初速度'],[s.v1,132,pc.pos,'末速度'],[z.dv,189,pc.neg,'速度差']]){
  g+=xLabel(12,y-13,title,col,17,'start')+xLine(59,y,421,y,pc.light,1.5)+physArrow(240,y,X(v),col)+xPoint(240,y,col,false,3.5);
 }
 g+=xLine(60,228,421,228,pc.gray,1.4);
 for(let i=-2;i<=2;i++){const v=i*span/2;g+=xLine(X(v),224,X(v),232,pc.gray)+xLabel(X(v),251,pfSign(v),pc.ink,18)}
 g+=xLabel(473,268,'m/s',pc.ink,17,'end');
 return xSvg(g,274,'速度分量的箭头。初速度 '+pfSign(s.v0)+'、末速度 '+pfSign(s.v1)+'、速度差 '+pfSign(z.dv)+' m/s。加速度 '+pfApprox(z.a)+' m/s²。');
}
function physGraph(s,z){
 const isX=!!s.graph,fn=isX?z.xAt:z.vAt,T=s.t,values=Array.from({length:121},(_,i)=>fn(T*i/120));
 if(z.zero!==null&&z.zero>=0&&z.zero<=T)values.push(fn(z.zero));
 const max=Math.max(1,...values.map(Math.abs)),span=Math.ceil(max/2)*2;
 const X=t=>61+365*t/T,Y=v=>145-v*100/span;
 let g=xLabel(12,19,isX?'x/m':'v/(m/s)',pc.ink,17,'start');
 for(let i=-2;i<=2;i++){const v=span*i/2;g+=xLine(61,Y(v),426,Y(v),pc.light)+xLabel(52,Y(v)+5,pf(v),pc.ink,17,'end')}
 for(let j=0;j<=4;j++){const tt=T*j/4;g+=xLine(X(tt),42,X(tt),250,pc.light)+xLabel(X(tt),271,pf(tt),pc.ink,17)}
 g+=xLine(60,40,60,250,pc.gray,1.8)+xLine(60,Y(0),426,Y(0),pc.gray,1.8)+xLabel(465,271,'t/s',pc.ink,17,'end');
 if(!isX){
  for(const p of z.segments){
   if(Math.abs(p.area)>1e-10){
    g+=`<polygon points="${X(p.lo)},${Y(0)} ${X(p.lo)},${Y(p.vl)} ${X(p.hi)},${Y(p.vh)} ${X(p.hi)},${Y(0)}" fill="${p.area>0?pc.pos:pc.neg}" fill-opacity=".22"/>`;
   }
   g+=xLine(X(p.lo),Y(p.vl),X(p.hi),Y(p.vh),pc.line,4);
  }
 }else{
  const points=Array.from({length:121},(_,i)=>`${X(T*i/120).toFixed(2)},${Y(fn(T*i/120)).toFixed(2)}`).join(' ');
  g+=`<polyline points="${points}" stroke="${pc.line}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 }
 if(z.zero!==null&&z.zero>0&&z.zero<T){
  g+=xLine(X(z.zero),44,X(z.zero),250,pc.gray,1.7,'4 4')+xPoint(X(z.zero),Y(fn(z.zero)),pc.neg,true,5);
  if(z.zero/T>.10&&z.zero/T<.90)g+=xLabel(X(z.zero),35,pfApprox(z.zero)+' s',pc.neg,16);
 }
 g+=xPoint(X(0),Y(fn(0)),pc.line,true,5)+xPoint(X(T),Y(fn(T)),pc.line,true,5);
 return xSvg(g,283,isX?'位置时间图。从 x=0 出发，末位置 '+pfApprox(z.dx)+' m。斜率表示速度。':'速度时间图。正面积 '+pfApprox(z.plus)+' m，负面积 '+pfApprox(z.minus)+' m；位移 '+pfApprox(z.dx)+' m，路程 '+pfApprox(z.path)+' m。');
}
function physMetric(label,value,unit){return `<div class="physMetric"><small>${label}</small><strong>${value}<span> ${unit}</span></strong></div>`}
function physRead(u,s){
 if(u===0){const z=physPath(s),p=s.positive===1?'东':'西';
  return {plot:physPathPlot(s,z),formula:`Δx = ${pfSign(z.first)} + (${pfSign(z.second)}) = ${pfSign(z.dx)} m`,
   note:`<div class="physMetrics">${physMetric('位移',pfSign(z.dx),'m')}${physMetric('路程',pf(z.path),'m')}${physMetric('平均速度',pfApprox(z.avg),'m/s')}${physMetric('平均速率',pfApprox(z.speed),'m/s')}</div><p>取向${p}为正：起点 O=0，第一段末位置 ${pfSign(z.first)} m，最终位置 ${pfSign(z.dx)} m。${z.dx===0?'回到了起点，位移为零。':'位移方向向'+(z.c>0?'东':'西')+'。'}</p>`,
   proof:`位移 Δx = x末 − x初 = ${pfSign(z.dx)} − 0 = ${pfSign(z.dx)} m；路程 s = ${s.d1} + ${s.d2} = ${z.path} m。平均速度 = 位移 / ${s.t} s；平均速率 = 路程 / ${s.t} s。正方向反转只改变分量的符号。 `};
 }
 if(u===1){const z=physVelocity(s);return {plot:physVelPlot(s,z),formula:`a = (${pfSign(s.v1)} − (${pfSign(s.v0)})) / ${s.t} = ${pfApprox(z.a)} m/s²`,
   note:`<div class="physMetrics">${physMetric('速度差',pfSign(z.dv),'m/s')}${physMetric('加速度',pfApprox(z.a),'m/s²')}${physMetric('初速率',pf(Math.abs(s.v0)),'m/s')}${physMetric('末速率',pf(Math.abs(s.v1)),'m/s')}</div><p><b>${z.sense}</b>。${z.cross?'速度在 '+pfApprox(z.zero)+' s 时过零，运动方向改变。':z.a===0?'加速度为 0，速度不发生变化。':s.v0===0?'从静止开始，随后速度与加速度同向。':s.v1===0?'运动到末时刻速度刚好降为零。':'本段没有改变运动方向。'}</p>`,
   proof:`Δv=v−v₀=${pfSign(z.dv)} m/s，再除以 Δt=${s.t} s，得到 a=${pfApprox(z.a)} m/s²。速度是带方向的量，速率为其绝对值。加速度的正负表示方向，不能单凭它的正负判断加速或减速。`};}
 const z=physMotion(s);
 const mode=z.stop!==null&&z.stop<s.t?'已经刹停，之后静止。':z.stop!==null&&Math.abs(z.stop-s.t)<1e-8?'在末时刻恰好刹停。':z.turned?'速度过零后反向运动。':'本段未发生方向反转。';
 const legend=s.graph?`<p>紫线的位置从 0 开始；曲线斜率是速度，斜率为零时可处于瞬时静止或停车后的水平段。</p>`:`<p class="xLegend"><span style="color:${pc.pos}">■ 轴上正面积 ${pfApprox(z.plus)} m</span><span style="color:${pc.neg}">■ 轴下负面积 ${pfApprox(z.minus)} m</span></p>`;
 return {plot:physGraph(s,z),formula:s.graph?'x–t 图 · 位置随时间变化':'v–t 图 · 速度随时间变化',
  note:`<div class="physMetrics">${physMetric('末速度',pfApprox(z.end),'m/s')}${physMetric('位移',pfApprox(z.dx),'m')}${physMetric('路程',pfApprox(z.path),'m')}${physMetric(z.stop!==null?'预计刹停时刻':'速度为零的时刻',z.stop!==null?pfApprox(z.stop):z.zero!==null&&z.zero>=0&&z.zero<=s.t?pfApprox(z.zero):'—','s')}</div>${legend}<p>${mode}</p>`,
  proof:`恒定加速度阶段 v=v₀+at，Δx=v₀t+at²/2。本次有效匀变速时长为 ${pfApprox(z.moving)} s${z.moving<s.t?'，之后保持静止':''}。位移 = 正面积 + 负面积 = ${pfApprox(z.dx)} m；路程 = 正面积 − 负面积 = ${pfApprox(z.path)} m。`};
}
function physEntry(){
 return `<button class="labEntry physEntry" onclick="physOpen(0)"><span class="physEntryIcon" aria-hidden="true">${i('p')}</span><span><b>物理互动课堂</b><small>运动图像 · 力与平衡 · 牛顿定律</small></span></button>`;
}
function physOpen(u=0){if(!physNames[u])return;closeDlg();physU=u;physState=physFresh(u);physAnswer=-1;go('physics10')}
function physRange(n,label,min,max){
 return `<label class="physRange"><span>${label}</span><input id="physRange_${n}" type="range" min="${min}" max="${max}" step="1" value="${physState[n]}" oninput="physChange('${n}',+this.value)" aria-label="${label}"><output id="physOut_${n}">${pf(physState[n])}</output></label>`;
}
function physPick(n,values,labels,title){
 return `<div class="labField">${title}<div class="labPicks physPicks">${values.map((v,i)=>`<button data-physkey="${n}" data-physvalue="${v}" aria-pressed="${physState[n]===v}" ${n==='brake'&&v===1&&physState.v0*physState.a>=0?'disabled':''} onclick="physChange('${n}',${v})">${labels[i]}</button>`).join('')}</div></div>`;
}
function physControls(){
 if(physU===0)return physPick('positive',[1,-1],['向东为正','向西为正'],'坐标正方向')+`<div class="xGroup">${physPick('dir1',[1,-1],['向东','向西'],'第一段方向')}${physRange('d1','距离 (m)',0,8)}</div><div class="xGroup">${physPick('dir2',[1,-1],['向东','向西'],'第二段方向')}${physRange('d2','距离 (m)',0,8)}</div>`+physRange('t','总用时 (s)',1,10);
 if(physU===1)return physRange('v0','初速度 (m/s)',-8,8)+physRange('v1','末速度 (m/s)',-8,8)+physRange('t','用时 (s)',1,8)+`<div class="labPicks physPicks"><button onclick="physPreset(0)">负向加速</button><button onclick="physPreset(1)">负向减速</button><button onclick="physPreset(2)">反向运动</button></div>`;
 return physRange('v0','初速度 (m/s)',-8,8)+physRange('a','加速度 (m/s²)',-4,4)+physRange('t','用时 (s)',1,8)+physPick('brake',[0,1],['持续匀变速','刹停后静止'],'运动模型')+`<small id="physBrakeTip">${physState.v0*physState.a>=0?'刹停模型需非零初速度与反向加速度。':'比较过零后反向与停下不动。'}</small>`+physPick('graph',[0,1],['v–t 速度图','x–t 位置图'],'图像')+`<div class="labPicks physPicks"><button onclick="physPreset(0)">静止出发</button><button onclick="physPreset(1)">先减速再反向</button><button onclick="physPreset(2)">制动停车</button></div>`;
}
function physChange(n,v){
 if(!Object.hasOwn(physState,n)||!Number.isFinite(v))return;
 physState[n]=v;
 if(physU===2&&physState.v0*physState.a>=0)physState.brake=0;
 physPaint();
}
function physPreset(n){
 if(physU===1)Object.assign(physState,[{v0:-4,v1:-8,t:2},{v0:-6,v1:-2,t:2},{v0:4,v1:-4,t:4}][n]);
 else if(physU===2)Object.assign(physState,[{v0:0,a:2,t:4,brake:0},{v0:4,a:-2,t:4,brake:0},{v0:6,a:-2,t:5,brake:1}][n]);
 physPaint();
}
function physReset(){physState=physFresh(physU);physPaint()}
function physPaint(){
 const s=physState,z=physRead(physU,s);
 $('physPlot').innerHTML=z.plot;$('physFormula').textContent=z.formula;$('physResults').innerHTML=z.note;$('physProof').textContent=z.proof;
 for(const n of Object.keys(s)){const el=$('physRange_'+n);if(el){el.value=s[n];$('physOut_'+n).textContent=pf(s[n])}}
 for(const el of document.querySelectorAll('[data-physkey]')){
  el.setAttribute('aria-pressed',String(s[el.dataset.physkey]===+el.dataset.physvalue));
  if(el.dataset.physkey==='brake'&&+el.dataset.physvalue===1)el.disabled=s.v0*s.a>=0;
 }
 if(physU===2)$('physBrakeTip').textContent=s.v0*s.a>=0?'刹停模型需非零初速度与反向加速度。':'比较过零后反向与停下不动。';
}
function physQuiz(){
 const [q,opts,right,why]=physChecks[physU],a=physAnswer;
 return `<h2>离开图，自己判断一题</h2><p>${q}</p><div class="labAnswers">${opts.map((v,i)=>`<button aria-pressed="${a===i}" class="${a===i?(a===right?'right':'miss'):''}" onclick="physChoose(${i})"><b>${letters[i]}</b>${v}</button>`).join('')}</div><div class="labGrade" id="physGrade" aria-live="polite" tabindex="-1">${a<0?'':`<p><b class="${a===right?'success':'warn'}">${a===right?'正确！':'再想想。'}</b> ${a===right?why:'先复述上方方法，再独立判断；这不是正式成绩。'}</p>`}</div>`;
}
function physChoose(i){physAnswer=i;$('physQuiz').innerHTML=physQuiz();$('physGrade').focus({preventScroll:true})}
function physPage(){
 const u=physU,s=physState,z=physRead(u,s),[title,desc,method]=physIntro[u],id=physNodes[u],n=topicById.get(id),fresh=n.match.filter(k=>all.has(k)&&!priorList.has(k)&&!data.help.includes(k)&&!data.redo?.includes(k)).length;
 return `<section class="mathLab stack xLab physLab"><div class="between"><h1>物理互动课堂</h1><button class="txt" onclick="go('plan')">回今日</button></div>
 ${physAllTabs(id)}
 <article class="card xStudio physStudio"><div class="labPrompt"><span><strong>${title}</strong><p>${desc}</p></span><button class="outline" onclick="physReset()">复位</button></div><div class="labGrid"><div class="labLeft"><div class="labFormula" id="physFormula">${esc(z.formula)}</div><div id="physPlot" class="xPlot">${z.plot}</div><div id="physResults" class="labReading" aria-live="polite">${z.note}</div></div><div class="labRight stack"><div class="labInputs">${physControls()}</div><div class="notice">${method}</div><details class="labWhy"><summary>为什么？看推导</summary><p id="physProof">${z.proof}</p></details></div></div></article>
 <div class="card box stack labQuiz" id="physQuiz">${physQuiz()}</div>
 <div class="card box stack"><h2>独立练习 · ${n.title}</h2><p>实验和随堂题不计成绩或时长。选一组 5 道未做过的题独立验收，隔日再选不同组回测。</p><div class="xTestRow"><div><b>${fresh} 道独立新题</b><small>可选 A、B 整组；保留原先的练习。</small></div><button class="primary" onclick="nodeMicro('${id}')">${data.micro?'继续未交卷':'专项微测'}</button><button class="txt" onclick="treeJump('${id}')">知识点</button></div>${u<2?`<button class="outline" onclick="physOpen(${u+1})">下一课 · ${physNames[u+1]}</button>`:'<button class="outline" onclick="resourceOpen(\'p04\')">下一课 · 力与平衡</button>'}</div></section>`;
}
