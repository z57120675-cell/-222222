function coursewareEntry(){return `<section class="card box stack"><div class="between wrap"><div><h2>复习工作台</h2><p class="small">统一查看错题、小卷失分、主观题待评分；安排短复习清单，记录纸笔卡点。</p></div><a class="outline" href="/review" target="_blank" rel="noopener noreferrer">开始复习</a></div><div class="between wrap"><div><b>卡壳诊断室</b><p class="small">保留思路，定位审题、概念、方法和运算卡点；分开自述与短检查。</p></div><a class="outline" href="/diagnosis" target="_blank" rel="noopener noreferrer">开始诊断</a></div></section><section class="card box stack"><div class="between wrap"><div><h2>双屏教学课件</h2><p class="small">备用机手动翻页，可复制课堂定位。函数、指数对数、运动图像、日语音拍等课件不计入正式验收。</p></div><a class="outline" href="/courseware" target="_blank" rel="noopener noreferrer">打开课件</a></div><div class="between wrap"><div><b>精选学习资源</b><p class="small">按知识点选外部课件，附任务、来源和独立自检。</p></div><button class="outline" onclick="externalCoursewareOpen()">选课件</button></div></section><section class="card box stack"><div class="between wrap"><div><h2>高考专项限时小卷</h2><p class="small">原创数学基础 A/B 卷 · 单选、多选、填空；计时、交卷、错题回看。考试记录独立保存。</p></div><a class="outline" href="/exams" target="_blank" rel="noopener noreferrer">进入考试中心</a></div><div class="between wrap"><div><b>主观题与分步评分</b><p class="small">六科纸笔、文字作答；提交后人工逐步给分并复核原过程。</p></div><a class="outline" href="/written" target="_blank" rel="noopener noreferrer">开始主观题</a></div></section>`}

function toolboxPage(){return `<section class="focus stack"><div class="between"><h1>学习工具箱</h1><button class="txt" onclick="go('plan')">回今日</button></div>${labEntry()}${physEntry()}${bioEntry()}${vectorEntry()}${coursewareEntry()}<div class="quickGrid"><button class="card quick" onclick="quadraticLab()"><span class="ico">${i('graph')}</span><div><b>二次函数实验</b><small>调顶点、开口、区间与最值</small></div>${i('next')}</button><button class="card quick" onclick="graph()"><span class="ico">${i('graph')}</span><div><b>奇偶性实验</b><small>定义域配对与图像</small></div>${i('next')}</button><button class="card quick" onclick="formulaCards()"><span class="ico">${i('book')}</span><div><b>公式主动回忆</b><small>先想再翻答案</small></div>${i('next')}</button></div></section>`}
function quadraticLab(){modal('二次函数实验',`<div class="stack"><p>调节 y = a(x − h)² + k，比较轴、顶点和闭区间内的最值。</p><label>开口 a（−3、−2、−1、1、2、3）<select id="qa" onchange="drawQuadratic()">${[-3,-2,-1,1,2,3].map(a=>`<option value="${a}" ${a===1?'selected':''}>${a}</option>`).join('')}</select></label><label>顶点横坐标 h <input id="qh" type="range" min="-3" max="3" step="1" value="2" oninput="drawQuadratic()"></label><label>顶点纵坐标 k <input id="qk" type="range" min="-4" max="4" step="1" value="0" oninput="drawQuadratic()"></label><div class="row"><label class="grow">区间左端<input id="ql" type="number" min="-5" max="5" value="-1" oninput="drawQuadratic()"></label><label class="grow">区间右端<input id="qr" type="number" min="-5" max="5" value="3" oninput="drawQuadratic()"></label></div><div id="quadPlot"></div><div class="notice" id="quadResult"></div></div>`);drawQuadratic()}
function quadValues(a,h,k,l,r){const f=x=>a*(x-h)**2+k,xs=[l,r,...(h>=l&&h<=r?[h]:[])],ys=xs.map(f);return {f,xs,ys,min:Math.min(...ys),max:Math.max(...ys)}}
function drawQuadratic(){
 const a=+$('qa').value,h=+$('qh').value,k=+$('qk').value,l=+$('ql').value,r=+$('qr').value;if(![a,h,k,l,r].every(Number.isFinite)||l>r||l<-5||r>5){$('quadResult').textContent='请让 −5 ≤ 左端 ≤ 右端 ≤ 5。';return}
 const q=quadValues(a,h,k,l,r),ys=Array.from({length:101},(_,j)=>q.f(-5+j/10)),lo=Math.min(0,...ys),hi=Math.max(0,...ys),X=x=>22+(x+5)*29.5,Y=y=>190-(y-lo)/(hi-lo||1)*163,points=ys.map((v,j)=>X(-5+j/10)+','+Y(v)).join(' ');
 $('quadPlot').innerHTML=`<svg viewBox="0 0 340 210" role="img" aria-label="抛物线、对称轴、指定区间"><rect x="${X(l)}" width="${Math.max(1,X(r)-X(l))}" y="18" height="177" fill="#eae3fd"/><path d="M22 ${Y(0)}H317M${X(0)} 16V196" stroke="#ada7c0"/><path d="M${X(h)} 17V196" stroke="#975fd1" stroke-dasharray="4 4"/><polyline points="${points}" fill="none" stroke="#6243b7" stroke-width="2.4"/><circle cx="${X(h)}" cy="${Y(k)}" r="4.5" fill="#6243b7"/>${q.xs.map(x=>`<circle cx="${X(x)}" cy="${Y(q.f(x))}" r="4" fill="#ca8730"/>`).join('')}<text x="24" y="204" font-size="10">−5</text><text x="312" y="204" font-size="10">5</text></svg>`;
 $('quadResult').innerHTML=`<b>顶点 (${h}, ${k})，对称轴 x = ${h}，开口${a>0?'向上':'向下'}</b><br>区间 [${l}, ${r}]：最小值 ${q.min}，最大值 ${q.max}。${h<l||h>r?'顶点不在区间内，必须比较端点。':'顶点在区间内，将顶点与端点一起比较。'}`
}
function motionLab(){physOpen(2)}
function motionValues(v,a,t){const end=v+a*t,x=v*t+a*t*t/2,zero=a?-v/a:-1,turn=zero>0&&zero<t,atZero=turn?v*zero+a*zero*zero/2:0;return {end,x,path:turn?Math.abs(atZero)+Math.abs(x-atZero):Math.abs(x),zero,turn}}
const cardsDeck=[
 ['m','一元二次函数对称轴与顶点','x = −b/(2a)，顶点为 (x, f(x))。先检查顶点是否落在指定区间内。'],
 ['m','分母和根号的定义域限制','分母不为 0，偶次根号内 ≥ 0；根号作为分母时严格 > 0。'],
 ['m','奇偶性判断的第一步','检查定义域关于 0 对称。再比较 f(−x) 与 f(x)、−f(x)。'],
 ['m','同底数幂相乘','aᵐ·aⁿ = aᵐ⁺ⁿ，遵守底数及幂的定义条件。'],
 ['m','等差数列通项和求和','aₙ=a₁+(n−1)d；Sₙ=n(a₁+aₙ)/2。'],
 ['m','基本不等式应用条件','正数且和或积定值，检查等号能否取到。'],
 ['p','平均速度、平均速率','平均速度＝位移/时间；平均速率＝路程/时间。'],
 ['p','匀变速直线运动','v=v₀+at；x=v₀t+at²/2；v²−v₀²=2ax。先规定正方向。'],
 ['p','牛顿第二定律','F合 = ma。画受力图，分方向列式。'],
 ['p','动能定理','合外力做功 W = ΔEₖ，Eₖ = mv²/2。'],
 ['c','物质的量换算','n=m/M=N/Nₐ，先确定微粒对象。c=n/V，V 用 L。'],
 ['c','氧化还原','氧化剂得电子被还原；还原剂失电子被氧化。'],
 ['c','离子方程式检查','反应条件、物质拆写、原子守恒、电荷守恒、是否有真实反应。'],
 ['b','细胞呼吸与光合作用','净光合＝总光合−呼吸；区分测量净值还是总量。'],
 ['b','主动运输与协助扩散','两者可依赖蛋白质；主动运输需要能量，可逆浓度梯度。'],
 ['j','进家门时怎么说','ただいま（回家的人）；おかえり（迎接的人）。'],
 ['j','「中国」和「韩国」的读音','ちゅうごく（chuugoku）；かんこく（kankoku）。注意 ご 和 こ。'],
 ['j','「大学」和「大学生」','だいがく；だいがくせい。'],
 ['y','「学不可以已」中的已','停止。代回语境核对词义。'],
 ['y','说明论证是否充分','先写结论，再定位证据，检查是否有范围、因果、条件的跳跃。']
];
let cardSub='m',cardAt=0,cardShown=false;
function formulaCards(){const arr=cardsDeck.filter(x=>x[0]===cardSub),a=arr[cardAt%arr.length];modal('主动回忆卡',`<div class="stack"><div class="subjectbar">${keys.map(s=>`<button class="${s===cardSub?'chosen':''}" onclick="cardSub='${s}';cardAt=0;cardShown=false;formulaCards()">${subjects[s]}</button>`).join('')}</div><small>${cardAt%arr.length+1}/${arr.length} · 先尝试自己说出答案</small><div class="notice" style="min-height:132px"><h2>${esc(a[1])}</h2>${cardShown?`<p>${esc(a[2])}</p>`:'<p class="small">答案暂时隐藏。</p>'}</div><button class="primary" onclick="cardShown=!cardShown;formulaCards()">${cardShown?'隐藏答案':'翻看答案'}</button><button class="outline" onclick="cardAt++;cardShown=false;formulaCards()">下一张</button><small>记忆卡不计入已验收知识点。</small></div>`)}

