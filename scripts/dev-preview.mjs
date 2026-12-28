// Local-only development preview, launched by the Sites preview daemon.
import http from 'node:http';
import service from '../worker/index.js';
const flag=(key)=>{const n=process.argv.indexOf(key);return n>=0?process.argv[n+1]:undefined};
const port=Number(flag('--port')||process.env.PORT||3000);
http.createServer(async(req,res)=>{
 try {
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  // No authenticated visitor or hosted bindings are forwarded in preview.
  const url=new URL(req.url,'http://127.0.0.1:'+port);
  // Developer-only independent viewport check; never routed by the Worker.
  if(url.pathname==='/_courseware-qa'){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
   return res.end(req.method==='HEAD'?'':`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>课件布局检查</title><style>body{margin:12px;background:#eae8ef;font:16px system-ui}main{display:flex;gap:18px;align-items:start;flex-wrap:wrap}figure{margin:0}figcaption{margin-bottom:8px}iframe{border:1px solid #c1b7d9;background:white;display:block}</style></head><body><h1>仅开发预览：独立课件视口</h1><main><figure><figcaption>竖屏 390 × 700</figcaption><iframe title="竖屏课件" width="390" height="700" src="/courseware?lesson=functions&page=5"></iframe></figure><figure><figcaption>横屏 740 × 390</figcaption><iframe title="横屏课件" width="740" height="390" src="/courseware?lesson=motion-graphs&page=7"></iframe></figure></main></body></html>`);
  }
  const response=await service.fetch(new Request(url,{method:req.method}),{});
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end('Preview unavailable')}
}).listen(port,'0.0.0.0',()=>console.log('Study preview listening on '+port));
