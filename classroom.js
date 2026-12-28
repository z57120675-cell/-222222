
// The graph, comic scenes and warm-up checks are local. Only a submitted test is graded.
const labTopics=['m10','m09','m11'],labTitles=['顶点与开口','单调与最值','奇偶性'];
const labCases=[
 [
  [0,'接住小猫','把橙色顶点拖到 (2, −1)，让小猫落在这里。',{a:1,h:0,k:0},s=>s.h===2&&s.k===-1,'顶点是一对坐标 (2, −1)，对称轴是一条直线 x = 2。','h 管左右，k 管上下。别把对称轴写成一对坐标。'],
  [1,'倒过来的滑梯','顶点留在 (2, −1)，让它成为最高点。',{h:2,k:-1,a:1},s=>s.h===2&&s.k===-1&&s.a<0,'平方项乘以负数后不大于 0，最高只能到 −1。','开口方向由 a 的正负决定。拖错顶点可以点「复位」。'],
  [2,'把轨道收窄','做出顶点在 (−2, 3)、开口向上且比 y = x² 更窄的曲线。',{h:2,k:3,a:1},s=>s.h===-2&&s.k===3&&s.a>1,'写成 2(x + 2)² + 3。括号等于 0 时 x = −2，所以顶点在左边。','先让括号内为 0，再让 a 大于 1。']
 ],
 [
  [3,'小猫在爬坡吗','保持开口向上、对称轴 x = 2。把两个端点都放在轴的左边。',{h:2,k:-1,a:1,l:0,r:4},s=>s.h===2&&s.a>0&&s.r<2,'从左往右走，离轴越来越近，函数值就越来越小。','先把左端拖到 −2，再把右端拖到 1 看看。'],
  [0,'跨过最低点','让闭区间跨过对称轴，使图像先减后增。',{h:1,k:-2,a:1,l:-2,r:0},s=>s.a>0&&s.l<s.h&&s.h<s.r,'前半段靠近对称轴，后半段远离。整个区间上不单调。','让对称轴落在两个端点之间，同时保持开口向上。'],
  [2,'顶点够不到','固定 y = −(x − 2)² + 3，把区间调到 [−1, 1]，找最高点。',{h:2,k:3,a:-1,l:-1,r:3},s=>s.a===-1&&s.h===2&&s.k===3&&s.l===-1&&s.r===1,'顶点在区间外。区间内递增，右端 f(1) = 2 最大，取不到 3。','只看实线。轴在区间之外时，最值从两端找。']
 ],
 [
  [4,'镜子里的小猫','选 x²，定义域取全体实数。把 x 拖到 2，比较两点高度。',{f:0,t:1,d:0},s=>s.f===0&&s.t===2&&s.d===0,'两点都在高度 4。对任意实数 x，(−x)² = x²，所以是偶函数。','对折看两点是否等高，还要证明所有 x 都成立。'],
  [2,'转半圈试试','选 x³，在全体实数上把 x 拖到 1.5。',{f:0,t:2,d:0},s=>s.f===1&&s.t===1.5&&s.d===0,'(1.5, 3.375) 绕原点转半圈到 (−1.5, −3.375)，横纵坐标一起变号。','绕原点转半圈，(x, y) 变成 (−x, −y)。'],
  [0,'消失的伙伴','限制 x² 的定义域为 [−2, 3]，找到 x = 3 的伙伴。',{f:0,t:1,d:1},s=>s.f===0&&s.t===3&&s.d===1,'−3 不在定义域内。式子还是 x²，限制到这个区间后却非奇非偶。','先看能不能取到 −x。定义域不对称时无需再代换。']
 ]
];
const labCheck=[
 ['y = −2(x + 3)² + 4 的对称轴和最大值分别是什么？',['x = 3，最大值 4','x = −3，最大值 4','x = −3，最大值 −2'],1,['让 x + 3 = 0，解出的是 −3。','括号为零时 x = −3。这时 y = 4，其余位置都比 4 小。','−2 决定开口和形状，顶点的纵坐标才是最大值。']],
 ['y = (x − 3)² 在 [0, 2] 上的最小值是多少？',['0','9','1'],2,['x = 3 不在区间内，顶点取不到。','9 是左端值，也是这段的最大值。','轴在右侧，这段递减。右端点处 (2 − 3)² = 1 最小。']],
 ['在实数集上，f(x) = x² + x 是什么函数？',['非奇非偶','偶函数','奇函数'],0,['f(1) = 2，f(−1) = 0。既不等高，也不互为相反数。','试着把一次项也换成 −x，比较 f(1) 和 f(−1)。','平方项不会变号。取 ±1 比一比，两个函数值互为相反数吗？']]
];
const labFns=[['x²',x=>x*x,'偶函数。对任意 x，(−x)² = x²。'],['x³',x=>x**3,'奇函数。对任意 x，(−x)³ = −x³。'],['x² + x',x=>x*x+x,'非奇非偶。取 1 和 −1，函数值是 2 和 0，既不相等也不互为相反数。'],['|x|',x=>Math.abs(x),'偶函数。任意一对相反数的绝对值相等。'],['0',x=>0,'既奇又偶。对所有 x，0 = −0，两个定义都满足。']];
const labDomains=['全体实数','[−2, 3]','[−2, 2]'];
const labNum=n=>String(+n.toFixed(4)).replace('-','−');
const labClamp=(n,l,r)=>Math.max(l,Math.min(n,r));
function labExpr(s){
 if(s.u===2)return labFns[s.f][0];
 const term=s.h===0?'x':`(x ${s.h>0?'−':'+'} ${Math.abs(s.h)})`;
 return (s.a===1?'':s.a===-1?'−':labNum(s.a))+term+'²'+(s.k===0?'':(s.k>0?' + ':' − ')+Math.abs(s.k))
}
function labInfo(s){
 if(s.u===2){
  const fn=labFns[s.f][1],left=s.d?-2:-Infinity,right=s.d===2?2:Infinity;
  const a=fn(s.t),b=-s.t<left?null:fn(-s.t);
  return {fn,left,right,a,b,rule:s.d===1?'非奇非偶。3 能取，−3 不能取，定义域不关于 0 对称。':labFns[s.f][2],relation:b===null?'负侧没有配对点':a===b&&a===0?'两值均为 0，单凭这一对无法分类':a===b?'两点等高':a===-b?'两值互为相反数':'两值既不相等，也不互为相反数'}
 }
 const {a,h,k,l,r}=s,fn=x=>a*(x-h)**2+k,up=a>0,inside=l<=h&&h<=r;
 const xs=[l,r];if(inside&&h!==l&&h!==r)xs.push(h);
 const lo=Math.min(...xs.map(fn)),hi=Math.max(...xs.map(fn));
 const down=up?'递减':'递增',rise=up?'递增':'递减';
 const sense=r<=h?down:l>=h?rise:'先'+down+'后'+rise;
 return {fn,up,inside,lo,hi,sense,down,rise,minAt:xs.filter(x=>fn(x)===lo),maxAt:xs.filter(x=>fn(x)===hi)}
}
const labNew=(u=0,c=0)=>({u,c,a:1,h:0,k:0,l:-2,r:2,t:1,f:0,d:0,...labCases[u][c][3]});
let lab=labNew(),labDrag=null,labAnswer=-1,labTrace=false,labCompare=false;
function labProgress(){return data.mathClass||{u:0,c:0,done:[],checks:[]}}
function labValid(x){
 if(x===undefined)return true;
 return x&&[0,1,2].includes(x.u)&&[0,1,2].includes(x.c)&&[x.done,x.checks].every((a,i)=>Array.isArray(a)&&a.length<=(i?3:9)&&new Set(a).size===a.length&&a.every(n=>Number.isInteger(n)&&n>=0&&n<(i?3:9)))
}
function labOpen(u=labProgress().u,c=u===labProgress().u?labProgress().c:0){
 closeDlg();labDrag=null;lab=labNew(u,c);labAnswer=-1;labTrace=false;labCompare=false;
 const p=labProgress();p.u=u;p.c=c;data.mathClass=p;save(false);go('classroom')
}
function labMark(check=false){
 const p=labProgress(),key=check?'checks':'done',num=check?lab.u:lab.u*3+lab.c;
 if(!p[key].includes(num)){p[key].push(num);data.mathClass=p;save(false)}
}
function labRange(n,label,min,max,step=1){
 return `<label class="labRange"><span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" id="lab_${n}" value="${lab[n]}" aria-label="${label}" oninput="labChange('${n}',+this.value)"><output id="labOut_${n}">${labNum(lab[n])}</output></label>`
}
function labSwitch(n,values,labels=values){
 return `<div class="labPicks">${values.map((v,i)=>`<button data-lab="${n}" data-num="${v}" aria-pressed="${lab[n]===v}" onclick="labChange('${n}',${v})">${labels[i]}</button>`).join('')}</div>`
}
function labControls(){
 if(lab.u===2)return `<div class="labField">函数式${labSwitch('f',[0,1,2,3,4],labFns.map(a=>a[0]))}</div><div class="labField">定义域${labSwitch('d',[0,1,2],labDomains)}</div>${labRange('t','取值 x',0,lab.d===2?2:3,0.5)}<div class="labPicks"><button id="labFold" aria-pressed="false" onclick="labTransform(1)">沿 y 轴翻折</button><button id="labSpin" aria-pressed="false" onclick="labTransform(2)">绕原点转半圈</button></div>`;
 return `<div class="labField">开口与宽窄 · a${labSwitch('a',[-2,-1,-0.5,0.5,1,2],['−2','−1','−½','½','1','2'])}</div>${labRange('h','横移 h',-4,4)}${labRange('k','纵移 k',-3,4)}${lab.u===1?labRange('l','左端点',-5,lab.r-1)+labRange('r','右端点',lab.l+1,5):'<label class="row labTick"><input type="checkbox" onchange="labTrace=this.checked;labPaint()">对照原图 y = x²</label>'}`
}
function labTransform(mode){labCompare=labCompare===mode?false:mode;labPaint(true)}
function labChange(key,value){
 lab[key]=value;
 if(lab.d===2)lab.t=Math.min(2,lab.t);
 labPaint()
}
function labNote(s,z){
 const n=labNum;
 if(s.u===0)return `<b>顶点 (${n(s.h)}, ${n(s.k)})　对称轴 x = ${n(s.h)}</b><p>开口向${z.up?'上':'下'}，${z.up?'最低':'最高'}点的纵坐标是 ${n(s.k)}。${Math.abs(s.a)===1?'与 y = x² 宽度相同。':'比 y = x² 更'+(Math.abs(s.a)>1?'窄。':'宽。')}</p>`;
 if(s.u===1)return `<b>[${n(s.l)}, ${n(s.r)}] 上${z.sense}</b><p>最小值 ${n(z.lo)}（x = ${z.minAt.map(n).join(' 或 ')}），最大值 ${n(z.hi)}（x = ${z.maxAt.map(n).join(' 或 ')}）。</p>`;
 return `<b>f(${n(s.t)}) = ${n(z.a)}　f(${n(-s.t)}) ${z.b===null?'无定义':'= '+n(z.b)}</b><p>${z.relation}。${z.rule}</p>`
}
function labDerive(s,z){
 const n=labNum;
 if(s.u===2)return `先检查定义域。${s.d===1?'即使当前两个点都存在，也只需一个反例就能推翻定义域对称性，比如 3 和 −3。':'每个 x 都有对应的 −x。再检查所有 x 是否满足 f(−x) = f(x) 或 f(−x) = −f(x)。'}${['(−x)² = x²。','(−x)³ = −x³。','f(−x) = x² − x，代入 x = 1 就能排除两种等式。','|−x| = |x|。','f(−x) = 0 = f(x) = −f(x)。'][s.f]}${s.d===1?'代数式不能弥补定义域缺少的配对点。':'一组点能用来举反例，不能证明所有点都满足。'}`;
 const zero=s.h===0?'x':`x ${s.h>0?'−':'+'} ${Math.abs(s.h)}`;
 if(s.u===0)return `把式子认成 a(x − h)² + k。令 ${zero} = 0，得 x = ${n(s.h)}。平方数总是非负，乘以 ${n(s.a)} 后${z.up?'非负':'非正'}，因此 y ${z.up?'≥':'≤'} ${n(s.k)}。顶点坐标要写两个数，对称轴只写 x = ${n(s.h)}。`;
 return `沿 x 增大的方向，轴 x = ${n(s.h)} 左侧${z.down}，右侧${z.rise}。${z.inside?'顶点在闭区间里，记下顶点值 '+n(s.k)+'。':'顶点不在闭区间里，不能用顶点值。'}再比较两端的 f(${n(s.l)}) = ${n(z.fn(s.l))} 与 f(${n(s.r)}) = ${n(z.fn(s.r))}。`
}

