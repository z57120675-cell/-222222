
const onlineEdition=typeof location!=='undefined'&&location.protocol==='https:'&&location.hostname==='configure-your-new-site.example';
const channel='moonroom.share.v2';
let connection={on:false,revision:'',time:'',pending:false},sending=false,syncMsg='',blocked=false,authProblem=false;
function readPrefs(){
 if(!onlineEdition)return;
 try{let c=JSON.parse(localStorage.getItem(channel));if(c&&typeof c.on==='boolean'&&typeof c.revision==='string'&&typeof c.time==='string')connection=c}catch{}
}
function setPrefs(){
 if(!onlineEdition)return;
 try{localStorage.setItem(channel,JSON.stringify(connection))}catch{connection.on=false;syncMsg='浏览器不允许保存同步设置，已暂停。'}
}
const clipText=(s,l=310)=>s.length<=l?s:s.slice(0,l-1)+'…';
function safeDesc(e){
 let orig=all.get(e.k),a=actual(e),own=orig.p.id.startsWith('u'),value=e.a;
 if(own)return subjects[orig.p.sub]+' 自加练习 第 '+(orig.j+1)+' 题 '+(e.pass?'暂不会':(e.l||'填空')+(e.ok?' 正确':' 错误'))+(e.help?' 有提示':'')+(e.revised?' 重答':'');
 if(!a.opts.length&&!e.ok)value='填空未答对（原文未上传）';
 if(e.pass)value='暂不会';
 return clipText(qLabel(orig.p)+' '+e.k+(e.alt?' 变式':'')+' · '+({first:'首答',review:'回测练习',again:'重练'})[e.kind]+'｜'+a.q+' '+a.f+'　作答 '+(e.l?e.l+' · ':'')+value+(e.ok?' ✓':' ×')+'，参考 '+a.ans[0]+(e.help?'（看提示）':'')+(e.revised?'（撤销后重答）':''))
}
const dataCols=['mathematics','japanese','physics','chemistry','biology','chinese'];
function snapshot(){
 sync();
 const d=today(),events=data.log.filter(e=>e.d===d),last=data.log.slice(-5).reverse(),r=pending();
 const stats=xs=>['first','again','review'].map((k,j)=>{const t=xs.filter(e=>e.kind===k);return t.length?['首答','重练','回测'][j]+'正确 '+t.filter(e=>e.ok).length+'/'+t.length:''}).filter(Boolean).join('、')+(xs.length?'，提示 '+xs.filter(e=>e.help).length+'，撤销后重答 '+xs.filter(e=>e.revised).length:'本页无答题记录');
 const obj={study_day:d,daily_totals:stats(events)+'。只统计本自习室作答，未合并聊天和纸笔。'+(keys.some(s=>minuteEvidence(d,s).known)?'有效学习已记录 '+totalMinutes(d)+' 分钟。':'有效时长未确认。'),next_step:clipText(nextLabel()),review_plan:clipText('共 '+r.length+' 道待回测。'+r.slice(0,8).map(k=>reviews[k].due+' '+(k.startsWith('u')?'自加题':all.get(k).topic)+' '+reviews[k].reason).join('、'))};
 ['latest_answer','previous_2','previous_3','previous_4','previous_5'].forEach((x,t)=>{obj[x]=last[t]?last[t].d+' '+safeDesc(last[t]):''});
 keys.forEach((s,j)=>{
  const k=dataCols[j],es=events.filter(e=>all.get(e.k).p.sub===s),h=headline(s),n=nodeChoice(s),steps=(data.steps||[]).filter(st=>topicById.get(st.id).s===s).slice(-2);
  obj[k]=clipText(subjects[s]+' · '+stats(es)+'。'+(minuteEvidence(d,s).known?'时长 '+minuteEvidence(d,s).minutes+' 分钟。':'')+'已验收 '+h.complete+'/'+h.total+'，建议检查 '+n.title+'（'+stages[nodeStatus(n)]+'）。'+(steps.length?'补录 '+steps.map(st=>topicById.get(st.id).title+' '+describeStep(st)).join('、'):'')+(es.length?' 当天练习点 '+[...new Set(es.map(e=>e.k.startsWith('u')?'自加题':actual(e).topic))].join('、'):''))
 });
 return obj
}
function cloudLabel(){
 if(!onlineEdition)return '本机版';
 if(!connection.on)return connection.time?'同步已停':'开启同步';
 if(blocked||syncMsg)return '同步待处理';
 if(sending)return '同步中';
 if(connection.pending||!connection.time)return '待同步';
 return '已同步 '+connection.time.slice(11,16)
}
function cloudButton(){return `<button id="cloudTop" class="cloud" onclick="cloudDialog()" aria-label="进度同步 · ${esc(cloudLabel())}">${i('cloud')} ${esc(cloudLabel())}</button>`}
function paintCloud(){
 if($('cloudTop'))$('cloudTop').outerHTML=cloudButton();
 if($('dlg').open&&$('cloudState'))$('cloudState').innerHTML=cloudBody()
}
function cloudDialog(){modal('和姐姐同步进度','<div id="cloudState">'+cloudBody()+'</div>')}
function viewLocalReport(){
 closeDlg();day=today();detailed=true;go('diary')
}
function copyProgress(){
 const d=snapshot();
 copyText(['月白自习室 · 本机学习快照（尚未确认云端同步）',...Object.values(d).filter(Boolean)].join('\n'))
}
function cloudBody(){
 if(!onlineEdition)return `<div class="stack"><p>这里是本机版，练习只存在本机，不会自动上传。可在「知识树」里复制 AI 交接档案。</p><button class="btn" onclick="handoff()">AI 交接</button></div>`;
 const c=connection;
 return `<div class="stack"><div class="notice"><b>${esc(cloudLabel())}</b><p>${c.time?'上次确认写入（北京时间） '+esc(c.time):'开启时会带上这台设备已有的答题进度，不用重做。'}</p>${syncMsg?`<p class="warn">${esc(syncMsg)}</p><div class="stack"><button class="primary" onclick="copyProgress()">复制进度给姐姐</button><span id="copyTag" class="small">复制后回聊天窗口粘贴，即可继续批改。</span><button class="outline" onclick="viewLocalReport()">查看本机逐题记录</button></div>${authProblem?`<div class="stack"><p class="small">先下载备份，再使用 ChatGPT 原有的登录入口。如果手机弹出外部浏览器，记得使用同一账号；本机记录可在「存档」导入。</p><button class="outline" onclick="backup()">下载本机备份</button><a class="outline loginLink" href="/signin-with-chatgpt?return_to=%2F%3Fsync%3D1" target="_top">重新登录网站</a></div>`:''}`:''}</div>
 <p>联网交卷后，网站会更新一份私密进度。回到当前对话发「查月白」，我可以按需查看。<b>交卷不会自动在聊天里触发回复。</b></p>
 <p class="small">每个账号保留一份最新快照。包括当日分科统计、已记录有效分钟、最近 5 次作答、知识点状态摘要、待回测和下一步。成绩、计时过程和个人计划仍只在本机。只在这台浏览器开启。不会同步手写备注、错填的自由文本、自加题正文，也不会发给 Muse。跨设备不会合并记录。</p>
 <details><summary>查看这次会同步什么</summary><div class="pre small more">${esc(Object.values(snapshot()).filter(Boolean).join('\n'))}</div></details>
 ${!c.on||blocked?`<button class="primary" onclick="enableCloud()" ${sending?'disabled':''}>${syncMsg&&!blocked?'重试开启同步':'同意并开启本机同步'}</button>`:`<button class="primary" onclick="queueCloud()" ${sending?'disabled':''}>立即更新</button>`}
 ${c.on?`<button class="outline" onclick="stopCloud()" ${sending?'disabled':''}>暂停同步，保留快照</button>`:''}
 <button class="ghost" onclick="clearCloud()" ${sending?'disabled':''}>关闭并删除云端快照</button>
 <p class="small">本机仍保留完整练习。云端快照不能用于恢复存档。换机请用「存档」里的备份。</p></div>`
}
async function cloudAPI(body){
 if(!onlineEdition)throw Error('本机版不能连接。');
 let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const r=await fetch('/api/study',{credentials:'same-origin',mode:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal,...(body?{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Yuebai':'1'},body:JSON.stringify(body)}:{})});
  if(r.status===409){blocked=true;throw Error('另一页面或设备已更新。为避免覆盖，已暂停。核对后可重新开启。')}
  if(r.status===401){authProblem=true;throw Error(r.headers.get('X-Yuebai-API')==='1'?'网站收到请求，但没有确认登录身份（网站 401）。本机记录保留，请先复制或备份。':'登录服务没有放行同步请求（平台 401）。本机记录保留，请先复制或备份，再尝试重新登录。')}
  if(r.status===403)throw Error('同步请求未通过网站校验，先保留本机记录。请反馈「请求 403」。');
  if(r.status===503)throw Error('云端暂不可用，记录仍在本机。稍后重试，或反馈「服务 503」。');
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error('暂未确认写入。请保留本机数据，稍后重试。');
  const v=await r.json();if(typeof v.revision!=='string'||typeof v.updated_beijing!=='string')throw Error('未收到确认。请重试。');authProblem=false;return v
 }catch(e){if(e instanceof TypeError||e.name==='AbortError')throw Error('网络或登录状态异常，操作尚未确认。请联网后再试。');throw e}
 finally{clearTimeout(timer)}
}
async function enableCloud(){
 if(sending||!onlineEdition)return;
 if(!storage){syncMsg='请在可以保存本机记录的浏览器打开后再试。';paintCloud();return}
 sending=true;syncMsg='';authProblem=false;paintCloud();
 try{
  let r=await cloudAPI();
  if(r.revision&&r.revision!==connection.revision&&!confirm('云端已有 '+r.updated_beijing+' 的快照。确认用本机当前进度替换吗？不同设备的数据不会合并。'))return;
  blocked=false;connection={on:true,time:r.updated_beijing,revision:r.revision,pending:true};setPrefs();
 }catch(e){syncMsg=e.message}finally{sending=false;paintCloud()}
 if(!syncMsg)await pushLatest()
}
function queueCloudIfChanged(){
 if(!onlineEdition||!connection.on||!storage||blocked)return;
 if(connection.pending||connection.lastPayload!==JSON.stringify(snapshot()))queueCloud()
}
function queueCloud(){
 if(!onlineEdition||!connection.on||!storage||blocked)return;
 connection.pending=true;setPrefs();pushLatest()
}
async function pushLatest(){
 if(!onlineEdition||!connection.on||!connection.pending||sending||!storage||blocked)return;
 sending=true;syncMsg='';const payload=snapshot();paintCloud();
 try{
  let r=await cloudAPI({action:'replace',revision:connection.revision,snapshot:payload});
  if(!r.revision)throw Error('没有收到写入确认，请重试。');
  connection.time=r.updated_beijing;connection.revision=r.revision;
  connection.lastPayload=JSON.stringify(payload);
  connection.pending=JSON.stringify(snapshot())!==connection.lastPayload;
  setPrefs()
 }catch(e){syncMsg=e.message;connection.pending=true;setPrefs()}
 finally{sending=false;paintCloud()}
 if(connection.pending&&!syncMsg)pushLatest()
}
function stopCloud(){if(sending)return;connection.pending=false;connection.on=false;blocked=false;syncMsg='';setPrefs();paintCloud()}
async function clearCloud(){
 if(sending||!onlineEdition)return;
 if(!confirm('将关闭本机同步并删除该账号的云端进度快照。不能撤回，不会删除本机作答。确定继续？'))return;
 stopCloud();sending=true;paintCloud();
 try{const r=await cloudAPI();if(r.revision){if(r.revision!==connection.revision&&!confirm('当前云端是其他页面或设备的进度（'+r.updated_beijing+'），也要删除吗？'))return;await cloudAPI({action:'remove',revision:r.revision})}
 connection={on:false,time:'',revision:'',pending:false};setPrefs();syncMsg='';flash('已删除云端快照，本机练习保留。')
 }catch(e){syncMsg='删除未确认。'+e.message}finally{sending=false;paintCloud()}
}
function setupSync(){
 if(!onlineEdition)return;
 readPrefs();paintCloud();
 addEventListener('online',queueCloudIfChanged);addEventListener('pageshow',queueCloudIfChanged);
 addEventListener('storage',e=>{if(e.key===channel){readPrefs();paintCloud()}});
 queueCloudIfChanged();
 if(new URLSearchParams(location.search).get('sync')==='1')cloudDialog()
}

