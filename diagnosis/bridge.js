/* Only after an actual submitted attempt. No new writes to legacy storage. */
(()=>{
 if(typeof location==='undefined'||location.protocol==='file:')return;
 // Fragment paths contain no personal answer or notes and never reach the server.
 const topic=location.hash?.match(/^#topic=([mjpcby]\d{2})$/);
 if(topic&&topicById.has(topic[1]))treeJump(topic[1]);
 if(typeof MutationObserver!=='function')return;
 const host=document.getElementById('app');if(!host)return;
 function mount(){
  if(view!=='home'||!feedback||feedback.e.ok&&!feedback.e.help&&!feedback.e.revised)return;
  const index=data.log.indexOf(feedback.e),e=feedback.e;
  if(index<0||!/^20\d\d-\d\d-\d\d$/.test(e.d)||!/^([a-z]\d{1,18})\.[1-5]$/.test(e.k))return;
  const foot=host.querySelector('.navfoot');
  if(!foot||host.querySelector('[data-diagnosis-link]'))return;
  const a=document.createElement('a');a.setAttribute('data-diagnosis-link','');a.className='outline';a.href='/diagnosis#attempt='+index+':'+e.k+':'+e.d;
  a.target='_blank';a.rel='noopener noreferrer';a.textContent='找出我卡在哪一步';
  foot.parentNode.insertBefore(a,foot);
 }
 new MutationObserver(mount).observe(host,{childList:true,subtree:true});mount();
})();
