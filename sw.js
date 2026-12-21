const CACHE_NAME = 'kairavelle-shell-v270';
const APP_FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './assets/kairavelle-inclusive.jpg?v=15', './assets/hero-men-v2.jpg?v=13', './assets/idea-women-casual-v4.jpg?v=15', './assets/idea-women-work-v4.jpg?v=15', './assets/idea-women-weekend-v4.jpg?v=15', './assets/idea-men-casual-v3.jpg?v=16', './assets/idea-men-work-v3.jpg?v=16', './assets/idea-men-weekend-v3.jpg?v=16', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js', 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  const cachedLibrary = APP_FILES.includes(requestUrl.href);
  if (requestUrl.origin !== self.location.origin && !cachedLibrary) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    return response;
  })));
});

self.addEventListener('push', event => {
 let payload={};try{payload=event.data?event.data.json():{}}catch(_){}
 const texts={es:'Tienes un mensaje nuevo',en:'You have a new message',ja:'新しいメッセージがあります',ko:'새 메시지가 있습니다',pt:'Você tem uma nova mensagem',fr:'Vous avez un nouveau message',de:'Du hast eine neue Nachricht',it:'Hai un nuovo messaggio'};
 const chat=typeof payload.chatName==='string'?payload.chatName.trim().slice(0,80):'';
 const body=texts[payload.language]||texts.es;
 const target=new URL('./',self.registration.scope);
 if(typeof payload.chatId==='string'&&payload.chatId)target.searchParams.set('chat',payload.chatId);
 event.waitUntil(self.registration.showNotification(chat||'Kairavelle',{body,icon:'./icon.svg',tag:'kairavelle-message-'+(payload.chatId||'general'),data:{url:target.href}}));
});
self.addEventListener('notificationclick', event => {
 event.notification.close();const target=event.notification.data?.url||new URL('./',self.registration.scope).href;
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async windows=>{const existing=windows.find(client=>client.url.startsWith(self.registration.scope));if(existing){await existing.navigate(target);return existing.focus()}return clients.openWindow(target)}));
});

