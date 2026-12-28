/* V8: pronunciation handoff. Only curated, public Japanese examples leave this page,
   and only when the learner explicitly copies them. No audio, network or account data. */
const museLessons=new Map([
 ['L-j01-1',{kana:'め・ね・れ',context:'平假名辨音',meaning:'相似字形的三个音',focus:'请逐个读清楚，再打乱顺序读。'}],
 ['L-j02-1',{kana:'きょう／きゅう',context:'今日／九（读音示例）',meaning:'今天／九',focus:'请对比拗音与长音的音拍，不要把两个词读成相同。'}],
 ['L-j02-2',{kana:'がっこう',context:'学校',meaning:'学校',focus:'请示范促音小っ的停顿以及后面的长音。'}],
 ['L-j03-1',{kana:'だいがくせい',context:'大学生',meaning:'大学生',focus:'注意浊音が、清音く和词尾せい。'}],
 ['L-j04-1',{kana:'いってきます',context:'出门时对留在家中的人说',meaning:'我出门了',focus:'注意促音小っ，自然读出语气。'}],
 ['L-j05-1',{kana:'としょかん',context:'図書館',meaning:'图书馆',focus:'注意拗音しょ和结尾拨音ん。'}],
 ['L-j06-1',{kana:'これはほんです。',context:'これは本です。',meaning:'这是一本书。',focus:'注意主题助词は的读法和句尾です。'}],
 ['L-j07-1',{kana:'うちにねこがいます。',context:'うちに猫がいます。',meaning:'家里有猫。',focus:'请读出完整句子，注意に、が和います。'}],
 ['L-j08-1',{kana:'しちじはん',context:'七時半',meaning:'七点半',focus:'注意しちじ、はん的自然节奏。'}]
]);
function museMeta(key){return museLessons.get(key)||museQuestions.get(key)}
function musePrompt(m){
 return ['请 Muse 发音','请用日语把下面的内容自然读一遍，再慢速读一遍。','假名：'+m.kana,m.context?'语境：'+m.context:'',m.meaning?'词义：'+m.meaning:'',m.focus?'重点：'+m.focus:'','如果涉及促音、拗音、长音或浊音，请指出容易误读的位置。'].filter(Boolean).join('\n')
}
// A revealed card is only a pronunciation aid; it never counts as evidence of speech accuracy.
function museCanView(key,origin){
 if(origin==='lesson')return museLessons.has(key);
 if(!museQuestions.has(key))return false;
 if(origin==='history')return data.log.some(e=>e.k===key&&!e.alt);
 if(origin==='feedback')return !!feedback&&feedback.q.k===key&&!feedback.q.alt&&data.log.includes(feedback.e);
 if(origin==='hint'){const q=current();return !feedback&&q?.k===key&&!q.alt&&data.help.includes(key)}
 return false
}
function museValidate(x){
 if(x.museActivity===undefined){x.museActivity={};return}
 const a=x.museActivity;
 if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length>2000)throw Error('发音活动格式异常');
 for(const [k,v] of Object.entries(a)){
  if(!/^(?:j\d+\.[1-5]|L-j\d{2}-[12])$/.test(k)||!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(f=>f!=='heard'&&f!=='shadow')||Object.values(v).some(d=>typeof d!=='string'||!validDate(d)))throw Error('发音活动格式异常')
 }
}
function museActivityLabel(key,kind){
 const d=data.museActivity?.[key]?.[kind];
 const verb=kind==='heard'?'听':'跟读';
 return d?'已'+verb+' · '+dateCN(d):'标记已'+verb
}
function museCard(key,origin){
 const m=museMeta(key);if(!m||!museCanView(key,origin))return '';
 const a=data.museActivity?.[key]||{};
 return `<section class="muse-card" data-muse-key="${esc(key)}" data-muse-origin="${origin}">
 <div class="muse-shot"><div class="muse-head"><span>请 Muse 发音</span><small>日语跟读</small></div>
 <div class="muse-kana" lang="ja">${esc(m.kana)}</div>
 ${m.context?`<p class="muse-meta"><b>语境</b> ${esc(m.context)}</p>`:''}
 ${m.meaning?`<p class="muse-meta"><b>词义</b> ${esc(m.meaning)}</p>`:''}
 <p class="muse-request">请用日语自然读一遍，再慢速读一遍。${m.focus?' '+esc(m.focus):''} 如有促音、拗音、长音、浊音，请指出易错位置。</p></div>
 <p class="small muse-caption">截取上面卡片，或复制后自行发给 Muse；课件原音优先。此处不播放音频、不自动发送。</p>
 <div class="muse-actions"><button class="outline" type="button" onclick="museCopy(this)">${i('copy')} 复制朗读请求</button><button class="btn" type="button" data-muse-kind="heard" aria-pressed="${!!a.heard}" onclick="museMark(this,'heard')">${esc(museActivityLabel(key,'heard'))}</button><button class="btn" type="button" data-muse-kind="shadow" aria-pressed="${!!a.shadow}" onclick="museMark(this,'shadow')">${esc(museActivityLabel(key,'shadow'))}</button></div>
 <p class="small">活动由你自己标记，不代表发音验收、有效时长或独立答题成绩。</p>
 <p class="small muse-status" role="status" aria-live="polite"></p><textarea class="muse-fallback" hidden readonly rows="5" aria-label="可手动复制的朗读请求"></textarea></section>`
}
function musePracticeCard(q){
 if(!q||q.alt||q.p?.sub!=='j'||!museQuestions.has(q.k))return '';
 if(data.help.includes(q.k))return museCard(q.k,'hint');
 // Deliberately no vocabulary, readings, prompt text or answer-bearing metadata here.
 return `<div class="muse-gate"><button class="outline" type="button" onclick="museRequestHint('${esc(q.k)}')">${i('bulb')} 请 Muse 发音（计作提示）</button><small>答题后也可查看。未答时打开会记为提示，不算独立答对。</small></div>`
}
function museRequestHint(key){
 const q=current();if(feedback||q?.k!==key||q.alt||!museQuestions.has(key))return;
 showHint()
}
function museQuestionAfter(q,e,origin='history'){
 if(!q||!e||q.k!==e.k||q.alt||e.alt||q.p?.sub!=='j'||!data.log.includes(e))return '';
 return museCard(q.k,origin)
}
function museLessonCard(id){
 const ks=[...museLessons.keys()].filter(k=>k.startsWith('L-'+id+'-'));
 if(!ks.length)return '';
 return `<div class="stack"><h3>朗读例词 · 交给 Muse</h3>${ks.map(k=>museCard(k,'lesson')).join('')}</div>`
}
async function museCopy(btn){
 const card=btn?.closest('.muse-card');if(!card)return;
 const key=card.dataset.museKey,origin=card.dataset.museOrigin;
 if(!museCanView(key,origin))return;
 const text=musePrompt(museMeta(key)),status=card.querySelector('.muse-status'),area=card.querySelector('.muse-fallback');
 try{await navigator.clipboard.writeText(text);status.textContent='已复制，请自行粘贴到 Muse 对话。';area.hidden=true}
 catch{status.textContent='无法直接复制，请长按下方文字手动复制。';area.value=text;area.hidden=false;area.focus();area.select();try{area.setSelectionRange(0,area.value.length)}catch{}}
}
function museRecordActivity(key,kind){
 if(!museMeta(key)||!['heard','shadow'].includes(kind))return false;
 if(!data.museActivity)data.museActivity={};
 const v=data.museActivity[key]||{};
 if(v[kind])delete v[kind];else v[kind]=today();
 if(Object.keys(v).length)data.museActivity[key]=v;else delete data.museActivity[key];
 save(false);return true
}
function museMark(btn,kind){
 const card=btn?.closest('.muse-card');if(!card)return;
 const key=card.dataset.museKey;
 if(!museCanView(key,card.dataset.museOrigin)||!museRecordActivity(key,kind))return;
 for(const c of document.querySelectorAll('.muse-card')){
  if(c.dataset.museKey!==key)continue;
  const b=c.querySelector('[data-muse-kind="'+kind+'"]');
  if(b){b.textContent=museActivityLabel(key,kind);b.setAttribute('aria-pressed',String(!!data.museActivity?.[key]?.[kind]))}
 }
 card.querySelector('.muse-status').textContent=data.museActivity?.[key]?.[kind]?'已记录本机活动，可再次点击撤销。':'已撤销此项活动。'
}
function v8Entry(){
 return `<section class="card v8-entry"><div><h2>薄弱点补练</h2><p class="small">集合、对数、日语音拍与判断句专项。答题、回测和跟读分别记录。</p></div><div class="v8-actions"><button class="primary" onclick="nodeDialog('m02')">集合并集</button><button class="outline" onclick="nodeMicro('m14')">对数五题验收</button><button class="outline" onclick="nodeDialog('j02')">日语音拍</button><button class="outline" onclick="nodeDialog('j06')">日语判断句</button></div></section>`
}
