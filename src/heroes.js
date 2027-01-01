<script id="heroes-js">
/* ===== Книга героев: создание и листы персонажей WFRP 4e ===== */
(function(){
const H={rules:null,list:[],cur:null,view:'list',wiz:null,sb:null,role:null,me:null,mode:'local',adv:false,saveT:null,poll:null};
window.RV_HEROES=H;
const q=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CK=['ББ','ДБ','С','В','И','Пр','Л','Инт','СВ','Х'];
const roll=(n,s)=>{let t=0;for(let i=0;i<n;i++)t+=1+Math.floor(Math.random()*s);return t;};
const d100=()=>roll(1,100);
const uuid=()=>(crypto.randomUUID?crypto.randomUUID():'x'+Date.now().toString(36)+Math.random().toString(36).slice(2));
const toast=t=>{const e=q('htoast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2600);};
const STAT={b:'медный',s:'серебряный',g:'золотой'};
const stat=s=>s?STAT[s[0]]+' '+s.slice(1):'';
const lc=s=>String(s).toLowerCase();
const base=s=>String(s).replace(/\s*\(.*$/,'').trim();

/* ---------- данные правил (зашифрованы ключом группы, как карты) ---------- */
async function loadRules(){
 if(H.rules)return H.rules;
 const k=window.GKEY_GET?window.GKEY_GET():null;
 if(!k)throw new Error('nokey');
 const buf=new Uint8Array(await (await fetch('__RULES__')).arrayBuffer());
 const key=await crypto.subtle.importKey('raw',ub64u(k),'AES-GCM',false,['decrypt']);
 const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
 H.rules=JSON.parse(new TextDecoder().decode(pt));
 H.rules.tl={};for(const n in H.rules.talents)H.rules.tl[lc(n)]=n;
 H.rules.cmap={};H.rules.careers.forEach(c=>H.rules.cmap[c.id]=c);
 return H.rules;}
const R=()=>H.rules;
function talInfo(name){const r=R();const n=r.tl[lc(base(name))];return n?Object.assign({name:n},r.talents[n]):null;}
function skillChar(name){const r=R();return r.skills[base(name)]||'Инт';}
function isBasic(name){return R().basic.includes(base(name));}

/* ---------- хранилище: облако (Supabase) или это устройство ---------- */
const Local={
 async list(){try{return JSON.parse(localStorage.getItem('rv_heroes')||'[]');}catch(e){return[];}},
 async save(c){const L=await Local.list();const i=L.findIndex(x=>x.id===c.id);c.updated=Date.now();if(i>=0)L[i]=c;else L.push(c);localStorage.setItem('rv_heroes',JSON.stringify(L));return c;},
 async del(id){localStorage.setItem('rv_heroes',JSON.stringify((await Local.list()).filter(x=>x.id!==id)));}};
const Cloud={
 async list(){const {data,error}=await H.sb.from('rv_chars').select(H.acct?'id,owner,player,data,updated_at':'id,owner,data,updated_at').eq('archived',false).order('created_at');if(error)throw error;
  return data.map(r=>{const x=Object.assign({},r.data,{id:r.id,_owner:H.acct?r.player:r.owner,_upd:r.updated_at});delete x._new;delete x._moved;return x;});},
 async save(c){const d=Object.assign({},c);delete d._owner;delete d._upd;delete d.id;delete d._new;if(H.acct){try{d.pub=pubOf(c);c.pub=d.pub;}catch(e){}}
  if(c._new){const {data,error}=await H.sb.from('rv_chars').insert({data:d}).select(H.acct?'id,owner,player':'id,owner').single();if(error)throw error;c.id=data.id;c._owner=H.acct?data.player:data.owner;delete c._new;return c;}
  let qy=H.sb.from('rv_chars').update({data:d}).eq('id',c.id);if(c._upd)qy=qy.eq('updated_at',c._upd);
  const {data,error}=await qy.select('updated_at');if(error)throw error;
  if(!data||!data.length){const f=await Cloud.get(c.id);if(!f)throw new Error('герой не найден или нет доступа');if(f._upd===c._upd)throw new Error('нет прав менять этого героя');
   const e=new Error('лист уже изменили на другом устройстве');e.conflict=true;e.fresh=f;throw e;}
  c._upd=data[0].updated_at;return c;},
 async get(id){const {data,error}=await H.sb.from('rv_chars').select(H.acct?'id,owner,player,data,updated_at':'id,owner,data,updated_at').eq('id',id).maybeSingle();if(error||!data)return null;
  const x=Object.assign({},data.data,{id:data.id,_owner:H.acct?data.player:data.owner,_upd:data.updated_at});delete x._new;delete x._moved;return x;},
 async del(id){const {data,error}=await H.sb.from('rv_chars').update({archived:true}).eq('id',id).select('id');if(error)throw error;
  if(!data||!data.length)throw new Error('база не дала убрать героя: это может только владелец или мастер');},
 async purge(id){const {data,error}=await H.sb.from('rv_chars').delete().eq('id',id).select('id');if(error)throw error;if(!data||!data.length)throw new Error('база не дала удалить');},
 async restore(id){const {data,error}=await H.sb.from('rv_chars').update({archived:false}).eq('id',id).select('id');if(error)throw error;if(!data||!data.length)throw new Error('база не дала восстановить');},
 async trash(){const {data,error}=await H.sb.from('rv_chars').select(H.acct?'id,owner,player,data,updated_at':'id,owner,data,updated_at').eq('archived',true).order('updated_at',{ascending:false});if(error)throw error;
  return data.map(r=>Object.assign({},r.data,{id:r.id,_owner:H.acct?r.player:r.owner,_upd:r.updated_at}));},
 async code(id){const {data}=await H.sb.rpc('rv_code',{cid:id});return data;},
 async claim(id,code){const {data}=await H.sb.rpc('rv_claim',{cid:id,code});return data;}};
const Store=()=>H.mode==='cloud'?Cloud:Local;

async function cloudInit(){
 const C=window.RV_CLOUD;if(!C||!C.url||!C.key)return false;
 if(!window.supabase){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/supabase.js';s.onload=ok;s.onerror=no;document.head.appendChild(s);}).catch(()=>{});}
 if(!window.supabase)return false;
 try{
  H.sb=H.sb||supabase.createClient(C.url,C.key);
  let {data:{session}}=await H.sb.auth.getSession();
  if(!session){const r=await H.sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session;}
  H.me=session.user.id;H.uid=session.user.id;
  const am=await H.sb.rpc('rv_me');
  if(!am.error){H.acct=true;const me=am.data;
   if(me&&me.id){H.me=me.id;H.role=me.role;H.user=me.name;H.mode='cloud';H.cloudErr=null;
    if(!H.rt){try{H.rt=H.sb.channel('rv').on('postgres_changes',{event:'*',schema:'public',table:'rv_chars'},()=>remoteChanged()).subscribe();}catch(e){}}return true;}
   H.role=null;H.user=null;H.mode='join';return false;}
  H.acct=false;
  let {data:role}=await H.sb.rpc('rv_role');
  if(!role){let pw=null;try{pw=sessionStorage.getItem('rv_gpw')||sessionStorage.getItem('rv_pw');}catch(e){}
   if(pw){const r=await H.sb.rpc('rv_join',{pw});role=r.data;}}
  H.role=role||null;H.mode=role?'cloud':'join';H.cloudErr=null;
  if(role&&!H.rt){try{H.rt=H.sb.channel('rv').on('postgres_changes',{event:'*',schema:'public',table:'rv_chars'},()=>remoteChanged()).subscribe();}catch(e){}}
  return !!role;
 }catch(e){console.warn('cloud',e);H.mode='local';H.cloudErr=String(e&&e.message||e);return false;}}
async function joinCloud(pw){if(!H.sb)return false;const r=await H.sb.rpc('rv_join',{pw});if(r.data){H.role=r.data;H.mode='cloud';H.cloudErr=null;try{sessionStorage.setItem('rv_gpw',pw);}catch(e){}
 if(!H.rt){try{H.rt=H.sb.channel('rv').on('postgres_changes',{event:'*',schema:'public',table:'rv_chars'},()=>remoteChanged()).subscribe();}catch(e){}}return true;}return false;}

/* ---------- аккаунты ---------- */
function renderLogin(mode){H.view='join';const reg=mode==='reg';
 q('hz').innerHTML=bar('')+'<div class="parch" style="max-width:520px"><div class="htabs" style="margin:-4px 0 12px"><span class="htab'+(reg?'':' on')+'" data-lm="in">🔑 Вход</span><span class="htab'+(reg?' on':'')+'" data-lm="reg">✠ Регистрация</span></div>'+
 (reg?'<p>Создай свой аккаунт один раз — дальше заходи под ним с любого устройства, и твои герои всегда будут с тобой.</p>':'<p>Войди под своим именем. Нет аккаунта — открой «Регистрация».</p>')+
 '<div class="lgf"><label>Имя</label><input id="lg-n" maxlength="24" autocomplete="username" placeholder="Как тебя звать в группе"><label>Пароль</label><input id="lg-p" type="password" autocomplete="'+(reg?'new-password':'current-password')+'" placeholder="Не меньше 4 знаков">'+
 (reg?'<label>Пароль ещё раз</label><input id="lg-p2" type="password" autocomplete="new-password"><label>Пароль группы</label><input id="lg-g" type="password" inputmode="numeric" placeholder="Тот, что дал мастер">':'')+
 '</div><p style="margin-top:12px"><button class="btn" id="lg-go">'+(reg?'Создать аккаунт':'Войти')+'</button></p><p class="mut" id="lg-err"></p>'+
 (reg?'':'<p class="mut" style="font-size:12.5px">Забыл пароль — попроси мастера задать новый.</p>')+'</div>';
 q('hz').querySelectorAll('[data-lm]').forEach(t=>t.onclick=()=>renderLogin(t.dataset.lm));
 const err=t=>{q('lg-err').textContent=t;};
 const go=async()=>{const n=q('lg-n').value.trim(),pw=q('lg-p').value;if(!n||!pw){err('Впиши имя и пароль');return;}
  if(reg&&pw!==q('lg-p2').value){err('Пароли не совпадают');return;}err('Проверяю…');
  const r=reg?await H.sb.rpc('rv_register',{nm:n,pw,gpw:q('lg-g').value.trim()}):await H.sb.rpc('rv_login',{nm:n,pw});
  if(r.error){err('Нет связи с базой: '+r.error.message);return;}const d=r.data||{};
  if(d.err){err({name:'Имя — от 2 до 24 знаков',pass:'Пароль — не меньше 4 знаков',group:'Неверный пароль группы',taken:'Такое имя уже занято — войди или выбери другое',bad:'Неверное имя или пароль'}[d.err]||d.err);return;}
  H.me=d.id;H.role=d.role;H.user=d.name;H.mode='cloud';H.cloudErr=null;
  if(!H.rt){try{H.rt=H.sb.channel('rv').on('postgres_changes',{event:'*',schema:'public',table:'rv_chars'},()=>remoteChanged()).subscribe();}catch(e){}}
  H.view='list';await refresh();toast((reg?'Аккаунт создан. ':'')+'Здравствуй, '+d.name+(d.role==='gm'?' (мастер)':''));};
 q('lg-go').onclick=go;q('hz').querySelectorAll('.lgf input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')go();});setTimeout(()=>q('lg-n')&&q('lg-n').focus(),50);}
async function accMenu(){const a=prompt('👤 '+H.user+(H.role==='gm'?' (мастер)':'')+'\n\n1 — сменить пароль\n2 — выйти из аккаунта на этом устройстве'+(H.role!=='gm'?'\n3 — сделать аккаунт мастерским (нужен пароль мастера)':'')+'\n\nВпиши цифру:');
 if(a==='1'){const o=prompt('Старый пароль:');if(o==null)return;const n=prompt('Новый пароль (не меньше 4 знаков):');if(!n)return;const r=await H.sb.rpc('rv_passwd',{oldp:o,newp:n});toast(r.data?'Пароль сменён':'Не вышло: неверный старый пароль или новый слишком короткий');}
 else if(a==='3'&&H.role!=='gm'){const g=prompt('Пароль мастера:');if(!g)return;const r=await H.sb.rpc('rv_upgrade',{gpw:g.trim()});if(r.data){H.role='gm';toast('Теперь «'+H.user+'» — аккаунт мастера');await refresh();}else toast(r.error?'В базе нет этой функции — запусти заново supabase_accounts.sql':'Пароль мастера не подошёл');}
 else if(a==='2'){await H.sb.rpc('rv_logout');H.me=H.uid;H.role=null;H.user=null;H.mode='join';H.list=[];H.cur=null;toast('Ты вышел из аккаунта');renderLogin();}}
async function playersLoad(){if(!H.acct||H.mode!=='cloud')return[];try{const r=await H.sb.rpc('rv_players_list');H.players=r.data||[];}catch(e){H.players=[];}return H.players;}
async function playersDlg(){const L=await playersLoad();const pl=L.filter(p=>p.role!=='gm');
 const a=prompt('👥 Аккаунты группы:\n\n'+L.map((p,k)=>(k+1)+'. '+p.name+(p.role==='gm'?' (мастер)':'')+' — героев: '+H.list.filter(c=>c._owner===p.id).length).join('\n')+'\n\nЧтобы задать игроку новый пароль, впиши его номер:');
 if(!a)return;const p=L[+a-1];if(!p){toast('Нет такого номера');return;}const n=prompt('Новый пароль для «'+p.name+'» (не меньше 4 знаков). Передай его игроку, он сможет сменить его сам:');if(!n)return;
 const r=await H.sb.rpc('rv_reset',{pid:p.id,newp:n});toast(r.data?'Пароль для «'+p.name+'» задан':'Не вышло');}

/* краткая карточка героя для вкладки «Группа» */
function pubOf(c){const r=R(),k=r.cmap[c.careerId],l=k?k.levels[(c.level||1)-1]:null;
 return {race:raceName(c),career:l?l.name:'',cls:k?k.name:'',status:l?stat(l.status):'',level:c.level||1,wounds:c.wounds==null?maxWounds(c):c.wounds,wMax:maxWounds(c),art:c.art&&c.art.length<400000?c.art:null,comp:!!c.companion};}
async function partyLoad(){if(!H.acct||H.mode!=='cloud')return[];try{const r=await H.sb.rpc('rv_party');if(!r.error)H.party=r.data||[];}catch(e){}return H.party||[];}
function partyCard(x){const p=x.pub||{},me=x.player===H.me,w=p.wMax?Math.max(0,Math.min(1,(p.wounds||0)/p.wMax)):null;
 return '<div class="parch pcard'+(me?' mine':'')+'">'+(p.art?'<img class="pav" src="'+p.art+'" alt="">':'<div class="pav none">✠</div>')+'<div class="pbody"><div class="nm">'+E(p.name||'Безымянный')+'</div><div class="mut">'+E(p.race||'')+'</div><div class="mut">'+E([p.career,p.cls].filter(Boolean).join(' · '))+(p.status?' · '+E(p.status):'')+'</div>'+
 (w!=null?'<div class="pw"><span style="width:'+Math.round(w*100)+'%;background:'+(w>.5?'#6c8f3a':w>.25?'#c08a2a':'#a33')+'"></span></div><div class="who">❤ '+p.wounds+'/'+p.wMax+'</div>':'')+
 '<div class="who">'+(p.comp?'👥 Спутник группы':x.pname?'Игрок: '+E(x.pname):'Спутник группы')+(me?' · это ты':'')+'</div></div></div>';}
/* коды переноса своих героев храним в браузере: если вход слетит, герои вернутся сами */
function ownCodes(){try{return JSON.parse(localStorage.getItem('rv_own')||'{}');}catch(e){return{};}}
function ownCodesSet(o){try{localStorage.setItem('rv_own',JSON.stringify(o));}catch(e){}}
async function ownSync(){if(H.mode!=='cloud'||!H.list||H.acct)return 0;const o=ownCodes();let ch=false,back=0;
 for(const c of H.list){if(c._owner===H.me&&!o[c.id]){try{const k=await Cloud.code(c.id);if(k){o[c.id]=k;ch=true;}}catch(e){}}}
 for(const id in o){const c=H.list.find(x=>x.id===id);if(!c){continue;}if(c._owner!==H.me&&!isGM()){try{if(await Cloud.claim(id,o[id]))back++;}catch(e){}}}
 if(ch)ownCodesSet(o);return back;}
function renderJoin(){if(H.acct)return renderLogin();H.view='join';q('hz').innerHTML=bar('')+'<div class="parch" style="max-width:560px"><h2>🔑 Войди в общую книгу</h2><p>Этот браузер пока не подключён к общей книге группы. Без этого твои герои не будут видны ни тебе на других устройствах, ни мастеру.</p><p><input id="j-pw" type="password" inputmode="numeric" placeholder="Пароль группы" style="max-width:220px"> <button class="btn" id="j-go">Войти</button></p><p class="mut" id="j-err"></p></div>';
 const go=async()=>{const v=q('j-pw').value.trim();if(!v)return;q('j-err').textContent='Проверяю…';let ok=false;try{ok=await joinCloud(v);}catch(e){}if(!ok){q('j-err').textContent='Пароль не подошёл или нет связи с базой';return;}H.view='list';await refresh();toast('Общая книга открыта');};
 q('j-go').onclick=go;q('j-pw').onkeydown=e=>{if(e.key==='Enter')go();};setTimeout(()=>q('j-pw')&&q('j-pw').focus(),50);}
let rcT=null;
function remoteChanged(){clearTimeout(rcT);rcT=setTimeout(async()=>{if(document.activeElement&&q('heroes').contains(document.activeElement)&&['sheet','wiz'].includes(H.view))return;if(H.view==='wiz')return;await refresh(true);},250);}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.body.classList.contains('heroes')&&H.mode==='cloud')remoteChanged();});
const canEdit=c=>H.mode!=='cloud'||H.role==='gm'||!c._owner||c._owner===H.me;
const isGM=()=>H.role==='gm'||(typeof GM!=='undefined'&&GM);

async function refresh(soft){
 if(H.mode==='join'){H.list=[];if(['list','gm','cal','calwait','chron','chronwait','join'].includes(H.view)||H.view==='sheet'){renderJoin();}return;}
 try{H.list=await Store().list();if(H.mode==='cloud'&&!isGM())H.list=H.list.filter(c=>!c.gmOnly||c._owner===H.me);H.list.forEach(c=>{if(!vitPend(c))vitBase(c);});
  if(H.acct&&isGM())await playersLoad();
  if(H.mode==='cloud'&&H.role==='gm'){try{H.trash=await Cloud.trash();}catch(e){H.trash=[];}}
  if(H.acct&&!isGM())await partyLoad();
  if(H.acct&&H.role==='gm'&&!soft){const gmIds=new Set((H.players||[]).filter(p=>p.role==='gm').map(p=>p.id));
   for(const c of H.list){const want=gmIds.has(c._owner)?!c.companion:false;const needPub=!c.pub||(c.pub.comp!==!!c.companion);
    if(!!c.gmOnly!==want||needPub){c.gmOnly=want;try{await Cloud.save(c);}catch(e){}}}}
  if(H.mode==='cloud'&&!soft){const n=await ownSync();if(n){H.list=await Store().list();if(!isGM())H.list=H.list.filter(c=>!c.gmOnly||c._owner===H.me);toast('Вернул тебе твоих героев: '+n);}}H.loadErr=null;H.retryN=0;}catch(e){const net=/fetch|network|load failed|timed? ?out/i.test(e.message||String(e));if(net&&(H.retryN||0)<3){H.retryN=(H.retryN||0)+1;clearTimeout(H.retryT);H.retryT=setTimeout(()=>refresh(true),1500*Math.pow(2,H.retryN-1));console.warn('list retry',H.retryN,e);return;}H.loadErr=(e.message||String(e))+(e.code?' ['+e.code+']':'')+(e.details?' · '+e.details:'')+(e.hint?' · '+e.hint:'');console.warn('list',e);toast(net?'Нет связи с базой героев — сайт попробовал ещё '+(H.retryN||0)+' раза. Проверь интернет; если не помогает — отключи для сайта блокировщик рекламы или VPN и обнови страницу.':'Не удалось загрузить героев: '+H.loadErr);H.retryN=0;}
 if(H.view==='list')renderList();if(H.view==='gm')renderGM();
 else if(H.view==='sheet'&&H.cur&&soft){const n=H.list.find(x=>x.id===H.cur.id);if(n&&n._upd!==H.cur._upd){H.cur=n;renderSheet();}}}

/* ---------- расчёты ---------- */
function chBonusTal(c,i){const r=R();let b=0;for(const t in r.bonusTalents)if(r.bonusTalents[t]===i&&hasTal(c,t))b+=5;return b;}
function hasTal(c,name){const k=lc(name);return Object.keys(c.talents||{}).some(t=>lc(base(t))===k&&(c.talents[t]||0)>0);}
function talLvl(c,name){const k=lc(name);let n=0;for(const t in c.talents||{})if(lc(base(t))===k)n+=c.talents[t]||0;(c.fx||[]).forEach(f=>(f.tal||[]).forEach(t=>{if(lc(base(t))===k)n++;}));return n;}
function chVal0(c,i){const x=c.ch[CK[i]]||{};return (x.init||0)+(x.adv||0)+chBonusTal(c,i)+mutMod(c,i)+markCh(c,i)+starCh(c,i)+fxCh(c,i);}
function chVal(c,i){const v=chVal0(c,i);return CK[i]==='Пр'&&c.armour?v+encAgi(c,v):v;}
const B=v=>Math.floor(v/10);
function raceOf(c){const r=R(),x=r.races[c.race];if(x&&x.vars&&c.clan){const v=x.vars.find(k=>k.id===c.clan);if(v){const o=Object.assign({},x,{skills:v.sk,talents:v.ta,rand:v.rand,clanName:v.n,plural:x.name+' · '+v.n});['ch','fate','resil','extra','move'].forEach(f=>{if(v[f]!=null)o[f]=v[f];});return o;}}if(!x||!x.clans||!c.clan||c.clan==='none')return x;const cl=x.clans.find(k=>k.id===c.clan);if(!cl)return x;
 return Object.assign({},x,{skills:x.clanBase.skills.concat(cl.sk),talents:x.clanBase.talents.concat([cl.t]),rand:x.clanBase.rand,clanName:cl.n});}
function raceName(c){const x=R().races[c.race];if(!x)return '';const v=x.vars&&c.clan&&x.vars.find(k=>k.id===c.clan);if(v)return x.name+' · '+v.n;const cl=x.clans&&c.clan&&x.clans.find(k=>k.id===c.clan);return x.name+(cl?' · клан '+cl.n:'');}
function maxWounds(c){const r=R(),race=r.races[c.race]||r.races.human;const SB=B(chVal(c,2)),TB=B(chVal(c,3)),WPB=B(chVal(c,8));
 let w=(race.wounds==='noS'?0:SB)+2*TB+WPB;if(race.wounds==='x15')w=Math.floor(w*1.5);w+=talLvl(c,'Здоровяк')*TB;return w+(c.woundsMod||0)+markW(c)+(c.fx||[]).reduce((a,f)=>a+(+f.wmax||0),0);}
function moveV0(c){const r=R();return Math.max(1,((r.races[c.race]||{}).move||4)+talLvl(c,'Быстрые ноги')+mutMod(c,'move'));}
function moveV(c){let m=moveV0(c);(c.fx||[]).forEach(f=>{m+=(+f.move||0);if(f.moveHalf)m=Math.floor(m/2);});m=Math.max(0,m);const t=c.armour?encTier(c):0;if(!t)return m;if(t>=3)return 0;return Math.min(m,Math.max(t===1?3:2,m-t));}
function career(c){return R().cmap[c.careerId];}
function lvl(c){return career(c)?career(c).levels[(c.level||1)-1]:null;}
function careerChars(c){const k=career(c);if(!k)return[];return k.scheme.map((s,i)=>s&&s<=(c.level||1)?i:-1).filter(i=>i>=0);}
/* Путь меча — домашнее правило: эльф отдаёт один карьерный навык за «Путь меча» */
const SWD='Путь меча',SWD_B={hoeth:'Клинок итилмара',loec:'Клинок Лоэка'},SWD_T={hoeth:'высшие эльфы · Клинок итилмара',loec:'лесные эльфы · Клинки Лоэка'};
const isElfR=c=>!!c&&(c.race==='helf'||c.race==='welf');const swdTrad=c=>c.race==='welf'?'loec':'hoeth';
function careerSkills(c){const k=career(c);if(!k)return[];const out=[];k.levels.slice(0,c.level||1).forEach(l=>l.skills.forEach(s=>out.push(s)));if(c.swd){const i=out.findIndex(x=>lc(x)===lc(c.swd.lost||''));if(i>=0)out.splice(i,1);out.push(SWD);}return out;}
function careerTalents(c){const l=lvl(c);return l?l.talents:[];}
function skillInCareer(c,name){if(talSkill(c,name))return true;return skillInCareer0(c,name);}
function skillInCareer0(c,name){const b=lc(base(name)),full=lc(name);if((c.carSk||[]).some(x=>lc(x)===full))return true;return careerSkills(c).some(s=>{const sb=lc(base(s));if(sb!==b)return false;const sp=(s.match(/\((.*)\)/)||[])[1];if(!sp||/люб|или/.test(sp))return true;return lc(s)===full||!/\(/.test(name);});}
/* таланты, которые вводят навык в схему всех карьер (Ведьма, Умелец, Бывалый путешественник) */
function talSkill(c,name){const n=lc(name);for(const t in c.talents||{}){if(!(c.talents[t]>0))continue;const b=base(t),sp=lc((t.match(/\((.*)\)/)||[])[1]||'');
  if(b==='Ведьма'&&n.startsWith('язык (магич'))return b;
  if(b==='Абсолютный слух'&&n.startsWith('артистизм (пен'))return b;
  if(b==='Искусник'&&n.startsWith('искусство')&&(!sp||n.includes(sp)))return b;
  if(b==='Умелец'&&n.startsWith('ремесло')&&(!sp||n.includes(sp)))return b;
  if(b==='Бывалый путешественник'&&n.startsWith('знание')&&(!sp||n.includes(sp)))return b;}return null;}
function skillCost(c,s,a){const r=R(),inC=skillInCareer(c,s);let cost=xpCost(r.xpSkill,a)*(inC?1:2);const t=talSkill(c,s);if(t&&skillInCareer0(c,s))cost=Math.max(0,cost-5);return cost;}
function talInCareer(c,name){const b=lc(base(name));if(b==='ярость'&&hasTal(c,'Флагеллант'))return true;return careerTalents(c).some(t=>lc(base(t))===b);}
/* огры: домашние правила стола */
const isOgre=c=>c&&c.race==='ogre';
const OGRE_SOFT=[7,9];/* Инт, Х */
const OGRE_NOSK=/^(Искусство|Книжные изыскания|Музицирование|Язык \((классический|магический)\))/;
const OGRE_LOREOK=/^Знание \((огры|местность|риноксы|Великая Пасть|звери|маршруты)\)/;
const OGRE_NOTAL=['Грамотность','Книжный червь','Скорочтение','Кладезь знаний','Полиглот','Счетовод','Нумизмат','Абсолютный слух','Magnum Opus','Башня памяти','Ритор','Витийство','Безупречная дикция'];
function ogreBlocked(c,name,isTal){if(!isOgre(c))return false;const k=career(c);if(k&&k.ogreOnly&&(isTal?careerTalents(c):careerSkills(c)).includes(name))return false;
 if(isTal)return OGRE_NOTAL.includes(base(name));return OGRE_NOSK.test(name)||(/^Знание/.test(name)&&!OGRE_LOREOK.test(name));}
function ogreOK(c,name,isTal){return !ogreBlocked(c,name,isTal)||confirm('Огр: «'+name+'» — письмо, тонкое искусство или учёность. По правилу «не дурак, просто прямолинейный» такое берут только с разрешения мастера. Мастер разрешил?');}
function chCost(c,i,a,inC){const r=R();return xpCost(r.xpChar,a)*(inC?1:2)*(isOgre(c)&&OGRE_SOFT.includes(i)?2:1);}
function xpCost(table,adv){for(const [lim,cost] of table)if(adv<lim)return cost;return table[table.length-1][1];}
/* Вес (книга правил, «Руководство покупателя», с. 292): надетые вещи — на 1 легче; доспехи считаются надетыми, пока не снята галочка */
const encN=x=>parseFloat(String(x).replace(',', '.'))||0;
function encTotal(c){let s=0;(c.weapons||[]).forEach(w=>s+=encN(w.enc));(c.armour||[]).forEach(a=>s+=Math.max(0,encN(a.enc)-1));(c.trappings||[]).forEach(t=>s+=t.worn?Math.max(0,encN(t.enc)-1):encN(t.enc));return Math.round(s*100)/100;}
function bookRef(L,n){const x=lc(String(n||'').trim());if(!x)return null;return L.find(a=>lc(a.name)===x)||L.find(a=>lc(a.name)===x.replace(/\s*\(.*$/,''))||null;}
function armRef(n){return bookRef(R().armour||[],n);}
function wpnRef(n){return bookRef(R().weapons||[],n);}
function itemKind(t){if(!t)return '';if(t.kind==='item'||t.kind==='c')return '';if(t.kind==='w'||t.wpn)return 'w';if(t.kind==='a'||t.arm)return 'a';if(armRef(t.base)||armRef(t.name))return 'a';if(wpnRef(t.base)||wpnRef(t.name))return 'w';return '';}
function isArmItem(t){return itemKind(t)==='a';}
function isWpnItem(t){return itemKind(t)==='w';}
/* ---------- временные эффекты снадобий и наркотиков (c.fx) ---------- */
function fxCh(c,i){let v=0;(c.fx||[]).forEach(f=>{if(f.ch&&f.ch[CK[i]])v+=+f.ch[CK[i]];});return v;}
function rollDur(d){return String(d||'').replace(/(\d*)d(\d+)(?:\s*[×x]\s*(\d+))?/,(m,n,sd,k)=>String(roll(+n||1,+sd)*(+k||1)));}
const FX_FAT=c=>{condSet(c,'fatig',condN(c,'fatig')+1,true);return '+1 «Устал» (само пройдёт не раньше чем через сутки)';};
const FXDEF={
 'Чудной корень':{dur:'пока жуёшь + 1d10×10 минут',tests:[{ch:['В','СВ'],v:10},{ch:['Пр','И','Инт'],v:-10}],note:'Вызывает привыкание.'},
 '«Ранальдова услада»':{dur:'3 часа',ch:{'ББ':10,'С':10,'В':10,'Пр':10},move:1,note:'Вызывает сильное привыкание.',end:c=>{fxAdd(c,{n:'Откат «Ранальдовой услады»',dur:'до конца дня',ch:{'ББ':-20,'С':-20,'В':-20,'Пр':-20},move:-2});return 'откат до конца дня: −2 к Скорости, −20 к ББ, С, В, Пр';}},
 'Облегчающий эликсир':{dur:'1d10×10 минут',tests:[{ch:['СВ'],v:10},{ch:['Пр','И','Инт'],v:-10}]},
 'Взвар Катии':{dur:'1d10 часов',tal:['Привлекательность'],end:c=>{const d=roll(1,10);fxAdd(c,{n:'Откат «Взвара Катии»',dur:d+' дн.',tests:[{ch:['Х'],v:-20}],note:'Кожа и глаза сочатся вонючими выделениями.'});return 'на '+d+' дн. −20 к проверкам Харизмы';}},
 'Сумасбродовик':{dur:'пока жуёшь + 2d10 минут',tal:['Ярость'],ch:{'С':10},wmax:4,end:c=>{const d=roll(1,10);c.wounds=Math.max(0,Math.min(maxWounds(c),curW(c))-d);return '−'+d+' здоровья'+(/goblin|orc|гоблин|орк/i.test(c.race||'')?'':'; проверка Стойкости (+0), иначе лёгкая инфекция');}},
 'Корень мандрагоры':{dur:'пока жуёшь + 1d10×10 минут',moveHalf:true,skills:[{re:'Хладнокровие',v:20}],note:'Каждый раунд — проверка Силы воли, чтобы сделать действие ИЛИ перемещение. Вызывает привыкание.'},
 'Зелье сосредоточения':{dur:'1d10 часов',tests:[{ch:['Инт'],v:20}],skills:[{re:'Стойкость',v:20}],end:FX_FAT},
 'Сторожевой бальзам':{dur:'1d10 часов',note:'Героя нельзя застать врасплох.',end:FX_FAT},
 'Настойка удачи':{dur:'1d10 минут',start:c=>{c.fortune=(c.fortune||0)+1;return '+1 Удача';},note:'Тратишь Удачу — брось d100: дубль сразу возвращает пункт.',end:c=>{c.fortune=0;FX_FAT(c);return 'вся Удача потеряна, +1 «Устал»';}},
 'Тоник сиятельного взора':{dur:'1d10 минут',start:(c,f)=>{const d=roll(1,10),T=['Обострённое восприятие (зрение)','Видения свыше','Магическое чутьё','Второе зрение'];f.tal=d>=9?T.slice():[T[Math.floor((d-1)/2)]];return 'd10 = '+d+': '+f.tal.join(', ');}},
 'Слюнь':{dur:'1d10 минут',note:'Проверка Выносливости (−30): провал — герой в мире грёз, подробности у ведущего. Вызывает сильное привыкание.'}
};
function fxAdd(c,f){f.id=uuid();f.t0=Date.now();f.durR=rollDur(f.dur);(c.fx=c.fx||[]).push(f);return f;}
function fxEnd(c,id,after){const i=(c.fx||[]).findIndex(f=>f.id===id);if(i<0)return;const f=c.fx[i];vitFlush(c);c.fx.splice(i,1);let m='';const d=f.k&&FXDEF[f.k];if(after&&d&&d.end)m=d.end(c)||'';if(c.wounds!=null)c.wounds=Math.min(c.wounds,maxWounds(c));logEvent(c,'⏳ '+(c.name||'Герой')+' — закончилось: '+f.n,after?(m||'без последствий'):'убрано без последствий');vitBase(c);save();renderSheet();toast(f.n+': '+(after?(m||'действие закончилось'):'убрано'));}
function fxDesc(f){const L=[];if(f.ch)L.push(Object.keys(f.ch).map(k=>k+' '+(f.ch[k]>0?'+':'')+f.ch[k]).join(', '));if(f.move)L.push('Скорость '+(f.move>0?'+':'')+f.move);if(f.moveHalf)L.push('Скорость вдвое ниже');if(f.wmax)L.push('здоровье +'+f.wmax);(f.tests||[]).forEach(t=>L.push((t.v>0?'+':'')+t.v+' к проверкам '+t.ch.join(', ')));(f.skills||[]).forEach(t=>L.push(t.sl?('+'+t.sl+' УУ к проверкам «'+t.re.replace('^','')+'»'):((t.v>0?'+':'')+t.v+' к проверкам «'+t.re.replace('^','')+'»')));if(f.tal&&f.tal.length)L.push('таланты: '+f.tal.join(', '));if(f.note)L.push(f.note);return L.join(' · ');}
function fxPanel(c,ed){const F=c.fx||[];if(!F.length)return '';return '<div class="note" style="margin-bottom:10px"><b>🧪 Действующие эффекты</b>'+F.map(f=>'<div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(90,60,30,.3)"><b>'+E(f.n)+'</b> <span class="mut" style="font-size:12px">· длится: '+E(f.durR||f.dur||'—')+' · с '+new Date(f.t0).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'</span><div style="font-size:13px">'+E(fxDesc(f))+'</div>'+(canEdit(c)?'<div class="rowx" style="margin-top:4px;gap:6px"><button class="btn s" data-fxend="'+f.id+'" title="Действие закончилось: наступает откат, если он есть">✓ закончилось</button><button class="btn g s" data-fxdel="'+f.id+'" title="Убрать без отката (ошибка или решение мастера)">✕ убрать</button></div>':'')+'</div>').join('')+'</div>';}
function fxTestMods(c){const out=[];if(!(c.fx||[]).length||typeof RL==='undefined')return out;let ch='',sk='';if(RL.kind==='char')ch=CK[RL.sel];else if(RL.kind==='skill'){sk=String(RL.sel||'');ch=skillChar(sk);}else if(RL.kind==='attack'){const w=(c.weapons||[])[RL.weapon];ch=w&&isRanged(w)?'ДБ':'ББ';}
 c.fx.forEach(f=>{(f.tests||[]).forEach((t,j)=>{if(t.ch.includes(ch)){const k='fx'+f.id+j;out.push({k,label:'🧪 '+f.n,v:t.v,on:RL.mods[k]!=null?!!RL.mods[k]:true});}});(f.skills||[]).forEach((t,j)=>{if(sk&&new RegExp(t.re,'i').test(sk)){const k='fxs'+f.id+j;out.push(Object.assign({k,label:'🧪 '+f.n,v:t.v||0,on:RL.mods[k]!=null?!!RL.mods[k]:true},t.sl?{sl:t.sl}:{}));}});});return out;}
const CONS_CAT=['Травы и снадобья','Наркотики и яды'];
function consName(n){return String(n||'').replace(/\s*[×x]\s*\d+\s*$/i,'').trim();}
function consCount(n){const m=String(n||'').match(/[×x]\s*(\d+)\s*$/i);return m?+m[1]:1;}
function consRef(t){const L=(R().shop||[]).filter(x=>CONS_CAT.includes(x.t)).map(x=>({name:x.n,x}));const r=bookRef(L,consName(t.base))||bookRef(L,consName(t.name));if(r&&!t.base)t.base=r.x.n;return r?r.x:null;}
const CONS_FX={
 'Целебное снадобье':c=>{if(c.healDrT&&Date.now()-c.healDrT<20*60000&&!confirm('По правилам — не больше одного целебного снадобья за сцену, а это уже второе за 20 минут. Это новая сцена?'))return {msg:'не выпито: одно снадобье за сцену',keep:true};c.healDrT=Date.now();const w=c.wounds==null?maxWounds(c):c.wounds,mw=maxWounds(c),tb=B(chVal(c,3));if(w<=0)return {msg:'не подействовало: снадобье работает только при здоровье выше 0'};const nw=Math.min(mw,w+tb);c.wounds=nw;return {msg:'+'+(nw-w)+' здоровья (рейтинг Выносливости '+tb+') → '+nw+' из '+mw+'. Не больше одного за сцену.'};},
 'Бодрящее снадобье':c=>{const n=condN(c,'fatig');if(n)condSet(c,'fatig',0,true);return {msg:n?'снято «Устал» ×'+n:'усталости не было — снадобье потрачено зря'};},
 'Факсторилл':c=>{const n=condN(c,'bleed');if(n)condSet(c,'bleed',0,true);return {msg:n?'снято «Истекает кровью» ×'+n+(condN(c,'fatig')?' (после кровотечения — «Устал»)':''):'кровотечения не было'};},
 'Сальворт':c=>{const n=condN(c,'stun');if(n)condSet(c,'stun',n-1,true);return {msg:n?'снято 1 «Ошеломлён»'+(n>1?' (осталось '+(n-1)+')':''):'ошеломления не было'};}
};
function consApply(c,i){const t=c.trappings[i];if(!t)return;const ref=consRef(t);if(!ref)return;vitFlush(c);const key=ref.n.replace(/\s*\(ультуан\)$/,'');const fx=CONS_FX[key],fd=FXDEF[key];let res;if(fx)res=fx(c);else if(fd){const f=fxAdd(c,{k:key,n:ref.n.replace(/\s*\(ультуан\)$/,''),dur:fd.dur,ch:fd.ch,move:fd.move,moveHalf:fd.moveHalf,wmax:fd.wmax,tal:fd.tal?fd.tal.slice():undefined,tests:fd.tests,skills:fd.skills,note:fd.note});const sm=fd.start?fd.start(c,f):'';res={msg:'действует '+f.durR+'. '+[sm,fxDesc(f)].filter(Boolean).join(' · ')+' Когда пройдёт — «✓ закончилось» во вкладке «Состояния».'};}else res={msg:(ref.t==='Наркотики и яды'?'применено. ':'принято. ')+(ref.d||'')};
 if(res.keep){toast(res.msg);return;}
 const k=consCount(t.name);if(k>1)t.name=consName(t.name)+(k-1>1?' ×'+(k-1):'');else c.trappings.splice(i,1);
 logEvent(c,'🧪 '+(c.name||'Герой')+' — '+consName(t.name),res.msg+(k>1?' (осталось '+(k-1)+')':''),0x3a7a5a);vitBase(c);save();renderSheet();toast(consName(t.name)+': '+res.msg);}
function wBase(w){return (w&&(w.base||w.name))||'';}
function wpnOff(c,i){const w=c.weapons[i];if(!w)return;c.weapons.splice(i,1);(c.trappings=c.trappings||[]).push(Object.assign({name:w.name,enc:w.enc,kind:'w',wpn:{group:w.group,reach:w.reach,dmg:w.dmg,q:w.q}},w.base?{base:w.base}:{}));}
function wpnOn(c,i){const t=c.trappings[i];if(!t)return;const r=wpnRef(t.base)||wpnRef(t.name),m=t.wpn||{},g=(f)=>m[f]!=null&&m[f]!==''?m[f]:(r?r[f]:'');c.trappings.splice(i,1);const w={name:t.name,group:g('group'),enc:t.enc!=null&&t.enc!==''?t.enc:(r?r.enc:''),reach:g('reach'),dmg:g('dmg'),q:g('q')};const b=t.base||(r&&lc(r.name)!==lc(t.name)?r.name:'');if(b)w.base=b;(c.weapons=c.weapons||[]).push(w);}
function armOff(c,i){const a=c.armour[i];if(!a)return;c.armour.splice(i,1);(c.trappings=c.trappings||[]).push(Object.assign({name:a.name,enc:a.enc,kind:'a',arm:{loc:a.loc,ap:a.ap,q:a.q}},a.base?{base:a.base}:{}));}
function armOn(c,i){const t=c.trappings[i];if(!t)return;const r=armRef(t.base)||armRef(t.name),m=t.arm||{};c.trappings.splice(i,1);const bb=t.base||(r&&lc(r.name)!==lc(t.name)?r.name:'');(c.armour=c.armour||[]).push({...(bb?{base:bb}:{}),name:t.name,loc:m.loc!=null?m.loc:(r?r.loc:''),enc:t.enc!=null&&t.enc!==''?t.enc:(r?r.enc:''),ap:m.ap!=null?m.ap:(r?r.ap:''),q:m.q!=null?m.q:(r?r.q:'')});}
/* ступень перегруза: 0 — нет, 1 — ≤ предел×2, 2 — ≤ предел×3, 3 — не может двигаться */
function encTier(c){const t=encTotal(c),l=Math.max(1,encLimit(c));return t<=l?0:t<=l*2?1:t<=l*3?2:3;}
const ENC_T=['','−1 к Скорости (не ниже 3), −10 к Проворству, походная усталость','−2 к Скорости (не ниже 2), −20 к Проворству (не ниже 10), походная усталость (2)','персонаж не способен двигаться'];
function encAgi(c,raw){const t=c&&!c.beast?encTier(c):0;if(!t)return 0;return t===1?-10:-Math.min(20,Math.max(0,raw-10));}
function encLimit(c){return B(chVal(c,2))+B(chVal(c,3))+2*talLvl(c,'Бугай')+talLvl(c,'Сильная спина');}
/* чего не хватает до завершения ступени (Книга правил: 5×N шагов во всех характеристиках схемы, 8 навыков по 5×N, N талантов карьеры со ступеней 1..N — правило кампании) */
/* рынок имущества: книжные товары + эльфийский рынок */
function money3(p){const g=Math.floor(p/240),sh=Math.floor(p%240/12),d=p%12;return [g?g+' зк':'',sh?sh+' ш':'',d?d+' п':''].filter(Boolean).join(' ')||'0';}
function shopOpts(){const S=R().shop||[],T={};S.forEach((x,i)=>(T[x.t]=T[x.t]||[]).push([x,i]));let h='';Object.keys(T).sort().forEach(t=>{h+='<optgroup label="'+E(t)+'">'+T[t].sort((a,b)=>a[0].n.localeCompare(b[0].n,'ru')).map(([x,i])=>'<option value="s'+i+'">'+E(x.n)+' · '+money3(x.p)+'</option>').join('')+'</optgroup>';});
 const G=R().goods||[];if(G.length)h+='<optgroup label="Эльфийский рынок">'+G.map((g,i)=>'<option value="e'+i+'">'+E(g.n)+' · '+E(g.p)+'</option>').join('')+'</optgroup>';return h;}
function shopItem(v){if(!v)return null;const i=+v.slice(1);if(v[0]==='s'){const x=(R().shop||[])[i];return x&&{n:x.n,w:String(x.w||''),a:x.a,pen:x.p,price:money3(x.p)};}const g=(R().goods||[])[i];return g&&{n:g.n,w:String(g.w||''),a:g.a,d:g.d,pen:0,price:g.p};}
function levelMissing(c){const k=career(c);if(!k)return[];const L=c.level||1,need=5*L,out=[];
 const ch=careerChars(c).filter(i=>((c.ch[CK[i]]||{}).adv||0)<need).map(i=>CK[i]+' '+(((c.ch[CK[i]]||{}).adv)||0)+'/'+need);if(ch.length)out.push('характеристики: '+ch.join(', '));
 const sk=careerSkills(c);let n=0;sk.forEach(s=>{const key=Object.keys(c.skills||{}).find(x=>lc(base(x))===lc(base(s))&&(!/\(/.test(s)||/люб|или/.test(s)||lc(x)===lc(s)));if(key&&(c.skills[key]||0)>=need)n++;});if(n<8)out.push('навыки с '+need+'+ шагами: '+n+' из 8');
 {const have=careerTalCount(c);if(have<L)out.push('таланты карьеры: '+have+' из '+L);}return out;}
/* правило кампании: для завершения N-й ступени нужно N разных талантов из ступеней 1..N этой карьеры */
function careerTalCount(c){const k=career(c);if(!k)return 0;const L=c.level||1,seen=new Set();k.levels.slice(0,L).forEach(l=>(l.talents||[]).forEach(t=>{const b=lc(base(t));if(hasTal(c,base(t)))seen.add(b);}));return seen.size;}
function levelDone(c){const k=career(c);if(!k)return false;const L=c.level||1,need=5*L;
 const chOK=careerChars(c).every(i=>((c.ch[CK[i]]||{}).adv||0)>=need);
 const sk=careerSkills(c);let n=0;sk.forEach(s=>{const key=Object.keys(c.skills||{}).find(x=>lc(base(x))===lc(base(s))&&(!/\(/.test(s)||/люб|или/.test(s)||lc(x)===lc(s)));if(key&&(c.skills[key]||0)>=need)n++;});
 const tl=careerTalCount(c)>=L;return chOK&&n>=8&&tl;}

/* ---------- каркас ---------- */
function shell(){
 if(q('heroes'))return;
 const rail=document.createElement('div');rail.id='rail';
 rail.innerHTML='<button id="r-map" class="on" title="Карта мира">🗺<small>Карта</small></button><button id="r-her" title="Книга героев">⚔<small>Герои</small></button><button id="r-mag" title="Книга магии: заклинания и молитвы">📖<small>Магия</small></button><button id="r-shop" title="Магазин: товары, оружие, доспехи и их свойства">🛒<small>Магазин</small></button><button id="r-cal" title="Календарь кампании">📅<small>Календарь</small></button><button id="r-chr" title="Хроника Империи: события, императоры, земли, изобретения">📜<small>Хроника</small></button><button id="r-best" title="Бестиарий (пароль мастера)">🐺<small>Бестиарий</small></button><button id="r-qst" title="Задания и сюжетные арки (пароль мастера)">🧭<small>Задания</small></button><button id="r-gmh" title="Помощь и закладки ведущего (пароль мастера)">🗝<small>Ведущий</small></button><span class="rsp"></span><button id="r-ui" title="Настройки: масштаб и стиль оформления">⚙<small>Настройки</small></button>';
 const app=q('app');app.insertBefore(rail,app.firstChild);
 const h=document.createElement('div');h.id='heroes';h.innerHTML='<div class="hz" id="hz"></div>';document.body.appendChild(h);
 const t=document.createElement('div');t.id='htoast';document.body.appendChild(t);
 q('r-map').onclick=()=>show(false);q('r-her').onclick=()=>{if(['best','bestlock','magic','gmh','gmhlock','cal','chron','quest','questlock','shop'].includes(H.view))H.view='list';show(true);};q('r-qst').onclick=()=>showQuests();q('r-gmh').onclick=()=>showGMH();q('r-mag').onclick=()=>showMagic();q('r-shop').onclick=()=>showShop();q('r-cal').onclick=()=>showCal();q('r-chr').onclick=()=>showChron();q('r-best').onclick=()=>showBest();
 const THEMES=[['emp','Имперский',['#2b2118','#efe2c4','#8e2116','#a5782c']],['bret','Бретонский',['#141b30','#f2ead8','#9b1c2c','#c39a3a']],['elf','Эльфийский',['#10201f','#f4f7f2','#1d6b74','#7fb7b0']],['dwarf','Гномий',['#1f1913','#e6d9bd','#8a3b12','#b8743a']],['kislev','Кислевский',['#17202a','#f5f7f9','#a3202a','#8fa9c0']]];
 /* подписи и значки левой панели и заголовки разделов в каждом стиле */
 const TH_RAIL={bret:{'r-map':['🗺','Земли'],'r-her':['⚜','Рыцари'],'r-mag':['✨','Чары'],'r-shop':['⚖','Ярмарка'],'r-cal':['📅','Сезоны'],'r-chr':['📜','Летопись'],'r-best':['🐉','Чудища'],'r-qst':['🛡','Обеты'],'r-gmh':['🗝','Сенешаль'],'r-ui':['⚙','Настройки']},
  elf:{'r-map':['🧭','Атлас'],'r-her':['🏹','Странники'],'r-mag':['✦','Ветра'],'r-shop':['💠','Торг'],'r-cal':['🌙','Звёзды'],'r-chr':['📜','Анналы'],'r-best':['🦉','Твари'],'r-qst':['🌿','Пути'],'r-gmh':['👁','Хранитель'],'r-ui':['✧','Настройки']},
  dwarf:{'r-map':['⛰','Караки'],'r-her':['⚒','Родичи'],'r-mag':['ᚱ','Руны'],'r-shop':['⚖','Торжище'],'r-cal':['❄','Зимы'],'r-chr':['📜','Предки'],'r-best':['📕','Обиды'],'r-qst':['⚖','Клятвы'],'r-gmh':['🔥','Рунный жрец'],'r-ui':['⚙','Настройки']},
  kislev:{'r-map':['🗺','Земли'],'r-her':['🐻','Богатыри'],'r-mag':['❄','Ворожба'],'r-shop':['🛒','Базар'],'r-cal':['📅','Сезоны'],'r-chr':['📜','Былины'],'r-best':['🐺','Нечисть'],'r-qst':['🪓','Наказы'],'r-gmh':['🗝','Атаман'],'r-ui':['⚙','Настройки']}};
 const TH_H1={bret:{'Книга героев':'Книга рыцарских подвигов','Бестиарий':'Бестиарий чудищ','Книга магии':'Книга чар и молитв','Хроника Империи':'Летопись королевств','Задания':'Обеты и поручения','Календарь':'Сезоны года','Помощь ведущего':'Свиток сенешаля'},
  elf:{'Книга героев':'Свиток странников','Бестиарий':'Перечень тварей','Книга магии':'Свиток Ветров','Хроника Империи':'Анналы младших народов','Задания':'Пути и предначертания','Календарь':'Ход звёзд','Помощь ведущего':'Око хранителя'},
  dwarf:{'Книга героев':'Крон Дави · Книга родичей','Бестиарий':'Даммаз Крон · Книга Обид','Книга магии':'Руны и мольбы','Хроника Империи':'Летопись предков','Задания':'Клятвы и долги','Календарь':'Счёт зим','Помощь ведущего':'Свод рунного жреца'},
  kislev:{'Книга героев':'Книга богатырей','Бестиарий':'Нечисть и звери','Книга магии':'Ворожба и молитвы','Хроника Империи':'Былины и летописи','Задания':'Наказы атамана','Календарь':'Круг года','Помощь ведущего':'Слово атамана'}};
 const curTh=()=>{try{return localStorage.getItem('rv_th')||'emp';}catch(e){return 'emp';}};
 const thText=()=>{const k=curTh(),RM=TH_RAIL[k]||{},HM=TH_H1[k]||{};
  rail.querySelectorAll('button[id]').forEach(b=>{const sm=b.querySelector('small'),ic=b.firstChild;if(!sm||!ic||ic.nodeType!==3)return;if(!b.dataset.oi){b.dataset.oi=ic.nodeValue;b.dataset.ol=sm.textContent;}const v=RM[b.id];ic.nodeValue=v?v[0]:b.dataset.oi;sm.textContent=v?v[1]:b.dataset.ol;});
  document.querySelectorAll('#heroes h1').forEach(h=>{const n=h.firstChild;if(!n||n.nodeType!==3)return;const o=h.dataset.oh||n.nodeValue;if(!h.dataset.oh)h.dataset.oh=o;const key=o.trim(),v=HM[key];const nv=v?o.replace(key,v):o;if(n.nodeValue!==nv)n.nodeValue=nv;});};
 const setTh=k=>{if(k==='emp')delete document.documentElement.dataset.th;else document.documentElement.dataset.th=k;try{localStorage.setItem('rv_th',k);}catch(e){}thText();};
 setTh(curTh());{let pend=0;new MutationObserver(()=>{if(pend)return;pend=1;requestAnimationFrame(()=>{pend=0;if(curTh()!=='emp')thText();});}).observe(h,{childList:true,subtree:true});}
 const pop=document.createElement('div');pop.id='uipop';document.body.appendChild(pop);pop.addEventListener('click',e=>e.stopPropagation());
 const cur=()=>{try{return +localStorage.getItem('rv_ui')||1;}catch(e){return 1;}};
 const setZ=z=>{z=Math.round(Math.min(1.6,Math.max(.7,z))*20)/20;document.documentElement.style.setProperty('--z',z);try{localStorage.setItem('rv_ui',z);}catch(e){}draw();clearTimeout(setZ.t);setZ.t=setTimeout(()=>window.dispatchEvent(new Event('resize')),60);};
 const draw=()=>{const z=cur();pop.innerHTML='<div class="uh" style="margin-top:0">Масштаб интерфейса</div><div class="ur"><button id="ui-m">−</button><b>'+Math.round(z*100)+'%</b><button id="ui-p">＋</button><button id="ui-r" title="Сбросить" style="font-size:13px">100%</button></div><div class="ur"><input type="range" id="ui-s" min="70" max="160" step="5" value="'+Math.round(z*100)+'"></div><small>Карта масштабируется колесом мыши отдельно.</small><div class="uh">Стиль оформления</div><div class="ths">'+THEMES.map(x=>'<button class="th'+(curTh()===x[0]?' on':'')+'" data-th="'+x[0]+'"><i>'+x[2].map(c=>'<b style="background:'+c+'"></b>').join('')+'</i>'+x[1]+'</button>').join('')+'</div><small>Всё запоминается на этом устройстве.</small>';
  pop.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{setTh(b.dataset.th);draw();});
  q('ui-m').onclick=()=>setZ(cur()-.1);q('ui-p').onclick=()=>setZ(cur()+.1);q('ui-r').onclick=()=>setZ(1);q('ui-s').onchange=e=>setZ(e.target.value/100);};
 q('r-ui').onclick=e=>{e.stopPropagation();draw();pop.classList.toggle('on');};
 document.addEventListener('click',e=>{if(!pop.contains(e.target)&&e.target.id!=='r-ui')pop.classList.remove('on');});
 /* телефон: боковая панель карты — выезжающий снизу лист */
 const sb=document.createElement('button');sb.id='sidebtn';sb.textContent='☰ Слои · поиск · места';q('mapwrap').appendChild(sb);
 const sg=document.createElement('div');sg.id='sidegrip';sg.innerHTML='<span>▾ Свернуть</span>';const side=q('side');side.insertBefore(sg,side.firstChild);
 const mob=()=>matchMedia('(max-width:900px)').matches;
 sb.onclick=()=>document.body.classList.add('sideopen');sg.onclick=()=>document.body.classList.remove('sideopen');
 const det=q('detail');if(det)new MutationObserver(()=>{if(mob()&&det.innerHTML.trim())document.body.classList.add('sideopen');}).observe(det,{childList:true});
 q('map').addEventListener('touchstart',()=>{if(mob())document.body.classList.remove('sideopen');},{passive:true});}
function railOn(id){['r-map','r-her','r-mag','r-shop','r-cal','r-chr','r-best','r-qst','r-gmh'].forEach(k=>q(k)&&q(k).classList.toggle('on',k===id));}
async function show(on,which){
 document.body.classList.toggle('heroes',on);railOn(!on?'r-map':which==='shop'?'r-shop':which==='best'?'r-best':which==='magic'?'r-mag':which==='gmh'?'r-gmh':which==='cal'?'r-cal':which==='chron'?'r-chr':which==='quest'?'r-qst':'r-her');H.rulesOK=false;
 if(!on){setTimeout(()=>{try{map.invalidateSize();}catch(e){}},50);return;}
 q('hz').innerHTML='<div class="hbar"><h1>Книга героев</h1></div><p class="hst">Открываю книгу…</p>';
 try{await loadRules();H.rulesOK=true;}catch(e){q('hz').innerHTML='<div class="hbar"><h1>Книга героев</h1></div><div class="parch">Сначала войди паролем группы — правила и листы закрыты так же, как карты.</div>';return;}
 await cloudInit();H.view=which==='shop'?'shopwait':which==='best'?'bestwait':which==='magic'?'magicwait':which==='cal'?'calwait':which==='chron'?'chronwait':which==='quest'?'questwait':(H.view==='sheet'&&H.cur)||H.view==='gm'?H.view:'list';await refresh();if(H.view==='sheet')renderSheet();
 clearInterval(H.poll);H.poll=setInterval(()=>{if(document.body.classList.contains('heroes')&&H.mode==='cloud')remoteChanged();},8000);}
function bar(extra){
 const st=H.mode==='cloud'?('☁ Общая книга'+(H.role==='gm'?' · мастер':'')):H.mode==='join'?'🔑 Не подключено':'⚠ Только этот браузер';
 return '<div class="hbar"><h1>Книга героев</h1>'+(extra||'')+'<span class="sp"></span>'+(H.acct&&H.user?'<button class="btn g s" id="h-acc" title="Аккаунт: сменить пароль или выйти">👤 '+E(H.user)+'</button> ':'')+'<span class="hst" title="'+(H.mode==='cloud'?'Листы хранятся в общей базе: мастер видит изменения сразу':'Облако не подключено — листы хранятся в этом браузере')+'">'+st+'</span></div>';}

/* ---------- список ---------- */
function renderList(){
 H.view='list';const r=R();
 let h=bar('<button class="btn" id="h-new">✠ Новый герой</button>'+(H.mode==='cloud'&&!H.acct?' <button class="btn g s" id="h-claim">Забрать героя по коду</button>':'')+(H.acct&&isGM()?' <button class="btn g s" id="h-pl">👥 Игроки</button>':'')+(H.mode==='cloud'&&H.role==='gm'?' <button class="btn s" id="h-xp">✦ Выдать опыт</button>':'')+' <button class="btn g s" id="h-imp">Загрузить из файла</button>'+(H.mode!=='cloud'||isGM()?' <button class="btn g s" id="h-gm">🛡 Экран мастера</button>':'')+' <button class="btn g s" id="h-jr">📖 Журнал сессий</button>'+(isGM()||H.mode!=='cloud'?' <button class="btn g s" id="h-bak" title="Сохранить или загрузить данные этого устройства">💾 Копия</button>':''));
 const mine=H.list.filter(c=>H.mode!=='cloud'||c._owner===H.me),other=H.list.filter(c=>!mine.includes(c));
 const card=c=>{const k=r.cmap[c.careerId],l=k?k.levels[(c.level||1)-1]:null,race=raceName(c);
  return '<div class="parch card" data-id="'+c.id+'"><div class="seal">'+(c.level||1)+'</div><div class="nm">'+E(c.name||'Безымянный')+'</div><div class="mut">'+E(race)+(l?' · '+E(l.name):'')+'</div>'+
  '<div class="mut">'+(k?E(k.name)+' · '+stat(l.status):'')+'</div><div class="who">Опыт: '+((c.xp||{}).cur||0)+' · <span class="hp">❤ '+(c.wounds==null?maxWounds(c):c.wounds)+'/'+maxWounds(c)+'</span></div>'+(H.acct&&H.role==='gm'&&H.mode==='cloud'?'<label class="gmvis" title="Чей это герой: игрок сможет его вести и менять">Игрок: <select data-own="'+c.id+'">'+(c._owner?'':'<option value="" selected>— ничей —</option>')+(H.players||[]).map(p=>'<option value="'+p.id+'"'+(p.id===c._owner?' selected':'')+'>'+E(p.name)+(p.role==='gm'?' (я)':'')+'</option>').join('')+'</select></label>':'')+(isGM()&&H.mode==='cloud'&&c._owner===H.me?'<label class="gmvis" title="Спутник — НПС, который путешествует с группой: игроки видят его во вкладке «Группа»"><input type="checkbox" data-gmvis="'+c.id+'"'+(c.companion?' checked':'')+'> '+(c.companion?'👥 спутник группы — игроки видят':'🛡 мой персонаж — игроки не видят')+'</label>':'')+(!isGM()&&H.mode==='cloud'&&c._owner===H.me?'<label class="gmvis" title="Скрытый герой не показывается другим игрокам во вкладке «Группа». Мастер видит всегда."><input type="checkbox" data-hidep="'+c.id+'"'+(c.hideParty?' checked':'')+'> '+(c.hideParty?'🙈 скрыт от группы — видите только ты и мастер':'👁 группа видит этого героя')+'</label>':'')+(isGM()&&c.hideParty?'<div class="who">🙈 игрок скрыл героя от группы</div>':'')+'</div>';};
 const gmT=isGM(),NP=gmT?npcLoad():[];const pT=!gmT&&H.acct&&H.mode==='cloud';if(!gmT&&!pT)H.ltab='h';if(pT&&!['h','g'].includes(H.ltab))H.ltab='h';const tab=H.ltab||'h';
 if(pT)h+='<div class="htabs"><span class="htab'+(tab==='h'?' on':'')+'" data-ht="h">⚔ Мои герои <small>'+mine.length+'</small></span><span class="htab'+(tab==='g'?' on':'')+'" data-ht="g">👥 Группа <small>'+(H.party||[]).length+'</small></span></div>';
 if(gmT)h+='<div class="htabs"><span class="htab'+(tab==='h'?' on':'')+'" data-ht="h">⚔ Герои <small>'+(H.list.length+NP.filter(n=>n.tab==='h').length)+'</small></span>'+(H.acct?'<span class="htab'+(tab==='p'?' on':'')+'" data-ht="p">👥 По игрокам <small>'+(H.players||[]).filter(p=>p.role!=='gm').length+'</small></span>':'')+'<span class="htab'+(tab==='n'?' on':'')+'" data-ht="n">👹 Враги и НПС <small>'+NP.filter(n=>n.tab!=='h').length+'</small></span>'+(H.mode==='cloud'&&H.role==='gm'?'<span class="htab'+(tab==='t'?' on':'')+'" data-ht="t">🗑 Корзина <small>'+(H.trash||[]).length+'</small></span>':'')+'</div>';
 if(tab==='t'){const L=H.trash||[];const pn=c=>H.acct&&c._owner&&((H.players||[]).find(p=>p.id===c._owner)||{}).name;
  h+=L.length?'<p style="margin:0 0 12px;color:#b9a27a">Удалённые герои. Их не видит никто, кроме тебя, и изменить их нельзя. Можно вернуть владельцу или стереть навсегда.</p><div class="cards">'+L.map(c=>{const k=r.cmap[c.careerId],l=k?k.levels[(c.level||1)-1]:null;
   return '<div class="parch card frozen"><div class="seal">'+(c.level||1)+'</div><div class="nm">'+E(c.name||'Безымянный')+'</div><div class="mut">'+E(raceName(c))+(l?' · '+E(l.name):'')+'</div><div class="who">'+(pn(c)?'Игрок: '+E(pn(c))+' · ':'')+'Опыт: '+((c.xp||{}).cur||0)+'</div><div class="rowx" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn s" data-trs="'+c.id+'">↺ Вернуть</button><button class="btn g s" data-trd="'+c.id+'">✕ Стереть навсегда</button></div></div>';}).join('')+'</div>':'<div class="parch" style="max-width:640px"><h2>Корзина пуста</h2><p>Сюда попадают удалённые герои — твои и игроков. Отсюда их можно вернуть.</p></div>';}
 else if(tab==='g'){const L=H.party||[],LH=L.filter(x=>!(x.pub||{}).comp),LC=L.filter(x=>(x.pub||{}).comp);h+=L.length?'<p style="margin:0 0 12px;color:#b9a27a">Герои всей группы. Листы открывает только владелец и мастер.</p><div class="pcards">'+LH.map(partyCard).join('')+'</div>'+(LC.length?'<h3 style="color:#e2c27c;font-family:Kurale;margin:24px 0 10px">👥 Спутники</h3><div class="pcards">'+LC.map(partyCard).join('')+'</div>':''):'<div class="parch" style="max-width:640px"><p>В группе пока нет героев.</p></div>';}
 else if(tab==='p'){const P=(H.players||[]).slice().sort((a,b)=>(a.role==='gm')-(b.role==='gm')||a.name.localeCompare(b.name,'ru'));
  const grp=(title,sub,L)=>'<div class="pgrp"><h3>'+title+' <small>'+sub+'</small></h3>'+(L.length?'<div class="cards">'+L.map(card).join('')+'</div>':'<p class="mut" style="margin:4px 0 0">Героев пока нет.</p>')+'</div>';
  h+=P.map(p=>{const L=H.list.filter(c=>c._owner===p.id);return grp((p.role==='gm'?'🛡 ':'👤 ')+E(p.name),p.role==='gm'?'мастер · '+L.length:'героев: '+L.length,L);}).join('');
  const orf=H.list.filter(c=>!c._owner||!P.some(p=>p.id===c._owner));if(orf.length)h+=grp('❔ Ничьи','назначь владельца в «Игрок: …» · '+orf.length,orf);
  if(!P.length)h+='<div class="parch" style="max-width:640px"><p>Аккаунтов пока нет.</p></div>';}
 else if(tab==='n'){const L=NP.filter(n=>n.tab!=='h');h+=L.length?'<div class="ncards">'+L.map(npcCard).join('')+'</div>':'<div class="parch" style="max-width:640px"><h2>Пока никого</h2><p>Открой бестиарий (🐺 слева), выбери существо и нажми «➜ В Книгу героев → во вкладку «Враги и НПС»». Здесь они живут между сессиями: раны, состояния, заметки. Кнопка «⚔ В бой» ставит их на экран мастера.</p></div>';}
 else{
 if(!H.list.length)h+='<div class="parch" style="max-width:640px"><h2>Страницы пусты</h2><p>В этой книге пока нет ни одного героя. Нажми «Новый герой» — создание идёт по шагам из книги правил: народ, класс и карьера, характеристики, навыки и таланты, имущество и последние штрихи. За доверие к броскам кубов полагается опыт.</p><div class="orn">❦ ✠ ❦</div></div>';
 if(mine.length)h+=(other.length?'<h3 style="color:#e2c27c;font-family:Kurale">Мои герои</h3>':'')+'<div class="cards">'+mine.map(card).join('')+'</div>';
 if(other.length&&!pT)h+='<h3 style="color:#e2c27c;font-family:Kurale;margin-top:28px">'+(isGM()?'Герои игроков':'Спутники')+'</h3><div class="cards">'+other.map(card).join('')+'</div>';
 const al=NP.filter(n=>n.tab==='h');if(al.length)h+='<h3 style="color:#e2c27c;font-family:Kurale;margin-top:28px">Спутники и союзники</h3><div class="ncards">'+al.map(npcCard).join('')+'</div>';}
 if(H.acct&&H.mode==='cloud'&&H.role!=='gm'&&typeof GM!=='undefined'&&GM)h=h.replace('</div>','</div><div class="parch" style="max-width:640px;margin-bottom:14px;border-color:#a33"><b>⚠ Ты вошёл в аккаунт игрока «'+E(H.user||'')+'».</b> Карты открыты как мастеру, но распоряжаться героями (передавать игрокам, видеть скрытых) может только аккаунт мастера. Нажми «👤 '+E(H.user||'')+'» → 3 и введи пароль мастера.</div>');
 if(H.mode==='local'&&window.RV_CLOUD&&window.RV_CLOUD.url)h=h.replace('</div>','</div><div class="parch warnbox" style="max-width:640px;margin-bottom:14px;border-color:#a33"><b>⚠ Нет связи с общей книгой.</b> Сейчас герои сохраняются <b>только в этом браузере</b> — мастер их не видит. <button class="btn s" id="h-retry">Подключиться снова</button>'+(H.cloudErr?'<div class="mut" style="font-size:12px">Причина: '+E(H.cloudErr)+'</div>':'')+'</div>');
 if(H.loadErr)h=h.replace('</div>','</div><div class="parch" style="max-width:760px;margin-bottom:14px;border-color:#a33"><b>⚠ База не отдала список героев.</b> Список ниже может быть неполным или старым. Скинь мастеру/в чат этот текст:<div class="mut" style="font-family:monospace;font-size:12px;margin-top:6px;user-select:all">'+E(H.loadErr)+'</div></div>');
 q('hz').innerHTML=h;if(H.mode==='cloud'&&tab==='h')moveBox();
 if(q('h-retry'))q('h-retry').onclick=async()=>{q('h-retry').disabled=true;await cloudInit();await refresh();if(H.mode==='cloud')toast('Общая книга подключена');};
 q('hz').querySelectorAll('[data-ht]').forEach(t=>t.onclick=()=>{H.ltab=t.dataset.ht;renderList();});npcBind(q('hz'),renderList);
 q('hz').querySelectorAll('[data-own]').forEach(sl=>{sl.onclick=e=>e.stopPropagation();sl.parentNode.onclick=e=>e.stopPropagation();sl.onchange=async()=>{const c=H.list.find(x=>x.id===sl.dataset.own),p=(H.players||[]).find(x=>x.id===sl.value);if(!c||!p)return;const r=await H.sb.rpc('rv_assign',{cid:c.id,pid:p.id});if(r.data){c._owner=p.id;const g=p.role==='gm';c.companion=g?!!c.companion:false;c.gmOnly=g?!c.companion:false;try{await Cloud.save(c);}catch(e){}}toast(r.data?'«'+(c.name||'Герой')+'» теперь у '+p.name:'Не вышло: '+((r.error&&r.error.message)||'база не считает тебя мастером — 👤 → 3'));await refresh();};});
 if(q('h-pl'))q('h-pl').onclick=()=>playersDlg();
 q('hz').querySelectorAll('[data-trs]').forEach(b=>b.onclick=async()=>{const c=(H.trash||[]).find(x=>x.id===b.dataset.trs);try{await Cloud.restore(b.dataset.trs);toast('«'+((c&&c.name)||'Герой')+'» возвращён');}catch(e){toast('Не вышло: '+(e.message||e));}await refresh();});
 q('hz').querySelectorAll('[data-trd]').forEach(b=>b.onclick=async()=>{const c=(H.trash||[]).find(x=>x.id===b.dataset.trd);if(!c)return;const a=prompt('Стереть «'+(c.name||'Безымянный')+'» навсегда? Вернуть будет нельзя.\n\nНапиши его имя:');if(a===null)return;if(a.trim().toLowerCase()!==(c.name||'').trim().toLowerCase()){toast('Имя не совпало');return;}try{await Cloud.purge(c.id);toast('Стёрт навсегда');}catch(e){toast('Не вышло: '+(e.message||e));}await refresh();});
 if(q('h-xp'))q('h-xp').onclick=()=>{const L2=jLoad(),n=L2.reduce((a,x)=>Math.max(a,x.n),0)+1;const t={id:'s'+Date.now().toString(36),n,date:new Date().toISOString().slice(0,10),ig:'',title:'',text:'',xp:{},why:'',applied:false};L2.push(t);jSave(L2);jEdit(t.id);toast('Впиши опыт героям и нажми «Начислить опыт героям» внизу');};
 q('hz').querySelectorAll('[data-hidep]').forEach(i=>{i.onclick=e=>e.stopPropagation();i.parentNode.onclick=e=>e.stopPropagation();i.onchange=async()=>{const c=H.list.find(x=>x.id===i.dataset.hidep);if(!c)return;const was=c.hideParty;c.hideParty=i.checked;try{await Store().save(c);toast(c.hideParty?(c.name||'Герой')+' скрыт от группы':(c.name||'Герой')+' снова виден группе');}catch(e){c.hideParty=was;toast('Не сохранилось: '+(e.message||e));}renderList();};});
 q('hz').querySelectorAll('[data-gmvis]').forEach(i=>{i.onclick=e=>e.stopPropagation();i.parentNode.onclick=e=>e.stopPropagation();i.onchange=async()=>{const c=H.list.find(x=>x.id===i.dataset.gmvis);if(!c)return;const was=[c.companion,c.gmOnly];c.companion=i.checked;c.gmOnly=!i.checked;try{await Store().save(c);toast(c.companion?(c.name||'Персонаж')+' — спутник группы: игроки видят его в «Группе»':(c.name||'Персонаж')+' — только у мастера');}catch(e){c.companion=was[0];c.gmOnly=was[1];toast('Не сохранилось: '+(e.message||e));}renderList();};});
 q('hz').querySelectorAll('.card:not(.frozen)').forEach(el=>el.onclick=()=>{H.cur=H.list.find(c=>c.id===el.dataset.id);if(!H.cur)return;H.adv=false;renderSheet();});
 q('h-new').onclick=()=>startWizard();
 if(q('h-claim'))q('h-claim').onclick=claimDlg;
 q('h-imp').onclick=importFile;if(q('h-gm'))q('h-gm').onclick=()=>renderGM();q('h-jr').onclick=()=>renderJournal();if(q('h-bak'))q('h-bak').onclick=bakDlg;}
/* перенос героев, созданных до общей базы, из браузера в облако (локальная копия остаётся) */
async function moveBox(){const L=(await Local.list()).filter(c=>!c._moved);if(!L.length||q('h-move'))return;
 const d=document.createElement('div');d.className='parch';d.style.maxWidth='640px';d.style.marginBottom='16px';
 d.innerHTML='<h2>☁ Герои на этом устройстве</h2><p>До общей книги здесь были созданы: <b>'+L.map(c=>E(c.name||'Безымянный')).join(', ')+'</b>. Их пока нет в общей книге — мастер их не видит.</p><button class="btn" id="h-move">Перенести в общую книгу</button> <button class="btn g s" id="h-moveno">Не переносить</button>';
 const z=q('hz'),bar0=z.querySelector('.hbar');if(bar0)bar0.after(d);else z.prepend(d);
 q('h-moveno').onclick=async()=>{for(const c of L){c._moved='skip';await Local.save(c);}d.remove();};
 q('h-move').onclick=async()=>{q('h-move').disabled=true;let n=0;
  for(const c of L){try{const x=JSON.parse(JSON.stringify(c));delete x.id;delete x._owner;delete x._upd;delete x._moved;x._new=true;await Cloud.save(x);c._moved=x.id;await Local.save(c);n++;}catch(e){toast('Не удалось перенести «'+(c.name||'')+'»: '+(e.message||e));}}
  toast('Перенесено героев: '+n+'. Копии остались и на этом устройстве.');await refresh();};}
async function claimDlg(){const L=H.list.filter(c=>c._owner!==H.me);if(!L.length){toast('Все герои в книге уже твои');return;}
 const n=prompt('Какого героя забрать? Впиши номер:\n\n'+L.map((c,k)=>(k+1)+'. '+(c.name||'Безымянный')).join('\n'));if(!n)return;const c=L[+n-1];if(!c){toast('Нет такого номера');return;}
 const code=prompt('Код переноса героя «'+(c.name||'')+'» (его видит владелец или мастер в листе героя → «Код переноса»):');if(!code)return;
 const ok=await Cloud.claim(c.id,code.trim());if(ok){const o=ownCodes();o[c.id]=code.trim().toUpperCase();ownCodesSet(o);}toast(ok?'«'+(c.name||'Герой')+'» теперь твой на этом устройстве':'Код не подошёл');await refresh();}
function importFile(){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const c=JSON.parse(await i.files[0].text());if(!c.ch||!c.race)throw 0;c.id=uuid();if(H.mode==='cloud')c._new=true;delete c._owner;await Store().save(c);toast('Герой загружен');await refresh();}catch(e){toast('Это не файл героя');}};i.click();}

/* ---------- мастер создания ---------- */
const STEPS=['Народ','Карьера','Характеристики','Навыки и таланты','Созвездие','Имущество','Последние штрихи','Итог'];
function newChar(){return{id:uuid(),name:'',race:null,careerId:null,level:1,path:[],ch:Object.fromEntries(CK.map(k=>[k,{init:0,adv:0}])),fate:0,fortune:0,resil:0,resolve:0,motivation:'',
 xp:{cur:0,spent:0},skills:{},talents:{},amb:{s:'',l:''},party:{name:'',s:'',l:'',m:''},wounds:null,psych:'',corr:0,mut:'',sin:0,weapons:[],armour:[],trappings:[],money:{g:0,s:0,b:0},spells:[],notes:'',age:'',height:'',hair:'',eyes:'',created:Date.now()};}
function startWizard(){let dr=null;try{dr=JSON.parse(localStorage.getItem('rv_wizdraft')||'null');}catch(e){}
 if(dr&&dr.c&&confirm('Есть незаконченный герой'+(dr.c.name?' «'+dr.c.name+'»':'')+' (шаг '+((dr.step||0)+1)+').\n\nПродолжить его? «Отмена» — начать нового, черновик удалится.')){H.wiz=dr;H.view='wiz';renderWiz();return;}
 try{localStorage.removeItem('rv_wizdraft');}catch(e){}
 H.wiz={step:0,c:newChar(),bonus:{race:0,career:0,ch:0,star:0},raceRolled:null,careerRolls:[],chRolls:null,chMode:null,swapSel:null,startAdv:{},extra:{fate:0,resil:0},rsk:{},rtal:{},randT:[],csk:{},ctal:null,spec:{}};H.view='wiz';renderWiz();}
function renderWiz(){try{localStorage.setItem('rv_wizdraft',JSON.stringify(H.wiz));}catch(e){}
 const w=H.wiz,c=w.c,r=R();
 let h=bar('<button class="btn g s" id="w-cancel">← К списку</button>');
 h+='<div class="steps">'+STEPS.map((s,i)=>'<div class="'+(i===w.step?'on':i<w.step?'done':'')+'" data-s="'+i+'">'+(i+1)+'. '+s+'</div>').join('')+'</div>';
 h+='<div class="parch" id="wbody">'+[wRace,wCareer,wChars,wSkills,wStars,wGear,wDetails,wSummary][w.step]()+'</div>';
 h+='<div style="display:flex;justify-content:space-between;margin-top:16px"><button class="btn g" id="w-prev"'+(w.step?'':' disabled')+'>← Назад</button><span class="hst">Опыт за доверие к костям: <b style="color:#f0d79a">'+bonusXP()+'</b></span>'+(w.step<7?'<button class="btn" id="w-next">Далее →</button>':'<button class="btn" id="w-done">✠ Вписать в книгу</button>')+'</div>';
 q('hz').innerHTML=h;
 q('w-cancel').onclick=()=>{if(confirm('Бросить создание героя?'))renderList();};
 q('w-prev').onclick=()=>{w.step--;renderWiz();};
 if(q('w-next'))q('w-next').onclick=()=>{const m=canNext();if(m){toast(m);return;}w.step++;renderWiz();};
 if(q('w-done'))q('w-done').onclick=finishWiz;
 q('hz').querySelectorAll('.steps div').forEach(d=>d.onclick=()=>{const s=+d.dataset.s;if(s<w.step){w.step=s;renderWiz();}});
 [bindRace,bindCareer,bindChars,bindSkills,bindStars,bindGear,bindDetails,bindWMagic][w.step]();}
const bonusXP=()=>{const b=H.wiz.bonus;return b.race+b.career+b.ch+(b.star||0);};
function canNext(){const w=H.wiz,c=w.c,r=R();
 if(w.step===0&&!c.race)return 'Выбери народ';
 if(w.step===0&&r.races[c.race].clans&&!c.clan)return 'Выбери клан (или «без клана»)';
 if(w.step===1&&!c.careerId)return 'Выбери карьеру';
 if(w.step===2){if(!w.chMode)return 'Определи характеристики';const used=Object.values(w.startAdv).reduce((a,b)=>a+b,0);if(used!==5)return 'Распредели 5 шагов развития характеристик карьеры (сейчас '+used+')';
  if(w.extra.fate+w.extra.resil!==raceOf(c).extra)return 'Распредели дополнительные пункты между Судьбой и Упорством';}
 if(w.step===4&&!starOf(c))return 'Выбери созвездие: брось d100 или выбери вручную';
 if(w.step===3){const v=Object.values(w.rsk);if(v.filter(x=>x===5).length!==3||v.filter(x=>x===3).length!==3)return 'Отметь навыки народа: три по +5 и три по +3';
  const race=raceOf(c);for(let i=0;i<race.talents.length;i++)if(race.talents[i].includes('|')&&!w.rtal[i])return 'Выбери таланты народа, где есть «или»';
  if(w.randT.length<race.rand)return 'Брось случайные таланты ('+w.randT.length+' из '+race.rand+')';
  const cs=Object.values(w.csk).reduce((a,b)=>a+b,0);if(cs!==40)return 'Распредели 40 шагов между навыками карьеры (сейчас '+cs+')';
  if(!w.ctal)return 'Выбери один талант карьеры';
  if(w.swd&&!w.swd.lost)return 'Путь меча: выбери, какой навык карьеры отдаёшь';}
 return null;}

function wRace(){const w=H.wiz,r=R();
 let h='<h2>Народ</h2><p class="mut">Выбери, к какому народу принадлежит герой, — или доверься кубу: если примешь выпавшее, получишь 20 пунктов опыта.</p><div style="margin:14px 0">';
 for(const k in r.races)h+='<span class="opt'+(w.c.race===k?' on':'')+'" data-race="'+k+'"'+(r.races[k].gm?' title="По согласию мастера"':'')+'>'+E(r.races[k].name)+(r.races[k].gm?' <span class="mut" style="font-size:12px">· с согласия мастера</span>':'')+'</span>';
 h+='</div><p class="mut" style="font-size:13px">Таблица стола (d100): '+r.raceRoll.map(x=>String(x[0]).padStart(2,'0')+'–'+(x[1]===100?'00':String(x[1]).padStart(2,'0'))+' '+r.races[x[2]].name).join(' · ')+'</p><div class="rowx"><button class="btn" id="rr">🎲 Бросить d100</button>'+(w.raceRolled?'<span class="die roll">'+w.raceRolled.v+'</span><span>Выпало: <b>'+E(r.races[w.raceRolled.k].name)+'</b>'+(r.races[w.raceRolled.k].gm?' <span class="mut" style="color:var(--rub)">— только с согласия мастера</span>':'')+(w.c.race===w.raceRolled.k?' — принято, +20 опыта':'')+'</span>':'')+'</div>';
 if(w.c.race){const x=raceOf(w.c);h+='<h3><span>'+E(x.plural)+'</span></h3><div class="grid g4"><div><label>Судьба</label>'+x.fate+'</div><div><label>Упорство</label>'+x.resil+'</div><div><label>Доп. пункты</label>'+x.extra+'</div><div><label>Скорость</label>'+x.move+'</div></div>'+
  '<p><b>Навыки народа:</b> '+E(x.skills.join(', '))+'</p><p><b>Таланты:</b> '+E(x.talents.map(t=>t.replace('|',' или ')).join(', '))+(x.rand?', случайных талантов: '+x.rand:'')+'</p>'+(x.note?'<p class="mut" style="border-left:3px solid var(--gild);padding-left:10px">'+E(x.note)+'</p>':'');}
 if(w.c.race&&r.races[w.c.race].vars){const x=r.races[w.c.race],G=[...new Set(x.vars.map(v=>v.grp))];
  h+='<h3><span>Происхождение</span></h3><p class="mut">Откуда герой родом. Меняет навыки и таланты народа, характеристики остаются. '+E(r.originRule||'')+'</p>';
  G.forEach(g=>{h+='<div class="mut" style="margin:8px 0 4px;font-weight:600">'+E(g)+'</div><div class="clans">';x.vars.filter(v=>v.grp===g).forEach(k=>{h+='<div class="clan'+(w.c.clan===k.id?' on':'')+'" data-clan="'+k.id+'"><b>'+E(k.n)+'</b>'+(k.hb?' <span class="hbtag">своё правило</span>':'')+(k.gm?' <span class="hbtag gm">с разрешения мастера</span>':'')+'<div class="mut">'+E(k.d)+'</div><div><span class="cl">Навыки:</span> '+E(k.sk.join(', '))+'</div><div><span class="cl">Таланты:</span> '+E(k.ta.map(t=>t.replace(/\|/g,' или ')).join(', '))+(k.rand?'; случайных: '+k.rand:'')+'</div>'+(k.mech?'<div><span class="cl">Особенности:</span> '+E(k.mech)+'</div>':'')+'<div class="mut" style="font-size:11px">'+E(k.src)+'</div></div>';});h+='</div>';});}
 if(w.c.race&&r.races[w.c.race].clans){const x=r.races[w.c.race];
  h+='<h3><span>Клан</span></h3><p class="mut">Правило из «Архивов Империи I» (стр. 32). Если выбрать клан, навыки народа станут такими: '+E(x.clanBase.skills.join(', '))+' + 4 навыка клана; таланты: '+E(x.clanBase.talents.join(', '))+' + талант клана на выбор и 1 случайный (вместо 2).</p><div class="clans">';
  x.clans.forEach(k=>{h+='<div class="clan'+(w.c.clan===k.id?' on':'')+'" data-clan="'+k.id+'"><b>'+E(k.n)+'</b><div class="mut">'+E(k.d)+'</div><div><span class="cl">Навыки:</span> '+E(k.sk.join(', '))+'</div><div><span class="cl">Талант:</span> '+E(k.t.split('|').join(' или '))+'</div></div>';});
  h+='<div class="clan'+(w.c.clan==='none'?' on':'')+'" data-clan="none"><b>Без клана</b><div class="mut">Как в книге правил: обычные навыки и таланты полурослика, 2 случайных таланта.</div></div></div>';}
 return h;}
function bindRace(){const w=H.wiz,r=R();
 q('wbody').querySelectorAll('[data-clan]').forEach(e=>e.onclick=()=>{w.c.clan=e.dataset.clan;w.rsk={};w.rtal={};w.randT=[];renderWiz();});
 q('wbody').querySelectorAll('[data-race]').forEach(e=>e.onclick=()=>{w.c.race=e.dataset.race;w.c.clan=null;w.bonus.race=(w.raceRolled&&w.raceRolled.k===w.c.race)?20:0;resetAfterRace();renderWiz();});
 q('rr').onclick=()=>{if(w.raceRolled&&!confirm('Перебросить народ? Опыт за бросок даётся только за первый.'))return;const v=d100();const k=r.raceRoll.find(x=>v>=x[0]&&v<=x[1])[2];const first=!w.raceRolled;w.raceRolled={v,k};w.c.race=k;w.c.clan=null;w.bonus.race=first?20:0;resetAfterRace();renderWiz();};}
function resetAfterRace(){const w=H.wiz;w.c.careerId=null;w.swd=null;w.careerRolls=[];w.bonus.career=0;w.rsk={};w.rtal={};w.randT=[];w.csk={};w.ctal=null;w.chMode=null;w.chRolls=null;w.startAdv={};w.extra={fate:0,resil:0};w.bonus.ch=0;}

/* таблица карьер: народ или особый вариант происхождения (градорождённые эонир — по таблице высших эльфов) */
function careerRace(c){const x=R().races[c.race],v=x&&x.vars&&c.clan&&x.vars.find(k=>k.id===c.clan);return v&&v.croll||c.race;}
function careerOK(k,c){return !!(k.roll[careerRace(c)]||(k.allow||[]).includes(c.race));}
function careerAlts(k,c){return R().careers.filter(a=>a.altOf&&a.altOf[c.race]===k.name);}
function rollCareer(){const r=R(),race=careerRace(H.wiz.c);for(let i=0;i<50;i++){const v=d100();const k=r.careers.find(c=>c.roll[race]&&v>=c.roll[race][0]&&v<=c.roll[race][1]);if(k)return{v,id:k.id};}return null;}
function wCareer(){const w=H.wiz,c=w.c,r=R();
 let h='<h2>Класс и карьера</h2><p class="mut">Брось 1d100 по таблице своего народа. Примешь первый результат — +50 опыта. Не понравился — брось ещё дважды и выбери из трёх: +25 опыта. Или выбери сам, без награды.</p>';
 h+='<div class="rowx" style="margin:12px 0;flex-wrap:wrap"><button class="btn" id="cr1"'+(w.careerRolls.length?' disabled':'')+'>🎲 Бросить</button><button class="btn g" id="cr2"'+(w.careerRolls.length!==1?' disabled':'')+'>🎲🎲 Ещё два броска</button>';
 w.careerRolls.forEach((x,i)=>{const k=r.cmap[x.id];h+='<span class="die">'+x.v+'</span><span class="opt'+(c.careerId===x.id?' on':'')+'" data-cr="'+x.id+'">'+E(k.name)+' <span class="mut">('+E(k.cls)+')</span></span>';careerAlts(k,c).forEach(a=>{h+='<span class="mut" style="align-self:center">или</span><span class="opt'+(c.careerId===a.id?' on':'')+'" data-cr="'+a.id+'" title="По «'+E(a.src||'')+'»: вместо «'+E(k.name)+'» можно взять эту карьеру">'+E(a.name)+' <span class="mut">('+E(a.cls)+')</span></span>';});});
 h+='</div><details'+(w.careerRolls.length?'':' open')+'><summary class="mut" style="cursor:pointer">Выбрать самому (без опыта)</summary><div style="margin-top:8px">';
 const by={};r.careers.forEach(k=>{if(k.ogreOnly&&c.race!=='ogre')return;if(k.req||(k.gmOnly&&!isGM()))return;(by[k.cls]=by[k.cls]||[]).push(k);});
 for(const cl in by){h+='<div style="margin:6px 0"><b style="font-family:Kurale;color:var(--rub)">'+E(cl)+':</b> '+by[cl].map(k=>'<span class="opt'+(c.careerId===k.id?' on':'')+(careerOK(k,c)?'':' dis')+'" data-cf="'+k.id+'" title="'+(careerOK(k,c)?(k.src?'Из «'+k.src+'»':''):'Обычно недоступна этому народу — только с согласия мастера')+'">'+E(k.name)+'</span>').join('')+'</div>';}
 h+='</div></details>';
 const k=r.cmap[c.careerId];if(k)h+=careerBlock(k,1);
 return h;}
function careerBlock(k,cur){const r=R();
 let h='<h3><span>'+E(k.name)+' — '+E(k.cls)+'</span></h3><table class="ht ch"><tr><th></th>'+CK.map(x=>'<th>'+x+'</th>').join('')+'</tr><tr><td class="mut">Ступень</td>'+k.scheme.map(s=>'<td>'+(s?['','✠','⚒','☠','⛨','✦'][s]+s:'')+'</td>').join('')+'</tr></table>';
 k.levels.forEach((l,i)=>{h+='<div style="margin-top:10px'+(cur&&i+1===cur?';background:rgba(165,120,44,.15);padding:6px 8px':'')+'"><b style="font-family:Kurale">'+['✠','⚒','☠','⛨','✦'][i]+' '+E(l.name)+'</b> <span class="mut">— '+stat(l.status)+'</span><div class="mut"><b>Навыки:</b> '+E(l.skills.join(', '))+'</div><div class="mut"><b>Таланты:</b> '+E(l.talents.join(', '))+'</div><div class="mut"><b>Имущество:</b> '+E(l.trappings.join(', ')||'—')+'</div></div>';});
 return h;}
function bindCareer(){const w=H.wiz,c=w.c;
 const pick=(id,b)=>{c.careerId=+id;w.bonus.career=b;w.csk={};w.swd=null;w.ctal=null;w.startAdv={};renderWiz();};
 q('cr1').onclick=()=>{const x=rollCareer();w.careerRolls=[x];pick(x.id,50);};
 q('cr2').onclick=()=>{w.careerRolls.push(rollCareer(),rollCareer());c.careerId=null;w.bonus.career=0;renderWiz();};
 q('wbody').querySelectorAll('[data-cr]').forEach(e=>e.onclick=()=>{const i=w.careerRolls.findIndex(x=>x.id===+e.dataset.cr);pick(e.dataset.cr,w.careerRolls.length===1?50:25);});
 q('wbody').querySelectorAll('[data-cf]').forEach(e=>e.onclick=()=>pick(e.dataset.cf,0));}

function wChars(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c),k=r.cmap[c.careerId];
 let h='<h2>Характеристики</h2><p class="mut">Брось 2d10 на каждую из десяти характеристик и прибавь модификатор народа. Примешь как выпало — +50 опыта. Исправишь — +25: можно поменять местами одну пару значений и перебросить одну характеристику (остаётся лучшее из двух); награда та же, даже если исправлениями не воспользуешься. Перебросишь всё заново — без награды.</p>';
 h+='<div class="rowx" style="flex-wrap:wrap;margin:10px 0"><button class="btn" id="chr">🎲 Бросить 2d10 ×10</button>'+(w.chRolls?'<span class="opt'+(w.chMode==='accept'?' on':'')+'" data-m="accept">Принять как есть (+50)</span><span class="opt'+(w.chMode==='swap'?' on':'')+'" data-m="swap">Исправить (+25)</span>':'')+'</div>';
 if(w.chMode==='swap'||w.chMode==='reroll')h+='<p class="note">'+(w.swUsed?'✔ Обмен использован.':'<b>Обмен:</b> нажми на два значения подряд — они поменяются местами (один раз).')+'<br>'+(w.rrUsed!=null?'✔ Переброс использован: '+CK[w.rrUsed]+' — было '+w.rrOld+', выпало '+w.rrNew+', оставлено '+Math.max(w.rrOld,w.rrNew)+'.':'<b>Переброс:</b> нажми 🎲 под характеристикой — бросок 2d10, остаётся лучшее из двух (один раз).')+'</p>';
 h+='<table class="ht ch"><tr><th>Характеристика</th>'+CK.map(x=>'<th>'+x+'</th>').join('')+'</tr>';
 h+='<tr><td class="mut">Народ</td>'+race.ch.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 const vals=w.chMode==='points'?(w.pts||Array(10).fill(10)):w.chRolls;
 if(vals){h+='<tr><td class="mut">'+(w.chMode==='points'?'Очки':'Бросок 2d10')+'</td>'+vals.map((v,i)=>w.chMode==='points'?'<td><input type="number" min="4" max="18" value="'+v+'" data-pt="'+i+'" style="width:44px"></td>':'<td><span class="opt'+(w.swapSel===i?' on':'')+'" data-sw="'+i+'" style="padding:2px 7px">'+v+'</span></td>').join('')+'</tr>';
  if((w.chMode==='swap'||w.chMode==='reroll')&&w.rrUsed==null)h+='<tr><td class="mut">Переброс</td>'+vals.map((v,i)=>'<td><button class="plus" data-rr="'+i+'" title="Перебросить '+CK[i]+' (2d10, лучшее из двух)">🎲</button></td>').join('')+'</tr>';
  h+='<tr><td class="mut">Начальное</td>'+CK.map((x,i)=>'<td class="chv">'+(race.ch[i]+vals[i])+'</td>').join('')+'</tr>';
  if(w.chMode==='points')h+='<tr><td colspan="11" class="mut">Распределено: '+vals.reduce((a,b)=>a+b,0)+' из 100</td></tr>';}
 h+='</table>';
 if(k){const cc=k.scheme.map((s,i)=>s===1?i:-1).filter(i=>i>=0);
  h+='<h3><span>5 шагов развития карьеры</span></h3><p class="mut">Распредели 5 бесплатных шагов развития между характеристиками первой ступени карьеры «'+E(k.levels[0].name)+'».</p><div class="rowx" style="flex-wrap:wrap;gap:22px">'+
  cc.map(i=>'<div><b>'+CK[i]+'</b> <button class="plus" data-sa="'+i+'" data-d="-1">−</button> '+(w.startAdv[i]||0)+' <button class="plus" data-sa="'+i+'" data-d="1">+</button></div>').join('')+'</div>';}
 const ex=race.extra;h+='<h3><span>Судьба и упорство</span></h3><p class="mut">Базовые значения народа и '+ex+' дополнительных пункта — раздели между Судьбой и Упорством.</p><div class="grid g3"><div><label>Судьба</label><span class="chv">'+(race.fate+w.extra.fate)+'</span> <button class="plus" data-ex="fate" data-d="-1">−</button><button class="plus" data-ex="fate" data-d="1">+</button></div><div><label>Упорство</label><span class="chv">'+(race.resil+w.extra.resil)+'</span> <button class="plus" data-ex="resil" data-d="-1">−</button><button class="plus" data-ex="resil" data-d="1">+</button></div><div><label>Мотивация</label><input id="w-mot" value="'+E(c.motivation)+'" placeholder="слово или фраза — суть героя"></div></div>';
 return h;}
function bindChars(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c);
 q('chr').onclick=()=>{if(w.chRolls&&!confirm('Перебросить? Награду за бросок тогда не получишь.'))return;const again=!!w.chRolls;w.chRolls=CK.map(()=>roll(2,10));w.chMode=again?'reroll':null;w.swUsed=false;w.rrUsed=null;w.swapSel=null;w.bonus.ch=0;w.rerolled=again||w.rerolled;applyCh();renderWiz();};
 q('wbody').querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{const m=e.dataset.m;if(w.rerolled&&m!=='points'){w.chMode='reroll';w.bonus.ch=0;toast('После переброса награды нет');applyCh();renderWiz();return;}if(m==='accept'&&(w.swUsed||w.rrUsed!=null)){toast('Ты уже исправлял значения — «Принять как есть» недоступно');return;}w.chMode=m;w.bonus.ch=m==='accept'?50:m==='swap'?25:0;if(m==='points')w.pts=w.pts||Array(10).fill(10);applyCh();renderWiz();});
 q('wbody').querySelectorAll('[data-sw]').forEach(e=>e.onclick=()=>{if(w.chMode!=='swap'&&w.chMode!=='reroll'){w.chMode=w.rerolled?'reroll':'swap';w.bonus.ch=w.rerolled?0:25;}if(w.swUsed){toast('Обмен уже использован');return;}const i=+e.dataset.sw;if(w.swapSel==null){w.swapSel=i;}else if(w.swapSel===i){w.swapSel=null;}else{const a=w.chRolls[w.swapSel];w.chRolls[w.swapSel]=w.chRolls[i];w.chRolls[i]=a;w.swapSel=null;w.swUsed=true;}applyCh();renderWiz();});
 q('wbody').querySelectorAll('[data-rr]').forEach(e=>e.onclick=()=>{if(w.rrUsed!=null)return;const i=+e.dataset.rr,n=roll(2,10);w.rrUsed=i;w.rrOld=w.chRolls[i];w.rrNew=n;w.chRolls[i]=Math.max(w.rrOld,n);applyCh();renderWiz();});
 q('wbody').querySelectorAll('[data-pt]').forEach(e=>e.onchange=()=>{w.pts[+e.dataset.pt]=Math.max(4,Math.min(18,+e.value||4));applyCh();renderWiz();});
 q('wbody').querySelectorAll('[data-sa]').forEach(e=>e.onclick=()=>{const i=+e.dataset.sa,d=+e.dataset.d;const used=Object.values(w.startAdv).reduce((a,b)=>a+b,0);const v=(w.startAdv[i]||0)+d;if(v<0||(d>0&&used>=5))return;w.startAdv[i]=v;applyCh();renderWiz();});
 q('wbody').querySelectorAll('[data-ex]').forEach(e=>e.onclick=()=>{const k=e.dataset.ex,d=+e.dataset.d;const sum=w.extra.fate+w.extra.resil;if(w.extra[k]+d<0||(d>0&&sum>=race.extra))return;w.extra[k]+=d;renderWiz();});
 const m=q('w-mot');if(m)m.oninput=()=>c.motivation=m.value;}
function applyCh(){const w=H.wiz,c=w.c,race=raceOf(c);const vals=w.chMode==='points'?w.pts:w.chRolls;if(!vals)return;
 if(w.chMode==='points'&&vals.reduce((a,b)=>a+b,0)!==100){}
 CK.forEach((k,i)=>{c.ch[k]={init:race.ch[i]+vals[i],adv:w.startAdv[i]||0};});}

function specInput(key,label){const w=H.wiz;return '<input class="spec" data-spec="'+E(key)+'" value="'+E(w.spec[key]||'')+'" placeholder="'+E(label)+'" style="width:150px;display:inline-block;margin-left:6px">';}
function needsSpec(s){return /\((люб|.*\sили\s)/.test(s);}
function wSkills(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c),k=r.cmap[c.careerId];
 let h='<h2>Навыки и таланты</h2><h3><span>Наследие народа</span></h3><p class="mut">Отметь три навыка народа, в которых герой получит по 5 шагов развития, и три — по 3. Нажимай на навык: +5 → +3 → снять.</p><div>';
 race.skills.forEach(s=>{const v=w.rsk[s]||0;h+='<span class="opt'+(v===5?' b5':v===3?' b3':'')+'" data-rs="'+E(s)+'">'+E(s)+(v?' +'+v:'')+'</span>'+(v&&needsSpec(s)?specInput('r:'+s,'уточни'):'');});
 h+='</div><p class="mut" style="margin-top:12px"><b>Таланты народа:</b></p><div>';
 race.talents.forEach((t,i)=>{if(t.includes('|'))h+='<div>'+t.split('|').map(o=>'<span class="opt'+(w.rtal[i]===o?' on':'')+'" data-rt="'+i+'" data-v="'+E(o)+'">'+E(o)+'</span>').join(' или ')+'</div>';else h+='<span class="opt on">'+E(t)+'</span>';});
 if(race.rand){h+='<div class="rowx" style="margin-top:8px;flex-wrap:wrap"><button class="btn s" id="rtl"'+(w.randT.length>=race.rand?' disabled':'')+'>🎲 Случайный талант ('+w.randT.length+'/'+race.rand+')</button>'+w.randT.map(x=>'<span class="die" style="font-size:15px;height:34px">'+x.v+'</span><span class="opt on">'+E(x.t)+'</span>'+(needsSpec(x.t)?specInput('t:'+x.t,'уточни'):'')).join('')+'</div>';}
 h+='</div>';
 if(k){const l=k.levels[0],used=Object.values(w.csk).reduce((a,b)=>a+b,0);
  h+='<h3><span>Карьера: '+E(l.name)+'</span></h3><p class="mut">Распредели 40 шагов развития между навыками карьеры — не больше 10 на навык. По 5 в каждый из восьми — и одно из условий завершения ступени уже выполнено. Осталось: <b>'+(40-used)+'</b></p><table class="ht"><tr><th>Навык</th><th class="n">Хар.</th><th class="n">Шаги</th><th></th></tr>';
  if(isElfR(c)){const tr=swdTrad(c);h+='<div class="note" style="margin:8px 0"><label style="display:inline-flex;gap:6px;align-items:center;text-transform:none;letter-spacing:0;font-size:15px;color:inherit"><input type="checkbox" id="w-swd" style="width:auto"'+(w.swd?' checked':'')+'> ⚔ <b>Путь меча</b> <span class="mut">(домашнее правило · с разрешения мастера)</span></label>'+(w.swd?'<div class="rowx" style="gap:8px;margin-top:6px;flex-wrap:wrap">Отдаю навык карьеры: <select id="w-swl" style="width:auto"><option value="">— выбери —</option>'+l.skills.map(x=>'<option'+(w.swd.lost===x?' selected':'')+'>'+E(x)+'</option>').join('')+'</select><span class="mut">'+E(SWD_T[tr])+' — клинок выдадут настроенным</span></div>':'')+'<div class="mut" style="font-size:13px;margin-top:4px">Эльф учится танцу меча: один навык карьеры заменяется навыком «Путь меча» (Инт), техники — 100 опыта × число известных, только со своим клинком. Начнёт работать, когда мастер подтвердит в листе.</div></div>';}
  l.skills.map(x=>w.swd&&w.swd.lost===x?SWD:x).forEach(s=>{const v=w.csk[s]||0;h+='<tr><td>'+E(s)+(needsSpec(s)?specInput('c:'+s,'какой именно'):'')+'</td><td class="n">'+skillChar(s)+'</td><td class="n"><b>'+v+'</b></td><td><button class="plus" data-cs="'+E(s)+'" data-d="-1">−</button> <button class="plus" data-cs="'+E(s)+'" data-d="1">+</button> <button class="btn g s" data-cs5="'+E(s)+'">5</button></td></tr>';});
  h+='</table><p class="mut" style="margin-top:12px"><b>Один талант карьеры</b> (первый шаг развития):</p><div>'+l.talents.map(t=>'<span class="opt'+(w.ctal===t?' on':'')+'" data-ct="'+E(t)+'" title="'+E((talInfo(t)||{}).desc||'')+'">'+E(t)+'</span>').join('')+(w.ctal&&needsSpec(w.ctal)?specInput('ct:'+w.ctal,'уточни'):'')+'</div>';}
 return h;}
function bindSkills(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c);
 q('wbody').querySelectorAll('[data-rs]').forEach(e=>e.onclick=()=>{const s=e.dataset.rs,v=w.rsk[s]||0;const n5=Object.values(w.rsk).filter(x=>x===5).length,n3=Object.values(w.rsk).filter(x=>x===3).length;
  let nv=v===0?(n5<3?5:n3<3?3:0):v===5?(n3<3?3:0):0;if(nv)w.rsk[s]=nv;else delete w.rsk[s];renderWiz();});
 q('wbody').querySelectorAll('[data-rt]').forEach(e=>e.onclick=()=>{w.rtal[+e.dataset.rt]=e.dataset.v;renderWiz();});
 if(q('rtl'))q('rtl').onclick=()=>{let t,v,guard=0;do{v=d100();t=r.randomTalents.find(x=>v>=x[0]&&v<=x[1])[2];guard++;}while(guard<30&&(w.randT.some(x=>x.t===t)||race.talents.some(x=>x.split('|').includes(t))));w.randT.push({v,t});renderWiz();};
 if(q('w-swd'))q('w-swd').onchange=e=>{if(e.target.checked)w.swd={lost:''};else{w.swd=null;delete w.csk[SWD];}renderWiz();};
 if(q('w-swl'))q('w-swl').onchange=e=>{w.swd.lost=e.target.value;if(w.swd.lost)delete w.csk[w.swd.lost];renderWiz();};
 q('wbody').querySelectorAll('[data-cs]').forEach(e=>e.onclick=()=>{const s=e.dataset.cs,d=+e.dataset.d;const used=Object.values(w.csk).reduce((a,b)=>a+b,0);const v=(w.csk[s]||0)+d;if(v<0||v>10||(d>0&&used>=40))return;w.csk[s]=v;renderWiz();});
 q('wbody').querySelectorAll('[data-cs5]').forEach(e=>e.onclick=()=>{const s=e.dataset.cs5;const used=Object.values(w.csk).reduce((a,b)=>a+b,0)-(w.csk[s]||0);w.csk[s]=Math.min(5,40-used);renderWiz();});
 q('wbody').querySelectorAll('[data-ct]').forEach(e=>e.onclick=()=>{w.ctal=e.dataset.ct;renderWiz();});
 q('wbody').querySelectorAll('.spec').forEach(e=>e.oninput=()=>w.spec[e.dataset.spec]=e.value);}
function specName(s,key){const sp=(H.wiz.spec[key]||'').trim();if(!sp||!needsSpec(s))return s;return base(s)+' ('+sp+')';}

function wGear(){const w=H.wiz,c=w.c,r=R(),k=r.cmap[c.careerId];if(!w.gear){w.gear=[...r.classTrappings[k.cls].map(x=>({name:x,enc:''})),...k.levels[0].trappings.map(x=>({name:x,enc:''}))];}
 const st=k.levels[0].status;
 let h='<h2>Имущество</h2><p class="mut">Герой получает вещи своего класса («'+E(k.cls)+'») и первой ступени карьеры. Лишнее можно вычеркнуть, своё — дописать; оружие и доспехи перенеси в лист после создания.</p><div id="glist">';
 w.gear.forEach((g,i)=>h+='<div class="rowx"><input data-g="'+i+'" value="'+E(g.name)+'"><button class="rm" data-gd="'+i+'">✕</button></div>');
 h+='</div><button class="btn g s" id="gadd" style="margin-top:6px">+ Добавить</button>';
 h+='<h3><span>Кошель</span></h3><p class="mut">Статус: <b>'+stat(st)+'</b>. '+({b:'2d10 медных пенни',s:'1d10 серебряных шиллингов',g:'1 золотая крона'}[st[0]])+' за каждый уровень положения.</p><div class="rowx"><button class="btn" id="money">🎲 Отсчитать монеты</button><span class="mut">'+(w.moneyRolled?('Получено: '+c.money.g+' зк, '+c.money.s+' с, '+c.money.b+' п'):'')+'</span></div>';
 return h;}
function bindGear(){const w=H.wiz,c=w.c,k=R().cmap[c.careerId];
 q('wbody').querySelectorAll('[data-g]').forEach(e=>e.oninput=()=>w.gear[+e.dataset.g].name=e.value);
 q('wbody').querySelectorAll('[data-gd]').forEach(e=>e.onclick=()=>{w.gear.splice(+e.dataset.gd,1);renderWiz();});
 q('gadd').onclick=()=>{w.gear.push({name:'',enc:''});renderWiz();};
 q('money').onclick=()=>{const st=k.levels[0].status,n=+st.slice(1);c.money={g:0,s:0,b:0};if(st[0]==='b')c.money.b=roll(2*Math.max(n,0),10);else if(st[0]==='s')c.money.s=roll(Math.max(n,0),10);else c.money.g=n;w.moneyRolled=true;renderWiz();};}

function wDetails(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c);
 const f=(id,l,v,ph)=>'<div><label>'+l+'</label><input id="'+id+'" value="'+E(v)+'" placeholder="'+E(ph||'')+'"></div>';
 let h='<h2>Последние штрихи</h2><div class="grid g2">'+f('d-name','Имя',c.name,'как его зовут в трактирах')+'<div><label>Народ · карьера</label><input readonly value="'+E(race.name+' · '+R().cmap[c.careerId].levels[0].name)+'"></div></div>';
 h+='<h3><span>Облик</span></h3><div class="grid g4">'+f('d-age','Возраст',c.age)+f('d-height','Рост',c.height)+f('d-hair','Волосы',c.hair)+f('d-eyes','Глаза',c.eyes)+'</div><div class="rowx" style="margin-top:10px"><button class="btn s" id="d-roll">🎲 Бросить облик по таблицам</button></div>';
 h+='<h3><span>Амбиции</span></h3><div class="grid g2">'+f('d-as','Краткосрочная',c.amb.s,'достижима за несколько встреч')+f('d-al','Долгосрочная',c.amb.l,'цель всей жизни')+'</div>';
 if(c.race==='human'||isGM())h+=markWizHtml(c);
 h+='<h3><span>Команда</span></h3><div class="grid g2">'+f('d-pn','Название команды',c.party.name)+f('d-pm','Члены команды',c.party.m)+f('d-ps','Краткосрочная амбиция команды',c.party.s)+f('d-pl','Долгосрочная амбиция команды',c.party.l)+'</div>';
 return h;}
function bindDetails(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c);
 const m={'d-name':v=>c.name=v,'d-age':v=>c.age=v,'d-height':v=>c.height=v,'d-hair':v=>c.hair=v,'d-eyes':v=>c.eyes=v,'d-as':v=>c.amb.s=v,'d-al':v=>c.amb.l=v,'d-pn':v=>c.party.name=v,'d-pm':v=>c.party.m=v,'d-ps':v=>c.party.s=v,'d-pl':v=>c.party.l=v};
 for(const id in m)q(id).oninput=e=>m[id](e.target.value);
 markWizBind(c);q('d-roll').onclick=()=>{const ri=['human','dwarf','halfling','helf','welf','ogre'].indexOf(c.race);const tab=(T)=>{const v=roll(2,10);return T.find(x=>v>=x[0]&&v<=x[1])[2][ri];};
  c.age=String(race.age[0]+roll(race.age[1],10));let inch=race.height[0]+roll(race.height[1],10);c.height=Math.floor(inch/12)+'′'+(inch%12)+'″ ('+Math.round(inch*2.54)+' см)';
  c.hair=tab(r.hair);c.eyes=tab(r.eyes)+(c.race==='helf'||c.race==='welf'?(Math.random()<.5?' с отливом '+lc(tab(r.eyes)):''):'');renderWiz();};}

function wSummary(){const w=H.wiz,c=w.c;buildFinal();const r=R(),k=r.cmap[c.careerId];
 let h='<h2>'+E(c.name||'Безымянный')+'</h2><p class="mut">'+E(r.races[c.race].name)+' · '+E(k.levels[0].name)+' ('+E(k.name)+', '+stat(k.levels[0].status)+')</p>';
 h+='<div class="note">Опыт за доверие к костям: народ <b>'+w.bonus.race+'</b>, карьера <b>'+w.bonus.career+'</b>, характеристики <b>'+w.bonus.ch+'</b>, созвездие <b>'+(w.bonus.star||0)+'</b> — всего <b>'+bonusXP()+'</b>. Его можно сразу потратить в листе героя (режим «Развитие»).</div>';
 h+='<table class="ht ch"><tr><th></th>'+CK.map(x=>'<th>'+x+'</th>').join('')+'</tr><tr><td>Текущее</td>'+CK.map((x,i)=>'<td class="chv">'+chVal(c,i)+'</td>').join('')+'</tr></table>';
 h+='<p><b>Навыки:</b> '+E(Object.entries(c.skills).map(([s,v])=>s+' +'+v).join(', '))+'</p><p><b>Таланты:</b> '+E(Object.keys(c.talents).join(', '))+'</p><p><b>Здоровье:</b> '+maxWounds(c)+' · <b>Скорость:</b> '+moveV(c)+' · <b>Судьба/Удача:</b> '+c.fate+'/'+c.fortune+' · <b>Упорство/Решимость:</b> '+c.resil+'/'+c.resolve+'</p>';
 h+=wMagic();
 return h;}
function buildFinal(){const w=H.wiz,c=w.c,r=R(),race=raceOf(c),k=r.cmap[c.careerId];
 applyCh();c.skills={};const add=(s,v)=>{c.skills[s]=(c.skills[s]||0)+v;};
 for(const s in w.rsk)add(specName(s,'r:'+s),w.rsk[s]);
 for(const s in w.csk)if(w.csk[s])add(specName(s,'c:'+s),w.csk[s]);
 k.levels[0].skills.forEach(s=>{if(w.swd&&s===w.swd.lost)return;const n=specName(s,'c:'+s);if(!(n in c.skills))c.skills[n]=0;});
 if(w.swd&&w.swd.lost){c.swd={trad:swdTrad(c),lost:specName(w.swd.lost,'c:'+w.swd.lost),ok:false,tuned:true};if(!(SWD in c.skills))c.skills[SWD]=0;}else delete c.swd;
 c.talents={};const addT=t=>{c.talents[t]=(c.talents[t]||0)+1;};
 race.talents.forEach((t,i)=>addT(t.includes('|')?w.rtal[i]:t));
 w.randT.forEach(x=>addT(specName(x.t,'t:'+x.t)));
 if(w.ctal)addT(specName(w.ctal,'ct:'+w.ctal));
 c.fate=race.fate+w.extra.fate;c.fortune=c.fate+talLvl(c,'Фортуна');c.resil=race.resil+w.extra.resil;c.resolve=c.resil+talLvl(c,'Твёрдость духа');
 c.level=1;c.path=[{id:k.id,level:1}];c.xp={cur:bonusXP(),spent:0};c.wounds=null;
 c.trappings=(w.gear||[]).filter(g=>g.name.trim()).map(g=>({name:g.name.trim(),enc:''}));
 c.weapons=[];c.armour=[];
 const has=n=>c.trappings.find(t=>lc(t.name).includes(n));
 r.weapons.forEach(wp=>{if(has(lc(wp.name))&&!c.weapons.find(x=>x.name===wp.name))c.weapons.push({name:wp.name,group:wp.group,enc:wp.enc,reach:wp.reach,dmg:wp.dmg,q:wp.q});});
 if(!c.weapons.length||!c.weapons.find(x=>x.name==='Кинжал')){}
 r.armour.forEach(a=>{if(has(lc(a.name)))c.armour.push({name:a.name,loc:a.loc,enc:a.enc,ap:a.ap,q:a.q});});
 {const used=new Set([...c.weapons,...c.armour].map(x=>lc(x.name)));c.trappings=c.trappings.filter(t=>!used.has(lc(t.name.trim())));}
 wMagicApply(c);
 if(c.swd){const wp=r.weapons.find(x=>x.name===SWD_B[c.swd.trad]);if(wp&&!c.weapons.find(x=>x.name===wp.name))c.weapons.push({name:wp.name,group:wp.group,enc:wp.enc,reach:wp.reach,dmg:wp.dmg,q:wp.q});const rit=mgAll().find(x=>x.sch==='Техники танца меча'&&/Ритуал очищения/.test(x.n));if(rit){c.spells=c.spells||[];if(!c.spells.find(z=>z.sid===rit.id))c.spells.push(mgToRow(rit));}}}
async function finishWiz(){const c=H.wiz.c;buildFinal();if(!c.name.trim()){toast('Дай герою имя на шаге «Последние штрихи»');return;}
 if(c.mark&&c.mark.g){if(!confirm('У героя '+R().marks[c.mark.g].ico+' '+R().marks[c.mark.g].n+' ('+R().marks[c.mark.g].god+').\n\nМетка обговорена с мастером?'))return;markApply(c);}
 starApply(c);
 if(window.RV_CLOUD&&window.RV_CLOUD.url&&H.mode!=='cloud'){await cloudInit();
  if(H.mode==='join'&&H.acct){toast('Сначала войди в аккаунт — черновик героя сохранён');renderLogin();return;}
  if(H.mode==='join'){const pw=prompt('Чтобы герой попал в общую книгу, введи пароль группы:');if(pw&&await joinCloud(pw.trim()).catch(()=>false)){}else{toast('Без пароля герой не сохранён — черновик остался, попробуй ещё раз');return;}}
  if(H.mode!=='cloud'&&!confirm('Нет связи с общей книгой.\n\nСохранить героя только в этом браузере? Мастер его пока не увидит; когда связь появится, сайт предложит перенести его в общую книгу.'))return;}
 if(H.mode==='cloud')c._new=true;
 try{const s=await Store().save(c);if(H.mode==='cloud'){try{const k=await Cloud.code(s.id);if(k){const o=ownCodes();o[s.id]=k;ownCodesSet(o);}}catch(e){}}try{localStorage.removeItem('rv_wizdraft');}catch(e){}H.cur=s;if(c.star&&c.star.bd!=null&&c.star.toCal!==false){try{await calAddBd(s);}catch(e){}}if(c.star)delete c.star.toCal;await refresh();H.cur=H.list.find(x=>x.id===s.id)||s;H.adv=false;renderSheet();toast('Герой вписан в книгу');}catch(e){toast('Не удалось сохранить: '+(e.message||e));}}

/* ---------- лист героя ---------- */
function save(){const c=H.cur;if(!c||!canEdit(c))return;vitTouch(c);clearTimeout(H.saveT);q('hsave')&&(q('hsave').textContent='сохраняю…');
 H.saveT=setTimeout(async()=>{try{await Store().save(c);q('hsave')&&(q('hsave').textContent='сохранено ✓');}catch(e){if(e.conflict){heroReplace(e.fresh);if(H.cur&&H.cur.id===e.fresh.id){H.cur=e.fresh;renderSheet();}toast('Лист только что изменили на другом устройстве (например, мастер выдал опыт). Показываю свежую версию — повтори своё последнее изменение.');}else{q('hsave')&&(q('hsave').textContent='ошибка сохранения');toast('Не сохранилось: '+(e.message||e));}}},700);}
function heroReplace(f){const i=(H.list||[]).findIndex(x=>x.id===f.id);if(i>=0)H.list[i]=f;vitBase(f);}
/* опыт: начисляем на свежую версию героя, при столкновении — повторяем */
async function xpApply(c,v,entry){if(H.mode!=='cloud'){c.xp=c.xp||{cur:0,spent:0};c.xp.cur=Math.max(0,(c.xp.cur||0)+v);(c.log=c.log||[]).push(Object.assign({t:Date.now(),x:v,g:1},entry));await Store().save(c);return c;}
 let cur=c;for(let k=0;k<4;k++){const f=await Cloud.get(cur.id)||cur;f.xp=f.xp||{cur:0,spent:0};f.xp.cur=Math.max(0,(f.xp.cur||0)+v);(f.log=f.log||[]).push(Object.assign({t:Date.now(),x:v,g:1},entry));
  try{await Cloud.save(f);heroReplace(f);if(H.cur&&H.cur.id===f.id)H.cur=f;return f;}catch(e){if(!e.conflict)throw e;cur=e.fresh;}}throw new Error('не удалось — лист постоянно меняется, попробуй ещё раз');}
function spend(cost,what,u){const c=H.cur;if((c.xp.cur||0)<cost){toast('Не хватает опыта: нужно '+cost);return false;}c.xp.cur-=cost;c.xp.spent=(c.xp.spent||0)+cost;(c.log=c.log||[]).push({t:Date.now(),x:-cost,w:what,u:u||null});return true;}
/* отмена трат опыта: у каждой цели отменяется только последнее вложение, чтобы вернулась верная цена */
function undoKey(u){return u?u.k+':'+(u.i!=null?u.i:u.s||u.t||''):'';}
function undoable(c){const L=c.log||[],seen=new Set(),out=[];let lastLvl=-1;for(let i=L.length-1;i>=0;i--){const e=L[i];if(e.x>=0||e.undone||!e.u)continue;if(e.u&&(e.u.k==='lvl')){if(lastLvl<0){lastLvl=i;out.push(i);}continue;}const k=undoKey(e.u)||('w:'+e.w);if(seen.has(k))continue;seen.add(k);out.push(i);}return out;}
function undoSpend(c,i){const e=c.log[i],u=e.u,cost=-e.x;
 if(u){if(u.k==='ch'){const x=c.ch[CK[u.i]];if(!(x.adv>0)){toast('Нечего отменять');return;}x.adv--;}
  else if(u.k==='sk'){const a=c.skills[u.s]||0,n=u.n||1;if(a<=0){toast('Нечего отменять');return;}c.skills[u.s]=Math.max(0,a-n);}
  else if(u.k==='ta'){const n=c.talents[u.t]||0;if(n<=0){toast('Нечего отменять');return;}if(n>1)c.talents[u.t]=n-1;else delete c.talents[u.t];if(base(u.t)==='Фортуна')c.fortune=Math.max(0,(c.fortune||0)-1);if(base(u.t)==='Твёрдость духа')c.resolve=Math.max(0,(c.resolve||0)-1);}
  else if(u.k==='lvl'){c.careerId=u.prev.careerId;c.level=u.prev.level;if(c.path&&c.path.length>1)c.path.pop();}}
 c.xp.cur=(c.xp.cur||0)+cost;c.xp.spent=Math.max(0,(c.xp.spent||0)-cost);e.undone=1;c.log.push({t:Date.now(),x:cost,w:'отмена: '+e.w});}
function xpLogDlg(c){const ed=canEdit(c);const box=document.createElement('div');box.className='parch';box.style.cssText='position:fixed;z-index:2500;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);max-height:84vh;overflow:auto';
 const draw=()=>{const ok=new Set(undoable(c)),L=c.log||[];let h='<h2>Журнал опыта</h2><p class="mut">Ошибся с тратой — нажми «Отменить»: вложение уберётся, опыт вернётся. По каждой характеристике, навыку и таланту отменяется последнее вложение, затем можно отменить и предыдущее.</p>';
  if(!L.length)h+='<p class="mut">Пока пусто.</p>';
  h+='<div class="xplog">'+L.map((e,i)=>[e,i]).reverse().map(([e,i])=>'<div class="xprow'+(e.undone?' undone':'')+'"><span class="xpd">'+new Date(e.t).toLocaleDateString('ru-RU')+'</span><span class="xpw">'+E(e.w||'')+'</span><b class="'+(e.x<0?'neg':'pos')+'">'+(e.x>0?'+':'')+e.x+'</b>'+(ed&&ok.has(i)?'<button class="btn g sm" data-undo="'+i+'">Отменить</button>':'<span></span>')+'</div>').join('')+'</div>';
  h+='<div class="rowx" style="margin-top:12px;justify-content:flex-end"><button class="btn g" id="xl-x">Закрыть</button></div>';box.innerHTML=h;
  box.querySelector('#xl-x').onclick=()=>{box.remove();renderSheet();};
  box.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{const i=+b.dataset.undo,e=c.log[i];if(!confirm('Отменить «'+e.w+'» и вернуть '+(-e.x)+' опыта?'))return;undoSpend(c,i);save();draw();});};
 draw();document.body.appendChild(box);}

function renderSheet(){
 const c=H.cur,r=R();if(!c){renderList();return;}H.view='sheet';
 const k=career(c),l=lvl(c),ed=canEdit(c),race=r.races[c.race]||r.races.human,mw=maxWounds(c),wv=c.wounds==null?mw:c.wounds;
 const inp=(f,v,ph,st,num)=>'<input data-f="'+f+'" value="'+E(v)+'" placeholder="'+E(ph||'')+'"'+(ed?'':' readonly')+(num===1?' class="num"':num===2?' class="numt"':'')+(st?' style="'+st+'"':'')+'>';
 const xpTot=(c.xp.cur||0)+(c.xp.spent||0);
 let h=bar('<button class="btn g s" id="s-back">'+(H.back==='gm'?'← К экрану мастера':'← К списку')+'</button><span class="hst" id="hsave" style="margin-left:8px"></span>');
 h+='<div class="parch'+(ed?'':' ro')+'" id="sheet">';
 h+='<div class="shead"><div class="sart'+(ed?' ed':'')+'" id="s-art" title="'+(ed?'Нажми, чтобы выбрать портрет':'')+'">'+(c.art?'<img src="'+c.art+'" alt="">'+(ed?'<button class="rm artx" id="s-artx" title="Убрать портрет">✕</button>':''):'<span>'+(ed?'＋<br>портрет':'')+'</span>')+'</div><div class="sname"><input data-f="name" value="'+E(c.name)+'" class="nmin"'+(ed?'':' readonly')+' placeholder="Имя героя"><div class="tags"><span class="tag">'+E(race.name)+'</span>'+(k?'<span class="tag">'+E(k.cls)+'</span><span class="tag" title="Карьера">'+E(k.name)+' · '+E(l?l.name:'')+' ('+(c.level||1)+')</span><span class="tag">'+E(l?stat(l.status):'')+'</span>':'')+'</div></div>';
 h+='<div class="sxp'+(ed?' click':'')+'" id="s-xp" title="'+(ed?'Опыт: нажми — выдать, развитие, смена карьеры':'Опыт')+'"><div class="sxpt"><span>Опыт</span><b>'+(c.xp.cur||0)+'</b><small>свободно</small></div><div class="bar-track"><i style="width:'+(xpTot?Math.round((c.xp.spent||0)/xpTot*100):0)+'%"></i></div><div class="sxps">потрачено '+(c.xp.spent||0)+' · всего '+xpTot+(levelDone(c)?' · <b style="color:var(--rub)">ступень завершена</b>':'')+'</div><div class="actmenu hidden" id="s-xpmenu">'+((H.acct?H.role==='gm':(isGM()||H.mode!=='cloud'))?'<button id="s-xpgive">＋ Выдать опыт</button><button id="s-xptake">－ Забрать опыт</button>':'')+'<button id="s-xplog">↶ Журнал и отмена трат</button>'+'<button id="s-adv">'+(H.adv?'✓ Выйти из развития':'✠ Развитие за опыт')+'</button><button id="s-car">⇄ Перемены в карьере…</button></div></div></div>';
 h+='<div class="stool">'+(ed?'<div class="stl"><button class="btn'+(H.adv?'':' g')+' s" id="s-adv2">'+(H.adv?'✓ Развитие':'✠ Развитие')+'</button></div><div class="stc">'+topBar(c)+'</div>':'<div class="stl"></div><div class="stc"></div>')+'<div class="str"><button class="btn g s" id="s-more">⋯</button><div class="actmenu hidden" id="s-menu" style="right:0;left:auto"><button id="s-print">Печать</button><button id="s-exp">Сохранить в файл</button>'+(H.mode==='cloud'&&ed&&!H.acct?'<button id="s-code">Код переноса</button>':'')+(ed?'<button id="s-del">Удалить героя</button>':'')+'</div></div></div>';
 h+='<h3><span>Характеристики</span></h3><table class="ht ch"><tr><th></th>'+CK.map((x,i)=>'<th class="'+(careerChars(c).includes(i)?'incar':'')+'" title="'+r.chars[i][1]+'">'+x+'</th>').join('')+'</tr>';
 h+='<tr><td class="mut">Начальное</td>'+CK.map(x=>'<td>'+(ed&&!H.adv?'<input type="number" data-ci="'+x+'" value="'+(c.ch[x].init||0)+'" style="width:46px">':(c.ch[x].init||0))+'</td>').join('')+'</tr>';
 h+='<tr><td class="mut">Шаги развития</td>'+CK.map((x,i)=>{const a=c.ch[x].adv||0,inC=careerChars(c).includes(i),cost=chCost(c,i,a,inC);return '<td>'+a+(H.adv&&ed?'<br><button class="plus" data-ca="'+i+'" title="'+cost+' опыта">+</button><div class="cost">'+cost+'</div>':'')+'</td>';}).join('')+'</tr>';
 h+='<tr><td class="mut">Текущее</td>'+CK.map((x,i)=>'<td class="chv'+(ed?' rollv" data-rollch="'+i+'" title="Бросок: '+r.chars[i][1]:'')+'">'+chVal(c,i)+'</td>').join('')+'</tr></table>';
 const M=moveV(c);
 h+='<div class="grid g4 vitals"><div><h3><span>Перемещение</span></h3><div class="grid g3"><div><label>Скорость</label><div class="numv">'+M+'</div></div><div><label>Шаг</label><div class="numv">'+2*M+'</div></div><div><label>Бег</label><div class="numv">'+4*M+'</div></div></div></div>';
 h+='<div><h3><span>Судьба</span></h3><div class="grid g2"><div><label>Судьба</label>'+inp('fate',c.fate,'','',1)+'</div><div><label>Удача</label>'+inp('fortune',c.fortune,'','',1)+'</div></div></div>';
 h+='<div><h3><span>Упорство</span></h3><div class="grid g3"><div><label>Упорство</label>'+inp('resil',c.resil,'','',1)+'</div><div><label>Решимость</label>'+inp('resolve',c.resolve,'','',1)+'</div><div><label>Мотивация</label>'+inp('motivation',c.motivation,'','',2)+'</div></div></div>';
 h+='<div><h3><span>Здоровье</span></h3><div class="rowx"><button class="plus edonly" data-w="-1">−</button><span class="chv">'+wv+' / '+mw+'</span><button class="plus edonly" data-w="1">+</button></div><div class="wbar" style="margin-top:6px"><i style="width:'+Math.max(0,Math.min(100,wv/mw*100))+'%"></i></div><div class="mut" style="font-size:12px;margin-top:3px">'+(race.wounds==='noS'?'':(race.wounds==='x15'?'(РС + ':'РС + '))+'2×РВ + РСВ'+(race.wounds==='x15'?') × 1,5':'')+(talLvl(c,'Здоровяк')?' + здоровяк':'')+'</div>'+woundState(c,wv)+(ed?'<div class="edonly" style="margin-top:6px"><button class="btn s" id="s-dmg">⚔ Получить урон</button> <button class="btn g s" id="s-heal">✚ Лечение</button></div>':'')+'</div></div>';
 h+='<details class="gdet fatehelp"><summary>📖 На что тратить Судьбу, Удачу, Упорство и Решимость</summary><table class="ht"><tr><th>Очки</th><th>Как тратятся</th><th>На что</th><th>Как вернуть</th></tr>'
  +'<tr><td><b>Удача</b></td><td>1 очко</td><td>• Перебросить проваленную проверку.<br>• Добавить +1 УУ к проверке уже после броска.<br>• В начале раунда выбрать, когда действовать, без оглядки на Инициативу.<br>• Особые свойства талантов и мутаций, если там сказано «потратив очко удачи».</td><td>В начале каждой игровой встречи — снова до значения Судьбы (с талантом «Фортуна» — больше).</td></tr>'
  +'<tr><td><b>Судьба</b></td><td>сжечь навсегда</td><td>• Избежать смерти: герой выживает, а как именно — решает ведущий.<br>Вместе с Судьбой навсегда уменьшается и запас Удачи.</td><td>Только если ведущий даст за великое деяние.</td></tr>'
  +'<tr><td><b>Решимость</b></td><td>1 очко</td><td>• Невосприимчивость к психологии до конца следующего раунда.<br>• Не учитывать штрафы критических ран до начала следующего раунда.<br>• Снять с себя одно состояние.</td><td>Когда герой действует согласно своей Мотивации — по решению ведущего, до значения Упорства (с талантом «Твёрдость духа» — больше).</td></tr>'
  +'<tr><td><b>Упорство</b></td><td>сжечь навсегда</td><td>• «Я отрицаю!» — не получать выпавшую мутацию; Скверна при этом снимается так же, как при проявлении мутации.<br>• «Я не провалюсь!» — самому выбрать результат одной проверки; во встречной — не меньше +1 УУ.<br>Вместе с Упорством навсегда уменьшается и запас Решимости.</td><td>За следование малым или большим амбициям — как своим, так и командным.</td></tr>'
  +'</table><p class="mut" style="font-size:12px">По Книге правил, с. 170–172.</p></details>';
 h+=condMini(c);
 if(isOgre(c)){const vd=c.viceDays||0;h+='<div class="ogrebox"><h3><span>Огр</span></h3><div class="ogrerow"><div><label>Порок (еда): дней без обжорства</label><div class="rowx"><button class="plus edonly" data-vd="-1">−</button><span class="chv">'+vd+'</span><button class="plus edonly" data-vd="1">+</button><span class="mut">→ проверка порока '+(vd?'−'+(20*vd):'без штрафа')+'</span></div>'+(ed?'<button class="btn g s" id="s-vice" style="margin-top:6px">🍖 Проверка порока</button>':'')+'</div>'+
 '<ul class="ogrel"><li><b>Вечно голоден.</b> Нет двойного пайка за день — получает «Усталость». При виде еды — проверка порока; провал: ест до беспамятства, +1 «Усталость», свидетели −20 к Харизме к нему.</li><li><b>Чужак среди «тощих».</b> −10 к обаянию, сплетничеству, торговле и подкупу с теми, кто его не знает; +10 к запугиванию.</li><li><b>Не спрятаться.</b> −20 к скрытности и маскировке в городе и в толпе.</li><li><b>Размер.</b> По огру попадают с +10; от его ударов защищаются с −2 УУ; враждебный огр вызывает Страх.</li></ul></div></div>';}
 const TABS=[['sk','Навыки и таланты'],['cb','Бой и броня'],['gr','Снаряжение'],['cn','Состояния'+(CONDS.some(d=>condN(c,d.k))?' •':'')],['mg','Магия и вера'],['cq','Скверна и недуги'+((c.corr||0)>corrLim(c)||(c.dis||[]).length?' •':'')],['ba','Между приключениями'],['in','Интриги'+((c.intr||[]).some(x=>(x.state||'run')==='run')?' •':'')],['me','Личное'],['nt','Записи']];H.tab=H.tab||'sk';
 h+='<div class="stabs">'+TABS.map(t=>'<button class="stab'+(H.tab===t[0]?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
 const T={sk:'',cb:'',gr:'',cn:'',mg:'',cq:'',ba:'',in:'',me:'',nt:''};if(!(H.tab in T))H.tab='sk';
 T.cn=fxPanel(c,ed)+condPanel(c,ed)+condRef(c,ed);
 T.sk+='<h3><span>Навыки</span></h3><div class="grid g2">'+skillTable(c,true,ed)+skillTable(c,false,ed)+'</div>';
 if(ed&&!H.adv)T.sk+='<div class="rowx edonly" style="margin-top:6px"><input id="s-newsk" list="s-sklist" placeholder="Добавить навык, например: Язык (эльтарин)" style="max-width:360px"><datalist id="s-sklist">'+Object.keys(r.skills).map(s=>'<option value="'+E(s)+'">').join('')+careerSkills(c).map(s=>'<option value="'+E(s)+'">').join('')+'</datalist><button class="btn g s" id="s-addsk">Добавить</button></div>';
 T.sk+='<div><h3><span>Таланты</span></h3><div class="talgrid">'+Object.entries(c.talents).map(([t,n])=>{const ti=talInfo(t)||{};return '<details class="tal"><summary><b>'+E(t)+'</b>'+(n>1?' ×'+n:'')+(talInCareer(c,t)?' <span class="incar"></span>':'')+(ti.max?' <span class="mut">· макс.: '+E(lc(ti.max))+'</span>':'')+(ed?' <button class="rm edonly" data-td="'+E(t)+'" title="Убрать">✕</button>':'')+'</summary>'+(ti.tests?'<p><i>Проверки:</i> '+E(ti.tests)+'</p>':'')+'<p>'+E(ti.desc||'Описание — в главе 4 книги правил.')+'</p></details>';}).join('')+'</div>';
 if(H.adv&&ed){T.sk+='<p class="mut">Таланты ступени «'+E(l?l.name:'')+'» — 100 опыта за первый уровень, +100 за каждый следующий:</p>'+careerTalents(c).map(t=>{const n=talLvl(c,base(t));return '<div class="rowx"><button class="plus" data-ta="'+E(t)+'">+</button> '+E(t)+' <span class="cost">'+(100*(n+1))+'</span></div>';}).join('')+'<div class="rowx" style="margin-top:8px"><input id="s-othtal" list="s-tallist" placeholder="Другой талант (вне карьеры — по решению мастера)"><datalist id="s-tallist">'+Object.keys(r.talents).map(t=>'<option value="'+E(t)+'">').join('')+'</datalist><button class="btn g s" id="s-addtal">+</button></div>';}
 else if(ed)T.sk+='<div class="rowx edonly"><input id="s-othtal" list="s-tallist" placeholder="Добавить талант"><datalist id="s-tallist">'+Object.keys(r.talents).map(t=>'<option value="'+E(t)+'">').join('')+'</datalist><button class="btn g s" id="s-addtal">Добавить</button></div>';
 T.sk+='</div>';
 T.cb+='<h3><span>Оружие</span></h3><table class="ht"><tr><th>Название</th><th>Тип</th><th class="n">Вес</th><th>Длина / дальность</th><th class="n">Урон</th><th>Достоинства и изъяны</th><th></th></tr>'+(c.weapons||[]).map((w,i)=>'<tr><td>'+rowInp('weapons',i,'name',w.name,ed)+baseInp('weapons',i,w,ed)+'</td><td>'+rowInp('weapons',i,'group',w.group,ed)+(w.group?(wgrpLack(c,w)?'<div style="font-size:11px;color:var(--rub)" title="'+E(wgrpRule(w))+'">⚠ нет навыка '+E(wgrpLack(c,w))+'</div>':'<div class="mut" style="font-size:11px;cursor:help" title="'+E(wgrpRule(w))+'">ⓘ правила типа</div>'):'')+'</td><td class="n">'+rowInp('weapons',i,'enc',w.enc,ed)+'</td><td>'+rowInp('weapons',i,'reach',w.reach,ed)+'</td><td class="n">'+rowInp('weapons',i,'dmg',w.dmg,ed)+'</td><td>'+rowInp('weapons',i,'q',w.q,ed)+'</td><td style="white-space:nowrap">'+(ed?'<button class="btn g s" data-rollw="'+i+'" title="Атаковать">🎲</button> <button class="btn g s" data-woff="'+i+'" title="Убрать — оружие уйдёт в «Снаряжение» (вес тот же)" style="font-size:11px;padding:1px 6px">убрать ⇩</button> <button class="rm" data-rd="weapons:'+i+'">✕</button>':'')+'</td></tr>').join('')+'</table>'+(ed?'<datalist id="dl-wb">'+r.weapons.map(w=>'<option value="'+E(w.name)+'">').join('')+'</datalist><datalist id="dl-ab">'+r.armour.map(a=>'<option value="'+E(a.name)+'">').join('')+'</datalist>':'');
 if(career(c)&&career(c).name==='Убийца чудовищ'&&(c.level||1)>=2&&!(c.weapons||[]).some(w=>/топор убийцы/i.test(wBase(w))))T.cb+='<div class="note" style="margin-top:8px">🪓 <b>Топор Убийцы</b> («Архивы Империи I»): на ступени Убийцы великанов он может заменить двуручный топор — двуручное, +РС+6, грозное, сокрушающее.'+(ed?' <button class="btn s" id="s-slaxe">Взять Топор Убийцы</button>':'')+'</div>';
 if(ed)T.cb+='<div class="rowx edonly" style="margin-top:6px"><select id="s-wsel"><option value="">— добавить оружие из книги —</option>'+r.weapons.map((w,i)=>'<option value="'+i+'">'+E(w.name)+' ('+E(w.group)+', '+E(w.dmg)+')'+(/Экзот|Уникал/.test(w.avail||'')?' ✦ '+E(w.avail):'')+'</option>').join('')+'</select><button class="btn g s" id="s-wadd">+</button><button class="btn g s" id="s-wfree">+ своё</button></div>';
 if(hasTal(c,'Ярость')||hasTal(c,'Флагеллант'))T.cb+='<div class="note'+(c.frenzy?' warnn':'')+'" style="margin:8px 0">🔥 <b>Ярость</b>: '+(c.frenzy?'<b>персонаж в ярости</b> — +1 к Бонусу Силы (урон), каждый раунд ещё одна атака свободным действием, не отступает, невосприимчив к прочим психическим особенностям. '+(ed?'<button class="btn s" id="s-frz">Ярость прошла (+1 Усталость)</button>':''):(hasTal(c,'Флагеллант')&&hasTal(c,'Ярость')?'флагеллант может впасть в ярость по желанию, без проверки. ':'целый раунд распаляет себя, затем проверка Силы воли. ')+(ed?'<button class="btn s" id="s-frz">Впасть в ярость</button>':''))+'</div>';
 T.cb+='<div class="grid" style="grid-template-columns:3fr 2fr;gap:24px"><div>';
 const AP=apByLoc(c);
 T.cb+='<h3><span>Броня</span></h3><div><table class="ht"><tr><th>Название</th><th>Зоны попадания</th><th class="n">Вес</th><th class="n">КБ</th><th>Достоинства и изъяны</th><th></th></tr>'+(c.armour||[]).map((a,i)=>'<tr><td>'+rowInp('armour',i,'name',a.name,ed)+baseInp('armour',i,a,ed)+'</td><td>'+rowInp('armour',i,'loc',a.loc,ed)+'</td><td class="n">'+rowInp('armour',i,'enc',a.enc,ed)+(ed?'<button class="btn g s" data-aoff="'+i+'" title="Снять — доспех уйдёт в «Снаряжение» с полным весом" style="font-size:11px;padding:1px 6px;margin-top:2px">снять ⇩</button>':'')+'</td><td class="n">'+rowInp('armour',i,'ap',a.ap,ed)+'</td><td>'+rowInp('armour',i,'q',a.q,ed)+'</td><td>'+(ed?'<button class="rm" data-rd="armour:'+i+'">✕</button>':'')+'</td></tr>').join('')+'</table>';
 if(ed)T.cb+='<div class="rowx edonly" style="margin-top:6px"><select id="s-asel"><option value="">— добавить доспех из книги —</option>'+r.armour.map((a,i)=>'<option value="'+i+'">'+E(a.name)+' ('+E(a.loc)+', КБ '+a.ap+')'+(/Экзот|Уникал/.test(a.avail||'')?' ✦ '+E(a.avail):'')+'</option>').join('')+'</select><button class="btn g s" id="s-aadd">+</button></div>';
 {const ds=[...(c.weapons||[]).map(w=>(wpnRef(w.base)||wpnRef(w.name))),...(c.armour||[]).map(a=>(armRef(a.base)||armRef(a.name)))].filter((x,k,A)=>x&&x.d&&A.indexOf(x)===k);if(ds.length)T.cb+='<details class="gdet"><summary>📜 Описания снаряжения</summary>'+ds.map(x=>'<p><b>'+E(x.name)+'.</b> '+E(x.d).replace(/\n\n/g,'<br>')+'</p>').join('')+'</details>';}
 T.cb+='</div>';
 T.cb+='</div><div>'+armourPanel(c,ed)+'</div></div>';T.cb+=gearQualHtml(c);
 const ZN=['Голова','Левая рука','Правая рука','Торс','Левая нога','Правая нога'];
 T.cb+='<h3><span>Травмы</span></h3><table class="ht"><tr><th style="width:120px">Зона</th><th style="width:190px">Травма</th><th class="n">Урон</th><th>Эффекты</th><th style="width:150px">Заживление</th><th></th></tr>'+(c.injuries||[]).map((x,i)=>'<tr><td>'+rowInp('injuries',i,'zone',x.zone,ed)+'</td><td>'+rowInp('injuries',i,'name',x.name,ed)+'</td><td class="n">'+rowInp('injuries',i,'dmg',x.dmg,ed)+'</td><td><textarea data-r="injuries:'+i+':eff" rows="2" style="min-height:0;resize:vertical;border:none;border-bottom:1px solid rgba(90,60,30,.45);background:rgba(255,250,235,.55);font-size:14px;line-height:1.25"'+(ed?'':' readonly')+'>'+E(x.eff)+'</textarea></td><td>'+rowInp('injuries',i,'heal',x.heal,ed)+'</td><td>'+(ed?'<button class="rm" data-rd="injuries:'+i+'">✕</button>':'')+'</td></tr>').join('')+(!(c.injuries||[]).length?'<tr><td colspan="6" class="mut" style="text-align:center;padding:8px">Пока цел и невредим</td></tr>':'')+'</table>';
 if(ed)T.cb+='<div class="rowx edonly" style="margin-top:6px;flex-wrap:wrap"><select id="s-izone" style="max-width:170px">'+ZN.map(z=>'<option>'+z+'</option>').join('')+'</select><button class="btn s" id="s-iroll">🎲 Бросить травму (d100)</button><select id="s-ipick" style="max-width:340px"><option value="">— или выбрать из таблицы —</option></select><button class="btn g s" id="s-iadd">+</button><button class="btn g s" id="s-ifree">+ своя</button></div>';
 if((c.armour||[]).some(a=>a.off)){for(let k=c.armour.length-1;k>=0;k--)if(c.armour[k].off)armOff(c,k);save();}
 const et=encTotal(c),el=encLimit(c);
 T.gr+='<div class="grid" style="grid-template-columns:2fr 1fr"><div><h3><span>Имущество</span></h3><table class="ht"><tr><th>Название</th><th class="n">Вес</th><th></th></tr>'+(c.trappings||[]).map((t,i)=>'<tr><td>'+rowInp('trappings',i,'name',t.name,ed)+'</td><td class="n">'+rowInp('trappings',i,'enc',t.enc,ed)+(ed?'<select data-tk="'+i+'" title="Что это за предмет: от этого зависит, можно ли его надеть или взять в руки" style="font-size:11px;padding:0 2px;margin-top:2px;width:auto">'+[['','вид: авто'],['item','вещь'],['w','оружие'],['a','доспех'],['c','снадобье, трава']].map(o=>'<option value="'+o[0]+'"'+((t.kind||'')===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select> ':'')+(ed&&t.kind==='c'?'<input data-tbase="'+i+'" list="dl-cb" value="'+E(t.base||'')+'" placeholder="что это из книги?" title="Своё название? Выбери, какое это снадобье из книги — тогда кнопка «применить» сработает правильно" style="font-size:11px;margin-top:2px;max-width:220px"> ':'')+(itemKind(t)==='w'?(ed?'<button class="btn g s" data-won="'+i+'" title="Взять — оружие уйдёт в «Бой и броня»" style="font-size:11px;padding:1px 6px;margin-top:2px">взять ⇧</button>':''):isArmItem(t)?(ed?'<button class="btn g s" data-aon="'+i+'" title="Надеть — доспех уйдёт в «Бой и броня», вес −1" style="font-size:11px;padding:1px 6px;margin-top:2px">надеть ⇧</button>':''):'<label class="mut" style="display:flex;gap:3px;align-items:center;font-size:11px;text-transform:none;letter-spacing:0;margin:0" title="Надетая одежда и украшения весят на 1 меньше (книга правил, с. 292)"><input type="checkbox" data-tw="'+i+'" style="width:auto;margin:0"'+(t.worn?' checked':'')+(ed?'':' disabled')+'>надето</label>')+(canEdit(c)&&consRef(t)?(t.worn?' <button class="btn s" data-tuse="'+i+'" title="Применить сразу: эффект на лист, запись в журнал и в Discord. Число в конце названия (×3) — сколько доз" style="font-size:11px;padding:1px 8px;margin-top:2px">🧪 применить</button>':' <span class="mut" style="font-size:11px" title="Отметь «надето» (на поясе, под рукой) — появится кнопка «применить»">надень, чтобы применять</span>'):'')+'</td><td>'+(ed?'<button class="rm" data-rd="trappings:'+i+'">✕</button>':'')+'</td></tr>').join('')+'</table>'+(ed?'<datalist id="dl-cb">'+(R().shop||[]).filter(x=>CONS_CAT.includes(x.t)).map(x=>'<option value="'+E(x.n)+'">').join('')+'</datalist>':'')+(ed?'<div class="rowx edonly" style="margin-top:6px"><button class="btn g s" id="s-tadd">+ Добавить</button><select id="s-gsel" style="max-width:320px"><option value="">— рынок —</option>'+shopOpts()+'</select><span id="s-gprev" class="mut" style="font-size:12.5px"></span><button class="btn g s" id="s-gadd" style="display:none">Взять</button><button class="btn s" id="s-gbuy" style="display:none">Купить</button></div>':'')+'</div>';
 T.gr+='<div><h3><span>Вес</span></h3><div class="grid g2"><div><label>Общий</label><span class="chv" style="color:'+(et>el?'var(--rub)':'')+'">'+et+'</span></div><div><label>Предел (РС+РВ)</label><span class="chv">'+el+'</span></div></div>'+(()=>{const t=encTier(c);return '<p class="mut" style="font-size:12.5px;margin:4px 0">Надетые доспехи, одежда и украшения — на 1 легче. Монеты: 200 ≈ 1 вес.</p>'+(t?'<div class="note" style="border-color:var(--rub)"><b style="color:var(--rub)">'+(t===3?'Перегруз: больше предела × 3':'Перегруз: '+(t===1?'до предела × 2':'до предела × 3'))+'</b><br>'+ENC_T[t]+'.<div class="mut" style="font-size:12.5px">Скорость и Проворство уже снижены в листе и в бросках. Устав, перегруженный получает на 1 «Усталость» больше (кроме самой походной). Снять — только сбросив лишнее (книга правил, с. 292).</div></div>':'');})()+'<h3><span>Деньги</span></h3><div class="grid g3"><div><label>Кроны</label>'+inp('money.g',c.money.g)+'</div><div><label>Шиллинги</label>'+inp('money.s',c.money.s)+'</div><div><label>Пенни</label>'+inp('money.b',c.money.b)+'</div></div></div></div>';
 T.mg+=mgSheetHtml(c,ed);T.cq=markHtml(c,ed)+cqHtml(c,ed);T.ba=baHtml(c,ed);T.in=inHtml(c,ed);
 T.me+='<h3><span>Происхождение</span></h3><div class="grid g4"><div><label>Карьерный путь</label><input readonly value="'+E((c.path||[]).map(p=>{const kk=r.cmap[p.id];return kk?kk.levels[p.level-1].name:'';}).join(' → '))+'"></div><div><label>Ступень</label><input readonly value="'+E(l?l.name+' ('+(c.level||1)+')':'')+'"></div><div><label>Статус</label><input readonly value="'+E(l?stat(l.status):'')+'"></div><div><label>Народ</label><input readonly value="'+E(race.name)+'"></div></div>';
 T.me+='<div class="grid g4" style="margin-top:8px"><div><label>Возраст</label>'+inp('age',c.age)+'</div><div><label>Рост</label>'+inp('height',c.height)+'</div><div><label>Волосы</label>'+inp('hair',c.hair)+'</div><div><label>Глаза</label>'+inp('eyes',c.eyes)+'</div></div>';
 T.me+=starSheetHtml(c,ed);
 T.me+='<div class="grid g2"><div><h3><span>Амбиции</span></h3><div class="grid" style="gap:10px"><div><label>Краткосрочная</label>'+inp('amb.s',c.amb.s)+'</div><div><label>Долгосрочная</label>'+inp('amb.l',c.amb.l)+'</div></div></div><div><h3><span>Команда</span></h3><div class="grid g2"><div><label>Название</label>'+inp('party.name',c.party.name)+'</div><div><label>Члены</label>'+inp('party.m',c.party.m)+'</div><div><label>Краткосрочная</label>'+inp('party.s',c.party.s)+'</div><div><label>Долгосрочная</label>'+inp('party.l',c.party.l)+'</div></div></div></div>';
 T.me+='<p class="mut">Скверна, мутации, болезни и психика — во вкладке «Скверна и недуги».</p>';
 const QS=[['Откуда ты?','Город, деревня, хутор, горная твердыня, лес или река — где герой родился и вырос.'],['Кто твои родственники?','Кем были родители, живы ли они, есть ли братья и сёстры, гордится ли семья героем или стыдится.'],['Как прошло твоё детство?','Любовь или холод в доме, кто учил, готовили ли к семейному делу, рос ли у опекунов или в приюте.'],['Почему ты покинул дом?','Когда и зачем ушёл: блеск города, жажда славы, бегство от прошлого или поиск предназначения.'],['Кто твои лучшие друзья?','Друзья детства или новые, как проводите время, дружит ли герой с кем-то из партии.'],['Какова твоя заветная мечта?','Не амбиция, а то, чего бы он пожелал, если бы мог получить всё.'],['Каково твоё лучшее и худшее воспоминание?','Миг счастья и миг, который до сих пор не даёт спать.'],['Каковы твои религиозные убеждения?','Почитает ли одного бога больше прочих, как молится, суеверен ли.'],['Кому или чему ты хранишь верность?','Семья, друзья, клан, возлюбленный, бог, община, Империя — или только собственная шкура.'],['Почему ты ищешь приключений?','Что сделало его искателем приключений: своя воля, месть, правосудие, искупление, бегство от врагов.']];
 c.qa=c.qa||[];
 T.nt+='<h3><span>Десять вопросов</span></h3><p class="mut">Из главы «Персонаж»: ответь от лица героя — и у него появится прошлое, за которое мастер сможет зацепиться.</p><div class="qgrid">'+QS.map((x,i)=>'<div class="qa"><label class="ql"><b>'+(i+1)+'.</b> '+E(x[0])+'</label><div class="qh">'+E(x[1])+'</div><textarea data-qa="'+i+'"'+(ed?'':' readonly')+'>'+E(c.qa[i]||'')+'</textarea></div>').join('')+'</div>';
 T.nt+='<h3><span>Прочие записи</span></h3><textarea data-f="notes" style="min-height:110px"'+(ed?'':' readonly')+'>'+E(c.notes)+'</textarea><div class="orn">❦ ✠ ❦</div>';
 h+='<div class="stab-body">'+T[H.tab]+'</div></div>';
 q('hz').innerHTML=h;bindSheet();}

function hintOff(){try{return localStorage.getItem('rv_hphint')==='off';}catch(e){return false;}}
function woundState(c,wv){const TB=B(chVal(c,3)),n=(c.injuries||[]).filter(x=>x.dmg!=='Смерть').length;let t='';
 if(wv<=0&&hintOff())return '<div class="mut" style="font-size:12.5px;margin-top:3px;color:var(--rub)">На нуле · травм '+n+' из '+TB+' <a href="#" id="s-hint" style="color:var(--ink2)">(?)</a></div>';
 if(wv<=0){t='<div class="note warnn" style="margin:6px 0 0;font-size:13.5px;position:relative"><a href="#" id="s-hint" title="Скрыть подсказку" style="position:absolute;right:6px;top:2px;color:var(--rub);text-decoration:none">✕</a><b>Здоровье на нуле.</b> Сбит с ног; если за '+TB+' раунд(а) не восстановит хотя бы 1 пункт — без сознания. Любой новый урон сверх нуля — травма.'+(n>TB?'<br><b style="color:var(--rub)">Травм '+n+' — больше РВ ('+TB+'): без сознания он умрёт в конце раунда!</b>':'<br>Травм: '+n+' из '+TB+' (РВ). Больше — и без сознания он умрёт.')+'</div>';}
 else if(n)t='<div class="mut" style="font-size:12.5px;margin-top:3px">Травм: '+n+' · смерть при '+(TB+1)+'+ без сознания</div>';
 return t;}
function baseInp(arr,i,x,ed){const ref=arr==='weapons'?wpnRef:armRef,b=x.base||'';if(!b&&ref(x.name))return '';const known=b&&ref(b);if(!ed)return b?'<div class="mut" style="font-size:11px" title="Из книги: на него действуют правила этого предмета">≈ '+E(b)+'</div>':'';return '<input data-base="'+arr+':'+i+'" list="'+(arr==='weapons'?'dl-wb':'dl-ab')+'" value="'+E(b)+'" placeholder="что это из книги? (необязательно)" title="Своё название? Укажи, какой это предмет из книги — тогда работают его правила и описание" style="font-size:11px;margin-top:2px;'+(b&&!known?'border-color:#a33;':'')+'">';}
function rowInp(arr,i,f,v,ed){if(!ed&&f==='q'&&v&&(arr==='weapons'||arr==='armour'))return '<span style="font-size:13px">'+qtipHtml(v)+'</span>';return '<input data-r="'+arr+':'+i+':'+f+'" value="'+E(v==null?'':v)+'"'+(ed?'':' readonly')+'>';}
const ZONES=[['Голова','01–09','g',8,4],['Правая рука','25–44','rh',8,34],['Левая рука','10–24','lh',76,17],['Торс','45–79','t',76,47],['Правая нога','90–00','rl',8,64],['Левая нога','80–89','ll',76,72]];
const ZSUB={'Правая рука':'(основная)','Левая рука':'(неосновная)'};
function shieldAP(c){let v=0;(c.weapons||[]).forEach(w=>{const m=String(w.q||'').match(/щит\s*(\d+)/i);if(m)v=Math.max(v,+m[1]);});return v;}
function armourPanel(c,ed){const AP=apByLoc(c),ov=c.apOver||{},TB=B(chVal(c,3));
 const box=(z,d,key,x,y)=>{const auto=AP[z]||0,has=ov[key]!=null&&ov[key]!=='';return '<div class="az" style="left:'+x+'%;top:'+y+'%"><div class="azd">'+d+'</div><input class="azb'+(has?' ov':'')+'" data-ap="'+key+'" value="'+(has?E(ov[key]):auto)+'" title="'+(has?'Вписано вручную; очисти поле, чтобы считать по доспехам':'Считается по надетым доспехам; можно вписать своё')+'"'+(ed?'':' readonly')+'><div class="azl">'+z+(ZSUB[z]?'<small>'+ZSUB[z]+'</small>':'')+'</div><div class="azt" title="Столько урона гасится: КБ '+(has?ov[key]:auto)+' + РВ '+TB+'">🛡 '+((parseInt(has?ov[key]:auto)||0)+TB)+'</div></div>';};
 let h='<h3><span>Класс брони</span></h3><p class="mut" style="font-size:13px;margin:0 0 4px">В рамке — КБ зоны, под ней 🛡 — сколько урона гасится всего: КБ + рейтинг выносливости ('+TB+').</p><div class="armfig">'+FIG;
 ZONES.forEach(([z,d,k,x,y])=>h+=box(z,d,k,x,y));
 const sv=ov.sh!=null&&ov.sh!==''?ov.sh:shieldAP(c);
 h+='<div class="az" style="left:8%;top:84%"><div class="azd">&nbsp;</div><div class="azsh"><svg viewBox="0 0 40 46"><path d="M20 2 L37 8 C37 26 31 38 20 44 C9 38 3 26 3 8 Z" fill="rgba(165,120,44,.18)" stroke="#7a5a32" stroke-width="2"/></svg><input class="azb" data-ap="sh" value="'+E(sv)+'"'+(ed?'':' readonly')+'></div><div class="azl">Щит</div></div>';
 return h+'</div>';}
const FIG='<svg class="armsil" viewBox="0 0 120 240" aria-hidden="true"><g fill="rgba(80,55,30,.17)" stroke="rgba(80,55,30,.38)" stroke-width="1.1" stroke-linejoin="round"><ellipse cx="60" cy="20" rx="10.5" ry="13.5"/><path d="M55 32h10v9h-10z"/><path d="M40 44Q60 38 80 44Q85 46 84 54L81 84Q80 102 78 118H42Q40 102 39 84L36 54Q35 46 40 44Z"/><path d="M37 46Q30 47 29 56L26 92L25 116Q25 123 28 126Q32 128 33 122L34 96L38 66Z"/><path d="M83 46Q90 47 91 56L94 92L95 116Q95 123 92 126Q88 128 87 122L86 96L82 66Z"/><path d="M42 117H59L58 170L57 222Q56 228 50 228Q45 228 45 222L44 170Z"/><path d="M61 117H78L76 170L75 222Q75 228 70 228Q64 228 63 222L62 170Z"/><path d="M44 226Q42 232 49 233H57Q58 229 56 226Z"/><path d="M64 226Q62 229 63 233H71Q78 232 76 226Z"/><path d="M41 112H79" fill="none"/></g></svg>';
function apByLoc0(c){const out={};const add=(z,v)=>out[z]=(out[z]||0)+v;(c.armour||[]).forEach(a=>{const L=lc(a.loc||''),v=+a.ap||0;if(L.includes('голов'))add('Голова',v);if(L.includes('рук')){add('Левая рука',v);add('Правая рука',v);}if(L.includes('торс'))add('Торс',v);if(L.includes('ног')){add('Левая нога',v);add('Правая нога',v);}});return out;}
function apByLoc(c){const o=apByLoc0(c),a=mutMod(c,'ap'),h=mutMod(c,'aphead');if(a||h){['Голова','Левая рука','Правая рука','Торс','Левая нога','Правая нога'].forEach(z=>o[z]=(o[z]||0)+a+(z==='Голова'?h:0));}return o;}
function skillTable(c,basic,ed){const r=R();let rows=[];
 if(basic){r.basic.forEach(b=>{const keys=Object.keys(c.skills).filter(s=>lc(base(s))===lc(b));if(keys.length)keys.forEach(k=>rows.push(k));else if(!r.groups.includes(b)||b==='Рукопашный бой')rows.push(b==='Рукопашный бой'?'Рукопашный бой (основное)':b);});
  /* общие навыки-группы карьеры с «(любое)» — отдельная строка, чтобы взять новую специализацию */
  careerSkills(c).forEach(cs=>{if(isBasic(cs)&&/\(люб/.test(cs)&&!rows.includes(cs)&&!(cs in c.skills))rows.push(cs);});
  rows=[...new Set(rows)];}
 else{rows=Object.keys(c.skills).filter(s=>!isBasic(s));/* профессиональные навыки карьеры, которых ещё нет в листе (после смены карьеры или новой ступени) — показываем с 0, их можно сразу развивать */
  careerSkills(c).forEach(cs=>{if(isBasic(cs)||rows.includes(cs))return;const sp=(cs.match(/\((.*)\)/)||[])[1]||'';const CS=careerSkills(c).map(lc);if(/люб/.test(sp)?(cs in c.skills):/или/.test(sp)?Object.keys(c.skills).some(k=>lc(base(k))===lc(base(cs))&&!CS.includes(lc(k))):skillKey(c,cs))return;rows.push(cs);});}
 let h='<div><table class="ht"><tr><th>'+(basic?'Общие навыки':'Профессиональные навыки и специализации')+'</th><th class="n">Хар.</th><th class="n">Шаги</th><th class="n">Значение</th></tr>';
 rows.forEach(s=>{const ci=CK.indexOf(skillChar(s)),a=c.skills[s]||0,v=chVal(c,ci)+a+markSk(c,s),inC=skillInCareer(c,s),cost=skillCost(c,s,a);
  h+='<tr><td class="'+(inC?'incar':'')+'">'+(/\(люб/.test(s)&&!(s in c.skills)?E(base(s))+' ('+(ed?'<input class="spin" data-newsp="'+E(s)+'" placeholder="впиши специализацию" title="Впиши специализацию и нажми Enter — навык появится в листе" style="width:150px">':'любое')+')':ed&&!H.adv&&/\(/.test(s)?E(base(s))+' (<input class="spin" data-ren="'+E(s)+'" value="'+E((s.match(/\((.*)\)/)||[])[1]||'')+'" title="Уточни специализацию">)':E(s))+(ed&&isGM()&&(c.carSk||[]).some(x=>lc(x)===lc(s))?' <button class="carx on" data-carx="'+E(s)+'" title="Мастер сделал навык карьерным — нажми, чтобы снять">🗝</button>':ed&&isGM()&&!inC?' <button class="carx" data-carx="'+E(s)+'" title="Мастер: сделать навык карьерным для этого героя">🗝</button>':'')+(ed&&c.skills[s]!=null&&(removable(s)||(c.skills[s]||0)>0||R().groups.includes(s))?'<button class="rm edonly skrm" data-skd="'+E(s)+'" title="'+(removable(s)||R().groups.includes(s)?'Убрать навык из листа':'Сбросить шаги до 0 (общий навык остаётся у всех)')+'">✕</button>':'')+'</td><td class="n mut">'+skillChar(s)+'</td><td class="n">'+(ed&&!H.adv?'<input type="number" data-sa="'+E(s)+'" value="'+a+'" style="width:42px">':a)+(H.adv&&ed?' <button class="plus" data-sk="'+E(s)+'" title="'+cost+' опыта">+</button><span class="cost"> '+cost+'</span>':'')+'</td><td class="n chv'+(ed?' rollv" data-rollsk="'+E(s)+'" title="Бросок: '+E(s):'')+'" style="font-size:17px">'+v+'</td></tr>';});
 return h+'</table></div>';}
function removable(s){if(!isBasic(s))return true;const b=base(s);return /\(/.test(s)&&!(b==='Рукопашный бой'&&/основн/.test(s));}
function setPath(o,p,v){const a=p.split('.');let x=o;for(let i=0;i<a.length-1;i++)x=x[a[i]]=x[a[i]]||{};x[a[a.length-1]]=v;}
function bindSheet(){const c=H.cur,r=R(),S=q('sheet');
 q('s-back').onclick=()=>{H.cur=null;if(H.back==='gm'){H.back=null;renderGM();}else renderList();};
 bindCond(c,S,renderSheet);
 q('s-more').onclick=e=>{e.stopPropagation();q('s-menu').classList.toggle('hidden');};
 ['s-adv','s-adv2'].forEach(id=>{if(q(id))q(id).onclick=()=>{H.adv=!H.adv;renderSheet();};});
 if(q('s-xp')&&canEdit(c))q('s-xp').onclick=e=>{if(e.target.closest('#s-xpmenu'))return;e.stopPropagation();q('s-xpmenu').classList.toggle('hidden');};
 S.querySelectorAll('[data-qa]').forEach(e=>e.oninput=()=>{c.qa=c.qa||[];c.qa[+e.dataset.qa]=e.value;save();});
 if(q('s-art')&&canEdit(c))q('s-art').onclick=e=>{if(e.target.id==='s-artx'){e.stopPropagation();if(confirm('Убрать портрет?')){delete c.art;save();renderSheet();}return;}const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const img=new Image();img.onload=()=>{const M=420,k=Math.min(1,M/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);c.art=cv.toDataURL('image/jpeg',.82);URL.revokeObjectURL(img.src);save();renderSheet();};img.src=URL.createObjectURL(f);};i.click();};
 if(q('s-cmini'))q('s-cmini').onclick=()=>{H.tab='cn';renderSheet();};
 S.querySelectorAll('[data-tab]').forEach(e=>e.onclick=()=>{H.tab=e.dataset.tab;renderSheet();});
 document.onclick=e=>{['s-xpmenu','s-menu','s-actmenu'].forEach(id=>{const m=q(id);if(m&&!m.contains(e.target)&&!(e.target.closest&&e.target.closest('#s-xp,#s-more,#s-actbtn')))m.classList.add('hidden');});};
 q('s-print').onclick=()=>printSheet();
 q('s-exp').onclick=()=>{const a=document.createElement('a');const d=Object.assign({},c);delete d._owner;delete d._upd;a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));a.download=(c.name||'герой')+'.json';a.click();};
 if(q('s-code'))q('s-code').onclick=async()=>{const code=await Cloud.code(c.id);alert('Код переноса героя «'+(c.name||'')+'»:\n\n'+code+'\n\nНа другом устройстве: «Книга героев» → «Забрать героя по коду» → выбери героя → введи этот код.');};
 if(q('s-del'))q('s-del').onclick=async()=>{const nm=(c.name||'').trim(),a=prompt((H.mode==='cloud'?'Герой исчезнет у всех и уйдёт в корзину мастера (мастер сможет вернуть).\n\n':'')+'Чтобы удалить героя, напиши его имя: '+(nm||'(без имени — оставь поле пустым)'));if(a===null)return;if(a.trim().toLowerCase().replace(/ё/g,'е')!==nm.toLowerCase().replace(/ё/g,'е')){toast('Имя не совпало — герой не удалён');return;}try{await Store().del(c.id);}catch(e){toast('Не удалось удалить: '+(e.message||e));return;}H.cur=null;H.view='list';await refresh();renderList();toast('«'+(nm||'Безымянный')+'» '+(H.mode==='cloud'?'убран в корзину мастера':'удалён'));};
 S.querySelectorAll('[data-f]').forEach(e=>e.oninput=()=>{const f=e.dataset.f;let v=e.value;if(['fate','fortune','resil','resolve','corr','sin','money.g','money.s','money.b'].includes(f))v=+v||0;setPath(c,f,v);save();});
 S.querySelectorAll('[data-ci]').forEach(e=>e.onchange=()=>{c.ch[e.dataset.ci].init=+e.value||0;save();renderSheet();});
 S.querySelectorAll('[data-sa]').forEach(e=>e.onchange=()=>{const sk=e.dataset.sa,a=c.skills[sk]||0,nv=Math.max(0,+e.value||0);if(nv===a)return;if(nv<a){if(!isGM()){toast('Понизить навык может только мастер. Чтобы вернуть опыт за покупку — «↶ Журнал и отмена трат».');renderSheet();return;}c.skills[sk]=nv;(c.log=c.log||[]).push({t:Date.now(),x:0,w:sk+': мастер понизил с '+a+' до '+nv+' (опыт не возвращается)'});save();renderSheet();return;}
  let cost=0;for(let k=a;k<nv;k++)cost+=skillCost(c,sk,k);const inC=skillInCareer(c,sk),what=sk+' +'+(nv-a)+' (с '+a+' до '+nv+')'+(inC?'':', вне карьеры — двойная цена');
  if(isGM()){if(confirm(what+'.\nСписать '+cost+' опыта? ОК — списать, Отмена — выдать бесплатно (решение мастера).')){if(!spend(cost,sk+' +'+(nv-a),{k:'sk',s:sk,n:nv-a})){renderSheet();return;}}}
  else{if(!confirm(what+'.\nЭто стоит '+cost+' опыта (свободно: '+(c.xp.cur||0)+'). Списать?')){renderSheet();return;}if(!spend(cost,sk+' +'+(nv-a),{k:'sk',s:sk,n:nv-a})){renderSheet();return;}}
  c.skills[sk]=nv;save();renderSheet();});
 S.querySelectorAll('[data-r]').forEach(e=>e.oninput=()=>{const [a,i,f]=e.dataset.r.split(':');c[a][+i][f]=e.value;save();});
 S.querySelectorAll('[data-r]').forEach(e=>e.onchange=()=>{if(/:(enc|ap)$/.test(e.dataset.r))renderSheet();});
 S.querySelectorAll('[data-rd]').forEach(e=>e.onclick=()=>{const [a,i]=e.dataset.rd.split(':');c[a].splice(+i,1);save();renderSheet();});
 S.querySelectorAll('[data-ap]').forEach(e=>e.onchange=()=>{c.apOver=c.apOver||{};const v=e.value.trim();if(v==='')delete c.apOver[e.dataset.ap];else c.apOver[e.dataset.ap]=v;save();renderSheet();});
 S.querySelectorAll('[data-vd]').forEach(e=>e.onclick=()=>{c.viceDays=Math.max(0,(c.viceDays||0)+(+e.dataset.vd));save();renderSheet();});
 if(q('s-vice'))q('s-vice').onclick=()=>openRoll(c,{kind:'char',sel:8,action:'Порок (еда)',preset:(c.viceDays?[{l:'Дней без обжорства: '+c.viceDays,v:-20*c.viceDays}]:[])});
 S.querySelectorAll('[data-w]').forEach(e=>e.onclick=()=>{const mw=maxWounds(c);let v=(c.wounds==null?mw:c.wounds)+(+e.dataset.w);c.wounds=Math.max(0,Math.min(mw,v));save();renderSheet();});
 S.querySelectorAll('[data-ca]').forEach(e=>e.onclick=()=>{const i=+e.dataset.ca,x=c.ch[CK[i]],inC=careerChars(c).includes(i),cost=chCost(c,i,x.adv||0,inC);if(!inC&&!confirm('Это вне карьеры — двойная цена ('+cost+'). Продолжить?'))return;if(isOgre(c)&&OGRE_SOFT.includes(i)&&chVal(c,i)>=35&&!confirm('Огр: '+r.chars[i][1]+' выше 35 — только с разрешения мастера (домашнее правило). Мастер разрешил?'))return;if(spend(cost,CK[i]+' +1',{k:'ch',i})){x.adv=(x.adv||0)+1;save();renderSheet();}});
 S.querySelectorAll('[data-newsp]').forEach(e=>{const go=()=>{const sp=e.value.replace(/[()]/g,'').trim();if(!sp)return;const k=base(e.dataset.newsp)+' ('+sp+')';if(Object.keys(c.skills).some(x=>lc(x)===lc(k))){toast('Такой навык уже есть');return;}c.skills[k]=0;save();renderSheet();toast('Добавлен «'+k+'» — развивай за опыт (карьерная цена)');};e.onchange=go;e.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();e.onchange=null;go();}};});
 S.querySelectorAll('[data-sk]').forEach(e=>e.onclick=()=>{let s=e.dataset.sk;if(!(s in c.skills)&&/\((люб|.*или)/.test(s)){const sp=prompt('Специализация навыка «'+s+'»:','');if(!sp||!sp.trim())return;s=base(s)+' ('+sp.trim()+')';if(s in c.skills){toast('Такой навык уже есть');return;}}const a=c.skills[s]||0,inC=skillInCareer(c,s),cost=skillCost(c,s,a);if(a===0&&!ogreOK(c,s,false))return;if(!inC&&!confirm('Навык вне карьеры — двойная цена ('+cost+'). Продолжить?'))return;if(spend(cost,s+' +1',{k:'sk',s})){c.skills[s]=a+1;save();renderSheet();}});
 S.querySelectorAll('[data-ta]').forEach(e=>e.onclick=()=>{let t=e.dataset.ta;if(needsSpec(t)){const sp=prompt('Уточни: '+t);if(!sp)return;t=base(t)+' ('+sp+')';}const n=talLvl(c,base(t)),cost=100*(n+1);if(!ogreOK(c,t,true))return;if(base(t)==='Высшая магия'&&(!hasTal(c,'Благословлённый Ишей')||!Object.keys(c.skills||{}).some(k=>/^Концентрация \(кха/i.test(k)))){toast('Для «Высшей магии» нужны талант «Благословлённый Ишей» и навык Концентрация (кхаиш)');return;}if(hasTal(c,'Устойчивость к магии')&&['Школа магии','Магия Хаоса','Благословение','Божественное вмешательство','Простейшая магия','Ведьма'].includes(base(t))){toast('«Устойчивость к магии» не даёт изучить «'+base(t)+'»');return;}if(spend(cost,t,{k:'ta',t})){c.talents[t]=(c.talents[t]||0)+1;if(base(t)==='Фортуна')c.fortune=(c.fortune||0)+1;if(base(t)==='Твёрдость духа')c.resolve=(c.resolve||0)+1;save();renderSheet();}});
 const injTab=z=>R().injuries[z.includes('рук')?'Руки':z.includes('ног')?'Ноги':z];
 const fillPick=()=>{const sel=q('s-ipick');if(!sel)return;const T=injTab(q('s-izone').value);sel.innerHTML='<option value="">— или выбрать из таблицы —</option>'+T.map((x,i)=>'<option value="'+i+'">'+String(x[0]).padStart(2,'0')+'–'+(x[1]===100?'00':x[1])+' '+E(x[2])+' (урон '+x[3]+')</option>').join('');};
 const addInj=(z,x,v)=>{(c.injuries=c.injuries||[]).push({zone:z,name:x[2],dmg:String(x[3]),eff:x[4],heal:'',roll:v||null});if(typeof x[3]==='number'){const mw=maxWounds(c);c.wounds=Math.max(0,(c.wounds==null?mw:c.wounds)-x[3]);}save();renderSheet();toast((v?'Выпало '+v+': ':'')+x[2]+(typeof x[3]==='number'?' — −'+x[3]+' здоровья':' — смерть'));};
 if(q('s-izone')&&R().injuries){q('s-izone').onchange=fillPick;fillPick();
  q('s-iroll').onclick=()=>{const z=q('s-izone').value,v=d100(),x=injTab(z).find(t=>v>=t[0]&&v<=t[1]);addInj(z,x,v);};
  q('s-iadd').onclick=()=>{const i=q('s-ipick').value;if(i==='')return;addInj(q('s-izone').value,injTab(q('s-izone').value)[+i]);};
  q('s-ifree').onclick=()=>{(c.injuries=c.injuries||[]).push({zone:q('s-izone').value,name:'',dmg:'',eff:'',heal:''});save();renderSheet();};}
 if(q('s-hint'))q('s-hint').onclick=e=>{e.preventDefault();try{localStorage.setItem('rv_hphint',hintOff()?'on':'off');}catch(x){}renderSheet();};
 if(q('s-dmg'))q('s-dmg').onclick=()=>dmgDlg(c);
 if(q('s-heal'))q('s-heal').onclick=()=>{const v=parseInt(prompt('Сколько здоровья восстановить?')||'0');if(!v)return;const mw=maxWounds(c);c.wounds=Math.min(mw,(c.wounds==null?mw:c.wounds)+v);save();renderSheet();};
 S.querySelectorAll('[data-ren]').forEach(e=>e.onchange=()=>{const old=e.dataset.ren,sp=e.value.trim(),nk=base(old)+(sp?' ('+sp+')':'');if(nk===old)return;if(nk in c.skills){toast('Такой навык уже есть');renderSheet();return;}const v=c.skills[old];const o={};for(const k in c.skills)o[k===old?nk:k]=k===old?v:c.skills[k];c.skills=o;save();renderSheet();});
 S.querySelectorAll('[data-aoff]').forEach(e=>e.onclick=()=>{const a=c.armour[+e.dataset.aoff];if(!a)return;armOff(c,+e.dataset.aoff);save();renderSheet();toast('«'+a.name+'» снят — теперь в «Снаряжении», полный вес');});
 S.querySelectorAll('[data-aon]').forEach(e=>e.onclick=()=>{const t=c.trappings[+e.dataset.aon];if(!t)return;armOn(c,+e.dataset.aon);save();renderSheet();toast('«'+t.name+'» надет — теперь в «Бой и броня», вес −1');});
 S.querySelectorAll('[data-fxend]').forEach(e=>e.onclick=()=>fxEnd(c,e.dataset.fxend,true));S.querySelectorAll('[data-fxdel]').forEach(e=>e.onclick=()=>fxEnd(c,e.dataset.fxdel,false));
 S.querySelectorAll('[data-tbase]').forEach(e=>e.onchange=()=>{const t=c.trappings[+e.dataset.tbase];if(!t)return;const v=e.value.trim();if(v)t.base=v;else delete t.base;if(v&&!consRef(t))toast('Такого снадобья в книге нет — проверь название');save();renderSheet();});
 S.querySelectorAll('[data-tuse]').forEach(e=>e.onclick=()=>consApply(c,+e.dataset.tuse));
 if(q('s-slaxe'))q('s-slaxe').onclick=()=>{const r=wpnRef('Топор Убийцы');if(!r)return;const i=(c.weapons||[]).findIndex(w=>/двуручн(ый|ое) (топор|оружие)/i.test(w.name||''));if(i>=0&&confirm('Заменить «'+c.weapons[i].name+'» на Топор Убийцы?'))c.weapons.splice(i,1);(c.weapons=c.weapons||[]).push({name:r.name,group:r.group,enc:r.enc,reach:r.reach,dmg:r.dmg,q:r.q});save();renderSheet();toast('Топор Убийцы в руках');};
 S.querySelectorAll('[data-woff]').forEach(e=>e.onclick=()=>{const w=c.weapons[+e.dataset.woff];if(!w)return;wpnOff(c,+e.dataset.woff);save();renderSheet();toast('«'+(w.name||'Оружие')+'» убрано в «Снаряжение»');});
 S.querySelectorAll('[data-won]').forEach(e=>e.onclick=()=>{const t=c.trappings[+e.dataset.won];if(!t)return;const ok=wpnRef(t.base)||wpnRef(t.name)||t.wpn;wpnOn(c,+e.dataset.won);save();renderSheet();toast('«'+(t.name||'Оружие')+'» теперь в «Бой и броня»'+(ok?'':' — заполни урон и свойства'));});
 S.querySelectorAll('[data-tk]').forEach(e=>e.onchange=()=>{const t=c.trappings[+e.dataset.tk];if(!t)return;const v=e.value;if(v)t.kind=v;else delete t.kind;if(v!=='w')delete t.wpn;if(v!=='a')delete t.arm;if(v==='w'||v==='a')delete t.worn;save();renderSheet();});
 S.querySelectorAll('[data-base]').forEach(e=>e.onchange=()=>{const [arr,i]=e.dataset.base.split(':'),x=(c[arr]||[])[+i];if(!x)return;const ref=(arr==='weapons'?wpnRef:armRef)(e.value);const v=ref?ref.name:e.value.trim();if(v)x.base=v;else delete x.base;if(ref){const F=arr==='weapons'?['group','enc','reach','dmg','q']:['loc','enc','ap','q'];let fill=0;F.forEach(f=>{if(x[f]==null||x[f]===''){x[f]=ref[f];fill++;}});if(fill)toast('Пустые поля заполнены из книги: '+ref.name);}else if(v)toast('Такого предмета в книге нет — проверь название');save();renderSheet();});
 S.querySelectorAll('[data-tw]').forEach(e=>e.onchange=()=>{const t=c.trappings[+e.dataset.tw];if(!t)return;if(e.checked)t.worn=true;else delete t.worn;save();renderSheet();});
 S.querySelectorAll('[data-carx]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();if(!isGM())return;const k=e.dataset.carx,L=c.carSk=c.carSk||[],i=L.findIndex(x=>lc(x)===lc(k));if(i>=0)L.splice(i,1);else L.push(k);save();renderSheet();toast(i>=0?'«'+k+'» снова вне карьеры':'«'+k+'» теперь карьерный для '+(c.name||'героя'));});
 S.querySelectorAll('[data-skd]').forEach(e=>e.onclick=()=>{const s=e.dataset.skd;const a=c.skills[s]||0;if(a&&!isGM()){toast('В навыке уже '+a+' шагов. Сначала верни опыт: «↶ Журнал и отмена трат» — или попроси мастера убрать навык.');return;}if(!confirm((removable(s)||R().groups.includes(s)?'Убрать навык «'+s+'»':'Сбросить шаги навыка «'+s+'» до 0')+(a?' ('+a+' шагов развития пропадут; опыт не вернётся)':'')+'?'))return;delete c.skills[s];if(a)(c.log=c.log||[]).push({t:Date.now(),x:0,w:'Мастер убрал навык «'+s+'» ('+a+' шагов, опыт не возвращён)'});save();renderSheet();});
 S.querySelectorAll('[data-td]').forEach(e=>e.onclick=ev=>{ev.preventDefault();const t=e.dataset.td;if(!confirm('Убрать талант «'+t+'»?'))return;if(c.talents[t]>1)c.talents[t]--;else delete c.talents[t];save();renderSheet();});
 if(q('s-addsk'))q('s-addsk').onclick=()=>{const v=q('s-newsk').value.trim();if(!v)return;if(!(v in c.skills)&&!ogreOK(c,v,false))return;if(!(v in c.skills))c.skills[v]=0;save();renderSheet();};
 if(q('s-addtal'))q('s-addtal').onclick=()=>{const v=q('s-othtal').value.trim();if(!v)return;if(!ogreOK(c,v,true))return;if(H.adv){const n=talLvl(c,base(v)),cost=100*(n+1)*(talInCareer(c,v)?1:2);if(!confirm('Талант вне карьеры обычно берут только по решению мастера (через «необычные штудии»). Списать '+cost+' опыта?'))return;if(!spend(cost,v,{k:'ta',t:v}))return;}else{const n=talLvl(c,base(v)),inC=talInCareer(c,v),cost=100*(n+1)*(inC?1:2);if(isGM()){if(confirm('Списать за «'+v+'» '+cost+' опыта'+(inC?'':' (вне карьеры — вдвое)')+'?\n\nОК — списать · Отмена — добавить без списания (правка мастера)')){if(!spend(cost,v,{k:'ta',t:v}))return;}}else{if(!confirm('«'+v+'» стоит '+cost+' опыта'+(inC?'':' (вне карьеры — вдвое, по решению мастера)')+'. Списать?'))return;if(!spend(cost,v,{k:'ta',t:v}))return;}}c.talents[v]=(c.talents[v]||0)+1;if(base(v)==='Фортуна')c.fortune=(c.fortune||0)+1;if(base(v)==='Твёрдость духа')c.resolve=(c.resolve||0)+1;save();renderSheet();};
 if(q('s-wadd'))q('s-wadd').onclick=()=>{const i=q('s-wsel').value;if(i==='')return;const w=r.weapons[+i];c.weapons.push({name:w.name,group:w.group,enc:w.enc,reach:w.reach,dmg:w.dmg,q:w.q});save();renderSheet();};
 if(q('s-wfree'))q('s-wfree').onclick=()=>{c.weapons.push({name:'',group:'',enc:'',reach:'',dmg:'',q:''});save();renderSheet();};
 if(q('s-aadd'))q('s-aadd').onclick=()=>{const i=q('s-asel').value;if(i==='')return;const a=r.armour[+i];c.armour.push({name:a.name,loc:a.loc,enc:a.enc,ap:a.ap,q:a.q});save();renderSheet();};
 if(q('s-tadd'))q('s-tadd').onclick=()=>{c.trappings.push({name:'',enc:''});save();renderSheet();};if(q('s-gsel')){const gs=q('s-gsel'),pick=()=>shopItem(gs.value);gs.onchange=()=>{const g=pick();q('s-gprev').innerHTML=g?E(g.price+(g.w&&g.w!=='0'?' · вес '+g.w:'')+(g.a?' · '+g.a:'')):'';q('s-gadd').style.display=q('s-gbuy').style.display=g?'':'none';};
  const put=g=>{c.trappings.push(Object.assign({name:g.n,enc:g.w==='0'?'':g.w},g.d?{d:g.d}:{}));};
  q('s-gadd').onclick=()=>{const g=pick();if(!g)return;put(g);save();renderSheet();};
  q('s-gbuy').onclick=()=>{const g=pick();if(!g)return;if(!g.pen){toast('Цена не указана — добавь через «Взять» и спиши деньги вручную');return;}const m=c.money||(c.money={g:0,s:0,b:0}),have=(+m.g||0)*240+(+m.s||0)*12+(+m.b||0);if(have<g.pen){toast('Не хватает денег: нужно '+g.price);return;}let r=have-g.pen;m.g=Math.floor(r/240);r%=240;m.s=Math.floor(r/12);m.b=r%12;put(g);save();renderSheet();toast('Куплено: '+g.n+' за '+g.price);};}
 if(q('s-smg'))q('s-smg').onclick=()=>mgPick(c,{title:'Заклинания и молитвы для: '+(c.name||'героя')},renderSheet);
 q('hz').querySelectorAll('[data-mi]').forEach(b=>b.onclick=()=>mgInfo(b.dataset.mi));mgSheetBind(c,q('hz'));if(q('s-frz'))q('s-frz').onclick=()=>{if(c.frenzy){c.frenzy=false;condSet(c,'fatig',condN(c,'fatig')+1);toast('Ярость прошла: +1 Усталость');}else{c.frenzy=true;toast('🔥 В ярости');}save();renderSheet();};cqBind(c,q('hz'));markBind(c,q('hz'));starBind(c,q('hz'));baBind(c,q('hz'));inBind(c,q('hz'));
 if(q('s-sadd'))q('s-sadd').onclick=()=>{(c.spells=c.spells||[]).push({name:'',cn:'',range:'',target:'',dur:'',eff:''});save();renderSheet();};
 if(q('s-xptake'))q('s-xptake').onclick=async()=>{const v=Math.abs(parseInt(prompt('Сколько опыта забрать? (снимается со свободного)')||'0'));if(!v)return;if(v>(c.xp.cur||0)){toast('Свободного опыта только '+(c.xp.cur||0)+'. Сначала отмени траты в журнале.');return;}clearTimeout(H.saveT);try{const f=await xpApply(c,-v,{w:'забрано мастером'});H.cur=f;renderSheet();toast('−'+v+' опыта — сохранено');}catch(e){toast('Не сохранилось: '+(e.message||e));}};
 if(q('s-xplog'))q('s-xplog').onclick=()=>{q('s-xpmenu').classList.add('hidden');xpLogDlg(c);};
 if(q('s-xpgive'))q('s-xpgive').onclick=async()=>{const v=parseInt(prompt('Сколько опыта выдать? (можно с минусом)')||'0');if(!v)return;clearTimeout(H.saveT);try{const f=await xpApply(c,v,{w:v<0?'забрано мастером':'выдано мастером'});H.cur=f;renderSheet();toast((v>0?'+':'')+v+' опыта — сохранено');}catch(e){toast('Не сохранилось: '+(e.message||e));}};
 if(q('s-car'))q('s-car').onclick=careerDlg;
 if(canEdit(c))bindActions(c);}
function dmgDlg(c){const r=R(),AP=apByLoc(c),TB=B(chVal(c,3));
 const box=document.createElement('div');box.className='parch';box.style.cssText='position:fixed;z-index:2500;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,92vw)';
 const Z=['Голова','Левая рука','Правая рука','Торс','Левая нога','Правая нога'];
 box.innerHTML='<h2 style="font-size:24px">Получить урон</h2><div class="grid g2"><div><label>Урон</label><input type="number" id="dg-v" value="" class="num" style="width:90px"></div><div><label>Зона попадания</label><select id="dg-z">'+Z.map(z=>'<option>'+z+'</option>').join('')+'</select></div></div>'+
 '<p style="margin:12px 0 4px"><label style="display:inline;text-transform:none;letter-spacing:0;font-size:14px"><input type="checkbox" id="dg-tb" checked style="width:auto"> вычесть РВ ('+TB+') и КБ зоны</label></p>'+(talLvl(c,'Живучесть')?'<p class="mut" style="margin:0">🎓 Живучесть: урон ещё −'+talLvl(c,'Живучесть')+' (но не меньше 1)</p>':'')+
 '<p class="mut" id="dg-sum"></p><div class="rowx" style="justify-content:flex-end;margin-top:10px"><button class="btn g" id="dg-x">Отмена</button><button class="btn" id="dg-go">Нанести</button></div>';
 document.body.appendChild(box);const close=()=>box.remove();
 const calc=()=>{const v=+q('dg-v').value||0,z=q('dg-z').value,red=q('dg-tb').checked?TB+(AP[z]||0)+talLvl(c,'Живучесть'):talLvl(c,'Живучесть');const d=Math.max(v>0?1:0,v-red);const mw=maxWounds(c),cur=c.wounds==null?mw:c.wounds,over=d-cur;
  q('dg-sum').innerHTML=v?('Потеря здоровья: <b>'+d+'</b> ('+cur+' → '+Math.max(0,cur-d)+')'+(over>0?'<br><b style="color:var(--rub)">Уходит в минус на '+over+' — травма'+(over<TB?' (−20 к броску, минус меньше РВ)':'')+'</b>':'')):'';return{d,over,z,cur};};
 ['dg-v','dg-z','dg-tb'].forEach(id=>q(id).oninput=q(id).onchange=calc);setTimeout(()=>q('dg-v').focus(),50);
 q('dg-x').onclick=close;
 q('dg-go').onclick=()=>{const {d,over,z,cur}=calc();if(!d){close();return;}c.wounds=Math.max(0,cur-d);let msg='−'+d+' здоровья';
  if(over>0&&!r.injuries){msg+=' · уход в минус — травма (обнови страницу, чтобы бросать её здесь)';}
  else if(over>0){let v=d100();if(over<TB)v=Math.max(1,v-20);const T=r.injuries[z.includes('рук')?'Руки':z.includes('ног')?'Ноги':z];const x=T.find(t=>v>=t[0]&&v<=t[1]);
   (c.injuries=c.injuries||[]).push({zone:z,name:x[2],dmg:String(x[3]),eff:x[4],heal:'',roll:v});if(typeof x[3]==='number')c.wounds=0;msg+=' · травма ('+v+'): '+x[2];}
  save();close();renderSheet();toast(msg);};}
/* условия входа в особые карьеры (эльфийский маг — после 4-й ступени Мага) */
function careerReq(c,x){if(x.allow&&!(x.allow.includes(c.race)||x.roll[c.race]))return '«'+x.name+'» — только для: '+x.allow.map(k=>R().races[k]?R().races[k].plural||R().races[k].name:k).join(', ');
 if(x.req){const rc=R().careers.find(k=>k.name===x.req.career);const had=rc&&((c.careerId===rc.id&&(c.level||1)>=x.req.level)||(c.path||[]).some(p=>p.id===rc.id&&p.level>=x.req.level));if(!had)return 'сначала пройди «'+x.req.career+'» до '+x.req.level+'-й ступени';}
 return '';}
/* снаряжение новой ступени: по книге его надо раздобыть — предлагаем вписать */
function offerTrap(c,l,cls){const r=R();let L=[...(l&&l.trappings||[])];if(cls&&r.classTrappings[cls])L=[...r.classTrappings[cls],...L];
 const have=(c.trappings||[]).map(t=>lc(t.name));L=L.filter(t=>!have.includes(lc(t)));if(!L.length)return;
 if(confirm('Снаряжение ступени «'+l.name+'»'+(cls?' и класса «'+cls+'»':'')+':\n• '+L.join('\n• ')+'\n\nПо книге его ещё надо раздобыть — купить, получить от покровителя или в бою. Вписать в имущество сейчас?'))L.forEach(t=>(c.trappings=c.trappings||[]).push({name:t,enc:''}));}
function careerDlg(){const c=H.cur,r=R(),k=career(c),L=c.level||1;if(!k){toast('Карьера героя не найдена в правилах — выбери её заново в режиме правки (поле карьеры).');return;}const done=levelDone(c);
 const box=document.createElement('div');box.className='parch';box.style.cssText='position:fixed;z-index:2500;left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,92vw);max-height:84vh;overflow:auto';
 let h='<h2>Перемены в карьере</h2><p class="mut">Ступень '+(done?'завершена — переход стоит 100 опыта.':'не завершена — подняться на следующую ступень нельзя, а смена карьеры стоит 200 опыта.')+' Смена класса — ещё +100.</p>';
 const miss=done?[]:levelMissing(c);
 if(L<k.levels.length)h+=done?'<p><button class="btn" data-next="1">Перейти на ступень «'+E(k.levels[L].name)+'» (100)</button></p>':'<p class="note warnn">🔒 Подняться на ступень «'+E(k.levels[L].name)+'» можно только после завершения текущей. Не хватает: '+E(miss.join('; '))+'.</p>'+(isGM()?'<p><button class="btn g" data-next="1">🗝 Мастер разрешает всё равно (100)</button></p>':'');
 h+='<label>Или сменить карьеру</label><select id="cd-sel"><option value="">—</option>'+r.careers.filter(x=>!(x.gmOnly&&!isGM())&&!(x.ogreOnly&&c.race!=='ogre')).map(x=>'<option value="'+x.id+'">'+E(x.name)+' ('+E(x.cls)+')'+(x.gmOnly?' 🗝':'')+(x.req?' 🔒':'')+'</option>').join('')+'</select><div id="cd-info"></div><div class="rowx" style="margin-top:12px;justify-content:flex-end"><button class="btn g" id="cd-x">Закрыть</button><button class="btn" id="cd-go">Сменить</button></div>';
 box.innerHTML=h;document.body.appendChild(box);
 const close=()=>box.remove();q('cd-x').onclick=close;
 const nb=box.querySelector('[data-next]');if(nb)nb.onclick=()=>{if(!done&&!confirm('Ступень не завершена. Разрешить подъём как мастер?'))return;if(!spend(100,'ступень '+(L+1),{k:'lvl',prev:{careerId:c.careerId,level:L}}))return;c.level=L+1;(c.path=c.path||[]).push({id:k.id,level:L+1});offerTrap(c,k.levels[L],null);save();close();renderSheet();};
 q('cd-sel').onchange=()=>{const x=r.cmap[+q('cd-sel').value];const rq=x?careerReq(c,x):'';q('cd-info').innerHTML=x?(rq?'<p class="note warnn">🔒 '+E(rq)+'</p>':'')+(x.req?'<p class="mut">Навыки и таланты прежней карьеры остаются с уже вложенными шагами развития; дальше развиваешь новые.</p>':'')+careerBlock(x,0):'';};
 q('cd-go').onclick=()=>{const x=r.cmap[+q('cd-sel').value];if(!x)return;const rq=careerReq(c,x);if(rq&&!isGM()){toast(rq);return;}if(rq&&!confirm('Условие не выполнено: '+rq+'\nМастер разрешает всё равно?'))return;const cost=(done?100:200)+(x.cls!==k.cls?100:0);if(!confirm('Сменить карьеру на «'+x.name+'» (ступень 1, '+cost+' опыта)?'))return;if(!spend(cost,'карьера: '+x.name,{k:'lvl',prev:{careerId:c.careerId,level:c.level||1}}))return;c.careerId=x.id;c.level=1;(c.path=c.path||[]).push({id:x.id,level:1});offerTrap(c,x.levels[0],x.cls!==k.cls?x.cls:null);save();close();renderSheet();};}
function printSheet(){const w=window.open('','_blank');const s=q('sheet').cloneNode(true);s.querySelectorAll('.edonly,.plus,.rm,.cost').forEach(e=>e.remove());
 s.querySelectorAll('input,textarea').forEach(e=>{const sp=document.createElement('span');sp.textContent=e.value;e.replaceWith(sp);});
 w.document.write('<html><head><title>'+E(H.cur.name)+'</title>'+[...document.querySelectorAll('style,link[rel=stylesheet]')].map(x=>x.outerHTML).join('')+'<style>body{background:#fff;margin:0}.parch{box-shadow:none}@page{margin:10mm}</style></head><body>'+s.outerHTML+'</body></html>');w.document.close();setTimeout(()=>w.print(),600);}

/* ---------- запуск ---------- */
shell();setTimeout(()=>{try{map.invalidateSize();}catch(e){}},100);
window.RV_HEROES_JOIN=joinCloud;
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#h-acc')){e.preventDefault();accMenu();}});
/* ===== подсказки талантов при наведении: любое упоминание таланта в Книге героев и окнах ===== */
(function(){let RX=null,MAP=null;const SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|H1|CODE|TH)$/;
 function build(){const r=R&&R();if(!r||!r.talents)return false;MAP={};Object.keys(r.talents).forEach(n=>{MAP[lc(n)]=n;});
  const names=Object.keys(r.talents).filter(n=>n.length>3).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\!]/g,'\\$&'));
  RX=new RegExp('(^|[^а-яёa-z])('+names.join('|')+')(?![а-яёa-z])','gi');return true;}
 function wrap(root){if(!RX&&!build())return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||!n.nodeValue||n.nodeValue.length<4)return 2;for(let e=p;e&&e!==root.parentNode;e=e.parentNode){if(e.nodeType!==1)continue;if(SKIP.test(e.tagName)||e.classList.contains('tags')||e.classList.contains('tt')||e.id==='ttip'||e.id==='gtr'||e.isContentEditable)return 2;}RX.lastIndex=0;return RX.test(n.nodeValue)?1:2;}});
  const list=[];while(w.nextNode())list.push(w.currentNode);
  list.forEach(n=>{const t=n.nodeValue,f=document.createDocumentFragment();let last=0;RX.lastIndex=0;let m;while((m=RX.exec(t))){const st=m.index+m[1].length;f.appendChild(document.createTextNode(t.slice(last,st)));const sp=document.createElement('span');sp.className='tt';sp.dataset.tt=MAP[lc(m[2])]||m[2];sp.textContent=m[2];f.appendChild(sp);last=st+m[2].length;}f.appendChild(document.createTextNode(t.slice(last)));n.parentNode.replaceChild(f,n);});
  root.querySelectorAll&&root.querySelectorAll('option').forEach(o=>{if(o.title)return;RX.lastIndex=0;const m=RX.exec(o.textContent);if(m){const i=talInfo(m[2]);if(i&&i.desc)o.title=i.name+': '+i.desc;}});}
 const tip=document.createElement('div');tip.id='ttip';document.body.appendChild(tip);
 function show(el,x,y){const i=talInfo(el.dataset.tt);if(!i)return;tip.innerHTML='<b>'+E(i.name)+'</b>'+(i.max?'<span> · макс.: '+E(i.max)+'</span>':'')+(i.tests?'<div class="tt2">Проверки: '+E(i.tests)+'</div>':'')+'<div>'+E(i.desc||'')+'</div>';tip.style.display='block';
  const W=innerWidth,H=innerHeight,r=tip.getBoundingClientRect();let L=x+14,T=y+16;if(L+r.width>W-8)L=W-r.width-8;if(T+r.height>H-8)T=y-r.height-12;tip.style.left=Math.max(8,L)+'px';tip.style.top=Math.max(8,T)+'px';}
 document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('.tt');if(el)show(el,e.clientX,e.clientY);else tip.style.display='none';});
 document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.tt');if(el&&matchMedia('(hover:none)').matches&&!el.closest('button,a,label,[data-ta],[data-td]')){show(el,e.clientX,e.clientY);e.stopPropagation();}else if(!el)tip.style.display='none';},true);
 let pend=0;const run=()=>{pend=0;const h=document.getElementById('heroes');if(h)wrap(h);document.querySelectorAll('body>.parch,#rollbox').forEach(wrap);};
 new MutationObserver(ms=>{if(ms.every(m=>m.target.id==='ttip'||[...m.addedNodes].every(n=>n.nodeType===1&&n.classList&&n.classList.contains('tt')||n.nodeType===3&&m.target.classList&&m.target.classList.contains('tt'))))return;if(!pend){pend=1;requestAnimationFrame(run);}}).observe(document.body,{childList:true,subtree:true});
})();
})();
</script>

