
// Coordinate geometry for the three touch controls. Scale changes only with the task or its range.
function labPlane(s,z){
 const parity=s.u===2;
 const xMax=parity?3.55:6.4;
 let yStep=1,bottom=-4,top=5;
 if(s.u===1){
  const span=Math.max(4,Math.abs(z.lo),Math.abs(z.hi),Math.abs(s.k));
  yStep=[1,2,3,4,5,8,10,15,20,25,30,40,50].find(v=>v*4>=span);
  bottom=-4*yStep;top=4*yStep;
 }
 if(parity){
  const dim=[[2,-4,10],[7,-28,28],[3,-3,12],[1,-1,4],[1,-2,2]][s.f];
  [yStep,bottom,top]=dim;
  if(labCompare===2&&s.f===2)bottom=-12;
  if(labCompare===2&&s.f===0)bottom=-10;
  if(labCompare===2&&s.f===3)bottom=-4;
 }
 const X=x=>240+x*216/xMax,Y=y=>294-(y-bottom)*268/(top-bottom);
 return {xMax,yStep,bottom,top,X,Y,xAt:X0=>(X0-240)*xMax/216,yAt:Y0=>bottom+(294-Y0)*(top-bottom)/268}
}
function labDrawing(s,z=labInfo(s),play=false){
 const {X,Y,xMax,yStep,bottom,top}=labPlane(s,z),y0=Y(0);
 const purple='#6942bd',teal='#037c78',orange='#c95819',ink='#514d6e';
 const line=(x1,y1,x2,y2,c,w=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const point=(x,y,c,empty=false,r=7)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="${r+6}" fill="${c}" opacity=".12"/><circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${empty?'white':c}" stroke="${empty?c:'white'}" stroke-width="2.5"/>`;
 const txt=(x,y,t,anchor='middle',fill=ink)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-size="17" font-weight="500">${t}</text>`;
 function plot(fn,l,r,c,w=4,dashed=false){
  let pts=[];for(let i=0;i<=240;i++){const x=l+(r-l)*i/240;pts.push(X(x).toFixed(2)+','+Y(fn(x)).toFixed(2))}
  return `<polyline fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="${w}" stroke="${c}" ${dashed?'stroke-dasharray="7 6"':''} points="${pts.join(' ')}"/>`
 }
 let grid='',labels='',paths='',pins='';
 for(let j=-Math.floor(xMax);j<=xMax;j++){
  grid+=line(X(j),10,X(j),310,'#e5e4f1');
  if(j)labels+=txt(X(j),y0+21,labNum(j))
 }
 for(let j=bottom;j<=top;j+=yStep){
  grid+=line(20,Y(j),460,Y(j),'#e5e4f1');
  if(j)labels+=txt(229,Y(j)+5,labNum(j),'end')
 }
 grid+=line(12,y0,465,y0,'#77718c',1.6)+line(240,8,240,313,'#77718c',1.6);
 labels+=txt(248,y0+19,'0','start')+txt(470,y0-9,'x')+txt(253,17,'y');
 if(s.u===2){
  const low=s.d?-2:-xMax,high=s.d===1?3:s.d===2?2:xMax;
  const fn=z.fn;
  if(s.d)for(const x of [low,high])pins+=point(x,fn(x),purple,false,4);
  paths+=plot(fn,low,high,purple);
  if(labCompare){
   const spin=labCompare===2;
   const mirror=plot(x=>(spin?-1:1)*fn(-x),-high,-low,spin?orange:teal,3.6,true);
   paths+='<g style="transform-origin:240px '+y0+'px" class="'+(play?(spin?'spinLab':'foldLab'):'')+'">'+mirror+point(-s.t,spin?-z.a:z.a,spin?orange:teal,true,8)+'</g>'
  }
  for(const [x,y,c] of [[-s.t,z.b,orange],[s.t,z.a,teal]]){
   if(y===null){pins+=txt(X(x),y0-10,'×','middle',orange);continue}
   paths+=line(X(x),y0,X(x),Y(y),c,2,'5 4')+line(X(x),Y(y),240,Y(y),c,2,'5 4');
   pins+=point(x,y,c)
  }
 }else{
  paths+=line(X(s.h),9,X(s.h),310,'#a982df',2.3,'5 5');
  if(s.u===0){
   if(labTrace)paths+=plot(x=>x*x,-xMax,xMax,teal,2.5,true);
   paths+=plot(z.fn,-xMax,xMax,purple)+line(X(s.h),Y(s.k),240,Y(s.k),orange,2,'4 5');
   if(s.c===0&&(s.h!==2||s.k!==-1))paths+='<circle cx="'+X(2)+'" cy="'+Y(-1)+'" r="13" stroke="#be601e" stroke-dasharray="4 3" fill="#ffe2bf88" stroke-width="2.5"/>';
   pins+=point(s.h,s.k,orange,false,9)
  }else{
   paths+=`<rect x="${X(s.l)}" y="8" width="${X(s.r)-X(s.l)}" height="306" fill="#20a89b" opacity=".075"/>`;
   paths+=plot(z.fn,-xMax,xMax,'#aaa4c1',2.5,true)+plot(z.fn,s.l,s.r,purple,5);
   if(z.inside)pins+=point(s.h,s.k,orange,false,5);
   for(const x of [s.l,s.r]){
    paths+=line(X(x),9,X(x),310,teal,1.8,'4 5');
    pins+=point(x,z.fn(x),teal)
   }
  }
 }
 return `<svg viewBox="0 0 480 328" aria-hidden="true"><defs><clipPath id="plotClip"><rect x="12" y="7" width="453" height="308" rx="8"/></clipPath></defs>${grid}<g clip-path="url(#plotClip)">${paths}</g><g stroke="#fbfaff" stroke-width="3.5" paint-order="stroke">${labels}</g>${pins}</svg>`
}
function labPointer(ev){
 if(!ev.isPrimary||ev.button>0)return;
 const el=ev.currentTarget,rect=el.getBoundingClientRect(),z=labInfo(lab),plane=labPlane(lab,z);
 const x=plane.xAt((ev.clientX-rect.left)*480/rect.width);
 const kind=lab.u===0?'vertex':lab.u===1?(Math.abs(x-lab.l)<=Math.abs(x-lab.r)?'l':'r'):'t';
 labDrag={id:ev.pointerId,kind,rect,plane};
 el.setPointerCapture(ev.pointerId);labMove(ev)
}
function labMove(ev){
 if(!labDrag||labDrag.id!==ev.pointerId)return;
 const {kind,plane,rect}=labDrag;
 const x=plane.xAt((ev.clientX-rect.left)*480/rect.width),y=plane.yAt((ev.clientY-rect.top)*328/rect.height);
 if(kind==='vertex'){
  lab.h=labClamp(Math.round(x),-4,4);lab.k=labClamp(Math.round(y),-3,4)
 }else if(kind==='l')lab.l=labClamp(Math.round(x),-5,lab.r-1);
 else if(kind==='r')lab.r=labClamp(Math.round(x),lab.l+1,5);
 else lab.t=labClamp(Math.round(Math.abs(x)*2)/2,0,lab.d===2?2:3);
 labPaint()
}
function labEnd(ev){if(labDrag?.id===ev.pointerId)labDrag=null}
function labFigure(s){
 const z=labInfo(s);
 return `<div id="labPlot" class="labPlot" role="img" aria-label="函数图像，可在参数区用滑块调整，读数见下方" onpointerdown="labPointer(event)" onpointermove="labMove(event)" onpointerup="labEnd(event)" onpointercancel="labEnd(event)" onlostpointercapture="labEnd(event)">${labDrawing(s,z)}</div>`
}

