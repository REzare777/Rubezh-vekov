/* ===================== ЗАДАНИЯ (только мастер) =====================
   Основа арок лежит в зашифрованной части мастера (D.QUESTS). Правки мастера — поверх основы:
   в общей базе (таблица rv_quest) или, если её нет, в этом браузере. */
const QS={o:{},cloud:false,err:'',ok:false};
const QTABS=[['obzor','🧭 Обзор'],['chain','⛓ Цепочка'],['npc','👥 НПС'],['minor','🧑 Второстепенные'],['map','🗺 Карты'],['scale','🌡 Шкалы'],['ref','📚 Справочник'],['notes','📝 Заметки']];
const QST=['черновик','готово','идёт','сыграно','пропущено'];
function qBase(){try{return (typeof D!=='undefined'&&D&&Array.isArray(D.QUESTS))?D.QUESTS:[];}catch(e){return [];}}
async function qLoad(){QS.o={};QS.cloud=false;QS.err='';
 if(H.mode==='cloud'&&H.sb){const {data,error}=await H.sb.from('rv_quest').select('k,data');if(!error){QS.cloud=true;data.forEach(r=>QS.o[r.k]=r.data);QS.ok=true;return;}QS.err=error.message||String(error);}
 try{QS.o=JSON.parse(localStorage.getItem('rv_quest')||'{}');}catch(e){QS.o={};}QS.ok=true;}
async function qSet(k,v){if(v==null)delete QS.o[k];else QS.o[k]=v;
 if(QS.cloud){const r=v==null?await H.sb.from('rv_quest').delete().eq('k',k):await H.sb.from('rv_quest').upsert({k,data:v});if(r.error){toast('Не сохранилось: '+r.error.message);throw r.error;}}
 else{try{localStorage.setItem('rv_quest',JSON.stringify(QS.o));}catch(e){}}}
function qPatch(qid,kind,id,p){const k=qid+'/'+kind+'/'+id;return qSet(k,Object.assign({},QS.o[k]||{},p));}
function qItems(qid,kind,base){const pre=qid+'/'+kind+'/';const L=(base||[]).map(b=>{const o=QS.o[pre+b.id];return o?Object.assign({},b,o,{_mod:true}):Object.assign({},b);});
 Object.keys(QS.o).forEach(k=>{if(!k.startsWith(pre))return;const id=k.slice(pre.length);if(!(base||[]).some(b=>b.id===id))L.push(Object.assign({id,_new:true},QS.o[k]));});
 return L;}
function qList(){const L=qBase().map(q=>Object.assign({},q,QS.o[q.id+'/meta']||{}));
 Object.keys(QS.o).forEach(k=>{const m=k.match(/^([^/]+)\/meta$/);if(m&&!L.some(q=>q.id===m[1]))L.push(Object.assign({id:m[1],secs:[],links:[],npcs:[],maps:[],branch:[]},QS.o[k]));});
 return L.filter(q=>!q.del);}
function qGet(id){return qList().find(q=>q.id===id);}
function qState(Q){return Object.assign({kotel:0,zak:0,zakh:0,part:0,checks:{},def:{},sq:0},Q.state0||{},QS.o[Q.id+'/state']||{});}
function qSaveState(Q,p){const s=Object.assign({},QS.o[Q.id+'/state']||{},p);return qSet(Q.id+'/state',s);}
function qNew(){return 'c'+Date.now().toString(36)+Math.floor(Math.random()*90+10);}

/* профили НПС заданий — в общий бестиарий (скрыты из каталога, но доступны бою и экрану мастера) */
function bQStats(){if(!isGM()||!QS.ok&&!qBase().length)return [];const L=[];
 qList().forEach(Q=>qItems(Q.id,'npc',Q.npcs).forEach(n=>{if(n.del)return;
  if(n.stat){const base=n.bid&&(bFoes().concat(R().bestiary||[])).find(b=>b.id===n.bid);L.push(Object.assign({},n.stat,base?{id:base.id,g:base.g}:{hid:1,g:'Задания / '+Q.t}));}}));
 return L;}

/* ---------- разметка ---------- */
function qIndex(Q){const I=[];qItems(Q.id,'sec',Q.secs).filter(x=>!x.del).forEach(s=>{[s.t].concat(s.alias||[]).forEach(a=>I.push([lc(a),'sec:'+s.id]));});
 qItems(Q.id,'link',Q.links).filter(x=>!x.del).forEach(l=>{[l.t,l.o+' — '+l.t].concat(l.alias||[]).forEach(a=>I.push([lc(a),'link:'+l.id]));});
 qItems(Q.id,'npc',Q.npcs).filter(x=>!x.del).forEach(n=>{I.push([lc(n.name),'npc:'+n.id]);});
 I.push([lc('Цепочка — '+String(Q.t).replace(' — ',' ')),'tab:chain']);return I;}
function qWiki(h,Q){const I=Q._idx||(Q._idx=qIndex(Q));
 return h.replace(/!\[\[([^\]]+)\]\]/g,'<a href="#" data-qgo="tab:map">🗺 карта</a>').replace(/\[\[([^\]|¦]+)(?:[|¦]([^\]]+))?\]\]/g,(m,a,b)=>{const t=lc(a.trim()),hit=I.find(x=>x[0]===t)||I.find(x=>x[0].startsWith(t));const lab=E(b||a);return hit?'<a href="#" class="qwl" data-qgo="'+hit[1]+'">'+lab+'</a>':'<b>'+lab+'</b>';});}
function qMd(md,Q,key){const st=qState(Q),L=String(md||'').replace(/\[\[[^\]]*\]\]/g,m=>m.replace(/\\\|/g,'¦').replace(/\|/g,'¦')).split('\n');let h='',i=0,list=null,tn=0;
 const close=()=>{if(list){h+='</'+list+'>';list=null;}};const inl=s=>qWiki(mdInline(s),Q);
 while(i<L.length){const l=L[i];let m;
  if(/^```/.test(l)){close();i++;while(i<L.length&&!/^```/.test(L[i]))i++;i++;continue;}
  if(/^\|/.test(l)){close();const T=[];while(i<L.length&&/^\|/.test(L[i]))T.push(L[i++]);h+=qWiki(mdHtml(T.join('\n'),'q'+key+(tn++)),Q);continue;}
  if(/^>\s*\[!/.test(l)){close();i++;while(i<L.length&&/^>/.test(L[i]))i++;continue;}
  if((m=l.match(/^>\s?(.*)/))){close();h+='<blockquote class="qbq">'+inl(m[1])+'</blockquote>';}
  else if((m=l.match(/^(#{1,4})\s+(.*)/))){close();const n=Math.min(4,m[1].length+1);h+='<h'+n+' class="mdh">'+inl(m[2])+'</h'+n+'>';}
  else if((m=l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/i))){if(list!=='ul'){close();h+='<ul class="qcl">';list='ul';}const ck=key+':'+m[2].trim().slice(0,80),on=st.checks[ck]!=null?st.checks[ck]:m[1].toLowerCase()==='x';h+='<li><label><input type="checkbox" data-qck="'+E(ck)+'"'+(on?' checked':'')+'> '+inl(m[2])+'</label></li>';}
  else if((m=l.match(/^\s*[-*]\s+(.*)/))){if(list!=='ul'){close();h+='<ul>';list='ul';}h+='<li>'+inl(m[1])+'</li>';}
  else if((m=l.match(/^\s*\d+\.\s+(.*)/))){if(list!=='ol'){close();h+='<ol>';list='ol';}h+='<li>'+inl(m[1])+'</li>';}
  else if(l.trim()){close();h+='<p>'+inl(l)+'</p>';}else close();
  i++;}
 close();return h;}
const QHINT='Разметка: «## заголовок», «**жирный**», «*курсив*», «- список», «1. список», «- [ ] галочка», «> цитата», таблица «| a | b |», ссылка «[[Название|текст]]».';

/* ---------- вход ---------- */
function gmSecretOK(){try{return typeof GM!=='undefined'&&GM&&typeof D!=='undefined'&&D&&Array.isArray(D.QUESTS);}catch(e){return false;}}
async function gmSecretTry(){if(gmSecretOK())return true;let pw='';try{pw=sessionStorage.getItem('rv_pw')||'';}catch(e){}if(pw){try{await unlock(pw,true);}catch(e){}}return gmSecretOK();}
function gmSecretForm(title,after){H.view='questlock';q('hz').innerHTML='<div class="hbar"><h1>'+E(title)+'</h1></div><div class="parch" style="max-width:520px"><h2>Открыть данные мастера</h2><p class="mut">Ты вошёл как мастер, но сюжетные данные (задания, сюжетные враги, карты) зашифрованы отдельно. Введи пароль мастера один раз — до закрытия вкладки браузера он запомнится.</p><label>Пароль мастера</label><input type="password" id="gs-pw" autocomplete="current-password"><p id="gs-err" class="mut" style="color:var(--rub)"></p><div class="rowx" style="justify-content:flex-end"><button class="btn" id="gs-ok">Открыть</button></div></div>';
 const go=async()=>{const v=q('gs-pw').value;if(!v)return;q('gs-err').textContent='Проверяю…';let ok=false;try{ok=await unlock(v,true);}catch(e){}if(ok&&gmSecretOK())after();else q('gs-err').textContent='Неверный пароль';};
 q('gs-ok').onclick=go;q('gs-pw').onkeydown=e=>{if(e.key==='Enter')go();};q('gs-pw').focus();}
async function showQuests(){await show(true,'quest');if(!H.rulesOK)return;
 if(isGM()){if(!(await gmSecretTry())){gmSecretForm('Задания',async()=>{await qLoad();renderQuests();});return;}await qLoad();renderQuests();return;}
 H.view='questlock';q('hz').innerHTML='<div class="hbar"><h1>Задания</h1></div><div class="parch" style="max-width:460px"><h2>Только для мастера</h2><p class="mut">Задания и сюжетные арки открываются паролем мастера.</p><label>Пароль</label><input type="password" id="ql-pw" autocomplete="current-password"><p id="ql-err" class="mut" style="color:var(--rub)"></p><div class="rowx" style="justify-content:flex-end"><button class="btn" id="ql-ok">Открыть</button></div></div>';
 const go=async()=>{const v=q('ql-pw').value;if(!v)return;q('ql-err').textContent='Проверяю…';let ok=false;
  try{ok=await unlock(v,true);}catch(e){}if(H.sb){try{if(await joinCloud(v))ok=ok||H.role==='gm';}catch(e){}}
  if(ok&&isGM()){if(!(await gmSecretTry())){gmSecretForm('Задания',async()=>{await qLoad();renderQuests();});return;}await qLoad();renderQuests();}else q('ql-err').textContent='Неверный пароль';};
 q('ql-ok').onclick=go;q('ql-pw').onkeydown=e=>{if(e.key==='Enter')go();};q('ql-pw').focus();}

function qStoreLine(){return QS.cloud?'<span class="hst" title="Правки видны мастеру с любого устройства">☁ Правки — в общей базе</span>':'<span class="hst" style="color:#e0a060" title="'+E(QS.err||'')+'">⚠ Правки только в этом браузере'+(H.mode==='cloud'?' — выполни в Supabase файл tools/supabase_quests.sql':'')+'</span>';}

function renderQuests(){H.view='quest';const hz=q('hz');const Q=H.qid&&qGet(H.qid);
 if(!Q){H.qid='';const L=qList();
  let h='<div class="hbar"><h1>Задания</h1><button class="btn g s" id="q-add">＋ Новое задание</button><span class="sp"></span>'+qStoreLine()+'</div><div class="bcats">'+L.map(x=>'<a href="#" class="parch bcat qcat" data-qopen="'+E(x.id)+'"><div class="bcn" style="font-size:20px">'+E(x.t)+'</div><div class="mut">'+E(x.sub||'')+'</div><div class="mut bcs">'+qItems(x.id,'link',x.links).filter(l=>!l.del).length+' звеньев · '+qItems(x.id,'npc',x.npcs).filter(n=>!n.del).length+' НПС</div></a>').join('')+'</div>'+(L.length?'':'<p class="mut">Заданий пока нет.</p>');
  hz.innerHTML=h;hz.querySelectorAll('[data-qopen]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.qid=a.dataset.qopen;H.qtab='obzor';H.qsec='';renderQuests();});
  q('q-add').onclick=async()=>{const t=prompt('Название задания');if(!t)return;const id=qNew();await qSet(id+'/meta',{t,sub:'',custom:true});H.qid=id;H.qtab='obzor';renderQuests();};
  if(typeof navMark==='function')navMark();return;}
 Q._idx=null;const tab=H.qtab||'obzor';
 let h='<div class="hbar"><h1>'+E(Q.t)+'</h1><button class="btn g s" id="q-meta" title="Название и подпись">✎</button><span class="sp"></span>'+qStoreLine()+'</div>'+
  '<div class="bcrumb"><button class="btn bback" id="q-up">← Все задания</button><span class="mut">'+E(Q.sub||'')+'</span></div>'+
  '<div class="htabs">'+(Q.kind==='note'?QTABS.filter(t=>['obzor','ref','notes'].includes(t[0])):QTABS).map(([k,n])=>'<span class="htab'+(tab===k?' on':'')+'" data-qt="'+k+'">'+n+'</span>').join('')+'</div><div id="qbody"></div>';
 hz.innerHTML=h;
 hz.querySelectorAll('[data-qt]').forEach(t=>t.onclick=()=>{H.qtab=t.dataset.qt;H.qsec='';renderQuests();});
 q('q-up').onclick=()=>{H.qid='';renderQuests();};
 q('q-meta').onclick=()=>qEditForm('Задание',[['t','Название',Q.t],['sub','Подпись',Q.sub||'']],async v=>{await qSet(Q.id+'/meta',Object.assign({},QS.o[Q.id+'/meta']||{},v));renderQuests();},Q.custom?async()=>{if(!confirm('Удалить задание «'+Q.t+'» со всеми правками и заметками?'))return;for(const k of Object.keys(QS.o))if(k.startsWith(Q.id+'/'))await qSet(k,null);H.qid='';renderQuests();}:null);
 const B=q('qbody');
 ({obzor:qTabOverview,chain:qTabChain,npc:Z=>qTabNpc(Z,Q,'main'),minor:Z=>qTabNpc(Z,Q,'sec'),map:qTabMaps,scale:qTabScale,ref:qTabRef,notes:qTabNotes}[tab]||qTabOverview)(B,Q);
 qBindCommon(B,Q);if(typeof navMark==='function')navMark();}

function qBindCommon(Z,Q){mdBind(Z);
 Z.querySelectorAll('[data-qgo]').forEach(a=>a.onclick=ev=>{ev.preventDefault();const [t,id]=a.dataset.qgo.split(':');
  if(t==='tab'){H.qtab=id;H.qsec='';}else if(t==='sec'){H.qtab=id==='kotel'?'scale':'ref';H.qsec=id;}else if(t==='link'){H.qtab='chain';H.qsec=id;}else if(t==='npc'){const n=qItems(Q.id,'npc',Q.npcs).find(x=>x.id===id);H.qtab=n&&n.tier==='sec'?'minor':'npc';H.qsec=id;}
  renderQuests();setTimeout(()=>{const el=document.getElementById('q-'+H.qsec);if(el){el.scrollIntoView({block:'start'});if(el.tagName==='DETAILS')el.open=true;}},30);});
 Z.querySelectorAll('[data-qck]').forEach(c=>c.onchange=async()=>{const s=qState(Q);const ch=Object.assign({},s.checks,{[c.dataset.qck]:c.checked});await qSaveState(Q,{checks:ch});});}

/* ---------- общая форма правки ---------- */
function qEditForm(title,fields,save,del,extra){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 box.innerHTML='<div class="parch rolld" style="max-width:900px;width:94vw"><button class="rm" id="qe-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:24px">'+E(title)+'</h2>'+
  fields.map(([k,lab,v,kind,opts])=>'<label>'+E(lab)+'</label>'+(kind==='md'?'<textarea data-qf="'+k+'" rows="20" class="qmded">'+E(v)+'</textarea><div class="mut" style="font-size:12px">'+QHINT+'</div>':kind==='sel'?'<select data-qf="'+k+'">'+opts.map(o=>'<option'+(o[0]===v?' selected':'')+' value="'+E(o[0])+'">'+E(o[1])+'</option>').join('')+'</select>':kind==='area'?'<textarea data-qf="'+k+'" rows="4">'+E(v)+'</textarea>':'<input data-qf="'+k+'" value="'+E(v)+'">')).join('')+
  '<div class="rowx" style="margin-top:12px;gap:8px">'+(del?'<button class="btn g" id="qe-del">'+(extra&&extra.delLabel||'Удалить')+'</button>':'')+(extra&&extra.reset?'<button class="btn g" id="qe-rs" title="Вернуть исходный текст">↺ Исходное</button>':'')+'<span class="sp" style="flex:1"></span><button class="btn" id="qe-ok">Сохранить</button></div></div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('qe-x').onclick=()=>box.remove();
 q('qe-ok').onclick=async()=>{const v={};box.querySelectorAll('[data-qf]').forEach(i=>v[i.dataset.qf]=i.value);try{await save(v);box.remove();toast('Сохранено');}catch(e){}};
 if(del)q('qe-del').onclick=async()=>{await del();box.remove();};
 if(extra&&extra.reset)q('qe-rs').onclick=async()=>{if(!confirm('Вернуть исходный текст? Твои правки этого блока пропадут.'))return;await extra.reset();box.remove();};
 const ta=box.querySelector('textarea');if(ta)ta.focus();}

/* ---------- обзор ---------- */
function qTabOverview(Z,Q){const S=qItems(Q.id,'sec',Q.secs).find(s=>s.id==='obzor'&&!s.del);
 let h='';if(Q.branch&&Q.branch.length)h+='<div class="parch"><h2>Главные развилки</h2>'+Q.branch.map(qBranchHtml).join('')+'</div>';
 h+=S?qSecCard(Q,S,true):'<div class="parch"><p class="mut">Обзора пока нет.</p><button class="btn g s" id="q-mkov">＋ Написать обзор</button></div>';
 Z.innerHTML=h;qBindSec(Z,Q);if(q('q-mkov'))q('q-mkov').onclick=()=>qEditSec(Q,{id:'obzor',t:'Обзор',md:'',_new:true});}
function qBranchHtml(b){return '<div class="qbr"><div class="qbrt">⑂ '+E(b.t)+'</div><div class="qbro">'+b.opts.map(o=>'<div><b>'+E(o[0])+'</b><span>'+E(o[1])+'</span></div>').join('')+'</div></div>';}

/* ---------- разделы ---------- */
function qSecCard(Q,S,open){return '<div class="parch qsec" id="q-'+E(S.id)+'"><div class="qhd"><h2>'+E(S.t)+'</h2>'+(S._mod&&!S._new?'<span class="ctag fut">изменено</span>':'')+'<span class="sp" style="flex:1"></span><button class="btn g s" data-qes="'+E(S.id)+'">✎ Править</button></div>'+qMd(S.md,Q,'s:'+S.id)+'</div>';}
function qBindSec(Z,Q){Z.querySelectorAll('[data-qes]').forEach(b=>b.onclick=()=>{const S=qItems(Q.id,'sec',Q.secs).find(s=>s.id===b.dataset.qes);if(S)qEditSec(Q,S);});}
function qEditSec(Q,S){const base=(Q.secs||[]).some(s=>s.id===S.id);
 qEditForm('Раздел «'+(S.t||'новый')+'»',[['t','Название',S.t||''],['md','Текст',S.md||'','md']],async v=>{await qPatch(Q.id,'sec',S.id,{t:v.t,md:v.md});renderQuests();},
  async()=>{if(!confirm('Убрать раздел «'+S.t+'»?'))return;if(base)await qPatch(Q.id,'sec',S.id,{del:true});else await qSet(Q.id+'/sec/'+S.id,null);renderQuests();},
  {reset:base&&S._mod?async()=>{await qSet(Q.id+'/sec/'+S.id,null);renderQuests();}:null,delLabel:'Убрать раздел'});}
function qTabRef(Z,Q){const S=qItems(Q.id,'sec',Q.secs).filter(s=>!s.del&&s.id!=='obzor'&&s.id!=='kotel');const cur=S.find(s=>s.id===H.qsec)||S[0];
 let h='<div class="qside"><div class="qnav">'+S.map(s=>'<a href="#" class="'+(cur&&s.id===cur.id?'on':'')+'" data-qref="'+E(s.id)+'">'+E(s.t)+(s._mod?' <i>✎</i>':'')+'</a>').join('')+'<button class="btn g s" id="q-sadd" style="margin-top:8px">＋ Раздел</button>'+qHiddenLink(Q,'sec')+'</div><div>'+(cur?qSecCard(Q,cur):'<p class="mut">Разделов нет.</p>')+'</div></div>';
 Z.innerHTML=h;qBindSec(Z,Q);Z.querySelectorAll('[data-qref]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.qsec=a.dataset.qref;renderQuests();});
 q('q-sadd').onclick=()=>qEditSec(Q,{id:qNew(),t:'',md:'',_new:true});qBindHidden(Z,Q);}
function qHiddenLink(Q,kind){const n=qItems(Q.id,kind,kind==='sec'?Q.secs:kind==='link'?Q.links:Q.npcs).filter(x=>x.del).length;return n?'<div class="mut" style="margin-top:8px;font-size:12.5px"><a href="#" data-qhid="'+kind+'">Убранные: '+n+' — вернуть</a></div>':'';}
function qBindHidden(Z,Q){Z.querySelectorAll('[data-qhid]').forEach(a=>a.onclick=async ev=>{ev.preventDefault();const kind=a.dataset.qhid;const L=qItems(Q.id,kind,kind==='sec'?Q.secs:kind==='link'?Q.links:Q.npcs).filter(x=>x.del);
 const pick=prompt('Какой вернуть? Номер:\n'+L.map((x,i)=>(i+1)+'. '+(x.t||x.name)).join('\n'));const x=L[(+pick||0)-1];if(!x)return;await qPatch(Q.id,kind,x.id,{del:false});renderQuests();});}

/* ---------- цепочка ---------- */
function qTabChain(Z,Q){const L=qItems(Q.id,'link',Q.links).filter(l=>!l.del).sort((a,b)=>(+a.o||0)-(+b.o||0));
 let h='<div class="rowx" style="margin-bottom:10px;gap:8px"><button class="btn g s" id="q-ladd">＋ Звено</button><button class="btn g s" id="q-lall">Развернуть всё</button><span class="mut">Нажми на звено, чтобы открыть. Статус и сессию меняй прямо здесь.</span></div><div class="qchain">';
 L.forEach(l=>{h+='<details class="parch qlink st-'+E(qStCls(l.st))+'" id="q-'+E(l.id)+'"'+(H.qsec===l.id?' open':'')+'><summary><span class="qnum">'+E(l.o)+'</span><span class="qlt"><b>'+E(l.t)+'</b><small>'+E(l.when||'')+'</small>'+(l.gist?'<small class="qsg">'+E(l.gist)+'</small>':'')+'</span><select data-qls="'+E(l.id)+'" class="qstsel">'+QST.map(s=>'<option'+(s===(l.st||'черновик')?' selected':'')+'>'+s+'</option>').join('')+'</select><input data-qlses="'+E(l.id)+'" class="qses" placeholder="сессия" value="'+E(l.ses||'')+'"></summary>'+
  qMd(l.md,Q,'l:'+l.id)+'<div class="rowx" style="justify-content:flex-end"><button class="btn g s" data-qle="'+E(l.id)+'">✎ Править звено</button></div></details>';
  (Q.branch||[]).filter(b=>b.at===l.id).forEach(b=>h+=qBranchHtml(b));h+='<div class="qarrow">↓</div>';});
 h+='</div>'+qHiddenLink(Q,'link');Z.innerHTML=h;
 Z.querySelectorAll('.qlink summary select,.qlink summary input').forEach(e=>e.onclick=ev=>ev.stopPropagation());
 Z.querySelectorAll('[data-qls]').forEach(s=>s.onchange=async()=>{await qPatch(Q.id,'link',s.dataset.qls,{st:s.value});s.closest('details').className='parch qlink st-'+qStCls(s.value);toast('Статус: '+s.value);});
 Z.querySelectorAll('[data-qlses]').forEach(s=>s.onchange=async()=>{await qPatch(Q.id,'link',s.dataset.qlses,{ses:s.value});toast('Сохранено');});
 Z.querySelectorAll('[data-qle]').forEach(b=>b.onclick=()=>qEditLink(Q,L.find(l=>l.id===b.dataset.qle)));
 q('q-ladd').onclick=()=>qEditLink(Q,{id:qNew(),o:(L.length?Math.max(...L.map(l=>+l.o||0))+1:0),t:'',when:'',gist:'',md:'',_new:true});
 q('q-lall').onclick=()=>Z.querySelectorAll('details.qlink').forEach(d=>d.open=true);qBindHidden(Z,Q);}
function qStCls(s){return {'готово':'ok','идёт':'go','сыграно':'done','пропущено':'skip'}[s]||'dr';}
function qEditLink(Q,l){const base=(Q.links||[]).some(x=>x.id===l.id);
 qEditForm('Звено «'+(l.t||'новое')+'»',[['o','Номер',String(l.o)],['t','Название',l.t],['when','Когда',l.when||''],['gist','Суть одной фразой',l.gist||'','area'],['md','Текст звена',l.md||'','md']],
  async v=>{await qPatch(Q.id,'link',l.id,{o:+v.o||0,t:v.t,when:v.when,gist:v.gist,md:v.md});H.qsec=l.id;renderQuests();},
  async()=>{if(!confirm('Убрать звено «'+l.t+'»?'))return;if(base)await qPatch(Q.id,'link',l.id,{del:true});else await qSet(Q.id+'/link/'+l.id,null);renderQuests();},
  {reset:base&&l._mod?async()=>{await qSet(Q.id+'/link/'+l.id,null);renderQuests();}:null,delLabel:'Убрать звено'});}

/* ---------- НПС ---------- */
function qNpcStat(n){if(n.stat)return n.stat;if(n.bid)return bGet(n.bid);return null;}
function qTabNpc(Z,Q,tier){const L=qItems(Q.id,'npc',Q.npcs).filter(n=>!n.del&&(n.tier||'sec')===tier);const G=[...new Set(L.map(n=>n.grp||'Прочие'))];
 let h='<div class="rowx" style="margin-bottom:10px;gap:8px"><button class="btn g s" id="q-nadd">＋ '+(tier==='main'?'НПС':'Второстепенный')+'</button><span class="mut">'+(tier==='main'?'Главные лица, враги и отряды. Профили можно бросать, отправлять в бой и править.':'Небольшая предыстория — правь и согласуем.')+'</span></div>';
 G.forEach(g=>{h+='<h2 class="qgrp">'+E(g)+'</h2><div class="'+(tier==='main'?'qnpcs':'qnpcs sm')+'">'+L.filter(n=>(n.grp||'Прочие')===g).map(n=>qNpcCard(Q,n,tier)).join('')+'</div>';});
 h+=qHiddenLink(Q,'npc');Z.innerHTML=h;
 const find=id=>L.find(n=>n.id===id);
 Z.querySelectorAll('[data-qne]').forEach(b=>b.onclick=()=>qEditNpc(Q,find(b.dataset.qne)));
 Z.querySelectorAll('[data-qnr]').forEach(b=>b.onclick=()=>{const s=qNpcStat(find(b.dataset.qnr));if(s)bRoll(s);});
 Z.querySelectorAll('[data-qnf]').forEach(b=>b.onclick=()=>{const s=qNpcStat(find(b.dataset.qnf));if(s){bToFight(s,1);toast(find(b.dataset.qnf).name+' — на экране мастера');}});
 Z.querySelectorAll('[data-qnn]').forEach(b=>b.onclick=()=>{const s=qNpcStat(find(b.dataset.qnn));if(s){npcAdd(s,'n',1);toast(find(b.dataset.qnn).name+' → «Враги и НПС»');}});
 Z.querySelectorAll('[data-qnw]').forEach(b=>b.onclick=()=>{const s=qNpcStat(find(b.dataset.qnw));if(s){const p=bProxy(s);openRoll(p,{kind:'attack',weapon:+b.dataset.w,combat:true});}});
 Z.querySelectorAll('[data-qnp]').forEach(b=>b.onclick=()=>{const n=find(b.dataset.qnp),s=qNpcStat(n);
  const tpl=s||{id:'q-'+Q.id+'-'+n.id,n:n.name+' — '+(n.role||''),g:'Задания / '+Q.t,src:'Кампания «Рубеж веков»',ch:[4,30,30,30,30,30,30,30,30,30,30,12],tr:[],opt:[],sk:{},tal:[],eq:'',st:'',note:''};
  bEdit(tpl,{title:'Профиль: '+n.name,hint:'Профиль НПС задания. Правка сохраняется в задании'+(n.bid?' и заменяет запись в бестиарии':'')+'.',save:async nb=>{nb.id=tpl.id;nb.g=tpl.g;nb.src=tpl.src||'Кампания «Рубеж веков»';delete nb.custom;await qPatch(Q.id,'npc',n.id,{stat:nb});renderQuests();}});});
 Z.querySelectorAll('[data-qna]').forEach(b=>b.onclick=()=>qPickArt(Q,find(b.dataset.qna)));
 Z.querySelectorAll('[data-qav]').forEach(b=>b.onclick=()=>qArtView(Q,find(b.dataset.qav)));
 Z.querySelectorAll('[data-qdrop]').forEach(el=>{el.ondragover=e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();el.classList.add('qdrag');}};el.ondragleave=()=>el.classList.remove('qdrag');
  el.ondrop=e=>{e.preventDefault();el.classList.remove('qdrag');const fs=[...e.dataTransfer.files].filter(f=>/^image\//.test(f.type));if(fs.length)qAddArts(Q,find(el.dataset.qdrop),fs);};});
 q('q-nadd').onclick=()=>qEditNpc(Q,{id:qNew(),name:'',role:'',tier,grp:G[0]||'',md:'',_new:true});qBindHidden(Z,Q);
 if(H.qsec)setTimeout(()=>{const el=document.getElementById('q-'+H.qsec);if(el)el.classList.add('qhl');},10);}
function qNpcCard(Q,n,tier){const s=qNpcStat(n);let st='';
 if(s){const W=bWeapons(s);st='<details class="qstat"><summary>⚔ Профиль'+(n.stat&&n.bid?' (изменён)':'')+'</summary>'+bStatTable(s)+(W.length?'<div class="rowx" style="flex-wrap:wrap;gap:6px;margin:6px 0">'+W.map((w,i)=>'<span class="opt" data-qnw="'+E(n.id)+'" data-w="'+i+'">🎲 '+E(w.name)+' <b>урон '+E(w.dmg.replace('+',''))+'</b></span>').join('')+'</div>':'')+
  '<div class="mut" style="font-size:12.5px">Броня '+bArmour(s)+'</div><div style="margin:4px 0">'+bChips(s.tr)+'</div>'+((s.tal||[]).length?'<div><b>Таланты:</b> '+E(s.tal.join(', '))+'</div>':'')+(Object.keys(s.sk||{}).length?'<div class="mut" style="font-size:13px"><b>Навыки:</b> '+E(Object.entries(s.sk).map(([k,v])=>k+' '+v).join(', '))+'</div>':'')+(s.eq?'<div class="mut" style="font-size:13px"><b>Имущество:</b> '+E(s.eq)+'</div>':'')+(s.note?'<div class="mut" style="font-size:13px;margin-top:4px">'+E(s.note)+'</div>':'')+
  '<div class="rowx" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn s" data-qnr="'+E(n.id)+'">🎲 Бросок</button><button class="btn g s" data-qnf="'+E(n.id)+'">⚔ В бой</button><button class="btn g s" data-qnn="'+E(n.id)+'">➕ Во «Враги и НПС»</button><button class="btn g s" data-qnp="'+E(n.id)+'">✎ Профиль</button></div></details>';}
 else if(tier==='main')st='<button class="btn g s" data-qnp="'+E(n.id)+'" style="margin-top:6px">＋ Боевой профиль</button>';
 const ar=qArts(Q,n);return '<div class="parch qnpc" id="q-'+E(n.id)+'" data-qdrop="'+E(n.id)+'"><div class="qhd">'+(ar.length?'<img class="qport" src="'+ar[0]+'" data-qav="'+E(n.id)+'" title="Открыть арты ('+ar.length+')">':'')+'<div><h3>'+E(n.name)+'</h3><div class="mut">'+E(n.role||'')+'</div>'+(ar.length>1?'<div class="mut" style="font-size:12px">артов: '+ar.length+'</div>':'')+'</div>'+(n._mod&&!n._new?'<span class="ctag fut">изменено</span>':'')+'<span class="sp" style="flex:1"></span><button class="btn g s" data-qna="'+E(n.id)+'" title="Добавить арт (можно перетащить картинку на карточку)">🖼'+(ar.length?'':' Арт')+'</button><button class="btn g s" data-qne="'+E(n.id)+'">✎</button></div>'+qMd(n.md,Q,'n:'+n.id)+st+'</div>';}
/* арты НПС: хранятся в задании (общая база мастера), сжимаются до 640 px */
function qArts(Q,n){const o=QS.o[Q.id+'/art/'+n.id];return o&&Array.isArray(o.imgs)?o.imgs:[];}
function qShrink(f){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,640/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);ok(cv.toDataURL('image/jpeg',.82));};img.onerror=no;img.src=r.result;};r.onerror=no;r.readAsDataURL(f);});}
async function qAddArts(Q,n,files){if(!n)return;toast('Сохраняю арт…');try{const L=qArts(Q,n).slice();for(const f of files)L.push(await qShrink(f));await qSaveArts(Q,n,L);toast('Арт добавлен: '+n.name);}catch(e){toast('Не получилось прочитать картинку');}}
async function qSaveArts(Q,n,L){await qSet(Q.id+'/art/'+n.id,L.length?{imgs:L}:null);
 const s=qNpcStat(n);if(s){const A=bArt();if(L.length)A[s.id]=L[0];else delete A[s.id];bArtSave(A);}renderQuests();}
function qPickArt(Q,n){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=()=>{const fs=[...i.files];if(fs.length)qAddArts(Q,n,fs);};i.click();}
function qArtView(Q,n){const L=qArts(Q,n);let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 box.innerHTML='<div class="parch rolld" style="max-width:1100px;width:96vw"><button class="rm" id="qa-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:24px">'+E(n.name)+' — арты</h2><div class="qartg">'+L.map((u,i)=>'<figure><img src="'+u+'" data-qbig="'+i+'"><figcaption>'+(i?'<button class="btn g s" data-qmain="'+i+'">★ Главный</button>':'<span class="mut">главный</span>')+'<button class="btn g s" data-qdel="'+i+'">✕ Убрать</button></figcaption></figure>').join('')+'</div><div class="rowx" style="margin-top:10px"><button class="btn" id="qa-add">🖼 Добавить ещё</button></div></div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('qa-x').onclick=()=>box.remove();q('qa-add').onclick=()=>{box.remove();qPickArt(Q,n);};
 box.querySelectorAll('[data-qbig]').forEach(im=>im.onclick=()=>{const w=window.open();if(w)w.document.write('<title>'+E(n.name)+'</title><body style="margin:0;background:#111;display:flex;align-items:center;justify-content:center;min-height:100vh"><img src="'+im.src+'" style="max-width:100%;max-height:100vh">');});
 box.querySelectorAll('[data-qmain]').forEach(b=>b.onclick=async()=>{const M=L.slice(),i=+b.dataset.qmain;M.unshift(M.splice(i,1)[0]);box.remove();await qSaveArts(Q,n,M);});
 box.querySelectorAll('[data-qdel]').forEach(b=>b.onclick=async()=>{if(!confirm('Убрать этот арт?'))return;const M=L.slice();M.splice(+b.dataset.qdel,1);box.remove();await qSaveArts(Q,n,M);});}
function qEditNpc(Q,n){const base=(Q.npcs||[]).some(x=>x.id===n.id);
 qEditForm(n.name?'НПС «'+n.name+'»':'Новый НПС',[['name','Имя',n.name],['role','Кто он',n.role||''],['grp','Группа (место, семья, «Враги»…)',n.grp||''],['tier','Где показывать',n.tier||'sec','sel',[['main','Главные НПС'],['sec','Второстепенные']]],['md','Описание',n.md||'','md']],
  async v=>{await qPatch(Q.id,'npc',n.id,{name:v.name,role:v.role,grp:v.grp,tier:v.tier,md:v.md});H.qsec=n.id;renderQuests();},
  async()=>{if(!confirm('Убрать «'+n.name+'»?'))return;if(base)await qPatch(Q.id,'npc',n.id,{del:true});else await qSet(Q.id+'/npc/'+n.id,null);renderQuests();},
  {reset:base&&n._mod?async()=>{if(QS.o[Q.id+'/npc/'+n.id]&&QS.o[Q.id+'/npc/'+n.id].stat&&!confirm('Вместе с текстом вернётся и исходный профиль. Продолжить?'))return;await qSet(Q.id+'/npc/'+n.id,null);renderQuests();}:null,delLabel:'Убрать'});}

/* ---------- карты ---------- */
const QIMG={};
async function qImg(M){if(QIMG[M.img])return QIMG[M.img];if(!/\.bin$/.test(M.img))return M.img;
 const buf=new Uint8Array(await (await fetch(M.img)).arrayBuffer());const key=await crypto.subtle.importKey('raw',ub64u(M.k),'AES-GCM',false,['decrypt']);
 const pt_=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));return QIMG[M.img]=URL.createObjectURL(new Blob([pt_],{type:'image/jpeg'}));}
function qTabMaps(Z,Q){const M=Q.maps||[];
 Z.innerHTML=M.length?M.map((m,i)=>'<div class="parch"><div class="qhd"><h2>'+E(m.t)+'</h2><span class="sp" style="flex:1"></span><button class="btn g s" data-qmo="'+i+'">↗ Открыть крупно</button></div><div class="qmap" id="qm-'+i+'"><p class="mut">Расшифровываю…</p></div></div>').join(''):'<p class="mut">Карт пока нет.</p>';
 M.forEach((m,i)=>qImg(m).then(u=>{const el=q('qm-'+i);if(el)el.innerHTML='<img src="'+u+'" alt="">';}).catch(()=>{const el=q('qm-'+i);if(el)el.innerHTML='<p class="mut">Не удалось открыть карту.</p>';}));
 Z.querySelectorAll('[data-qmo]').forEach(b=>b.onclick=async()=>{const u=await qImg(M[+b.dataset.qmo]);window.open(u,'_blank');});}

/* ---------- шкалы ---------- */
function qTabScale(Z,Q){const s=qState(Q),SC=Q.scales;if(!SC){Z.innerHTML='<p class="mut">У этого задания нет шкал.</p>';return;}const QKOT=SC.kot,QDEF=SC.def;const kl=QKOT.filter(x=>s.kotel>=x[0]).pop();const def=QDEF.reduce((a,d)=>a+(s.def[d[0]]?d[2]:0),0);
const sq0=s.sq||SC.sq||4,verdict=def>=sq0+2?['ok',SC.v[0]]:def>=sq0?['go',SC.v[1]]:['bad',SC.v[2]];
 const L=qItems(Q.id,'link',Q.links).filter(l=>!l.del).sort((a,b)=>(+a.o||0)-(+b.o||0));
 let h='<div class="qscales"><div class="parch"><h2>Где мы</h2><select id="qs-part">'+L.map(l=>'<option value="'+E(l.o)+'"'+(+s.part===+l.o?' selected':'')+'>'+E(l.o+' — '+l.t)+'</option>').join('')+'</select></div>'+
  '<div class="parch"><h2>'+E(SC.kname)+' <small class="mut">'+E(SC.ksub)+'</small></h2><div class="qmeter">'+Array.from({length:11},(_,i)=>'<span class="'+(i<=s.kotel?'on':'')+(i>=8?' hot':i>=6?' warm':'')+'" data-qkot="'+i+'">'+i+'</span>').join('')+'</div><div class="rowx" style="gap:6px"><button class="btn g s" data-qkd="-1">−1</button><button class="btn g s" data-qkd="1">+1</button><b style="margin-left:8px">'+E(kl[1])+'</b><span class="mut">— '+E(kl[2])+'</span></div></div>'+
  '<div class="parch"><h2>'+E(SC.zname)+' <small class="mut">'+E(SC.zsub)+'</small></h2><div class="qmeter">'+Array.from({length:9},(_,i)=>'<span class="'+(i<=s.zak&&i>0?'on food':'')+'" data-qzak="'+i+'">'+i+'</span>').join('')+'</div><div class="rowx" style="gap:6px;flex-wrap:wrap"><button class="btn g s" data-qzd="-1">−1</button><button class="btn g s" data-qzd="1">+1</button><span class="mut">'+E(SC.hid)+' <b>'+s.zakh+'</b></span>'+(s.zakh>0?'<button class="btn g s" id="qs-open">'+E(SC.hidopen)+' (+'+s.zakh+')</button>':'')+'</div>'+(s.zak<=0?'<p style="color:var(--rub)">'+E(SC.zero)+'</p>':'')+'</div>'+
  '<div class="parch"><h2>'+E(SC.dname)+' <small class="mut">'+E(SC.dsub)+'</small></h2>'+QDEF.map(d=>'<label class="qdef"><input type="checkbox" data-qdef="'+d[0]+'"'+(s.def[d[0]]?' checked':'')+'> '+E(d[1])+' <b>'+(d[2]>0?'+':'')+d[2]+'</b></label>').join('')+
  '<div class="rowx" style="margin-top:8px;gap:8px;align-items:center"><b>Оборона: '+def+'</b><span class="mut">против отряда</span><input type="number" id="qs-sq" class="num" style="width:56px" value="'+s.sq+'"><span class="qver '+verdict[0]+'">'+E(verdict[1])+'</span></div><p class="mut" style="font-size:12.5px">'+E(SC.sqnote)+'</p></div></div>';
 const K=qItems(Q.id,'sec',Q.secs).find(x=>x.id==='kotel'&&!x.del);if(K)h+='<details class="qkdet"'+(H.qsec==='kotel'?' open':'')+'><summary>📖 Правила шкал полностью</summary>'+qSecCard(Q,K)+'</details>';
 Z.innerHTML=h;qBindSec(Z,Q);
 const upd=async p=>{await qSaveState(Q,p);renderQuests();};
 Z.querySelectorAll('[data-qkot]').forEach(e=>e.onclick=()=>upd({kotel:+e.dataset.qkot}));Z.querySelectorAll('[data-qkd]').forEach(e=>e.onclick=()=>upd({kotel:Math.max(0,Math.min(10,s.kotel+ +e.dataset.qkd))}));
 Z.querySelectorAll('[data-qzak]').forEach(e=>e.onclick=()=>upd({zak:+e.dataset.qzak}));Z.querySelectorAll('[data-qzd]').forEach(e=>e.onclick=()=>upd({zak:Math.max(0,Math.min(8,s.zak+ +e.dataset.qzd))}));
 if(q('qs-open'))q('qs-open').onclick=()=>upd({zak:Math.min(8,s.zak+s.zakh),zakh:0});
 Z.querySelectorAll('[data-qdef]').forEach(e=>e.onchange=()=>upd({def:Object.assign({},s.def,{[e.dataset.qdef]:e.checked})}));
 q('qs-sq').onchange=e=>upd({sq:+e.target.value||4});q('qs-part').onchange=e=>upd({part:+e.target.value});
}

/* ---------- заметки ---------- */
function qTabNotes(Z,Q){const pre=Q.id+'/note/';const N=Object.keys(QS.o).filter(k=>k.startsWith(pre)).map(k=>Object.assign({id:k.slice(pre.length)},QS.o[k])).sort((a,b)=>(b.ts||0)-(a.ts||0));
 const refs=[['','Общее']].concat(qItems(Q.id,'link',Q.links).filter(l=>!l.del).sort((a,b)=>a.o-b.o).map(l=>['link:'+l.id,'Звено '+l.o+' — '+l.t]),qItems(Q.id,'npc',Q.npcs).filter(n=>!n.del).map(n=>['npc:'+n.id,'НПС: '+n.name]),qItems(Q.id,'sec',Q.secs).filter(s=>!s.del).map(s=>['sec:'+s.id,'Раздел: '+s.t]));
 const rn=r=>(refs.find(x=>x[0]===r)||['',''])[1];const flt=H.qnf||'';
 let h='<div class="parch"><h2>Новая заметка</h2><textarea id="qn-t" rows="4" placeholder="Что случилось на сессии, идеи, что поменять…"></textarea><div class="rowx" style="gap:8px;margin-top:6px"><select id="qn-r">'+refs.map(r=>'<option value="'+E(r[0])+'">'+E(r[1])+'</option>').join('')+'</select><span class="sp" style="flex:1"></span><button class="btn" id="qn-ok">Записать</button></div></div>'+
  '<div class="rowx" style="gap:8px;margin:10px 0"><span class="mut">Показать:</span><select id="qn-f"><option value="">все</option>'+refs.slice(1).filter(r=>N.some(n=>n.ref===r[0])).map(r=>'<option value="'+E(r[0])+'"'+(flt===r[0]?' selected':'')+'>'+E(r[1])+'</option>').join('')+'</select><span class="mut">'+N.length+' заметок</span></div>'+
  N.filter(n=>!flt||n.ref===flt).map(n=>'<div class="parch qnote"><div class="qhd"><span class="mut">'+new Date(n.ts||0).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</span>'+(n.ref?'<a href="#" class="qwl" data-qgo="'+E(n.ref)+'">'+E(rn(n.ref))+'</a>':'')+'<span class="sp" style="flex:1"></span><button class="btn g s" data-qnoe="'+E(n.id)+'">✎</button><button class="btn g s" data-qnox="'+E(n.id)+'">✕</button></div>'+qMd(n.txt,Q,'nt:'+n.id)+'</div>').join('');
 Z.innerHTML=h;
 q('qn-ok').onclick=async()=>{const t=q('qn-t').value.trim();if(!t)return;await qSet(pre+qNew(),{txt:t,ref:q('qn-r').value,ts:Date.now()});renderQuests();};
 q('qn-f').onchange=e=>{H.qnf=e.target.value;renderQuests();};
 Z.querySelectorAll('[data-qnoe]').forEach(b=>b.onclick=()=>{const n=N.find(x=>x.id===b.dataset.qnoe);qEditForm('Заметка',[['txt','Текст',n.txt,'md'],['ref','К чему',n.ref||'','sel',refs]],async v=>{await qSet(pre+n.id,Object.assign({},n,{txt:v.txt,ref:v.ref,id:undefined}));renderQuests();});});
 Z.querySelectorAll('[data-qnox]').forEach(b=>b.onclick=async()=>{if(!confirm('Удалить заметку?'))return;await qSet(pre+b.dataset.qnox,null);renderQuests();});}
