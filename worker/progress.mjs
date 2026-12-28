
const columns=['study_day','daily_totals','next_step','latest_answer','previous_2','previous_3','previous_4','previous_5','review_plan','mathematics','japanese','physics','chemistry','biology','chinese'];
const respond=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Yuebai-API':'1'}});
// The private Sites gateway authenticates visitors before this Worker runs.
// Some Android views carry verified visitor metadata but omit the scoped ID.
// Only the single, pre-bound owner may use the compatibility slot. No
// identity, contact, or learner key is accepted from the query or request body.
const appOrigin='https://configure-your-new-site.example';
const scope='configure-new-project';
const ownerSlot='owner-private-progress-v1';
async function boundOwner(req,env){
 const contact=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
 if(!contact || !env.PRIVATE_OWNER_BINDING || !req.headers.get('x-dispatched-app'))return false;
 const normalized=new TextEncoder().encode(scope+'|'+contact);
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',normalized));
 const binding=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 return binding===env.PRIVATE_OWNER_BINDING;
}
function samePage(req){
 const origin=req.headers.get('Origin'),site=req.headers.get('Sec-Fetch-Site');
 if(site && site!=='same-origin')return false;
 // A no-referrer, same-origin POST can have a null Origin in WebView.
 if(!origin||origin==='null')return site==='same-origin';
 return origin===new URL(req.url).origin || origin===appOrigin;
}
async function progress(req,env){
 const visitor=req.headers.get('oai-authenticated-user-id')?.trim();
 const owner=await boundOwner(req,env);
 if(!visitor&&!owner)return respond({error:'sign-in'},401);
 if(visitor===ownerSlot&&!owner)return respond({error:'identity'},403);
 let learner=owner?ownerSlot:visitor;
 if(!env.DB)return respond({error:'unavailable'},503);
 const exec=(sql,params)=>env.DB.prepare(sql).bind(...params).first();
 // Do not split an already-synced snapshot when the gateway starts
 // providing a scoped user ID after a successful mobile sync.
 if(owner&&visitor){
  const existing=await exec('SELECT learner FROM study_summary WHERE learner=? OR learner=? ORDER BY updated_beijing DESC LIMIT 1',[visitor,ownerSlot]);
  if(existing)learner=existing.learner
 }
 if(req.method==='GET'){
  const record=await exec('SELECT revision,updated_beijing FROM study_summary WHERE learner=?',[learner]);
  return respond(record||{revision:'',updated_beijing:''})
 }
 if(req.method!=='POST')return respond({error:'method'},405);
 if(!samePage(req)||req.headers.get('X-Yuebai')!=='1'||req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return respond({error:'origin'},403);
 if(Number(req.headers.get('content-length'))>32000)return respond({error:'size'},413);
 let doc;
 try{let text=await req.text();if(text.length>16000)throw Error();doc=JSON.parse(text)}
 catch{return respond({error:'input'},400)}
 const rev=doc?.revision;
 if(typeof rev!=='string'||rev.length>64)return respond({error:'revision'},400);
 const conflict=()=>respond({error:'changed'},409);
 if(doc?.action==='remove'&&rev){
  const old=await exec('DELETE FROM study_summary WHERE learner=? AND revision=? RETURNING revision',[learner,rev]);
  return old?respond({revision:'',updated_beijing:''}):conflict()
 }
 const d=doc?.snapshot;
 if(doc?.action!=='replace'||!d||Object.keys(d).length!==columns.length||!columns.every(k=>typeof d[k]==='string'&&d[k].length<=500)||!/^\d{4}-\d{2}-\d{2}$/.test(d.study_day))return respond({error:'format'},400);
 const id=crypto.randomUUID(),now=new Date(Date.now()+28800000).toISOString().slice(0,19).replace('T',' ');
 const values=[id,now,...columns.map(k=>d[k])];
 const result=rev?await exec('UPDATE study_summary SET revision=?, updated_beijing=?, '+columns.map(k=>k+'=?').join(',')+' WHERE learner=? AND revision=? RETURNING revision',[...values,learner,rev]):
  await exec('INSERT INTO study_summary (learner, revision, updated_beijing, '+columns.join(',')+') VALUES ('+Array(values.length+1).fill('?').join(',')+') ON CONFLICT(learner) DO NOTHING RETURNING revision',[learner,...values]);
 return result?respond({revision:id,updated_beijing:now}):conflict()
}
export default {async fetch(req,env){
 const pathname=new URL(req.url).pathname;
 if(pathname==='/api/study'){
  try{return await progress(req,env)}catch{return respond({error:'database'},503)}
 }
 if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
 if(pathname==='/courseware'||pathname==='/courseware/offline.html'){
  const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':coursewareCSP};
  if(pathname.endsWith('/offline.html'))headers['Content-Disposition']="attachment; filename=yuebai-courseware.html; filename*=UTF-8''"+encodeURIComponent('月白自习室-课件播放器.html');
  return new Response(req.method==='HEAD'?null:coursewareHTML,{headers});
 }
 if(pathname==='/assets/jsxgraph-1.14.4.js'&&typeof vectorAssetJS==='string')return new Response(req.method==='HEAD'?null:vectorAssetJS,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'private, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
 if(pathname!=='/'&&pathname!=='/index.html')return new Response('Not found',{status:404});
 return new Response(req.method==='HEAD'?null:pageHTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}})
}};

