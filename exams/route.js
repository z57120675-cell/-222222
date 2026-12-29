 if(pathname==='/exams'||pathname==='/exams/offline.html'){
  const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':examCSP};
  if(pathname.endsWith('/offline.html'))headers['Content-Disposition']="attachment; filename=yuebai-exams.html; filename*=UTF-8''"+encodeURIComponent('月白限时小卷.html');
  return new Response(req.method==='HEAD'?null:examHTML,{headers});
 }
 if(pathname==='/written'||pathname==='/written/offline.html'){
  const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':writtenCSP};
  if(pathname.endsWith('/offline.html'))headers['Content-Disposition']="attachment; filename=yuebai-written.html; filename*=UTF-8''"+encodeURIComponent('月白主观题训练.html');
  return new Response(req.method==='HEAD'?null:writtenHTML,{headers});
 }
 if(pathname==='/review'){
  return new Response(req.method==='HEAD'?null:reviewHTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':reviewCSP}});
 }
 if(pathname==='/diagnosis'){
  return new Response(req.method==='HEAD'?null:diagHTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':diagCSP}});
 }
