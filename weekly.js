
let reviewWeekOffset=0;
function weeklyEvidence(end=today()){
 const ds=Array.from({length:7},(_,j)=>plus(end,j-6)),dates=new Set(ds),es=data.log.filter(e=>dates.has(e.d)),ss=data.steps.filter(e=>dates.has(e.day)),activeDays=ds.filter(d=>es.some(e=>e.d===d)||keys.some(k=>minuteEvidence(d,k).known)||ss.some(t=>t.day===d));
 return {end,ds,es,ss,activeDays,minutes:ds.reduce((a,d)=>a+totalMinutes(d),0),by:keys.map(s=>{
  const e=es.filter(e=>all.get(e.k).p.sub===s),first=e.filter(e=>e.kind==='first'),clean=first.filter(e=>e.ok&&!e.help&&!e.revised),t=ds.reduce((a,d)=>a+minuteEvidence(d,s).minutes,0),evidenceDays=ds.filter(d=>minuteEvidence(d,s).known).length;
  const weak=new Map();for(const x of e.filter(x=>!x.ok||x.help||x.revised)){const q=all.get(x.k),k=q.p.id[0]==='u'?'自加练习':q.topic;weak.set(k,(weak.get(k)||0)+1)}
  return {s,e,first,clean,t,evidenceDays,weak:[...weak].sort((a,b)=>b[1]-a[1]).slice(0,4),h:headline(s),n:nodeChoice(s),due:due().filter(k=>all.get(k).p.sub===s).length,maturity:dueTopics(s).length}
 })}
}
function weeklyText(z){
 const a=['月白自习室 · 七日学习复盘',z.ds[0]+' 至 '+z.end,'目标：广西高考 '+data.plan.target+' 分','有记录的学习日 '+z.activeDays.length+'/7；确认有效学习 '+z.minutes+' 分钟。未记录的活动和时长不推算。','本周作答 '+z.es.length+' 次（首答、重练、回测分开记录）。',''];
 for(const v of z.by){
  a.push('【'+subjects[v.s]+'】'+(v.e.length?'作答 '+v.e.length+' 次，独立首答正确 '+v.clean.length+'/'+v.first.length:'本页无答题记录')+'；'+(v.evidenceDays?'有效学习 '+v.t+' 分钟（'+v.evidenceDays+' 天有时长记录）':'时长未确认'));
  a.push('当前知识点进度 '+v.h.complete+'/'+v.h.total+'，累计验收。'+(v.weak.length?'本周易错：'+v.weak.map(([k,n])=>k+'（'+n+' 次）').join('、')+'。':'本周没有此类题目记录。'));
  a.push('当前到期错题 '+v.due+' 道；隔日知识点验收 '+v.maturity+' 项。下周建议先处理：'+v.n.title+'。'+v.n.target,'')
 }
 a.push('说明：验收进度是导出时的当前状态，不能回推过去的进度。学习时长包含自报与确认计时，按当天该科较大值防重复。没有记录的课程需要老师另行核对。','请老师确认：实际下一步、需补课的知识点、下周可执行任务。不虚构学习时长或高考分数。')
 return a.join('\n')
}
function weeklyPage(){
 const d=plus(today(),-reviewWeekOffset*7),z=weeklyEvidence(d),raw=weeklyText(z);
 return `<section class="focus stack"><div class="between wrap"><h1>七日学习复盘</h1><button class="txt" onclick="go('plan')">回今日</button></div><div class="card box stack">
 <div class="between"><button class="outline" onclick="changeReviewWeek(1)">上一周</button><b>${dateCN(z.ds[0])} – ${dateCN(d)}</b><button class="outline" onclick="changeReviewWeek(-1)" ${!reviewWeekOffset?'disabled':''}>下一周</button></div>
 <div class="stats notice"><div><strong>${z.activeDays.length}/7</strong><small>有学习记录</small></div><div><strong>${z.minutes}</strong><small>已记录分钟</small></div><div><strong>${z.es.length}</strong><small>作答次数</small></div></div>
 <p class="small">仅统计这个自习室的实际记录。没有记录的日子不能判为没有学习，计划时间不计入。验收状态为当前累计值。</p>${z.by.map(v=>`<div class="stack tight line"><div class="row">${ico(v.s)}<b class="grow">${subjects[v.s]}</b><span class="small">${v.evidenceDays?v.t+' 分钟':'时长未确认'}</span></div><div class="task-meter"><span style="width:${boundedPct(v.clean.length,v.first.length)}%"></span></div><small>${v.e.length?'独立首答正确 '+v.clean.length+'/'+v.first.length+' · 共 '+v.e.length+' 次作答':'无本页作答记录'} · 累计验收 ${v.h.complete}/${v.h.total}</small><div>${v.weak.length?'优先回炉 '+esc(v.weak.map(([k,n])=>k+' ×'+n).join('、')):'当前建议：'+esc(v.n.title)}</div><button class="btn" onclick="treeJump('${v.n.id}')">查看接续知识点</button></div>`).join('')}
 </div><div class="card box stack"><h2>转交老师 / Muse</h2><p class="small">可核对后复制给你的老师。不自动发送，也不上传手写笔记。</p><button class="primary" onclick="copyText($('weeklyOut').textContent)">复制七日复盘</button><details><summary>查看完整文字</summary><div id="weeklyOut" class="pre">${esc(raw)}</div></details><button class="outline" onclick="download('月白周复盘-'+today()+'.txt',$('weeklyOut').textContent,'text/plain')">保存周复盘</button></div></section>`
}
function changeReviewWeek(n){reviewWeekOffset=Math.max(0,reviewWeekOffset+n);render(false)}

