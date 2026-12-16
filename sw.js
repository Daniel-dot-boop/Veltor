const CACHE_NAME = 'veltor-shell-v5-webpush';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest', '/veltor-mark.svg', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('veltor-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
 const request=event.request, url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put('/index.html',copy));}return response;}).catch(()=>caches.match('/index.html')));return;
 }
 if(url.pathname.startsWith('/assets/')||APP_SHELL.includes(url.pathname))event.respondWith(caches.match(request).then(cached=>{const fresh=fetch(request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;}).catch(()=>cached);return cached||fresh;}));
});
self.addEventListener('push', event => {
 let payload={title:'VELTOR',body:'Você tem uma atualização financeira.',url:'/'};
 try{if(event.data)payload={...payload,...event.data.json()};}catch{if(event.data)payload.body=event.data.text();}
 event.waitUntil(self.registration.showNotification(payload.title||'VELTOR',{body:payload.body||'',icon:'/icon-192.png',badge:'/icon-192.png',tag:payload.tag||'veltor-alert',data:{url:payload.url||'/'}}));
});
self.addEventListener('notificationclick', event => {
 event.notification.close();const target=event.notification.data?.url||'/';
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{for(const client of windows){if('focus' in client){client.navigate(target);return client.focus();}}return clients.openWindow(target);}));
});
