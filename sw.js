// NON modificare questo file: il telefono lo ricontrolla da solo e un cambiamento aggiornerebbe l'app senza chiedere.
// Per una nuova versione basta cambiare index.html: arriva solo con il tasto Cerca aggiornamenti.
const C='contabilita-manuale',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const get=async()=>Promise.all(F.map(async u=>{const r=await fetch(new Request(u,{cache:'reload'}));if(!r.ok)throw Error(u);return[u,r]}));
const save=async a=>{const c=await caches.open(C);for(const[u,r]of a)await c.put(u,r)};
const text=async r=>r?r.clone().text():'';
self.addEventListener('install',e=>e.waitUntil(get().then(save).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('contabilita-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data!=='aggiorna')return;const p=e.ports[0];e.waitUntil((async()=>{try{
  const a=await get(),c=await caches.open(C),old=await text(await c.match('./')),now=await text(a[0][1]);
  if(old===now)return p.postMessage('uguale');await save(a);p.postMessage('nuovo')}catch{p.postMessage('errore')}})())});
const ok=new Set(F.map(u=>new URL(u,self.location).href));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);u.search=u.hash='';
  e.respondWith(e.request.method==='GET'&&ok.has(u.href)?caches.open(C).then(c=>c.match(u.href)).then(r=>r||fetch(e.request)):Response.error())});
