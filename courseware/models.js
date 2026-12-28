/* Small, self-contained teaching models. All geometry derives from bounded
   local numeric inputs. No imported script or HTML is evaluated. */
(function(global){
'use strict';
const NS='http://www.w3.org/2000/svg';
const finite=(x,min,max)=>typeof x==='number' && Number.isFinite(x) && x>=min && x<=max;
const ids=Object.freeze(['quadratic','exp-log','velocity']);
const values=(lo,hi,n)=>Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n);
const fnum=x=>String(Math.round(x*1000)/1000);
function quadratic(a,h,k){
 if(![-1,1].includes(a)||!finite(h,-2,2)||!finite(k,-2,2))throw Error('quadratic range');
 const f=x=>a*(x-h)**2+k, left=f(-3),right=f(3);
 return {points:values(-3,3,120).map(x=>[x,f(x)]),vertex:[h,k],min:Math.min(left,right,k),max:Math.max(left,right,k),left,right};
}
function exponent(b){
 if(![2,.5].includes(b))throw Error('base');
 // Retain the exact visible portion of the exponential on [-4,4]^2.
 const pts=values(b===2?-4:-2,b===2?2:4,120).map(x=>[x,b**x]);
 return {exponential:pts,logarithm:pts.map(([x,y])=>[y,x]),point:[1,b],inversePoint:[b,1]};
}
function motion(v0,a,t){
 if(!finite(v0,-4,4)||!finite(a,-2,2)||!finite(t,0,4))throw Error('motion range');
 const v=x=>v0+a*x,d=x=>v0*x+a*x*x/2;
 const zero=a===0?null:-v0/a;
 const cuts=[0,...(zero!==null&&zero>0&&zero<t?[zero]:[]),t];
 const pieces=cuts.slice(1).map((to,i)=>({from:cuts[i],to,first:v(cuts[i]),last:v(to),signed:d(to)-d(cuts[i])}));
 return {velocity:v(t),displacement:d(t),distance:pieces.reduce((n,p)=>n+Math.abs(p.signed),0),pieces,end:v(4),zero:zero!==null&&zero>0&&zero<4?zero:null};
}
function html(tag,cls,text){
 const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;
}
function svg(tag,attrs,parent,text){
 const el=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
 if(text!==undefined)el.textContent=text;
 if(parent)parent.append(el);return el;
}
function line(g,x1,y1,x2,y2,stroke,width=1,dash){
 return svg('line',{x1,y1,x2,y2,stroke,'stroke-width':width,...(dash?{'stroke-dasharray':dash}:{})},g);
}
function label(g,x,y,txt,anchor='middle',fill='#475569',size=12){
 return svg('text',{x,y,fill,'text-anchor':anchor,'font-size':size},g,txt);
}
function chart(host,{name,x0,x1,y0,y1,xTicks,yTicks,xLabel,yLabel,square=false}){
 const W=340,H=square?280:240, left=43,right=square?273:320,top=22,bottom=square?252:205;
 const s=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':name},null);
 svg('title',{},s,name);
 const X=x=>left+(right-left)*(x-x0)/(x1-x0),Y=y=>bottom-(bottom-top)*(y-y0)/(y1-y0);
 svg('rect',{x:left,y:top,width:right-left,height:bottom-top,fill:'#fff',stroke:'#e2e8f0'},s);
 xTicks.forEach(x=>{line(s,X(x),top,X(x),bottom,'#e2e8f0');label(s,X(x),bottom+17,fnum(x));});
 yTicks.forEach(y=>{line(s,left,Y(y),right,Y(y),'#e2e8f0');label(s,left-6,Y(y)+4,fnum(y),'end');});
 if(x0<=0&&x1>=0)line(s,X(0),top,X(0),bottom,'#64748b',1.6);
 if(y0<=0&&y1>=0)line(s,left,Y(0),right,Y(0),'#64748b',1.6);
 label(s,left,15,yLabel,'start','#334155',12);label(s,right,H-3,xLabel,'end','#334155',12);
 host.replaceChildren(s);
 return {s,X,Y,draw(pts,color,strokeWidth=2.6,dash){
  svg('polyline',{points:pts.map(([x,y])=>X(x)+','+Y(y)).join(' '),fill:'none',stroke:color,'stroke-width':strokeWidth,'stroke-linejoin':'round',...(dash?{'stroke-dasharray':dash}:{})},s);
 },dot(x,y,color){svg('circle',{cx:X(x),cy:Y(y),r:4.5,fill:color,stroke:'white','stroke-width':1.5},s);},
 polygon(pts,color){svg('polygon',{points:pts.map(([x,y])=>X(x)+','+Y(y)).join(' '),fill:color,'fill-opacity':.35},s);}};
}
const violet='#7545c9',teal='#16866a',orange='#b95d14',blue='#2563a4';
function slider(host,label,min,max,step,initial,change){
 const row=html('label','model-control');
 const top=html('span','model-control-label',label), value=html('output','model-value',fnum(initial));
 const inp=html('input');inp.type='range';inp.min=min;inp.max=max;inp.step=step;inp.value=initial;
 inp.addEventListener('input',()=>{value.textContent=fnum(Number(inp.value));change(Number(inp.value));});
 const bar=html('span','model-row');bar.append(top,value);row.append(bar,inp);host.append(row);
 return inp;
}
function select(host,title,choices,initial,change){
 const row=html('label','model-select'),caption=html('span','',title),el=html('select');
 for(const [value,text] of choices){const option=html('option','',text);option.value=value;el.append(option);}
 el.value=initial;el.addEventListener('change',()=>change(Number(el.value)));
 row.append(caption,el);host.append(row);
 return el;
}
function legend(host,items){
 const row=html('div','model-legend');
 for(const [color,text] of items){
  const item=html('span'),swatch=html('span','model-swatch');swatch.style.backgroundColor=color;
  item.append(swatch,document.createTextNode(text));row.append(item);
 }
 host.append(row);
}
function labels(host,items){
 host.replaceChildren();
 items.forEach(([name,value])=>{const cell=html('div','model-stat');cell.append(html('span','',name),html('strong','',value));host.append(cell);});
}
function mount(parent,id){
 if(!ids.includes(id))return false;
 const box=html('section','course-model'),title=html('h3','model-heading','随堂图解实验');
 const controls=html('div','model-controls'),graph=html('div','model-chart'),stats=html('div','model-stats');
 box.append(title,controls,graph,stats);
 const note=html('p','model-note','变化只在本页演示；返回本页会恢复初始设置。不计入正式学习记录。');
 if(id==='quadratic'){
  const state={a:1,h:1,k:0};
  const update=()=>{
   const z=quadratic(state.a,state.h,state.k);
   // Always include the horizontal axis and add breathing room.
   const y0=Math.min(0,Math.floor(z.min/5)*5)-1,y1=Math.max(0,Math.ceil(z.max/5)*5)+1;
   const ticks=[...new Set([Math.ceil(y0/5)*5,0,Math.floor(y1/5)*5])].filter(v=>v>=y0&&v<=y1).sort((a,b)=>a-b);
   const g=chart(graph,{name:'二次函数图像，顶点 '+state.h+'，'+state.k,x0:-3,x1:3,y0,y1,xTicks:[-3,-2,-1,0,1,2,3],yTicks:ticks,xLabel:'x',yLabel:'y'});
   line(g.s,g.X(state.h),g.Y(y0),g.X(state.h),g.Y(y1),orange,1.6,'4 4');
   g.draw(z.points,violet);g.dot(state.h,state.k,orange);
   labels(stats,[['对称轴','x = '+fnum(state.h)],['顶点','('+fnum(state.h)+', '+fnum(state.k)+')'],['左段 ['+fnum(-3)+', '+fnum(state.h)+']',state.a>0?'递减':'递增'],['右段 ['+fnum(state.h)+', 3]',state.a>0?'递增':'递减'],['区间最小值',fnum(z.min)],['区间最大值',fnum(z.max)]]);
  };
  select(controls,'开口／a',[[1,'a = +1 向上'],[-1,'a = −1 向下']],1,v=>{state.a=v;update();});
  slider(controls,'顶点横坐标 h',-2,2,1,1,v=>{state.h=v;update();});
  slider(controls,'顶点纵坐标 k',-2,2,1,0,v=>{state.k=v;update();});
  legend(box,[[violet,'二次函数'],[orange,'对称轴与顶点']]);update();
 }else if(id==='exp-log'){
  let b=2;
  const update=()=>{
   const z=exponent(b);
   const g=chart(graph,{name:'指数函数与对数函数，同底数 '+b+'，关于 y=x 对称',x0:-4,x1:4,y0:-4,y1:4,xTicks:[-4,-2,0,2,4],yTicks:[-4,-2,0,2,4],xLabel:'x',yLabel:'y',square:true});
   g.draw([[-4,-4],[4,4]],'#94a3b8',1.6,'5 4');g.draw(z.exponential,violet);g.draw(z.logarithm,teal);
   g.dot(...z.point,violet);g.dot(...z.inversePoint,teal);
   labels(stats,[['指数函数点','(1, '+b+')'],['对数函数点','('+b+', 1)'],['指数函数','在 R 上'+(b>1?'递增':'递减')],['对数函数','在 (0,+∞) 上'+(b>1?'递增':'递减')]]);
  };
  select(controls,'共同底数 b',[[2,'b = 2'],[.5,'b = 1/2']],2,v=>{b=v;update();});legend(box,[[violet,'指数函数'],[teal,'对数函数'],['#94a3b8','对称直线 y=x']]);update();
 }else{
  const state={v0:2,a:-2,t:3};
  const update=()=>{
   const z=motion(state.v0,state.a,state.t);
   const y0=Math.min(0,state.v0,z.end)-1,y1=Math.max(0,state.v0,z.end)+1;
   const tick=[...new Set([Math.ceil(y0),0,Math.floor(y1)])].sort((a,b)=>a-b);
   const g=chart(graph,{name:'速度时间图像，显示有向面积与观察时刻',x0:0,x1:4,y0,y1,xTicks:[0,1,2,3,4],yTicks:tick,xLabel:'t/s',yLabel:'v/(m/s)'});
   z.pieces.forEach(p=>g.polygon([[p.from,0],[p.from,p.first],[p.to,p.last],[p.to,0]],p.signed>=0?teal:orange));
   g.draw([[0,state.v0],[4,z.end]],blue);line(g.s,g.X(state.t),g.Y(0),g.X(state.t),g.Y(z.velocity),violet,1.6,'4 4');g.dot(state.t,z.velocity,violet);
   labels(stats,[['当前速度',fnum(z.velocity)+' m/s'],['加速度',fnum(state.a)+' m/s²'],['有向面积／位移',fnum(z.displacement)+' m'],['路程',fnum(z.distance)+' m']]);
  };
  slider(controls,'初速度 v₀（m/s）',-4,4,1,2,v=>{state.v0=v;update();});
  slider(controls,'加速度 a（m/s²）',-2,2,1,-2,v=>{state.a=v;update();});
  slider(controls,'观察时刻 t（s）',0,4,.5,3,v=>{state.t=v;update();});
  legend(box,[[blue,'v–t 直线'],[teal,'正位移'],[orange,'负位移']]);update();
 }
 box.append(note);parent.append(box);
 return true;
}
global.YuebaiModels=Object.freeze({ids,quadratic,exponent,motion,mount});
})(typeof window!=='undefined'?window:this);
