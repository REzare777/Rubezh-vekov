// Офлайн-режим «Рубежа веков». Версия подставляется при сборке.
const V='rv-1d6fa87e58',FILES=["./", "index.html", "data.js", "manifest.webmanifest", "lib/leaflet.js", "lib/leaflet.css", "icons/icon-192.png", "icons/icon-512.png", "config.js", "lib/supabase.js", "maps/rules-2bc546619d.bin", "maps/world.bin", "maps/oldworld.bin", "maps/empire.bin", "maps/reikland.bin", "maps/sylvania.bin", "maps/kislev.bin", "maps/tilea.bin", "maps/bp.bin", "maps/greenskins.bin", "maps/ulthuan.bin", "maps/araby.bin", "maps/bretonnia.bin", "maps/athelloren.bin", "maps/norsca.bin", "maps/chaos.bin", "maps/albion.bin", "maps/wem.bin", "maps/estalia.bin"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('rv-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // база, вход и всё чужое — только из сети, никогда из памяти
 if(u.origin!==location.origin)return;
 const fresh=u.origin===location.origin&&(u.pathname.endsWith('/')||/\/(index\.html|data\.js)$/.test(u.pathname));
 if(fresh){e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res;}).catch(()=>caches.match(r,{ignoreSearch:true})));return;}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;})));});
