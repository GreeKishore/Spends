const V = 'spends-v10';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'privacy.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => hit || (r.mode === 'navigate' ? caches.match('index.html') : undefined));
    return hit || net;
  }));
});

/* reminders: best effort. Chrome may run periodic sync for installed apps; it is not guaranteed. */
function remDb(){return new Promise((res,rej)=>{const r=indexedDB.open('spends-rem',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>rej(r.error);r.onsuccess=()=>res(r.result)})}
function remGet(db,k){return new Promise(res=>{const q=db.transaction('k').objectStore('k').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(undefined)})}
function remPut(db,k,v){return new Promise(res=>{const t=db.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=()=>res();t.onerror=()=>res()})}
async function remCheck(){
  const db=await remDb(),list=(await remGet(db,'list'))||[];let fired=(await remGet(db,'fired'))||{};
  const now=new Date(),mins=now.getHours()*60+now.getMinutes(),dn=now.getDay(),td=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  Object.keys(fired).forEach(k=>{if(k.slice(-10)!==td)delete fired[k]});
  for(const r of list){
    if(!r||!r.on||!Array.isArray(r.days)||r.days.indexOf(dn)<0)continue;
    const at=r.h*60+r.m;if(mins<at||mins>at+180)continue;
    const k=r.id+td;if(fired[k])continue;fired[k]=1;
    await self.registration.showNotification('Spends',{body:String(r.label||'Anything to log today?').slice(0,60),icon:'icon-192.png',badge:'icon-192.png',tag:'spends-rem'});
  }
  await remPut(db,'fired',fired);db.close();
}
self.addEventListener('periodicsync',e=>{if(e.tag==='spends-rem')e.waitUntil(remCheck().catch(()=>{}))});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}));
});
