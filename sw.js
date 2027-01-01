const CACHE_NAME='ketabestan-v1';
const STATIC_ASSETS=[
  './',
  './index.html',
  './about.html',
  './privacy.html',
  './manifest.json',
  './logo.png',
  'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>cache.addAll(STATIC_ASSETS).catch(err=>console.warn('Cache add failed:',err)))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET')return;
  if(STATIC_ASSETS.some(u=>request.url.includes(u.replace(/^\.\//,'')))){
    event.respondWith(
      caches.match(request).then(cached=>cached||fetch(request).then(res=>{
        if(res.ok)caches.open(CACHE_NAME).then(c=>c.put(request,res.clone()));
        return res;
      }))
    );
    return;
  }
  event.respondWith(
    fetch(request).then(res=>{
      if(res.ok&&res.type==='basic'){
        caches.open(CACHE_NAME).then(c=>c.put(request,res.clone()));
      }
      return res;
    }).catch(()=>caches.match(request))
  );
});