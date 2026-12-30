<script src="lib/leaflet.js"></script>
<script id="mapdata" src="data.js"></script>
<script id="appjs">
const PUB=window.MAPDATA,SECRET=window.MAPSECRET||null;
let D=PUB,GM=false,KEY=null,SALT=null;
try{localStorage.removeItem('rv_data');}catch(e){}
const COL={w:'#e0673c',m:'#a08cf0',p:'#43b98f'};
const map=L.map('map',{crs:L.CRS.Simple,minZoom:-6,maxZoom:6,zoomSnap:.25,zoomDelta:.5,doubleClickZoom:false,attributionControl:false});
const S={map:'world',edit:false,L:{dim:1,borders:1,places:1,events:1,grom:1,story:1,mine:1,routes:1,ief:0}};
let overlay,fitZ=0,addMode=null,curPlace=null,CY=PUB.PUBLIC_YEAR||2399;const HIST=[];
let MY=PUB.PUBLIC_MARKS||[];
const layer=L.layerGroup().addTo(map);
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const note=p=>'obsidian://open?vault='+encodeURIComponent(D.VAULT)+'&file='+encodeURIComponent(p);
const pt=(m,x,y)=>{const M=D.MAPS[m];return [M.h-y*M.s,x*M.s];};
const unpt=(m,ll)=>{const M=D.MAPS[m];return [Math.round(ll.lng/M.s),Math.round((M.h-ll.lat)/M.s)];};
const year=()=>+$('year').value;
const BIAS={bretonnia:1.5,athelloren:1.5,norsca:.8,chaos:1.2,albion:1.2,world:0,oldworld:0,empire:.6,reikland:1.5,sylvania:1.5,kislev:.8,tilea:1.5,bp:1.5,greenskins:1.5,wem:1,estalia:1.2,ulthuan:.8,araby:1.5};
/* ---------- шифрование секретной части ---------- */
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function deriveKey(pw,salt){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function decryptSecret(pw){const salt=ub64(SECRET.s),key=await deriveKey(pw,salt);
 const pt_=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(SECRET.i)},key,ub64(SECRET.c));return {key,salt,data:JSON.parse(new TextDecoder().decode(pt_))};}
async function encryptSecret(obj){const iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},KEY,new TextEncoder().encode(JSON.stringify(obj)));return {s:b64(SALT),i:b64(iv),c:b64(ct)};}
/* ---------- ключ группы и карты ---------- */
const ub64u=s=>ub64(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4));
let GKEY=null;window.GKEY_GET=()=>GKEY;try{GKEY=localStorage.getItem('rv_k');}catch(e){}
(function(){const m=location.hash.match(/k=([A-Za-z0-9_-]{40,})/);if(m){GKEY=m[1];try{localStorage.setItem('rv_k',GKEY);}catch(e){}history.replaceState(null,'',location.pathname+location.search);}})();
const IMG={},IMGP={};
function imgURL(m){const M=D.MAPS[m];if(!M)return Promise.reject();if(!/\.bin$/.test(M.img))return Promise.resolve(M.img);
 if(IMG[m])return Promise.resolve(IMG[m]);if(IMGP[m])return IMGP[m];
 const k=M.k||GKEY;if(!k)return Promise.reject(new Error('nokey'));
 return IMGP[m]=(async()=>{const buf=new Uint8Array(await (await fetch(M.img)).arrayBuffer());
  const key=await crypto.subtle.importKey('raw',ub64u(k),'AES-GCM',false,['decrypt']);
  const pt_=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
  return IMG[m]=URL.createObjectURL(new Blob([pt_],{type:'image/jpeg'}));})().catch(e=>{delete IMGP[m];throw e;});}
function gate(show,msg){$('gate').classList.toggle('on',!!show);$('gateerr').textContent=msg||'';}
function tryKey(v){const m=String(v).match(/k=([A-Za-z0-9_-]{40,})/)||String(v).trim().match(/^([A-Za-z0-9_-]{40,})$/);if(!m){gate(true,'Неверный пароль');return;}
 GKEY=m[1];for(const k in IMGP)delete IMGP[k];imgURL(S.map).then(()=>{try{localStorage.setItem('rv_k',GKEY);}catch(e){}gate(false);load(S.map,null,true);}).catch(()=>{GKEY=null;gate(true,'Неверный пароль');});}
/* ---------- навигация ---------- */
function banner(){$('banner').textContent=GM?(S.edit?'Режим правки: перетаскивай места, кликай для изменения':''):'Карта известного мира · '+CY+' год';}
function crumbs(){const c=[];let m=S.map;while(m){c.unshift(m);m=D.MAPS[m].parent;}
 $('crumbs').innerHTML=c.map((k,i)=>i<c.length-1?'<a data-m="'+k+'">'+esc(D.MAPS[k].name)+'</a>':'<span>'+esc(D.MAPS[k].name)+'</span>').join(' › ');
 $('crumbs').querySelectorAll('a').forEach(a=>a.onclick=()=>load(a.dataset.m));}
function go(m){const M=D.MAPS[m];if(M&&(!M.gm||GM))load(m);else lockForm(m);}
function load(m,focus,isBack){if(!D.MAPS[m]||(D.MAPS[m].gm&&!GM)){lockForm(m);return;}if(!isBack&&S.map!==m&&overlay)HIST.push({m:S.map,c:map.getCenter(),z:map.getZoom()});S.map=m;
 if(overlay)map.removeLayer(overlay);const M=D.MAPS[m],b=L.latLngBounds([[0,0],[M.h,M.w]]);
 const ov=overlay=L.imageOverlay('data:image/gif;base64,R0lGODlhAQABAAAAACw=',b,{opacity:0}).addTo(map);$('loadmsg').style.display='block';
 imgURL(m).then(u=>{if(overlay!==ov)return;ov.once('load',()=>{ov.setOpacity(1);$('loadmsg').style.display='none';});ov.setUrl(u);}).catch(e=>{$('loadmsg').style.display='none';if(String(e&&e.message)==='nokey')gate(true);else asStatus('Не удалось открыть карту');});
 $('title').innerHTML=esc(M.name)+'<small>'+(M.gm?'только для мастера':'')+'</small>';map.setMaxBounds(null);map.options.minZoom=-8;map.options.maxZoom=8;
 fitZ=map.getBoundsZoom(b);map.options.minZoom=fitZ-1;map.options.maxZoom=fitZ+2.5;map.fire('zoomlevelschange');
 map.setView(focus||b.getCenter(),focus?fitZ+1.5:fitZ,{animate:false});map.setMaxBounds(b.pad(.3));
 $('mapsel').value=m;crumbs();banner();lod();if(typeof RUL!=='undefined'&&RUL)rulStop();draw();if(typeof mnInfo==='function')mnInfo();
 (D.BORDERS||[]).filter(x=>x[0]===m&&x[4]&&D.MAPS[x[4]]).forEach(x=>{if(!D.MAPS[x[4]].gm||GM)setTimeout(()=>imgURL(x[4]).catch(()=>{}),400);});
 $('back').style.display=HIST.length?'block':'none';if(HIST.length)$('back').textContent='← Назад: '+D.MAPS[HIST[HIST.length-1].m].name;}
function goBack(){const h=HIST.pop();if(!h)return;load(h.m,null,true);map.setView(h.c,h.z,{animate:false});}
function lod(){const r=map.getZoom()-fitZ+(BIAS[S.map]||0),c=$('map').classList;c.remove('z0','z1','z2');c.add(r<.6?'z0':r<1.4?'z1':'z2');}
map.on('zoomend',lod);
/* ---------- отрисовка ---------- */
function evAt(id){const y=year();return D.EVENTS.filter(e=>e[0]<=y&&e[2].includes(id));}
function storyAt(id){return GM?D.STORY.filter(s=>s[1].includes(id)):[];}
function polStyle(b){const pol=(D.POLITICS||[]).find(p=>p[0]===S.map&&p[1]===b[1]);const ind=pol&&year()>=pol[2];
 const base={country:{color:'#d4ad62',weight:1.6,dashArray:null,fillOpacity:.05},province:{color:'#efe3c2',weight:1.4,dashArray:'6 5',fillOpacity:.03},sub:{color:'#e8c547',weight:1.3,dashArray:'2 5',fillOpacity:.03}}[b[2]];
 const st=Object.assign({fillColor:base.color},base);/* выделение будущих смен границ пока отключено */
 return {st,label:pol&&ind?pol[3]:b[1]};}
function regCard(name,ll,btn){const I=D.REGINFO;if(!I)return false;const y=year(),f=v=>(v||[]).filter(e=>e[0]<=y).sort((a,b)=>a[0]-b[0]);
 const own=f(I.r[name]),gk=I.m[name],grp=gk&&gk!==name?f(I.g[gk]):f(I.g[name]);if(!own.length&&!grp.length&&!btn)return false;
 const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
 let h='<div class="rgt">'+esc(name)+'</div><div class="rgy">'+y+' г. И.К. — что говорят люди</div>';
 const cur=own[own.length-1];if(cur)h+='<p class="rgn">'+esc(cur[1])+'</p>';
 if(grp.length){const g=grp[grp.length-1];h+='<div class="rgh">Вести: '+esc(gk&&gk!==name?gk:name)+'</div><p class="rgn rgg"><b>'+g[0]+'.</b> '+esc(g[1])+'</p>';}
 const old=own.slice(0,-1).concat(grp.slice(0,-1).map(e=>[e[0],e[1],1])).sort((a,b)=>b[0]-a[0]);
 if(old.length)h+='<details class="rgo"><summary>Что было раньше ('+old.length+')</summary>'+old.map(e=>'<p><b>'+e[0]+'.</b> '+esc(e[1])+'</p>').join('')+'</details>';
 if(btn)h+='<div class="rgb">'+btn+'</div>';
 L.popup({className:'regpop',maxWidth:340,minWidth:240,autoPanPadding:[30,30]}).setLatLng(ll).setContent(h).openOn(map);return true;}
function draw(){layer.clearLayers();const m=S.map,y=year();$('yrout').textContent=y;
 {const R_=iefPanes(),w=map.getPane('iefWash');w.style.mixBlendMode=S.L.dim?'normal':'multiply';w.style.opacity=S.L.dim?.3:.3;
  if(S.L.borders){const ord={country:0,province:1,sub:2};(D.BORDERS||[]).filter(b=>b[0]===m&&!(D.REGW||{})[m]&&WASHC[polStyle(b).label.replace(/ \(.*/,'')]).sort((a,b)=>ord[a[2]]-ord[b[2]]).forEach(b=>
   L.polygon(b[3].map(p=>pt(m,p[0],p[1])),{renderer:R_.wash,stroke:false,fillColor:washSoft(WASHC[polStyle(b).label.replace(/ \(.*/,'')]),fillOpacity:1,interactive:false,smoothFactor:1.5}).addTo(layer));}
  if(S.L.borders)((D.REGW||{})[m]||[]).forEach(r=>{const ll=r[2].map(q=>q.map(p=>pt(m,p[0],p[1])));
   L.polygon(ll,{renderer:R_.wash,stroke:false,fillColor:r[1],fillOpacity:1,interactive:false,smoothFactor:1.5}).addTo(layer);
   const st={renderer:R_.ink,color:'#3a2616',weight:1.6,opacity:0,dashArray:'1 5',lineCap:'round',fill:true,fillColor:r[1],fillOpacity:0,smoothFactor:1.5};
   const pg=L.polygon(ll,st).addTo(layer);pg.bindTooltip(r[0],{sticky:true,className:'lbl hov'});
   pg.on('mouseover',()=>pg.setStyle({opacity:.85,fillOpacity:.12}));pg.on('mouseout',()=>pg.setStyle({opacity:0,fillOpacity:0}));
   pg.on('click',e=>{if(addMode||rulOn())return;L.DomEvent.stop(e);regCard(r[0],e.latlng,'');});});}
 if(S.L.borders)(D.BORDERS||[]).filter(b=>b[0]===m).forEach(b=>{const {st,label}=polStyle(b);
  const pg=L.polygon(b[3].map(p=>pt(m,p[0],p[1])),Object.assign({smoothFactor:1.5,lineJoin:'round'},st)).addTo(layer);
  const gmLock=b[4]&&(!D.MAPS[b[4]]||D.MAPS[b[4]].gm)&&!GM;pg.bindTooltip((gmLock?'🔒 ':'')+label+(b[4]?(gmLock?' — только для мастера':' — нажми, чтобы открыть карту'):''),{sticky:true,className:'lbl hov'});
  pg.on('mouseover',()=>pg.setStyle({fillOpacity:Math.max(.16,st.fillOpacity),weight:st.weight+1.2}));pg.on('mouseout',()=>pg.setStyle(st));
  pg.on('click',e=>{if(addMode||rulOn())return;L.DomEvent.stop(e);
   const gl=b[4]&&(!D.MAPS[b[4]]||D.MAPS[b[4]].gm)&&!GM;const btn=(b[4]&&D.MAPS[b[4]]&&!gl?'<button onclick="map.closePopup();go(\''+b[4]+'\')">🗺 Открыть карту</button>':'')+(b[5]&&D.PLACES[b[5]]?'<button onclick="map.closePopup();showPlace(\''+b[5]+'\')">📜 Подробнее</button>':'');
   if(!regCard(label,e.latlng,btn)){if(b[4])go(b[4]);else if(b[5])showPlace(b[5]);}});});
 if(S.L.ief)iefDraw(m);
 if(S.L.grom&&D.GROM[m]){const pts=D.GROM[m].filter(g=>g[0]<=y);if(pts.length){L.polyline(pts.map(g=>pt(m,g[1],g[2])),{color:'#c0392b',weight:3,dashArray:'8 6',opacity:.9,interactive:false}).addTo(layer);
  pts.forEach(g=>L.circleMarker(pt(m,g[1],g[2]),{radius:4,color:'#14120f',weight:1,fillColor:'#c0392b',fillOpacity:1}).addTo(layer).bindTooltip('Орда Грома, '+g[0],{className:'lbl'}));}}
 for(const [id,P] of Object.entries(D.PLACES)){const pos=P[3][m];if(!pos)continue;const rk=(P[4]&&P[4][m])||P[1];
  const evs=S.L.events?evAt(id):[];const st=S.L.story?storyAt(id):[];
  if(!S.L.places&&!evs.length&&!st.length&&!S.edit)continue;
  let h='<div class="pm">';if(S.L.places||S.edit)h+=rk>1&&!S.edit?pmIcon(id,P,rk):'<div class="dot r'+rk+'"></div>';
  if(evs.length){const last=evs[evs.length-1];h+='<div class="badge'+(y-last[0]<=5?' new':'')+'" style="background:'+COL[last[1]]+'">'+evs.length+'</div>';}
  if(st.length)h+='<div class="story" title="Наш сюжет"></div>';h+='</div>';
  const mk=L.marker(pt(m,pos[0],pos[1]),{icon:L.divIcon({className:'',html:h,iconSize:[0,0]}),draggable:S.edit}).addTo(layer);
  if(S.L.places)mk.bindTooltip(P[0],{permanent:true,direction:rk===1?'center':'right',offset:rk===1?[0,0]:[rk===2?14:11,0],className:'lbl r'+rk});
  mk.on('click',e=>{if(rulOn()){L.DomEvent.stop(e);rulClick(e);return;}L.DomEvent.stop(e);showPlace(id);});
  if(S.edit)mk.on('dragend',ev=>{P[3][m]=unpt(m,ev.target.getLatLng());changed();showPlace(id);});}
 if(S.L.mine){const ours=MY.filter(k=>k.map===m&&(GM||k.kind==='route'));const route=ours.filter(k=>k.kind==='route');
  if(route.length>1)L.polyline(route.map(k=>k.ll),{color:'#4aa3df',weight:3,opacity:.9,interactive:false}).addTo(layer);
  ours.forEach(k=>{L.marker(k.ll,{icon:L.divIcon({className:'',html:'<div class="'+(k.kind==='route'?'route':'mymark')+'"></div>',iconSize:[14,14],iconAnchor:[7,7]})}).addTo(layer)
   .bindTooltip(k.name,{className:'lbl'}).on('click',e=>{if(rulOn()){L.DomEvent.stop(e);rulClick(e);return;}L.DomEvent.stop(e);showMine(k);});});}
 if(S.L.routes)mnDraw(m);}
/* слой «Фракции Total War»: поселения Immortal Empires, привязанные к нашим картам по общим городам */
/* «вайб»: геральдические акварельные заливки стран и провинций, тематические значки мест */
const WASHC={'Империя':'#b08a4a','Бретония':'#4a6a9a','Кислев':'#7a9ab8','Тилея':'#a87a40','Эсталия':'#a85a3a','Пограничные княжества':'#8a7050','Бесплодные земли':'#7a6a30',
 'Горы Края Мира':'#6a6a7a','Арабия':'#c09a50','Ултуан':'#3a9a9a','Норска':'#4a6a8a','Пустоши Хаоса':'#5a3050','Альбион':'#4a7a5a','Атель Лорен':'#3a7a3a',
 'Рейкланд':'#c0c0c8','Мидденланд':'#7a8aa0','Нордланд':'#5a8a9a','Остланд':'#707070','Хохланд':'#6a8a4a','Талабекланд':'#9a7a3a','Остермарк':'#8a5a8a',
 'Штирланд':'#a0a040','Аверланд':'#c09a30','Визенланд':'#9a5a4a','Мут':'#8aa050','Сильвания':'#6a2a3a'};
const PMG={city:'<path d="M5 18V11h2V9h2v2h2V7h2v4h2V9h2v2h2v7z"/>',town:'<path d="M6 18v-6l6-5 6 5v6h-4v-4h-4v4z"/>',crown:'<path d="M5 16.5 6 8l4 4 2-6 2 6 4-4 1 8.5z"/>',
 dwarf:'<path d="M5 9h11l3 2.5h-5V13l2.5 4h-9L10 13v-1.5H5z"/>',ruin:'<path d="M6 18V9l2-1v10zm5 0v-5h2v5zm5 0V7l2 1v10zM5 18h14v1.3H5z"/>',
 temple:'<path d="M12 4.5c2.5 3 4.5 4.5 4.5 8.5a4.5 4.5 0 0 1-9 0c0-2.2 1-3.4 2.3-4.6 0 2 .8 3 1.9 3.3-.3-2.7-.6-4.6.3-7.2z"/>',
 mount:'<path d="M3.5 18 9 9l3 4.5 2.5-3.5 6 8z"/>',tree:'<path d="M12 4l5 7h-3l4 5h-5v3h-2v-3H6l4-5H7z"/>',
 water:'<path fill="none" stroke-width="1.6" d="M4.5 10c2-2 3.5 2 5.5 0s3.5 2 5.5 0 3 1 4 0M4.5 15c2-2 3.5 2 5.5 0s3.5 2 5.5 0 3 1 4 0"/>',
 skull:'<path fill-rule="evenodd" d="M12 5a6 6 0 0 0-6 6c0 2.2 1 3.3 2 4v2.5h8V15c1-.7 2-1.8 2-4a6 6 0 0 0-6-6zM9.6 9.6a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm4.8 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z"/>',
 castle:'<path d="M6 18V8h2v2h2V8h4v2h2V8h2v10h-4v-3h-4v3z"/>',anchor:'<path fill="none" stroke-width="1.7" d="M12 5.5v12M8.5 8.5h7M6 13c0 3 3 4.8 6 4.8s6-1.8 6-4.8"/>'};
const PMCAP=/^(Альтдорф|Мидденхейм|Нульн|Талабхейм|Куронн|Кислев \(город\)|Лотерн|Магритта|Мариенбург|Карак-а-Карак)$/;
function pmKind(id,P){const n=P[0].toLowerCase(),v=(P[2]||'').toLowerCase();
 if(PMCAP.test(P[0]))return 'crown';
 if(/руин|утрачен|мордхейм/.test(n))return 'ruin';
 if(/дракенхоф|хель фенн|мусильон|лейхеберг|ванхальден|призрачн|кладбищ|курган|остров мёртвых|кхемри|ка-сабар|зандри|некро/.test(n))return 'skull';
 if(/карак|караг|жуфбар|барак|крака|кузниц/.test(n))return 'dwarf';
 if(/храм|святилищ|базилик|монастыр|архибазилик|святыня|огхам|камни/.test(n))return 'temple';
 if(/перевал|гора|пик|скала|кряж|холм/.test(n))return 'mount';
 if(/лес|рощ|поляна|рейквальд|лаурелорн|торгованн|видриот|аргвилон|талсин|анмир|модрин|ситрал|атилвит/.test(n))return 'tree';
 if(/река|озеро|море|залив|брод|топи|болот|вода/.test(n))return 'water';
 if(/замок|крепость|форт|цитадель|башня|бастонн|дворец/.test(n))return 'castle';
 if(/порт|гавань|сартоза|мариенбург|лашиек|копер|кофер/.test(n))return 'anchor';
 return P[1]===2?'city':'town';}
function pmIcon(id,P,rk){const k=pmKind(id,P);return '<div class="pmi r'+rk+(k==='crown'?' cap':'')+'"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><g>'+PMG[k]+'</g></svg></div>';}
let IEFR=null;
function washSoft(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),g=[150,136,110],m=c.reduce((a,b)=>a+b)/3;return '#'+c.map((v,i)=>Math.round(.55*(m+(v-m)*.6)+.45*g[i]).toString(16).padStart(2,'0')).join('');}
function iefPanes(){if(IEFR)return IEFR;
 const w=map.createPane('iefWash');w.style.zIndex=405;w.style.opacity=.5;w.style.mixBlendMode='multiply';w.style.filter='blur(5px)';w.style.pointerEvents='none';
 const k=map.createPane('iefInk');k.style.zIndex=450;
 IEFR={wash:L.svg({pane:'iefWash',padding:.5}),ink:L.svg({pane:'iefInk'})};
 const fz=()=>{const k=Math.pow(2,map.getZoom()-fitZ);w.style.filter='blur('+Math.min(70,Math.max(5,5*k)).toFixed(1)+'px)';};map.on('zoomend',fz);fz();return IEFR;}
function iefMute(hex){let r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;
 if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6;}
 s=Math.min(.42,s*.55);l=Math.max(.30,Math.min(.46,l*.8));
 const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
 return 'rgb('+[f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255)).join(',')+')';}
/* слой «Фракции Total War»: поселения Immortal Empires, привязанные к нашим картам; стилизовано под чернила и акварель */
function iefDraw(m){const I=D.IEF;if(!I||!I.m[m])return;const P=I.m[m],M=D.MAPS[m],R=iefPanes();
 const nn=P.map((p,k)=>{let b=1e9;P.forEach((q,j)=>{if(j!==k){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<b)b=d;}});return b;});
 P.forEach((p,k)=>{const r=Math.min(nn[k]*.6*M.s,M.w*.028);if(r>0&&I.f[p[2]])L.circle(pt(m,p[0],p[1]),{renderer:R.wash,radius:r,stroke:false,fillColor:iefMute(I.c[p[2]]),fillOpacity:1,interactive:false}).addTo(layer);});
 (I.b&&I.b[m]||[]).forEach(s=>L.polyline(s.map(q=>pt(m,q[0],q[1])),{renderer:R.ink,color:'#2e1d10',weight:2.3,opacity:.85,dashArray:'1 6',lineCap:'round',lineJoin:'round',smoothFactor:0,interactive:false}).addTo(layer));
 P.forEach(p=>{const [x,y,f,cap,i]=p,fn=I.f[f];if(m==='world'&&!cap)return;const ll=pt(m,x,y);
  const tip='<b>'+esc(I.n[i])+'</b><br>'+(fn?esc(fn)+' · ':'без хозяина · ')+I.r[f]+(cap?'<br><i>столица провинции</i>':'');
  let mk;
  if(cap){mk=L.circleMarker(ll,{renderer:R.ink,radius:4.6,color:'#3a2616',weight:1.5,fillColor:'#efe4c8',fillOpacity:1}).addTo(layer);
   L.circleMarker(ll,{renderer:R.ink,radius:1.7,stroke:false,fillColor:'#3a2616',fillOpacity:1,interactive:false}).addTo(layer);
   L.tooltip({permanent:true,direction:'right',offset:[6,0],className:'iefname r3',interactive:false}).setLatLng(ll).setContent(esc(I.n[i])).addTo(layer);}
  else mk=L.circleMarker(ll,{renderer:R.ink,radius:2.4,color:'#efe4c8',weight:.8,fillColor:'#2e1f14',fillOpacity:.9}).addTo(layer);
  mk.bindTooltip(tip,{className:'iefpop',direction:'top',offset:[0,-4]});});}
/* ---------- карточки ---------- */
function showPlace(id){curPlace=id;const P=D.PLACES[id];if(!P)return;const evs=evAt(id);const st=storyAt(id);const E=S.edit&&GM;let h='';
 const child=(D.BORDERS||[]).find(b=>b[5]===id&&b[4]);
 if(E){h+='<h2>Правка места</h2><label>Название</label><input type="text" id="f_name" value="'+esc(P[0])+'">'
  +'<label>Важность подписи</label><select id="f_rank"><option value="1">Регион (крупно)</option><option value="2">Город</option><option value="3">Мелкое место</option></select>'
  +'<label>Заметка в Obsidian (путь без .md)</label><input type="text" id="f_note" value="'+esc(P[2])+'">'
  +'<p><button class="t" id="f_save">Сохранить</button><button class="t warn" id="f_del">Убрать с этой карты</button></p>'
  +'<p><button class="t" id="f_ev">+ Событие здесь</button><button class="t" id="f_st">+ Сюжет здесь</button></p>';}
 else{h+='<h2>'+esc(P[0])+'</h2>';if(P[2]&&GM)h+='<p><a href="'+note(P[2])+'">Открыть заметку в Obsidian</a></p>';}
 if(child)h+='<p><button class="t" id="f_child">Открыть карту: '+esc(D.MAPS[child[4]]?D.MAPS[child[4]].name:'🔒')+' →</button></p>';
 const other=Object.keys(P[3]).filter(k=>k!==S.map&&D.MAPS[k]);if(other.length)h+='<p class="sub">Есть на картах: '+other.map(k=>'<a href="#" data-go="'+k+'">'+esc(D.MAPS[k].name)+'</a>').join(', ')+'</p>';
 if(evs.length){h+='<p class="sub">События к '+year()+' году:</p>';evs.slice().reverse().forEach(e=>{const i=D.EVENTS.indexOf(e);
  h+='<div class="evrow" style="border-color:'+COL[e[1]]+'">'+(E?'<span class="ed" data-del="'+i+'">✕</span><span class="ed" data-ed="'+i+'">✎</span>':'')+'<span class="y">'+e[0]+'</span> '+esc(e[3])+'<br>'+esc(e[4])+'</div>';});}
 else h+='<p class="sub">К '+year()+' году событий здесь нет.</p>';
 st.forEach(s=>{const i=D.STORY.indexOf(s);h+='<div class="evrow" style="border-color:var(--story)">'+(E?'<span class="ed" data-sdel="'+i+'">✕</span>':'')+'<span class="y">наш сюжет</span> '+esc(s[0])+'<br>'+esc(s[3])+(s[2]?'<br><a href="'+note(s[2])+'">Открыть нить</a>':'')+'</div>';});
 $('detail').innerHTML=h;
 if(child)$('f_child').onclick=()=>go(child[4]);
 $('detail').querySelectorAll('[data-go]').forEach(a=>a.onclick=ev=>{ev.preventDefault();const k=a.dataset.go;load(k,pt(k,...P[3][k]));showPlace(id);});
 if(E){$('f_rank').value=String((P[4]&&P[4][S.map])||P[1]);
  $('f_save').onclick=()=>{P[0]=$('f_name').value.trim()||P[0];P[2]=$('f_note').value.trim();const r=+$('f_rank').value;if(P[4]&&P[4][S.map])P[4][S.map]=r;else P[1]=r;changed();draw();showPlace(id);};
  $('f_del').onclick=()=>{if(!confirm('Убрать «'+P[0]+'» с карты «'+D.MAPS[S.map].name+'»?'))return;delete P[3][S.map];if(!Object.keys(P[3]).length)delete D.PLACES[id];changed();draw();$('detail').innerHTML='';};
  $('f_ev').onclick=()=>evForm(id);$('f_st').onclick=()=>stForm(id);
  $('detail').querySelectorAll('[data-ed]').forEach(x=>x.onclick=()=>evForm(id,+x.dataset.ed));
  $('detail').querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{const e=D.EVENTS[+x.dataset.del];if(confirm('Удалить событие «'+e[3]+'»?')){D.EVENTS.splice(+x.dataset.del,1);changed();draw();showPlace(id);}});
  $('detail').querySelectorAll('[data-sdel]').forEach(x=>x.onclick=()=>{if(confirm('Убрать сюжет отсюда?')){const s=D.STORY[+x.dataset.sdel];s[1]=s[1].filter(p=>p!==id);if(!s[1].length)D.STORY.splice(+x.dataset.sdel,1);changed();draw();showPlace(id);}});}}
function evForm(id,i){const e=i!=null?D.EVENTS[i]:[year(),'w',[id],'',''];
 $('detail').innerHTML='<h2>'+(i!=null?'Изменить событие':'Новое событие')+'</h2><p class="sub">Место: '+esc(D.PLACES[id][0])+'</p>'
 +'<label>Год</label><input type="number" id="e_y" value="'+e[0]+'" min="2300" max="2600" style="width:90px">'
 +'<label>Тип</label><select id="e_t"><option value="w">Война</option><option value="m">Магия, Хаос, нежить</option><option value="p">Политика</option></select>'
 +'<label>Название</label><input type="text" id="e_n" value="'+esc(e[3])+'"><label>Описание</label><textarea id="e_x">'+esc(e[4])+'</textarea>'
 +'<p class="sub" id="e_err" style="color:#f0a090"></p><p><button class="t" id="e_ok">Сохранить</button><button class="t" id="e_cancel">Отмена</button></p>';
 $('e_t').value=e[1];$('e_cancel').onclick=()=>showPlace(id);
 $('e_ok').onclick=()=>{const n=$('e_n').value.trim();if(!n){$('e_err').textContent='Впиши название события';return;}const ne=[+$('e_y').value||year(),$('e_t').value,e[2],n,$('e_x').value.trim()];
  if(i!=null)D.EVENTS[i]=ne;else D.EVENTS.push(ne);D.EVENTS.sort((a,b)=>a[0]-b[0]);changed();draw();showPlace(id);};}
function stForm(id){$('detail').innerHTML='<h2>Наш сюжет здесь</h2><label>Название (например: Нить — …)</label><input type="text" id="s_n"><label>Описание</label><textarea id="s_x"></textarea><label>Заметка в Obsidian (необязательно)</label><input type="text" id="s_p"><p class="sub" id="s_err" style="color:#f0a090"></p><p><button class="t" id="s_ok">Сохранить</button><button class="t" id="s_c">Отмена</button></p>';
 $('s_c').onclick=()=>showPlace(id);$('s_ok').onclick=()=>{const n=$('s_n').value.trim();if(!n){$('s_err').textContent='Впиши название';return;}D.STORY.push([n,[id],$('s_p').value.trim(),$('s_x').value.trim()]);changed();draw();showPlace(id);};}
function showMine(k){$('detail').innerHTML='<h2>'+esc(k.name)+'</h2><p class="sub">'+(k.kind==='route'?'Точка маршрута партии':'Метка мастера')+' · '+esc(D.MAPS[k.map].name)+'</p><p>'+esc(k.text||'')+'</p>'+(GM?'<p><button class="t warn" id="del">Удалить</button></p>':'');
 if(GM)$('del').onclick=()=>{MY=MY.filter(x=>x!==k);changed();draw();$('detail').innerHTML='';};}
function intro(){$('detail').innerHTML=GM?'<p class="sub">Панель мастера открыта: видно всё — будущие события, сюжет, твои метки. Игроки без пароля видят только карту и события до «Года кампании».</p>'
 :'<p class="sub">Карта известного мира. Нажимай на области и места, приближай колесом мыши. «← Назад» или Backspace — на прошлую карту.</p>';}
/* ---------- добавление ---------- */
map.on('click',e=>{if(!addMode)return;const mode=addMode;addMode=null;$('hint').style.display='none';
 if(mode==='place'){const name=prompt('Название нового места');if(!name)return;const id='u'+Date.now();const pos={};pos[S.map]=unpt(S.map,e.latlng);D.PLACES[id]=[name,2,'',pos];changed();if(!S.edit)toggleEdit();else draw();showPlace(id);return;}
 const name=prompt(mode==='route'?'Название точки маршрута (например: Сессия 3 — Убершрайк)':'Название метки');
 if(name){const text=prompt('Описание (можно оставить пустым)')||'';MY.push({map:S.map,ll:[e.latlng.lat,e.latlng.lng],name,text,kind:mode,ts:Date.now()});changed();draw();}});
function arm(k){addMode=k;$('hint').textContent={route:'Кликни, куда поставить точку маршрута',note:'Кликни, куда поставить метку (её видишь только ты)',place:'Кликни, где новое место'}[k];$('hint').style.display='block';}
function toggleEdit(){S.edit=!S.edit;document.body.classList.toggle('editing',S.edit);$('edit').classList.toggle('on',S.edit);banner();draw();if(curPlace)showPlace(curPlace);}
/* ---------- сохранение ---------- */
function publicData(){const c=JSON.parse(JSON.stringify(D));c.EVENTS=c.EVENTS.filter(e=>e[0]<=CY);c.STORY=[];for(const k in c.PLACES)c.PLACES[k][2]='';
 c.GROM=Object.fromEntries(Object.entries(c.GROM).map(([k,v])=>[k,v.filter(g=>g[0]<=CY)]));c.PUBLIC_YEAR=CY;delete c.FOES;delete c.QUESTS;delete c.CHRON;c.POLITICS=(c.POLITICS||[]).filter(p=>p[2]<=CY);delete c.GK;for(const k in c.MAPS)delete c.MAPS[k].k;c.PUBLIC_MARKS=MY.filter(k=>k.kind==='route');
 const gm=Object.keys(c.MAPS).filter(k=>c.MAPS[k].gm);gm.forEach(k=>delete c.MAPS[k]);
 for(const id in c.PLACES){gm.forEach(k=>delete c.PLACES[id][3][k]);if(!Object.keys(c.PLACES[id][3]).length)delete c.PLACES[id];}
 c.BORDERS=c.BORDERS.filter(b=>!gm.includes(b[0]));c.EVENTS=c.EVENTS.map(e=>[e[0],e[1],e[2].filter(p=>c.PLACES[p]),e[3],e[4]]).filter(e=>e[2].length);
 for(const k in c.MAPS)if(PUB.MAPS[k])c.MAPS[k].img=PUB.MAPS[k].img;return c;}
async function dataJs(){const full=JSON.parse(JSON.stringify(D));for(const k in full.MAPS)if(PUB.MAPS[k]&&full.MAPS[k].img===PUB.MAPS[k].img)full.MAPS[k].img='';
 const sec=await encryptSecret({D:full,MY,CY,ts:Date.now()});
 return '// Карта «Рубеж веков». Открытая часть видна всем; секретная зашифрована паролем мастера.\nwindow.MAPDATA = '+JSON.stringify(publicData())+';\nwindow.MAPSECRET = '+JSON.stringify(sec)+';\n'+(window.MAPGATE?'window.MAPGATE = '+JSON.stringify(window.MAPGATE)+';\n':'');}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();}
let DIR=null,saveT=null,dirty=false;
function idb(){return new Promise((ok,no)=>{const r=indexedDB.open('rv-map',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function idbSet(k,v){const db=await idb();return new Promise(ok=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;});}
async function idbGet(k){const db=await idb();return new Promise(ok=>{const r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null);});}
function asStatus(t,ok){$('asstatus').textContent=t;$('asstatus').style.color=ok?'#9fd8a8':'';}
async function writeFile(name,text){const fh=await DIR.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(text);await w.close();}
async function saveAll(){if(!DIR||!GM)return;try{await writeFile('data.js',await dataJs());dirty=false;
 const tm=new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',second:'2-digit'});asStatus('✓ Сохранено в '+tm+'. Игроки видят карту на '+CY+' год.',true);}
 catch(e){asStatus('Не удалось сохранить: '+e.message+'. Нажми кнопку выше ещё раз.');}}
function changed(){dirty=true;if(DIR){asStatus('Сохраняю…');clearTimeout(saveT);saveT=setTimeout(saveAll,800);}else asStatus('Есть несохранённые правки — подключи папку или скачай data.js.');}
window.addEventListener('beforeunload',e=>{if(GM&&dirty&&!DIR){e.preventDefault();e.returnValue='';}});
async function afterConnect(){$('connect').textContent='📁 Папка подключена: '+DIR.name;$('connect').classList.add('on');await saveAll();}
async function connectDir(){if(!window.showDirectoryPicker){asStatus('Этот браузер не умеет сохранять в папку. Открой карту в Chrome, Edge или Opera — или скачивай data.js вручную.');$('manual').open=true;return;}
 try{if(DIR&&(await DIR.queryPermission({mode:'readwrite'}))!=='granted'){if((await DIR.requestPermission({mode:'readwrite'}))==='granted'){await afterConnect();return;}}
  const h=await window.showDirectoryPicker({id:'rv-map',mode:'readwrite'});
  try{await h.getFileHandle('data.js');}catch(e){if(!confirm('В этой папке нет data.js. Точно её? Нужна папка «Арты/Карты».'))return;}
  DIR=h;await idbSet('dir',h);await afterConnect();}catch(e){if(e.name!=='AbortError')asStatus('Не получилось подключить папку: '+e.message);}}
async function initDir(){if(!window.showDirectoryPicker){asStatus('Автосохранение работает в Chrome, Edge и Opera. Здесь — ручное сохранение ниже.');$('manual').open=true;return;}
 try{const h=await idbGet('dir');if(!h){asStatus('Нажми один раз и выбери папку «Арты/Карты» — дальше всё сохраняется само.');return;}
  DIR=h;const p=await h.queryPermission({mode:'readwrite'});if(p==='granted'){await afterConnect();}
  else{$('connect').textContent='📁 Разрешить сохранение в «'+h.name+'»';asStatus('Браузер просит подтвердить доступ к папке — один клик по кнопке выше.');}}catch(e){asStatus('');}}
/* ---------- вход мастера ---------- */
async function unlock(pw,silent){if(!SECRET){if(!silent)alert('В data.js нет секретной части.');return false;}
 try{const r=await decryptSecret(pw);KEY=r.key;SALT=r.salt;const full=r.data.D;for(const k in full.MAPS)if(!full.MAPS[k].img)full.MAPS[k].img=(PUB.MAPS[k]||{}).img||'';
  if(full.GK&&!GKEY){GKEY=full.GK;try{localStorage.setItem('rv_k',GKEY);}catch(e){}}gate(false);
  D=full;MY=r.data.MY||[];CY=r.data.CY||CY;GM=true;try{sessionStorage.setItem('rv_pw',pw);}catch(e){}
  document.body.classList.remove('locked');$('lockbtn').textContent='🔓 Закрыть панель мастера';$('cyear').value=CY;$('year').max=2527;
  fillSearch();fillMapsel();load(S.map,null,true);intro();initDir();return true;}catch(e){return false;}}
function lockForm(target){$('detail').innerHTML='<h2>Панель мастера</h2>'+(target?'<p class="sub">Эта карта доступна только мастеру.</p>':'')+'<label>Пароль</label><input type="password" id="pw" style="width:100%;background:#1b1916;color:var(--txt);border:1px solid var(--line);border-radius:6px;padding:6px 8px">'
 +'<p class="sub" id="pwerr" style="color:#f0a090"></p><p><button class="t" id="pwok">Открыть</button><button class="t" id="pwc">Отмена</button></p>';
 $('pw').focus();const go=async()=>{const v=$('pw').value;if(!v){$('pwerr').textContent='Введи пароль';return;}$('pwerr').textContent='Проверяю…';if(!(await unlock(v)))$('pwerr').textContent='Неверный пароль';else if(target&&D.MAPS[target])load(target);};
 $('pwok').onclick=go;$('pw').onkeydown=e=>{if(e.key==='Enter')go();};$('pwc').onclick=intro;}
$('lockbtn').onclick=()=>{if(GM){if(dirty&&!DIR&&!confirm('Есть несохранённые правки. Всё равно закрыть?'))return;try{sessionStorage.removeItem('rv_pw');}catch(e){}location.reload();}else lockForm();};

/* ---------- расстояния: линейка, масштаб, сохранённые пути ---------- */
const MN={rows:[],ok:false,local:false,err:''};let RUL=null;function rulOn(){return !!(RUL&&!RUL.done);}const rlayer=L.layerGroup().addTo(map);
const TRAVEL=[['Пешком (человек, Скорость 4)',4,1],['Пешком (гном, полурослик, Скорость 3)',3,1],['Пешком (эльф, Скорость 5)',5,1],['Верхом (лошадь, Скорость 8)',8,1],['Повозка, обоз',3,1],['Лодка, баржа по реке',5,0]];
const TERR=[['Тракт',1],['Просёлок',.75],['Бездорожье, лес',.5],['Горы, болото',.25]];
const SEAS=[['Хорошая погода',1],['Дождь, грязь',.75],['Зима, снег, распутица',.5]];
let ROPT={t:0,s:0,h:8};try{Object.assign(ROPT,JSON.parse(localStorage.getItem('rv_ropt')||'{}'));}catch(e){}
function amGM(){try{return GM||(typeof isGM==='function'&&isGM());}catch(e){return GM;}}
function mnCloud(){return typeof H!=='undefined'&&H.sb&&H.mode==='cloud';}
async function mnLoad(){MN.err='';
 try{if(typeof H!=='undefined'&&!mnCloud()&&window.RV_CLOUD&&typeof cloudInit==='function')await cloudInit();}catch(e){}
 if(mnCloud()){const {data,error}=await H.sb.from('rv_mapnotes').select('*');if(!error){MN.rows=data||[];MN.local=false;MN.ok=true;draw();mnInfo();return;}MN.err=error.message||String(error);}
 try{MN.rows=JSON.parse(localStorage.getItem('rv_mapnotes')||'[]');}catch(e){MN.rows=[];}MN.local=true;MN.ok=true;draw();mnInfo();}
function mnLocalSave(){try{localStorage.setItem('rv_mapnotes',JSON.stringify(MN.rows));}catch(e){}}
async function mnInsert(row){if(!MN.local){const {data,error}=await H.sb.from('rv_mapnotes').insert(row).select().single();if(error){alert('Не сохранилось: '+error.message);return null;}MN.rows.push(data);return data;}
 row.id='l'+Date.now();row.owner='me';MN.rows.push(row);mnLocalSave();return row;}
async function mnDelete(row){if(!MN.local){const {error}=await H.sb.from('rv_mapnotes').delete().eq('id',row.id);if(error){alert('Не удалилось: '+error.message);return;}}
 MN.rows=MN.rows.filter(r=>r!==row);if(MN.local)mnLocalSave();}
function mnScale(m){const r=MN.rows.filter(x=>x.kind==='scale'&&x.map===m).sort((a,b)=>String(b.created_at||b.id).localeCompare(String(a.created_at||a.id)))[0];return r&&r.data&&+r.data.mpu||(D.MAPS[m]&&D.MAPS[m].mpu)||0;}
function mnLen(pts){let s=0;for(let i=1;i<pts.length;i++)s+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return s;}
function mnMi(u,m){const k=mnScale(m);return k?u*k:null;}
const fmi=x=>x==null?'—':(x<10?x.toFixed(1):Math.round(x))+' миль';
function fdays(mi,mph,road){const per=mph*ROPT.h*(road?TERR[ROPT.t][1]*SEAS[ROPT.s][1]:1);if(!per)return '—';const d=mi/per,h=mi/(mph*(road?TERR[ROPT.t][1]*SEAS[ROPT.s][1]:1));
 return (d<1?'≈ '+Math.max(1,Math.round(h))+' ч в пути':'≈ '+(d<10?d.toFixed(1).replace('.',','):Math.round(d))+' дн.')+' <span class="sub">('+Math.round(per)+' миль/день)</span>';}
function mnTravel(mi){if(mi==null)return '';
 return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><select id="r_t">'+TERR.map((x,i)=>'<option value="'+i+'"'+(i==ROPT.t?' selected':'')+'>'+x[0]+'</option>').join('')+'</select><select id="r_s">'+SEAS.map((x,i)=>'<option value="'+i+'"'+(i==ROPT.s?' selected':'')+'>'+x[0]+'</option>').join('')+'</select><label class="sub" style="display:flex;align-items:center;gap:4px">часов в день <input type="number" id="r_h" min="1" max="16" value="'+ROPT.h+'" style="width:52px"></label></div>'+
  '<table class="rtab">'+TRAVEL.map(x=>'<tr><td>'+x[0]+'</td><td>'+fdays(mi,x[1],x[2])+'</td></tr>').join('')+'</table><p class="sub">Скорость по книге — мили в час без спешки. Остальное (часы в пути, дорога, погода) — прикидка мастера.</p>';}
function mnBindOpt(re){['r_t','r_s','r_h'].forEach(id=>{const e=$(id);if(e)e.onchange=()=>{ROPT.t=+$('r_t').value;ROPT.s=+$('r_s').value;ROPT.h=Math.max(1,Math.min(16,+$('r_h').value||8));try{localStorage.setItem('rv_ropt',JSON.stringify(ROPT));}catch(e){}re();};});}
function mnInfo(){const k=mnScale(S.map);$('rscale').style.display=amGM()?'':'none';
 $('rscinfo').innerHTML=k?'':(amGM()?'Масштаб этой карты не задан — нажми «⚙ Масштаб карты».':'Масштаб этой карты ещё не задан мастером.')+(MN.local&&MN.err&&amGM()?'<br>⚠ Пути сохраняются только в этом браузере: выполни в Supabase tools/supabase_mapnotes.sql':'');}
function rulStart(cal){RUL={cal:!!cal,pts:[]};rlayer.clearLayers();$('map').style.cursor='crosshair';$('rul').classList.add('on');
 $('hint').textContent=cal?'Масштаб: кликни в начало и в конец известного отрезка (шкала карты или два города)':'Кликай по карте точки пути. Esc или «Готово» — закончить.';$('hint').style.display='block';rulPanel();}
function rulStop(){RUL=null;rlayer.clearLayers();$('map').style.cursor='';$('rul').classList.remove('on');$('hint').style.display='none';}
function rulDraw(){rlayer.clearLayers();if(!RUL||!RUL.pts.length)return;const m=S.map;
 L.polyline(RUL.pts,{color:RUL.cal?'#e74c3c':'#f1c40f',weight:3,dashArray:'6 6',interactive:false}).addTo(rlayer);
 let acc=0;RUL.pts.forEach((p,i)=>{if(i)acc+=Math.hypot(p[0]-RUL.pts[i-1][0],p[1]-RUL.pts[i-1][1]);const c=L.circleMarker(p,{radius:5,color:'#14120f',weight:1,fillColor:i?'#f1c40f':'#2ecc71',fillOpacity:1,interactive:false}).addTo(rlayer);
  if(i&&!RUL.cal)c.bindTooltip(fmi(mnMi(acc,m)),{permanent:true,direction:'right',className:'lbl'});});}
function rulPanel(){if(!RUL)return;const m=S.map,u=mnLen(RUL.pts),mi=mnMi(u,m);let h;
 if(RUL.cal){h='<h2>Масштаб карты</h2><p class="sub">Кликни две точки, расстояние между которыми знаешь: концы шкалы на самой карте или два города. Потом введи мили.</p><p>Точек: '+RUL.pts.length+' из 2</p><p><button class="t" id="r_x">Отмена</button></p>';}
 else{h='<h2>📏 Путь</h2>'+(RUL.pts.length<2?'<p class="sub">Кликни на карте начало пути, потом следующие точки.</p>':'<p style="font-size:22px;margin:4px 0"><b>'+(mi==null?'масштаб не задан':fmi(mi))+'</b></p><p class="sub">Отрезков: '+(RUL.pts.length-1)+'</p>'+mnTravel(mi))+
  '<p style="display:flex;gap:6px;flex-wrap:wrap"><button class="t" id="r_undo"'+(RUL.pts.length?'':' disabled')+'>↶ Убрать точку</button><button class="t" id="r_done">Готово</button>'+(RUL.pts.length>1?'<button class="t" id="r_save">💾 Сохранить путь</button>':'')+'<button class="t" id="r_x">✕ Сбросить</button></p>';}
 $('detail').innerHTML=h;mnBindOpt(rulPanel);
 if($('r_x'))$('r_x').onclick=()=>{rulStop();$('detail').innerHTML='';};
 if($('r_undo'))$('r_undo').onclick=()=>{RUL.pts.pop();rulDraw();rulPanel();};
 if($('r_done'))$('r_done').onclick=()=>{$('map').style.cursor='';$('hint').style.display='none';RUL.done=true;};
 if($('r_save'))$('r_save').onclick=async()=>{const name=prompt('Название пути (например: «Штайнгрубе → Сильнор»)');if(!name)return;
  let vis='all';if(amGM())vis=confirm('Показать этот путь игрокам?\nОК — видят все, Отмена — только мастер.')?'all':'gm';
  const row=await mnInsert({map:m,kind:'route',name,vis,data:{pts:RUL.pts.map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)])}});if(row){rulStop();draw();mnShow(row);}};}
function rulClick(e){if(!RUL||RUL.done||addMode)return;RUL.pts.push([e.latlng.lat,e.latlng.lng]);rulDraw();
 if(RUL.cal&&RUL.pts.length===2){const u=mnLen(RUL.pts);const v=prompt('Сколько миль между этими точками?');const mi=parseFloat(String(v||'').replace(',','.'));
  if(mi>0){mnInsert({map:S.map,kind:'scale',name:'масштаб',vis:'all',data:{mpu:mi/u}}).then(r=>{if(r){rulStop();mnInfo();draw();$('detail').innerHTML='<h2>Масштаб задан</h2><p>'+esc(D.MAPS[S.map].name)+': '+mi+' миль на отмеченный отрезок. Теперь линейка считает мили на этой карте — у тебя и у игроков.</p>';}});}
  else{rulStop();$('detail').innerHTML='';}return;}
 rulPanel();}
map.on('click',rulClick);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&RUL&&!RUL.cal){RUL.done=true;$('map').style.cursor='';$('hint').style.display='none';}});
function mnDraw(m){if(!MN.ok)return;MN.rows.filter(r=>r.kind==='route'&&r.map===m&&r.data&&Array.isArray(r.data.pts)&&r.data.pts.length>1).forEach(r=>{
  const pts=r.data.pts,col=r.vis==='gm'?'#b07cf0':'#e8b04a';
  L.polyline(pts,{color:'#14120f',weight:6,opacity:.45,interactive:false}).addTo(layer);
  const pl=L.polyline(pts,{color:col,weight:3.5,opacity:.95}).addTo(layer);
  const end=pts[pts.length-1];L.circleMarker(pts[0],{radius:5,color:'#14120f',weight:1,fillColor:col,fillOpacity:1,interactive:false}).addTo(layer);
  L.circleMarker(end,{radius:5,color:'#14120f',weight:1,fillColor:col,fillOpacity:1}).addTo(layer).bindTooltip(esc(r.name)+' · '+fmi(mnMi(mnLen(pts),m)),{permanent:true,direction:'right',className:'lbl'}).on('click',e=>{L.DomEvent.stop(e);mnShow(r);});
  pl.on('click',e=>{if(rulOn())return;L.DomEvent.stop(e);mnShow(r);});});}
function mnShow(r){const m=r.map,mi=mnMi(mnLen(r.data.pts),m);const can=amGM()||(typeof H!=='undefined'&&r.owner&&r.owner===H.me)||r.owner==='me';
 const re=()=>{$('detail').innerHTML='<h2>'+esc(r.name)+'</h2><p class="sub">'+(r.vis==='gm'?'Путь мастера (игроки не видят)':'Путь — видят все')+'</p><p style="font-size:22px;margin:4px 0"><b>'+fmi(mi)+'</b></p>'+mnTravel(mi)+(can?'<p><button class="t warn" id="r_del">Удалить путь</button></p>':'');mnBindOpt(re);
  if($('r_del'))$('r_del').onclick=async()=>{if(!confirm('Удалить путь «'+r.name+'»?'))return;await mnDelete(r);draw();$('detail').innerHTML='';};};re();}
$('rul').onclick=()=>{if(RUL&&!RUL.cal)rulStop();else{if(!MN.ok)mnLoad();rulStart(false);}};
$('rscale').onclick=()=>{if(!amGM())return;const k=mnScale(S.map);if(k&&!confirm('Масштаб уже задан. Задать заново?'))return;rulStart(true);};
setTimeout(mnLoad,1500);
/* ---------- управление ---------- */
$('edit').onclick=toggleEdit;$('addplace').onclick=()=>arm('place');$('addnote').onclick=()=>arm('note');$('addroute').onclick=()=>arm('route');
$('savedata').onclick=async()=>{dl('data.js',await dataJs(),'text/javascript');dirty=false;asStatus('data.js скачан — замени им файл в папке «Арты/Карты».');};
$('connect').onclick=connectDir;
$('cyear').onchange=()=>{CY=Math.max(2399,Math.min(2527,+$('cyear').value||2399));$('cyear').value=CY;changed();};
document.querySelectorAll('#layers button').forEach(b=>b.onclick=()=>{const l=b.dataset.l;S.L[l]=!S.L[l];b.classList.toggle('on',!!S.L[l]);
 if(l==='dim'){$('map').classList.toggle('dim',!!S.L.dim);draw();}else draw();});
$('map').classList.add('dim');
let rafP=false;$('year').oninput=()=>{if(rafP)return;rafP=true;requestAnimationFrame(()=>{rafP=false;map.closePopup();draw();if(curPlace&&!S.edit)showPlace(curPlace);});};
function fillMapsel(){$('mapsel').innerHTML='';Object.keys(D.MAPS).filter(k=>GM||!D.MAPS[k].gm).forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=(D.MAPS[k].gm?'🔒 ':'')+D.MAPS[k].name;$('mapsel').appendChild(o);});$('mapsel').value=S.map;}
fillMapsel();
$('mapsel').onchange=()=>go($('mapsel').value);
const ORDER=['athelloren','reikland','sylvania','bretonnia','estalia','tilea','bp','greenskins','wem','kislev','norsca','chaos','ulthuan','araby','albion','empire','oldworld','world'];
function fillSearch(){$('plist').innerHTML='';Object.values(D.PLACES).forEach(P=>{const o=document.createElement('option');o.value=P[0];$('plist').appendChild(o);});}
fillSearch();
$('search').onchange=()=>{const id=Object.keys(D.PLACES).find(k=>D.PLACES[k][0]===$('search').value);if(!id)return;const P=D.PLACES[id];const m=ORDER.find(k=>P[3][k]&&D.MAPS[k]&&(GM||!D.MAPS[k].gm));if(!m)return;load(m,pt(m,...P[3][m]));showPlace(id);$('search').value='';};
let t=null;$('play').onclick=()=>{if(t){clearInterval(t);t=null;$('play').textContent='▶ Проиграть';return;}
 const max=+$('year').max;if(year()>=max)$('year').value=2399;$('play').textContent='❚❚ Пауза';
 t=setInterval(()=>{if(year()>=+$('year').max){clearInterval(t);t=null;$('play').textContent='▶ Проиграть';return;}$('year').value=year()+1;draw();},280);};
$('back').onclick=goBack;
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag))return;if(e.key==='Backspace'||e.key==='Escape'||(e.altKey&&e.key==='ArrowLeft')){e.preventDefault();goBack();}});
document.addEventListener('mouseup',e=>{if(e.button===3){e.preventDefault();goBack();}});
$('year').max=CY;$('year').value=CY;$('cyear').value=CY;
async function gateEnter(){const v=$('gatein').value.trim();if(!v)return;$('gateerr').textContent='Проверяю…';
 if(/k=|^[A-Za-z0-9_-]{40,}$/.test(v)){tryKey(v);return;}
 const G=window.MAPGATE;if(G){try{const key=await deriveKey(v,ub64(G.s));const pt_=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(G.i)},key,ub64(G.c));try{sessionStorage.setItem('rv_gpw',v);}catch(e){}tryKey(new TextDecoder().decode(pt_));if(window.RV_HEROES_JOIN)window.RV_HEROES_JOIN(v).catch(()=>{});return;}catch(e){}}
 if(await unlock(v,true)){gate(false);return;}
 $('gateerr').textContent='Неверный пароль';}
$('gatego').onclick=gateEnter;$('gatein').onkeydown=e=>{if(e.key==='Enter')gateEnter();};
window.addEventListener('hashchange',()=>{if(/k=/.test(location.hash)){const h=location.hash;history.replaceState(null,'',location.pathname+location.search);tryKey(h);}});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('install').style.display='inline-block';});
$('install').onclick=async()=>{if(!instEv)return;instEv.prompt();await instEv.userChoice;instEv=null;$('install').style.display='none';};
intro();load('world');
(async()=>{let pw=null;try{pw=sessionStorage.getItem('rv_pw');}catch(e){}if(pw)await unlock(pw,true);})();
</script>
</body>
</html>
