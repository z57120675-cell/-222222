
const labCharacters=['姐姐翻开练习本','小黑猫滑到谷底','姐姐举手讲解','小黑猫努力爬坡','小黑猫照镜子','姐姐抱着小黑猫竖起大拇指'];
function labPicture(n){return `<span role="img" aria-label="${labCharacters[n]}" class="labPic p${n}" style="background-position:${[1,50,99][n%3]}% ${n>2?98:2}%"></span>`}
function labEntry(){
 const p=labProgress();
 return `<button class="labEntry" onclick="labOpen()">${labPicture(1)}<span><b>数学互动课堂</b><small>${p.done.length?'继续 · '+labTitles[p.u]+'　已解开 '+p.done.length+'/9 幕 · 另有四个图解实验':'九幕函数漫画 · 集合、指数对数、二次不等式、单位圆'}</small></span></button>`
}
function labStory(){
 const {u,c}=lab,p=labProgress();
 return labCases[u].map(([pic,title],i)=>`<button class="labScene" aria-pressed="${i===c}" onclick="labOpen(${u},${i})">${labPicture(pic)}<span><small>${p.done.includes(3*u+i)?'✓ 已解开':['第一幕','第二幕','第三幕'][i]}</small><strong>${title}</strong></span></button>`).join('')
}
function labPrompt(){
 const scene=labCases[lab.u][lab.c];
 return `<div class="labPrompt"><div><b>${scene[1]}　</b>${scene[2]}</div><button class="txt" onclick="labOpen(${lab.u},${lab.c})">复位</button></div>`
}
function labResult(s){
 const scene=labCases[s.u][s.c],ok=scene[4](s);
 return `<div class="labFeedback ${ok?'solved':''}">${ok?`<b>这一幕已解开</b>，可以继续探索。`:`<details><summary>需要一点提示</summary><p>${scene[6]}</p></details>`}</div>`
}
function labNext(){
 if(lab.c!==2)labOpen(lab.u,lab.c+1);
 else {$('labQuiz').scrollIntoView({block:'start'});$('labQuiz').focus({preventScroll:true})}
}
function labAnswerClick(i){
 labAnswer=i;
 const correct=labCheck[lab.u][2]===i;
 if(correct)labMark(true);
 $('labQuiz').innerHTML=labQuiz();
 $('labGrade').focus({preventScroll:true})
}
function labQuiz(){
 const [question,opts,right,reasons]=labCheck[lab.u];
 const done=labAnswer===right;
 return `<div class="between"><h2>不看图，自己试一题</h2><small>随堂自测</small></div><p>${question}</p><div class="labAnswers">${opts.map((o,i)=>`<button class="${i===labAnswer?done?'right':'miss':''}" aria-pressed="${i===labAnswer}" onclick="labAnswerClick(${i})"><b>${letters[i]}</b>${o}</button>`).join('')}</div><div class="labGrade" id="labGrade" tabindex="-1" aria-live="polite">${labAnswer>=0?`${done?labPicture(5):''}<p><b class="${done?'success':'warn'}">${done?'答对了。':'再想一下。'}</b>${reasons[labAnswer]}</p>`:labProgress().checks.includes(lab.u)?'这题以前答对过，可以再练一次。':''}</div>`
}
function labHint(){
 if(lab.u===2&&labCompare){
  const spin=labCompare===2;
  const same=lab.d!==1&&(spin?[1,4]:[0,3,4]).includes(lab.f);
  return (spin?'橙色虚线表示绕原点转半圈的图像。':'绿色虚线表示沿 y 轴翻折的图像。')+(same?'与原图完全重合。':'与原图不完全重合。')+'再点一次收起。'
 }
 return ['拖动橙点调整顶点，紫色虚线是对称轴。','左右拖动绿点选择区间。只看紫色实线，纵轴刻度会调整。','左右拖动查看 ±x 的函数值。绿色为 x，橙色为 −x。'][lab.u]
}
function labClassPage(){
 const s=lab,z=labInfo(s),n=topicById.get(labTopics[s.u]);
 const fresh=n.match.filter(k=>all.has(k)&&!priorList.has(k)&&!data.help.includes(k)&&!data.redo?.includes(k)).length;
 return `<section class="mathLab stack">
 <div class="between"><h1>数学互动课堂</h1><button class="txt" onclick="go('plan')">回今日</button></div>
 ${xLabTabs(s.u)}
 <div class="labStrip" id="labStrip">${labStory()}</div>
 <div class="labStudio card">${labPrompt()}
 <div class="labGrid"><div class="labLeft">
 <div class="labFormula" id="labFormula">y = ${labExpr(s)}</div>
 ${labFigure(s)}<div class="labSuccess" id="labSuccess" ${labCases[s.u][s.c][4](s)?'':'hidden'}>${labPicture(5)}<span>做到了！${labCases[s.u][s.c][5]}</span></div>
 <p class="small labHint" id="labHintText">${labHint()}</p>
 <div class="labReading" id="labReading" aria-live="polite">${labNote(s,z)}</div>
 </div><div class="labRight stack"><div class="labInputs">${labControls()}</div>
 <div id="labResult">${labResult(s)}</div>
 <details class="labWhy"><summary>为什么？看推导</summary><p id="labProof">${labDerive(s,z)}</p></details>
 <button class="primary labForward" onclick="labNext()">${s.c<2?'下一幕':'去做随堂自测'}</button>
 </div></div>
 </div>
 <div id="labQuiz" tabindex="-1" class="card box stack labQuiz">${labQuiz()}</div>
 <div class="card box stack labExam"><div class="between wrap"><h2>独立练习 · ${n.title}</h2>${tag(nodeStatus(n))}</div>
 <p>课堂操作和自测只保存在本机，不算正式成绩。${data.micro?'先完成上次没交的微测。':fresh>=5?'可以抽取 5 道新题，做完再统一批改。':'无提示新题不足 5 道。重练不计入新题验收，可到知识点添加新题。'}</p>
 <div class="wrap"><button class="primary grow" onclick="labStartTest()">${data.micro?'继续未交卷微测':'开始 5 题微测'}</button><button class="outline grow" onclick="treeJump('${n.id}')">查看知识点</button>${s.u!==2?`<button class="btn grow" onclick="labOpen(${s.u+1},0)">下一课 · ${labTitles[s.u+1]}</button>`:''}</div></div>
 </section>`
}
function labStartTest(){
 if(data.micro){microResult=null;go('micro');return}
 const id=labTopics[lab.u],n=topicById.get(id);
 const clean=n.match.filter(k=>all.has(k)&&!priorList.has(k)&&!data.help.includes(k)&&!data.redo?.includes(k));
 const ids=clean.length>=5?mixShuffle(clean).slice(0,5):chooseMicro('m',5,id);
 if(ids.length!==5){flash('本课题量不足，请到知识树添加练习。');return}
 microResult=null;microSubject='m';microNode=id;microScope='progress';
 data.micro={s:'m',ids,answers:Array(5).fill(null),at:0,start:Date.now(),limit:10,node:id};
 save(false);go('micro')
}
function labPaint(play=false){
 const s=lab,z=labInfo(s);
 if(s.u===1){$('lab_l').max=s.r-1;$('lab_r').min=s.l+1}
 if(s.u===2){
  $('lab_t').max=s.d===2?2:3;
  $('labSpin').setAttribute('aria-pressed',String(labCompare===2));
  $('labFold').setAttribute('aria-pressed',String(labCompare===1));
  $('labHintText').textContent=labHint()
 }
 for(const n of ['h','k','l','r','t'])if($('lab_'+n)){
  $('lab_'+n).value=s[n];$('labOut_'+n).textContent=labNum(s[n])
 }
 for(const btn of document.querySelectorAll('.labPicks button'))btn.setAttribute('aria-pressed',String(+btn.dataset.num===s[btn.dataset.lab]));
 $('labPlot').innerHTML=labDrawing(s,z,play);
 $('labSuccess').hidden=!labCases[s.u][s.c][4](s);
 $('labFormula').textContent='y = '+labExpr(s);
 $('labReading').innerHTML=labNote(s,z);
 $('labProof').textContent=labDerive(s,z);
 const ok=labCases[s.u][s.c][4](s);
 if(ok&&!labProgress().done.includes(s.u*3+s.c)){
  labMark();$('labStrip').innerHTML=labStory()
 }
 if(ok!==!!$('labResult').querySelector('.solved'))$('labResult').innerHTML=labResult(s)
}

