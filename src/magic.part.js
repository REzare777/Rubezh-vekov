/* ===================== КНИГА МАГИИ: заклинания, благословения, чудеса ===================== */
function mgAll(){const r=R(),L=[];
 (r.spells||[]).forEach(s=>L.push(Object.assign({t:'s',cat:s.sch},s)));
 (r.blessings||[]).forEach(s=>L.push(Object.assign({t:'b',cat:'Благословения',cn:''},s)));
 (r.miracles||[]).forEach(s=>L.push(Object.assign({t:'m',cat:'Чудеса: '+s.god,cn:''},s)));
 return L;}
/* открыто всем: 8 школ, ведьмовство, знахарство, простейшие, общие и молитвы; остальное — по паролю мастера */
const MG_OPEN=/^(Простейшие заклинания|Общие заклинания|Школа (Небес|Огня|Зверей|Металла|Света|Жизни|Смерти|Теней|Ведьмовства|Знахарства))$/;
const mgLockedCat=n=>!MG_OPEN.test(n||'')&&!/^(Благословения|Чудеса)/.test(n||'');
const mgLocked=x=>x&&x.t==='s'&&mgLockedCat(x.sch)&&!isGM();
function mgGet(id){return mgAll().find(x=>x.id===id);}
function mgCats(){const r=R(),L=mgAll(),C=[];const seen={};L.forEach(x=>{if(!seen[x.cat]){seen[x.cat]={n:x.cat,k:0,t:x.t};C.push(seen[x.cat]);}seen[x.cat].k++;});return C;}
/* цвета школ */
const MG_COL=[[/льда|Лёд/i,'#3f8fb8','❄','Лёд'],[/высшей магии|Эльфийские общие/i,'#8a7fb8','✧','Кхаиш'],[/Небес/,'#2f5fa8','✦','Азир'],[/Огн/,'#c2410c','🔥','Акши'],[/Звер/,'#9a5b16','🐾','Гарр'],[/Металл/,'#a67c00','⚙','Шамон'],[/Свет/,'#b8a75a','☀','Хиш'],[/Жизн/,'#2e7d32','🌿','Гайран'],[/Смерт/,'#6a3d9a','⏳','Шайиш'],[/Тен/,'#5f6368','🌑','Улгу'],
 [/Простейш/,'#7a6a55','✧',''],[/Общие/,'#2f7f8c','✶',''],[/Ведьмов/,'#4a3b5c','🌙',''],[/Знахар/,'#6b7d2a','🌾',''],[/Демон/,'#8b1a1a','👁',''],[/Некроман/,'#3d4a3a','💀',''],[/Нургл|чумы/,'#6b8e23','☣',''],[/Слаанеш/,'#c2185b','♡',''],[/Тзинч/,'#1e78c8','✴',''],
 [/Вааагх/,'#4c7a2a','✊',''],[/Пасти/,'#8d5524','🍖',''],[/Скавен|разрушения|скрытности/,'#5a6b2f','🐀',''],[/танца меча/,'#3a7ca5','⚔',''],[/^Благослов/,'#b08a2e','✨',''],[/^Чудо|Чудеса/,'#8e2116','🙏','']];
function mgCol(sch){const m=MG_COL.find(x=>x[0].test(sch||''));return m?{c:m[1],i:m[2],w:m[3]}:{c:'#7a5a32',i:'✧',w:''};}
function mgSchOf(x){return x.t==='s'?x.sch:x.t==='b'?'Благословение':'Чудо';}
const MG_SCHOOLS=['Простейшие заклинания','Общие заклинания','Школа Небес','Школа Огня','Школа Зверей','Школа Металла','Школа Света','Школа Жизни','Школа Смерти','Школа Теней','Школа Ведьмовства','Школа Знахарства','Эльфийские общие заклинания','Школа высшей магии','Школа Демонологии','Школа Некромантии','Школа Нургла','Школа Слаанеша','Школа Тзинча','Школа льда','Благословение','Чудо'];
const MG_KIND={s:'Заклинание',b:'Благословение',m:'Чудо'};
function mgMeta(x){return [x.t==='s'&&x.cn!==''?'<span><b>Порог</b> '+E(x.cn)+'</span>':'',x.rg?'<span><b>Дальность</b> '+E(x.rg)+'</span>':'',x.tg?'<span><b>Цель</b> '+E(x.tg)+'</span>':'',x.dur?'<span><b>Длительность</b> '+E(x.dur)+'</span>':''].filter(Boolean).join('');}
function mgCardMini(x){const k=mgCol(mgSchOf(x));return '<a href="#" class="parch mgc" style="--mc:'+k.c+'" data-mg="'+E(x.id)+'"><div class="mgn">'+E(x.n)+(x.t==='s'&&x.cn!==''?'<span class="mgcn" title="Порог сотворения">'+E(x.cn)+'</span>':'')+'</div><div class="mut mgs"><span class="mgdot">'+k.i+'</span> '+E(x.t==='s'?x.sch:x.t==='b'?(x.gods||[]).join(', '):x.god)+' · '+E(x.src)+'</div><div class="mgd">'+E(x.d.length>150?x.d.slice(0,150)+'…':x.d)+'</div></a>';}
function mgDetail(x){const heroes=(H.list||[]).filter(c=>canEdit(c));
 const k=mgCol(mgSchOf(x));let h='<div class="parch bcard mgfull" style="--mc:'+k.c+'"><div class="mgband">'+k.i+' '+E(x.t==='s'?x.sch:MG_KIND[x.t])+(k.w?' · Ветер '+k.w:'')+'</div><div class="mut">'+MG_KIND[x.t]+' · '+E(x.t==='s'?x.sch:x.t==='b'?'боги: '+(x.gods||[]).join(', '):x.god)+'</div><h2 style="margin:2px 0 0">'+E(x.n)+'</h2>'+(x.en?'<div class="mut" style="font-style:italic">'+E(x.en)+'</div>':'')+
  '<div class="mgmeta">'+mgMeta(x)+'</div><p class="mgtext">'+E(x.d).replace(/\n/g,'<br>')+'</p><div class="mut" style="font-size:13px">Источник: '+E(x.src)+'</div>';
 if(heroes.length)h+='<div class="rowx" style="margin-top:12px;gap:8px;flex-wrap:wrap"><select id="mg-hero" style="width:auto">'+heroes.map(c=>'<option value="'+E(c.id)+'">'+E(c.name||'Безымянный')+'</option>').join('')+'</select><button class="btn" id="mg-take">➜ В лист героя</button></div>';
 return h+'</div>';}
function mgToRow(x){return {sid:x.id,name:x.n,cn:x.t==='s'?x.cn:(x.t==='b'?'благ.':'чудо'),range:x.rg||'',target:x.tg||'',dur:x.dur||'',eff:x.d.length>140?x.d.slice(0,140)+'…':x.d};}
function mgAddTo(c,x){c.spells=c.spells||[];if(c.spells.find(s=>s.sid===x.id)){toast('«'+x.n+'» уже есть в листе');return false;}c.spells.push(mgToRow(x));return true;}
function renderMagic(){H.view='magic';const tab=H.mtab||'s',ALL=mgAll().filter(o=>!mgLocked(o)),all=ALL.filter(o=>tab==='s'?o.t==='s':o.t!=='s'),Mq=H.mq||'',Mg=H.mg||'',x=H.mopen?mgGet(H.msel):null;if(x&&mgLocked(x)){H.mopen=false;H.mg='';return gmGate('Книга магии',()=>{renderMagic();},()=>{H.mopen=false;H.mg='';renderMagic();});}if(!x)H.mopen=false;if(H.mg&&mgLockedCat(H.mg)&&!isGM()){const g=H.mg;return gmGate('Книга магии: '+g,()=>renderMagic(),()=>{H.mopen=false;H.mg='';renderMagic();});}
 const back=x?(Mq?'← К результатам поиска':'← Назад к «'+E(Mg||x.cat)+'»'):Mq?'✕ Сбросить поиск':Mg?'← Все разделы':'';
 const nS=ALL.filter(o=>o.t==='s').length,nP=ALL.length-nS;
 let h='<div class="hbar"><h1>Книга магии</h1><span class="sp"></span><input id="mg-q" placeholder="🔍 Найти '+(tab==='s'?'заклинание':'молитву')+'…" value="'+E(Mq)+'" style="width:260px"></div>';
 h+='<div class="htabs"><span class="htab'+(tab==='s'?' on':'')+'" data-mtab="s">✨ Заклинания <small>'+nS+'</small></span><span class="htab'+(tab==='p'?' on':'')+'" data-mtab="p">🙏 Молитвы <small>'+nP+'</small></span></div>';
 h+='<div class="bcrumb">'+(back?'<button class="btn bback" id="mg-up">'+back+'</button>':'')+'<a href="#" data-mgc="">'+(tab==='s'?'Школы магии':'Боги и благословения')+'</a>'+(Mg?' › <a href="#" data-mgc="'+E(Mg)+'">'+E(Mg)+'</a>':'')+(x?' › '+E(x.n):'')+'</div>';
 if(x)h+=mgDetail(x);
 else if(Mq){const ql=lc(Mq),L=all.filter(s=>lc(s.n+' '+s.en+' '+s.cat+' '+s.d).includes(ql));h+=L.length?'<div class="mggrid">'+L.slice(0,120).map(mgCardMini).join('')+'</div>'+(L.length>120?'<p class="mut" style="color:#cbb58a">Показаны первые 120 из '+L.length+' — уточни поиск.</p>':''):'<p class="mut" style="color:#cbb58a">Ничего не нашлось.</p>';}
 else if(Mg){const L=all.filter(s=>s.cat===Mg);const src=[...new Set(L.map(s=>s.src))];const fs=H.msrc&&src.includes(H.msrc)?H.msrc:'';
  if(src.length>1)h+='<div class="mgsrc"><span class="opt'+(fs?'':' on')+'" data-msrc="">Все книги</span>'+src.map(s=>'<span class="opt'+(fs===s?' on':'')+'" data-msrc="'+E(s)+'">'+E(s)+'</span>').join('')+'</div>';
  const god=Mg.startsWith('Чудеса: ')?(R().gods||[]).find(g=>g.n===Mg.slice(8)):null;
  if(god&&god.law)h+='<div class="parch note" style="margin-bottom:12px"><b>Заповеди</b><br>'+E(god.law).replace(/\n/g,'<br>')+'</div>';
  h+='<div class="mggrid">'+L.filter(s=>!fs||s.src===fs).map(mgCardMini).join('')+'</div>';}
 else{const C=mgCats();const grp=(t)=>C.filter(c=>c.t===t);
  const tiles=L=>'<div class="bcats">'+L.map(c=>'<a href="#" class="parch bcat mgcat" style="--mc:'+mgCol(c.n).c+'" data-mgc="'+E(c.n)+'"><div class="bcn"><span class="mgdot">'+mgCol(c.n).i+'</span> '+E(c.n)+'</div><div class="mut bcs">'+c.k+'</div></a>').join('')+'</div>';
  if(tab==='s'){h+=tiles(grp('s').filter(c=>!mgLockedCat(c.n)));const lk=mgCats().filter(c=>c.t==='s'&&mgLockedCat(c.n));if(lk.length)h+='<h2 class="mgh">'+(isGM()?'🔓 Запретные и чужие школы':'🔒 Запретные и чужие школы — для мастера')+'</h2>'+(isGM()?tiles(lk):'<div class="bcats">'+lk.map(c=>'<a href="#" class="parch bcat mgcat mglock" style="--mc:'+mgCol(c.n).c+'" data-mgc="'+E(c.n)+'"><div class="bcn">🔒 '+E(c.n)+'</div><div class="mut bcs">'+c.k+'</div></a>').join('')+'</div>');}
  else h+=tiles(grp('b'))+'<h2 class="mgh">Чудеса</h2>'+tiles(grp('m'));}
 q('hz').innerHTML=h;bindMagic(x);}
function bindMagic(x){const Z=q('hz');
 Z.querySelectorAll('[data-mtab]').forEach(t=>t.onclick=()=>{H.mtab=t.dataset.mtab;H.mg='';H.mq='';H.mopen=false;renderMagic();});
 q('mg-q').oninput=e=>{H.mq=e.target.value;H.mopen=false;renderMagic();const i=q('mg-q');i.focus();i.setSelectionRange(i.value.length,i.value.length);};
 if(q('mg-up'))q('mg-up').onclick=()=>{if(H.mopen)H.mopen=false;else if(H.mq)H.mq='';else H.mg='';renderMagic();};
 Z.querySelectorAll('[data-mgc]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.mg=a.dataset.mgc;H.mq='';H.mopen=false;H.msrc='';renderMagic();});
 Z.querySelectorAll('[data-msrc]').forEach(a=>a.onclick=()=>{H.msrc=a.dataset.msrc;renderMagic();});
 Z.querySelectorAll('[data-mg]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.msel=a.dataset.mg;H.mopen=true;const s=mgGet(H.msel);if(s){H.mtab=s.t==='s'?'s':'p';if(!H.mq)H.mg=s.cat;}renderMagic();Z.scrollTop=0;});
 if(x&&q('mg-take'))q('mg-take').onclick=async()=>{const c=H.list.find(h=>h.id===q('mg-hero').value);if(!c)return;if(mgAddTo(c,x)){try{if(typeof heroSave==='function')heroSave(c);}catch(e){}toast('«'+x.n+'» → '+(c.name||'герой'));}};}
async function showMagic(){await show(true,'magic');if(!H.rulesOK)return;renderMagic();}

/* выбор из книги прямо в листе героя */
function mgPick(c,opts,done){opts=opts||{};let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const st={q:'',cat:opts.cat||'',sel:null};
 const draw=()=>{const all=mgAll().filter(x=>!mgLocked(x)).filter(x=>!opts.filter||opts.filter(x)),cats=[...new Set(all.map(x=>x.cat))];
  const L=all.filter(x=>(!st.cat||x.cat===st.cat)&&(!st.q||lc(x.n+' '+x.en+' '+x.d).includes(lc(st.q))));const have=new Set((c.spells||[]).map(s=>s.sid));
  box.innerHTML='<div class="parch rolld" style="max-width:760px"><button class="rm" id="mp-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:24px">'+E(opts.title||'Из книги магии')+'</h2>'+(opts.note?'<p class="mut">'+opts.note+'</p>':'')+
  '<div class="rowx" style="gap:8px"><input id="mp-q" placeholder="Найти…" value="'+E(st.q)+'" style="flex:1"><select id="mp-c" style="width:auto"><option value="">Все разделы</option>'+cats.map(k=>'<option'+(k===st.cat?' selected':'')+'>'+E(k)+'</option>').join('')+'</select></div>'+
  '<div class="mplist">'+L.slice(0,200).map(x=>'<div class="mpi'+(st.sel===x.id?' on':'')+'" data-mp="'+E(x.id)+'"><div class="rowx" style="gap:8px"><b style="flex:1">'+E(x.n)+'</b>'+(x.t==='s'&&x.cn!==''?'<span class="mgcn">'+E(x.cn)+'</span>':'')+'<span class="mut" style="font-size:12px">'+E(x.cat)+'</span>'+(have.has(x.id)?'<span class="ntag">уже есть</span>':'<button class="btn s" data-mpa="'+E(x.id)+'">Взять</button>')+'</div>'+(st.sel===x.id?'<div class="mgmeta">'+mgMeta(x)+'</div><div style="font-size:14px">'+E(x.d)+'</div><div class="mut" style="font-size:12px">'+E(x.src)+'</div>':'')+'</div>').join('')+(L.length>200?'<p class="mut">…ещё '+(L.length-200)+', уточни поиск</p>':'')+(!L.length?'<p class="mut">Ничего не нашлось.</p>':'')+'</div>'+
  '<div class="rowx" style="justify-content:flex-end;margin-top:8px"><button class="btn" id="mp-ok">Готово</button></div></div>';
  const cl=()=>{box.remove();done&&done();};q('mp-x').onclick=cl;q('mp-ok').onclick=cl;box.onclick=e=>{if(e.target===box)cl();};
  const qi=q('mp-q');qi.oninput=()=>{st.q=qi.value;draw();const n=q('mp-q');n.focus();n.setSelectionRange(n.value.length,n.value.length);};
  q('mp-c').onchange=e=>{st.cat=e.target.value;draw();};
  box.querySelectorAll('[data-mp]').forEach(e=>e.onclick=ev=>{if(ev.target.closest('[data-mpa]'))return;st.sel=st.sel===e.dataset.mp?null:e.dataset.mp;draw();});
  box.querySelectorAll('[data-mpa]').forEach(b=>b.onclick=()=>{const x=mgGet(b.dataset.mpa);if(x&&mgAddTo(c,x)){(opts.save||save)();toast('Добавлено: '+x.n);}draw();});};
 draw();setTimeout(()=>{const n=q('mp-q');n&&n.focus();},30);}
function mgInfo(sid){const x=mgGet(sid);if(!x)return;let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 box.innerHTML='<div class="parch rolld" style="max-width:600px"><button class="rm" id="mi-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><div class="mut">'+MG_KIND[x.t]+' · '+E(x.cat)+'</div><h2 style="font-size:26px;margin:2px 0">'+E(x.n)+'</h2>'+(x.en?'<div class="mut" style="font-style:italic">'+E(x.en)+'</div>':'')+'<div class="mgmeta">'+mgMeta(x)+'</div><p class="mgtext">'+E(x.d).replace(/\n/g,'<br>')+'</p><div class="mut" style="font-size:13px">'+E(x.src)+'</div></div>';
 const cl=()=>box.remove();q('mi-x').onclick=cl;box.onclick=e=>{if(e.target===box)cl();};}

/* создание героя: стартовые заклинания и молитвы по талантам */
const mgGodList=()=>[...new Set([...(R().blessings||[]).flatMap(b=>b.gods),...(R().miracles||[]).map(m=>m.god)])].sort((a,b)=>a.localeCompare(b,'ru'));
const mgGodOK=g=>!!g&&mgGodList().includes(g);
function mgTalentNeeds(c){const T=c.talents||{},N=[],w=H.wiz||{},WG=(w.mg||{})._god||'';
 for(const t in T){const m=t.match(/^(Простейшая магия|Благословение|Божественное вмешательство)(?:\s*\((.+)\))?$/);if(!m)continue;
  if(m[1]==='Простейшая магия')N.push({k:'petty',t,n:B(chVal(c,8)),f:x=>x.t==='s'&&x.sch==='Простейшие заклинания',title:'Простейшие заклинания',note:'Талант «Простейшая магия»: выбери '+B(chVal(c,8))+' (рейтинг силы воли). Остальные — потом за опыт.'});
  else if(m[1]==='Благословение')N.push({k:'bless',t,god:mgGodOK(m[2])?m[2]:WG,anyGod:!mgGodOK(m[2]),title:'Благословения'+((mgGodOK(m[2])?m[2]:WG)?' ('+(mgGodOK(m[2])?m[2]:WG)+')':''),note:'Талант «Благословение»: все благословения своего бога.'});
  else{const gg=mgGodOK(m[2])?m[2]:WG;N.push({k:'inv',t,god:gg,anyGod:!mgGodOK(m[2]),n:1,f:x=>x.t==='m'&&(!gg||x.god===gg),title:'Чудо'+(gg?' ('+gg+')':''),note:'Талант «Божественное вмешательство»: одно чудо своего бога; следующие — за опыт.'});}}
 return N;}
function wMagic(){const w=H.wiz,c=w.c;const N=mgTalentNeeds(c);if(!N.length)return '';w.mg=w.mg||{};
 let h='<h3><span>Магия и вера</span></h3>';
 if(N.some(n=>n.anyGod)){const g=w.mg._god||'';h+='<p><b>Твой бог:</b> <select id="wmg-god" style="width:auto"><option value="">— выбери —</option>'+mgGodList().map(x=>'<option'+(x===g?' selected':'')+'>'+E(x)+'</option>').join('')+'</select> <span class="mut" style="font-size:13px">Талант «на выбор»: от бога зависят благословения и чудеса.</span></p>';if(!g)return h;}
 N.forEach((n,i)=>{const L=w.mg[n.t]||[];
  if(n.k==='bless'){const bl=(R().blessings||[]).filter(b=>!n.god||b.gods.includes(n.god));w.mg[n.t]=bl.map(b=>b.id);h+='<p><b>'+E(n.title)+':</b> '+(bl.length?E(bl.map(b=>b.n).join(', ')):'<span class="mut">список благословений ещё не загружен</span>')+'</p>';return;}
  h+='<p><b>'+E(n.title)+'</b> <span class="mut">('+L.length+' из '+n.n+')</span>: '+(L.length?E(L.map(id=>(mgGet(id)||{}).n).join(', ')):'<span class="mut">не выбрано</span>')+' <button class="btn g s" data-wmg="'+i+'">Выбрать</button></p><p class="mut" style="font-size:13px;margin-top:-6px">'+n.note+'</p>';});
 return h;}
function bindWMagic(){const w=H.wiz,c=w.c;const N=mgTalentNeeds(c);if(q('wmg-god'))q('wmg-god').onchange=e=>{w.mg=w.mg||{};const old=w.mg._god;w.mg._god=e.target.value;if(old!==w.mg._god)Object.keys(w.mg).forEach(k=>{if(k!=='_god'&&/^Божественное/.test(k))w.mg[k]=[];});renderWiz();};
 q('wbody').querySelectorAll('[data-wmg]').forEach(b=>b.onclick=()=>{const n=N[+b.dataset.wmg];const tmp={spells:(w.mg[n.t]||[]).map(id=>({sid:id}))};
  mgPick(tmp,{title:n.title,note:n.note,filter:n.f,save:()=>{if(tmp.spells.length>n.n){tmp.spells.length=n.n;toast('Можно выбрать только '+n.n);}w.mg[n.t]=tmp.spells.map(s=>s.sid);}},()=>renderWiz());});}
function wMagicApply(c){const w=H.wiz;if(!w||!w.mg)return;const keep=(c.spells||[]).filter(s=>!s.sid);const G=w.mg._god;
 if(G){for(const t of Object.keys(c.talents||{})){const m=t.match(/^(Благословение|Божественное вмешательство)\s*\((.+)\)$/);if(m&&!mgGodOK(m[2])){const nt=m[1]+' ('+G+')';c.talents[nt]=c.talents[t];delete c.talents[t];if(w.mg[t]){w.mg[nt]=w.mg[t];delete w.mg[t];}}}}
 const ids=[].concat(...Object.entries(w.mg).filter(([k])=>k!=='_god').map(([,v])=>v));c.spells=keep.concat(ids.map(id=>mgGet(id)).filter(Boolean).map(mgToRow));}

/* ===================== СОТВОРЕНИЕ, КОНЦЕНТРАЦИЯ, МОЛИТВА (стр. 217–219, 234–238) ===================== */
const mgMode=()=>RL.spell?'cast':RL.chan?'chan':RL.pray?'pray':null;
const WINDS_V=[[-30,'1'],[-10,'2–3'],[0,'4–7'],[10,'8–9'],[30,'10']];
function mgRowSpell(s){const x=s.sid?mgGet(s.sid):null;const cn=parseInt(x?x.cn:s.cn);const d=x?x.d:(s.eff||'');const m=d.match(/магическ\S* снаряд\S*[^.]*?уроном\s*\+?(\d+)/i);
 return {sid:s.sid||('u:'+s.name),name:s.name||(x&&x.n)||'Заклинание',cn:isNaN(cn)?0:cn,missile:m?+m[1]:null,sch:x?x.sch:(s.sch||''),t:x?x.t:(s.sch==='Благословение'?'b':s.sch==='Чудо'?'m':s.sch?'s':/^\s*\d+\s*$/.test(String(s.cn||''))?'s':/чудо/i.test(s.cn||'')?'m':/благ/i.test(s.cn||'')?'b':'s'),lrn:s.lrn||'x'};}
function mgRowT(s){return mgRowSpell(s).t;}
/* доспех мешает Ветрам (стр. 237): −1 УУ за каждый пункт КБ самой защищённой зоны; Металл не страдает от металла, Звери — от кожи */
function armMat(a){const t=lc((a.type||'')+' '+(a.name||''));return /кож/.test(t)?'leather':/кольч|лат|шлем|пластин|сталь|желез|металл|бригант|чешу/.test(t)?'metal':'other';}
function castArm(c,sch){const ig=/Металл/.test(sch||'')?'metal':/Звер/.test(sch||'')?'leather':'';const Z={};(c.armour||[]).forEach(a=>{if(ig&&armMat(a)===ig)return;const L=lc(a.loc||''),v=+a.ap||0;const add=z=>Z[z]=(Z[z]||0)+v;if(L.includes('голов'))add('h');if(L.includes('рук'))add('a');if(L.includes('торс'))add('t');if(L.includes('ног'))add('l');});
 const mx=Math.max(0,...Object.values(Z));return {pen:mx,ig};}
function mgArmInit(c,sp){const a=castArm(c,sp.sch);RL.mo.armAuto=a.pen;RL.mo.armIg=a.ig;if(!RL.mo.armMan)RL.mo.arm=-a.pen;RL.mo.robe=c.robeOff?false:true;}
function castOpen(c,s){const sp=mgRowSpell(s);const tech=sp.sch==='Техники танца меча';
 if(tech){const g=swdGate(c);if(g){toast(g);return;}}
 const k=tech?(c.swd?skillKey(c,'Путь меча'):skillKey(c,'Рукопашный бой (двуручное)')):skillKey(c,'Язык (магический)');if(!k){toast(tech?(c.swd?'Нужен навык «Путь меча»':'Нужен навык «Рукопашный бой (двуручное)»'):'Нужен навык «Язык (магический)»');return;}
 RL.mo=RL.mo&&RL.mo.sid===sp.sid?RL.mo:{sid:sp.sid,grim:false,ingr:false,taint:false,winds:0,arm:0};RL.mo.grim=sp.lrn==='g';mgArmInit(c,sp);if(tech){RL.mo.armAuto=0;RL.mo.arm=0;RL.mo.grim=false;}
 openRoll(c,{kind:'skill',sel:k,spell:sp,combat:true,action:(tech?'Техника: ':'Сотворить: ')+sp.name});RL.stance=null;}
function chanOpen(c,s){const sp=mgRowSpell(s);const k=Object.keys(c.skills||{}).find(x=>lc(base(x))==='концентрация');if(!k){toast('Нужен навык «Концентрация»');return;}
 RL.mo=RL.mo&&RL.mo.sid===sp.sid?RL.mo:{sid:sp.sid,grim:false,ingr:false,taint:false,winds:0,arm:0};
 mgArmInit(c,sp);openRoll(c,{kind:'skill',sel:k,chan:sp,action:'Концентрация: '+sp.name});}
function prayOpen(c,s){const sp=mgRowSpell(s);if(!skillKey(c,'Молитвословие')){toast('Нужен навык «Молитвословие»');return;}
 openRoll(c,{kind:'skill',sel:skillKey(c,'Молитвословие'),pray:sp,action:(sp.t==='m'?'Чудо: ':'Благословение: ')+sp.name});}
function chanAcc(c,sid){return c.chanl&&c.chanl.sid===sid?c.chanl:null;}
/* панель над модификаторами */
function mgPanel(){const c=RL.c,m=mgMode();if(!m)return '';const o=RL.mo||{};let h='<div class="note mgp">';
 const opt=(k,l,t)=>'<label class="cml" title="'+E(t||'')+'"><input type="checkbox" data-mgo="'+k+'"'+(o[k]?' checked':'')+'> '+l+'</label>';
 if(m==='cast'){const sp=RL.spell,ch=chanAcc(c,sp.sid),ready=ch&&(ch.ok||ch.sl>=sp.cn);
  h+='<b>Порог сотворения: '+(ready?'0 <span class="mut">(сконцентрировано)</span>':(o.grim?sp.cn*2+' <span class="mut">(по гримуару ×2)</span>':sp.cn))+'</b>';
  if(ch&&!ready)h+=' <span class="mut">· накоплено '+ch.sl+' из '+sp.cn+'</span>';
  h+='<div style="margin-top:6px">'+(ready?'':opt('grim','Читаю по гримуару — порог ×2 (стр. 236)'+(sp.lrn==='g'?' <span class="mut">· в листе: не выучено</span>':'')))+opt('ingr','Есть ингредиент — отдача слабее (стр. 236)')+opt('taint','Рядом источник скверны — «8» на единицах = отдача (стр. 236)')+'</div>';}
 if(m==='chan'){const sp=RL.chan,ch=chanAcc(c,sp.sid);h+='<b>Цель: '+sp.cn+' УУ для «'+E(sp.name)+'»</b> <span class="mut">· накоплено '+(ch?ch.sl:0)+(ch&&ch.ok?' (готово — удачная концентрация)':'')+'</span>'+(ch?' <button class="btn g s" id="mg-chr">Сбросить</button>':'');
  h+='<div class="mut" style="font-size:13px;margin-top:4px">Продолжительная проверка (стр. 154, 236–237): УУ копятся, ниже 0 — всё сначала. Провал с дублем или с 0 на единицах — сильная отдача. Преимущество не помогает. Отвлекли (урон, грохот) — Хладнокровие −20, иначе слабая отдача и сброс.</div>';
  h+='<div style="margin-top:6px">'+opt('taint','Рядом источник скверны — «8» на единицах = отдача (стр. 236)')+'</div>';}
 {const sp0=RL.spell||RL.chan;if(m!=='pray'&&sp0&&/льда/i.test(sp0.sch||'')){h+='<div class="rpick" style="margin-top:6px"><span class="mut" style="align-self:center">❄ Холод (своё правило):</span>'+[[10,'зима, снег, север +10'],[0,'обычно'],[-10,'жара, лето, огонь −10']].map(x=>'<span class="opt'+((o.cold||0)===x[0]?' on':'')+'" data-mgcold="'+x[0]+'">'+x[1]+'</span>').join('')+'</div>';}}
 if(m!=='pray'){h+='<div class="rpick" style="margin-top:6px"><span class="mut" style="align-self:center">Неспокойные ветра (стр. 238), скажет ведущий:</span>'+WINDS_V.map(w=>'<span class="opt'+((o.winds||0)===w[0]?' on':'')+'" data-mgw="'+w[0]+'" title="d10: '+w[1]+'">'+(w[0]>0?'+':'')+w[0]+'</span>').join('')+'</div>';
  h+='<div class="rpick"><span class="mut" style="align-self:center">Доспех мешает Ветрам (стр. 237):</span>'+[0,-1,-2,-3,-4,-5,-6].map(v=>'<span class="opt'+((o.arm||0)===v?' on':'')+'" data-mga="'+v+'">'+(v||'нет')+(v?' УУ':'')+'</span>').join('')+'</div><div class="mut" style="font-size:12px;margin:-2px 0 4px">Посчитано по броне: самая защищённая зона — КБ '+(o.armAuto||0)+(o.armIg==='metal'?' (металл Школе Металла не мешает)':o.armIg==='leather'?' (кожа Школе Зверей не мешает)':'')+(o.armMan?' · <b>изменено вручную</b>':'')+'</div>';
  h+='<label class="cml"><input type="checkbox" data-mgr'+(o.robe!==false?' checked':'')+'> Одет подобающе своему Ветру (облачение Ордена) — иначе −1 УУ (стр. 237)</label>';}
 if(m==='pray'){const sin=c.sin||0;h+='<b>'+(RL.pray.t==='m'?'Чудо':'Благословение')+' · Греховность: <span class="chv">'+sin+'</span></b> <button class="plus" data-sin="-1">−</button><button class="plus" data-sin="1">+</button>';
  h+='<div class="mut" style="font-size:13px;margin-top:4px">Провал с дублем — божественный гнев. '+(sin?'Если на единицах выпадет '+(sin>=10?'что угодно':sin===1?'1':'от 1 до '+sin)+' — гнев даже при успехе (стр. 218; 0 на единицах считаю за 10).':'Пока греховности нет, гнев только при неудачном провале.')+'</div>';}
 return h+'</div>';}
function mgModsAdd(out){const m=mgMode(),o=RL.mo||{};if(!m||m==='pray')return;
 if(o.winds)out.push({k:'mgw',label:'Неспокойные ветра',v:o.winds,on:true,lock:true});
 if(o.cold)out.push({k:'mgcold',label:o.cold>0?'Холод помогает льду':'Жара мешает льду',v:o.cold,on:true,lock:true});
 if(o.arm)out.push({k:'mga',label:'Доспех мешает Ветрам',v:0,sl:o.arm,on:true,lock:true});
 if(o.robe===false)out.push({k:'mgr',label:'Одет неподобающе своему Ветру',v:0,sl:-1,on:true,lock:true});}
function mgBindPanel(){const box=q('rollbox'),c=RL.c;if(!box)return;
 box.querySelectorAll('[data-mgo]').forEach(e=>e.onchange=()=>{RL.mo[e.dataset.mgo]=e.checked;drawRoll();});
 box.querySelectorAll('[data-mgcold]').forEach(e=>e.onclick=()=>{RL.mo.cold=+e.dataset.mgcold;drawRoll();});
 box.querySelectorAll('[data-mgw]').forEach(e=>e.onclick=()=>{RL.mo.winds=+e.dataset.mgw;drawRoll();});
 box.querySelectorAll('[data-mga]').forEach(e=>e.onclick=()=>{RL.mo.arm=+e.dataset.mga;RL.mo.armMan=RL.mo.arm!==-(RL.mo.armAuto||0);drawRoll();});
 box.querySelectorAll('[data-mgr]').forEach(e=>e.onchange=()=>{RL.mo.robe=e.checked;c.robeOff=!e.checked;svc(c);drawRoll();});
 box.querySelectorAll('[data-sin]').forEach(e=>e.onclick=()=>{c.sin=Math.max(0,(c.sin||0)+(+e.dataset.sin));svc(c);drawRoll();});
 if(q('mg-chr'))q('mg-chr').onclick=()=>{delete c.chanl;svc(c);drawRoll();};}
/* итог броска */
function mgResolve(res){const c=RL.c,m=mgMode(),o=RL.mo||{},d=res.d,u=d%10,ok=res.rok,sl=res.sl,dbl=res.dbl;if(!m)return;const g=res.mg={m,lvl:0,notes:[]};
 const taint=()=>{if(o.taint&&u===8){g.notes.push('«8» на кубике единиц рядом со скверной (стр. 236)');g.lvl=g.lvl>=1?2:Math.max(g.lvl,1);}};
 if(m==='cast'){const sp=RL.spell,ch=chanAcc(c,sp.sid),ready=!!(ch&&(ch.ok||ch.sl>=sp.cn)),cn=ready?0:(o.grim?sp.cn*2:sp.cn);g.cn=cn;g.name=sp.name;
  if(ok&&dbl){g.cast=true;g.crit=true;if(!hasTal(c,'Безупречная дикция')){g.lvl=1;g.notes.push('Удачное сотворение без таланта «Безупречная дикция»');}}
  else if(ok){g.cast=sl>=cn;}
  else{g.cast=false;if(dbl){g.lvl=1;g.notes.push('Неудачное сотворение (провал с дублем)');}}
  if(RL.stance){g.stance={name:RL.stance,ok:!!g.cast};if(g.cast){const a=stanceApply(c,RL.stance,sl,cn);g.stance.n=a.n;g.stance.desc=fxDesc(a.f);}}
  if(ready&&!g.cast&&!ok){g.lvl=Math.max(g.lvl,1);g.notes.push('Провал после концентрации: собранная сила вырвалась');}
  taint();
  if(o.ingr&&g.lvl>0){g.lvl--;g.notes.push('Ингредиент ослабил отдачу');}if(o.ingr)g.notes.push('Ингредиент израсходован');
  if(ready)delete c.chanl;
  if(g.cast){g.over=Math.max(0,Math.floor((Math.max(sl,0)-cn)/2));if(sp.missile!=null){g.hit=hitZone(d);g.dmg=sp.missile+Math.max(sl,0)+B(chVal(c,8));}}
  res.out=g.stance?(g.cast?'Стойка «'+g.stance.name+'» принята — атакуй!':'Стойка не сложилась — действие потеряно'):g.crit?'Удачное сотворение!':g.cast?'Заклинание сотворено':ok?'Не хватило УУ: '+sl+' при пороге '+cn:dbl?'Неудачное сотворение!':'Заклинание не сработало';res.ok=!!g.cast;}
 if(m==='chan'){const sp=RL.chan;let ch=chanAcc(c,sp.sid)||{sid:sp.sid,name:sp.name,sl:0};g.name=sp.name;g.cn=sp.cn;
  if(ok&&dbl){ch.ok=true;if(!hasTal(c,'Эфирный унисон')){g.lvl=1;g.notes.push('Удачная концентрация без таланта «Эфирный унисон»');}}
  else if(!ok&&(dbl||u===0)){g.lvl=2;g.notes.push('Неудачная концентрация (провал с дублем или 0 на единицах)');}
  ch.sl+=sl;if(ch.sl<0){ch.sl=0;g.reset=true;}
  taint();g.acc=ch.sl;g.ready=ch.ok||ch.sl>=sp.cn;c.chanl=ch;
  res.out=g.ready?(ch.ok&&ok&&dbl?'Удачная концентрация!':'Сила собрана — твори в следующем раунде'):g.reset?'Сосредоточение сорвалось — заново':'Накоплено '+ch.sl+' из '+sp.cn;res.ok=g.ready||ok;}
 if(m==='pray'){const sp=RL.pray,sin=c.sin||0,uu=u===0?10:u;g.name=sp.name;g.t=sp.t;g.sin=sin;
  g.cast=ok;if(!ok&&dbl){g.wrath=true;g.notes.push('Неудачная молитва (провал с дублем)');}
  if(sin&&uu<=sin){g.wrath=true;g.notes.push('На единицах '+u+' — не больше греховности ('+sin+')');}
  if(ok){g.over=Math.floor(Math.max(sl,0)/2);}
  res.out=(ok?(sp.t==='m'?'Чудо явлено':'Благословение даровано'):'Бог не ответил')+(g.wrath?' — и бог гневается!':'');res.ok=ok&&!g.wrath?true:ok;}}
function mgTblRoll(key,depth){const r=R(),T=r[key],v=d100(),x=T.find(t=>v>=t[0]&&v<=t[1]);let h='<p><b>'+String(v===100?'00':v).padStart(2,'0')+' — '+E(x[2])+'.</b> '+E(x[3])+'</p>';
 if(key==='miscMinor'&&x[0]===91&&(depth||0)<3){for(let i=0;i<2;i++){let y,w;do{w=d100();y=T.find(t=>w>=t[0]&&w<=t[1]);}while(w>=91);h+='<p style="margin-left:14px">↳ <b>'+String(w).padStart(2,'0')+' — '+E(y[2])+'.</b> '+E(y[3])+'</p>';}}
 if(key==='miscMinor'&&x[0]===96)h+='<p style="margin-left:14px">↳ сильная отдача:</p>'+mgTblRoll('miscMajor',(depth||0)+1);
 return h;}
function wrathRoll(sin){const r=R(),d=d100(),v=d+10*sin,x=r.wrath.find(t=>v>=t[0]&&v<=t[1]);return {v,d,h:'<p><b>'+d+(sin?' + '+10*sin+' = '+v:'')+' — '+E(x[2])+'.</b> '+E(x[3])+'</p>',x};}
function mgResultHtml(x){const g=x.mg;if(!g)return '';let h='';const c=RL.c;
 if(g.stance){h+=g.stance.ok?'<div class="note" style="text-align:center">🌀 <b>Стойка «'+E(g.stance.name)+'»</b> на <b>'+g.stance.n+'</b> раунд.: '+E(g.stance.desc||'')+'<br><button class="btn" id="mg-stk" style="margin-top:6px">⚔ Атаковать (−10)</button><div class="mut" style="font-size:12px">Атака — тем же действием. Прежняя стойка, если была, снята.</div></div>':'<div class="note warnn" style="text-align:center">Порог не пройден — <b>действие потеряно</b>, атаки в этот ход нет.</div>';}
 if(g.m==='cast'){if(g.crit)h+='<div class="note warnn" style="text-align:center"><b>Удачное сотворение (стр. 234)</b> — выбери одно:<br>⚡ <b>Всплеск энергии</b>: сработало при любом УУ (ниже 0 считается 0), развеять можно;<br>🩸 <b>Магическая травма</b>: если наносит урон — ещё и травма;<br>🛡 <b>Неотвратимая мощь</b>: развеять нельзя.</div>';
  if(g.cast&&g.over)h+='<p class="mut" style="text-align:center">Избыток магии (стр. 238): <b>'+g.over+'</b> — по +1 исходной дальности, области, длительности или целей за каждый.</p>';
  if(g.cast&&RL.spell&&/льда/i.test(RL.spell.sch||''))h+='<p class="mut" style="text-align:center">❄ <b>Хватка мороза</b>: если заклинание нанесло урон — цель получает <b>1 Усталость</b> за попадание. Не больше <b>'+(c&&c.ch?Math.floor(chVal(c,8)/10):'БСВ')+'</b> (БСВ) Усталостей от льда на цели; набрав их — <b>Стойкость (+0)</b>, провал — <b>Ошеломлён</b> (заморожен) на минуту. Оттепель — час в тепле.</p>';
 if(g.cast&&g.hit)h+='<div class="note" style="text-align:center">Магический снаряд: зона <b>'+g.hit.z+'</b>, урон <b>'+g.dmg+'</b> <span class="mut">= урон заклинания + УУ + бонус СВ; цель вычтет БВ и броню</span></div>';}
 if(g.m==='chan'){h+='<p style="text-align:center">Накоплено: <b>'+g.acc+'</b> из '+g.cn+(g.ready?' — <b>готово</b>: в следующем раунде порог 0, но провал = слабая отдача':'')+'</p>';}
 if(g.m==='pray'&&g.cast&&g.over)h+='<p class="mut" style="text-align:center">За каждые +2 УУ (стр. '+(g.t==='m'?'222':'220')+'): '+(g.t==='m'?'ещё одна исходная дальность, длительность или цель':'+6 ярдов, +1 цель или +6 раундов')+' — всего <b>'+g.over+'</b>.</p>';
 if(g.lvl){h+='<div class="note warnn" style="text-align:center"><b>'+(g.lvl===2?'Сильная':'Слабая')+' магическая отдача!</b><br><span class="mut">'+g.notes.map(E).join('; ')+'</span><br><button class="btn s" id="mg-mis">🎲 Таблица '+(g.lvl===2?'сильной (стр. 235)':'слабой (стр. 234)')+' отдачи</button><div id="mg-misr"></div></div>';}
 else if(g.notes.length&&g.m!=='pray')h+='<p class="mut" style="text-align:center">'+g.notes.map(E).join('; ')+'</p>';
 if(g.wrath)h+='<div class="note warnn" style="text-align:center"><b>Божественный гнев! (стр. 218–219)</b><br><span class="mut">'+g.notes.map(E).join('; ')+'. К броску +10 за каждый пункт греховности ('+g.sin+'); после гнева −1 греховность.</span><br><button class="btn s" id="mg-wr">🎲 Таблица гнева</button><div id="mg-wrr"></div></div>';
 return h;}
function mgBindResult(){const x=RL.res,c=RL.c;if(!x||!x.mg)return;
 if(q('mg-stk'))q('mg-stk').onclick=()=>{const i=stanceWeapon(c);if(i<0){toast('Нет оружия ближнего боя');return;}openRoll(c,{kind:'attack',weapon:i,action:'Атака со стойкой',preset:[{l:'Атака в ход стойки (Путь меча)',v:-10}]});};
 if(q('mg-mis'))q('mg-mis').onclick=()=>{q('mg-misr').innerHTML=mgTblRoll(x.mg.lvl===2?'miscMajor':'miscMinor');q('mg-mis').disabled=true;mgDc(c,'Отдача — '+x.mg.name,q('mg-misr').innerText);};
 if(q('mg-wr'))q('mg-wr').onclick=()=>{const w=wrathRoll(x.mg.sin);q('mg-wrr').innerHTML=w.h+'<p class="mut">Греховность: '+(c.sin||0)+' → '+Math.max(0,(c.sin||0)-1)+'</p>';c.sin=Math.max(0,(c.sin||0)-1);svc(c);q('mg-wr').disabled=true;mgDc(c,'Божественный гнев',q('mg-wrr').innerText);};}
function mgDc(c,title,text){const u=dcURL(c);if(!u)return;fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:(c.name||'Герой').slice(0,80),embeds:[{title,description:text.slice(0,1900),color:0x5b2a86,footer:{text:'Рубеж веков · WFRP 4e'}}]})}).catch(()=>{});}
function mgDcFields(x,f){const g=x.mg;if(!g)return;
 if(g.m==='cast'){f.push({name:'Порог сотворения',value:String(g.cn),inline:true});if(g.hit)f.push({name:'Снаряд',value:g.hit.z+', урон '+g.dmg,inline:true});if(g.crit)f.push({name:'Удачное сотворение',value:'всплеск энергии / магическая травма / неотвратимая мощь',inline:false});}
 if(g.m==='chan')f.push({name:'Концентрация',value:g.acc+' из '+g.cn+(g.ready?' — готово':''),inline:true});
 if(g.lvl)f.push({name:(g.lvl===2?'Сильная':'Слабая')+' магическая отдача',value:g.notes.join('; ')||'—',inline:false});
 if(g.wrath)f.push({name:'Божественный гнев',value:g.notes.join('; '),inline:false});}
/* ширма ведущего: таблицы */
const WIND_N=['Азир (Небеса)','Хиш (Свет)','Улгу (Тени)','Гарр (Звери)','Акши (Огонь)','Шамон (Металл)','Шайиш (Смерть)','Гайран (Жизнь)'];
function mgGmTables(){return '<div class="rowx" style="flex-wrap:wrap;gap:6px"><button class="btn g s" data-gmt="miscMinor">🎲 Слабая отдача</button><button class="btn g s" data-gmt="miscMajor">🎲 Сильная отдача</button><button class="btn g s" data-gmt="wrath">🎲 Божественный гнев</button><button class="btn g s" data-gmt="winds">🎲 Ветра магии</button></div><div id="gmt-r" class="mut" style="margin-top:6px"></div>';}
function mgGmBind(root){(root||document).querySelectorAll('[data-gmt]').forEach(b=>b.onclick=()=>{const k=b.dataset.gmt,o=q('gmt-r');if(!o)return;
 if(k==='wrath'){const s=+prompt('Греховность жреца?','0')||0;o.innerHTML=wrathRoll(s).h;return;}
 if(k==='winds'){o.innerHTML='<p>'+WIND_N.map(n=>{const v=1+Math.floor(Math.random()*10),m=v===1?-30:v<=3?-10:v<=7?0:v<=9?10:30;return E(n)+': <b>'+(m>0?'+':'')+m+'</b> <span class="mut">('+v+')</span>';}).join('<br>')+'</p>';return;}
 o.innerHTML=mgTblRoll(k);});}

/* лист героя: выучено / по гримуару и кнопки броска */
function mgSheetName(c,s,i,ed,inner){const t=mgRowT(s);let b='';
 if(t==='s'){const g=s.lrn==='g';b='<span class="mglrn'+(g?' g':'')+(ed?' ed':'')+'" '+(ed?'data-lrn="'+i+'" ':'')+'title="'+(g?'Не выучено: творит по гримуару, порог ×2 (стр. 236).':'Выучено за опыт: творит по памяти.')+(ed?' Нажми, чтобы переключить.':'')+'">'+(g?'📖 по гримуару':'🧠 выучено')+'</span>';}
 return '<div class="rowx" style="gap:4px;flex-wrap:nowrap">'+inner+'</div>'+b;}
function mgSheetBtns(c,s,i){const t=mgRowT(s);const st=SWD_ST[mgRowSpell(s).name]&&mgRowSpell(s).sch==='Техники танца меча';return (st?'<button class="plus" data-stance="'+i+'" title="Атака со стойкой: Путь меча против ПС, при успехе — стойка и сразу атака с −10 (одно действие, одна попытка за раунд)">⚔</button>':'')+(t==='s'?'<button class="plus" data-cast="'+i+'" title="Сотворить">🎲</button><button class="plus" data-chan="'+i+'" title="Концентрация (накопить силу)">🌀</button>':'<button class="plus" data-pray="'+i+'" title="Молиться">🙏</button>');}
function mgSheetBind(c,root){swdBind(c,root);root.querySelectorAll('[data-stance]').forEach(e=>e.onclick=()=>stanceOpen(c,c.spells[+e.dataset.stance]));root.querySelectorAll('[data-sch]').forEach(e=>e.onchange=()=>{c.spells[+e.dataset.sch].sch=e.value;save();renderSheet();});root.querySelectorAll('[data-lrn]').forEach(e=>e.onclick=()=>{const s=c.spells[+e.dataset.lrn];if(s.lrn==='g'){const k=mgLearnCost(c,s);if(k&&confirm('Выучить «'+(s.name||'заклинание')+'» за '+k.xp+' ПО'+(k.corr?' и '+k.corr+' Скверну':'')+'?\n('+k.why+')\n\nОтмена — отметить выученным без траты опыта.')){if(!spend(k.xp,'Заклинание: '+(s.name||''),{k:'sp'}))return;if(k.corr)c.corr=(c.corr||0)+k.corr;}}s.lrn=s.lrn==='g'?'x':'g';save();renderSheet();});
 root.querySelectorAll('[data-cast]').forEach(e=>e.onclick=()=>castOpen(c,c.spells[+e.dataset.cast]));
 root.querySelectorAll('[data-med]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'skill',sel:skillKey(c,'Молитвословие')||'Молитвословие',medit:e.dataset.med,action:'Медитация: '+e.dataset.med}));const mx=root.querySelector('#s-medx');if(mx)mx.onclick=()=>{delete c.medit;save();renderSheet();};
 const wb=root.querySelector('#s-witch');if(wb)wb.onclick=()=>{if((c.resil||0)<1){toast('Нет Упорства');return;}
  const n0=(c.spells||[]).length;mgPick(c,{title:'Ведьма: выбери заклинание',note:'Любое заклинание из книги. После выбора спишется 1 Упорство, заклинание запомнится бесплатно, и откроется бросок сотворения.',filter:x=>x.t==='s',save:()=>{}},()=>{
   if((c.spells||[]).length>n0){const sp=c.spells[c.spells.length-1];sp.lrn='x';sp.witch=true;c.resil=Math.max(0,(c.resil||0)-1);c.witchUsed=(c.witchUsed||0)+1;(c.log=c.log||[]).push({t:Date.now(),x:0,w:'Ведьма: '+(sp.name||'заклинание')+' (−1 Упорство)'});save();renderSheet();toast('−1 Упорство · '+(sp.name||'заклинание')+' запомнено');setTimeout(()=>castOpen(c,sp),50);}});};
 root.querySelectorAll('[data-chan]').forEach(e=>e.onclick=()=>chanOpen(c,c.spells[+e.dataset.chan]));
 root.querySelectorAll('[data-pray]').forEach(e=>e.onclick=()=>prayOpen(c,c.spells[+e.dataset.pray]));}

function mgRowSch(s){const x=s.sid?mgGet(s.sid):null;return x?mgSchOf(x):(s.sch||(mgRowT(s)==='s'?'':mgRowT(s)==='m'?'Чудо':'Благословение'));}
function mgSheetHtml(c,ed){const L=(c.spells||[]).map((s,i)=>({s,i,t:mgRowT(s)}));const sp=L.filter(o=>o.t==='s'),pr=L.filter(o=>o.t!=='s');
 const card=({s,i,t})=>{const sch=mgRowSch(s),k=mgCol(sch),x=s.sid?mgGet(s.sid):null,F=(f,ph)=>ed?'<input data-r="spells:'+i+':'+f+'" value="'+E(s[f]==null?'':s[f])+'" placeholder="'+ph+'">':E(s[f]||'—');
  let h='<div class="spc" style="--mc:'+k.c+'"><div class="spt"><span class="spi">'+k.i+'</span><div class="spn">'+(ed?'<input data-r="spells:'+i+':name" value="'+E(s.name||'')+'" placeholder="Название">':E(s.name||'Без названия'))+'</div>';
  if(t==='s')h+='<span class="spcn" title="Порог сотворения">ПС '+(ed&&!s.sid?'<input data-r="spells:'+i+':cn" value="'+E(s.cn||'')+'" style="width:34px">':E(s.cn===''||s.cn==null?'—':s.cn))+'</span>';
  if(s.sid)h+='<button class="plus" data-mi="'+E(s.sid)+'" title="Полное описание">ⓘ</button>';
  h+='</div><div class="spsub">'+(ed&&!s.sid?'<select data-sch="'+i+'">'+['<option value="">— школа или вид —</option>'].concat(MG_SCHOOLS.map(n=>'<option'+(n===sch?' selected':'')+'>'+n+'</option>')).join('')+'</select>':'<span class="spsch">'+E(sch||'Своё')+(k.w?' · '+k.w:'')+'</span>');
  if(t==='s'){const g=s.lrn==='g';h+='<span class="mglrn'+(g?' g':'')+(ed?' ed':'')+'" '+(ed?'data-lrn="'+i+'" ':'')+'title="'+(g?'Не выучено: творит по гримуару, порог ×2 (стр. 236).':'Выучено за опыт: творит по памяти.')+(ed?' Нажми, чтобы переключить.':'')+'">'+(g?'📖 по гримуару':'🧠 выучено')+'</span>';}
  h+='</div><div class="spm"><span><b>Дальность</b> '+F('range','—')+'</span><span><b>Цель</b> '+F('target','—')+'</span><span><b>Длит.</b> '+F('dur','—')+'</span></div>';
  h+='<div class="spe">'+(ed?'<textarea data-r="spells:'+i+':eff" rows="2" placeholder="Эффект">'+E(s.eff||'')+'</textarea>':E(s.eff||(x?x.d:'')||''))+'</div>';
  h+='<div class="spb">'+(sch==='Техники танца меча'&&SWD_ST[s.name||(x&&x.n)]?'<button class="btn s" data-stance="'+i+'" title="Путь меча против ПС: при успехе — стойка и сразу атака с −10 (одно действие, одна попытка за раунд)">⚔ Атака со стойкой</button>':'')+(t==='s'?'<button class="btn s" data-cast="'+i+'">🎲 Сотворить</button><button class="btn g s" data-chan="'+i+'">🌀 Концентрация</button>':'<button class="btn s" data-pray="'+i+'">🙏 Молиться</button>')+(ed?'<button class="rm" data-rd="spells:'+i+'" title="Убрать">✕</button>':'')+'</div></div>';return h;};
 let h='<h3><span>✨ Заклинания</span></h3>'+(sp.length?'<div class="spg">'+sp.map(card).join('')+'</div>':'<p class="mut">Заклинаний нет.</p>');
 h+='<h3><span>🙏 Молитвы</span></h3>'+(talLvl(c,'Божественное вмешательство')?'<p class="mut" style="margin:-4px 0 6px">🎓 Божественное вмешательство: следующее чудо стоит <b>'+(100*Math.max(1,(c.spells||[]).filter(x=>mgRowT(x)==='m').length))+' ПО</b> (100 × число известных чудес).</p>':'')+'<div class="rowx" style="justify-content:flex-end;margin:-4px 0 6px"><span>Греховность: </span>'+(ed?'<input data-f="sin" value="'+E(c.sin||0)+'" style="width:50px">':'<b class="chv">'+(c.sin||0)+'</b>')+'</div>'+(pr.length?'<div class="spg">'+pr.map(card).join('')+'</div>':'<p class="mut">Молитв нет.</p>');
 if(ed)h+='<div class="rowx edonly" style="margin-top:8px"><button class="btn s" id="s-smg">📖 Из книги магии</button><button class="btn g s" id="s-sadd">+ Своё</button></div>';

 const MED={'Око бури':['ничто не сбивает концентрацию','Состояния проходят вдвое быстрее, нет штрафов к Концентрации','влияние на погоду'],'Разум превыше тела':['персонаж терпит боль и увечья','—','«видит» даже ослепнув'],'Святилище разума':['нет Скверны от сотворения заклинаний','+1 УУ к Книжным изысканиям','нельзя получить Скверну от зловещих влияний в трансе'],'Медитация Кадаи':['разум настроен на служение богам света']};
 const mk=Object.keys(MED).filter(t=>talLvl(c,t));if(mk.length){h+='<h3><span>🧘 Медитации</span></h3>';if(c.medit)h+='<div class="note">Сейчас: <b>'+E(c.medit.t)+'</b> — '+c.medit.h+' ч. '+(ed?'<button class="btn g s" id="s-medx">Закончить</button>':'')+'</div>';
  mk.forEach(t=>{const lv=talLvl(c,t);h+='<div class="rowx" style="gap:8px;margin:4px 0;flex-wrap:wrap"><b>'+E(t)+(lv>1?' ×'+lv:'')+'</b><span class="mut">'+E(MED[t].slice(0,lv).filter(x=>x!=='—').join('; '))+'</span>'+(ed?'<button class="btn s" data-med="'+E(t)+'">20 мин созерцания → Молитвословие</button>':'')+'</div>';});}
 h+=swdHtml(c,ed);
 const wl=talLvl(c,'Ведьма');if(wl){const left=wl-(c.witchUsed||0);h+='<div class="note" style="margin-top:10px">🧙 <b>Ведьма</b> ×'+wl+': за 1 Упорство можно немедленно сотворить <b>любое</b> заклинание — оно навсегда запоминается бесплатно, как заклинание твоей школы. Осталось применений: <b>'+Math.max(0,left)+'</b> из '+wl+' (по одному на уровень таланта). Упорство: <b>'+(c.resil||0)+'</b>.'+(ed&&left>0?' <button class="btn s" id="s-witch">Потратить 1 Упорство</button>':'')+'</div>';}
 return h;}

/* стоимость изучения: простейшие (50 × ступень по Бонусу СВ), школа (100 × ступень по Бонусу Инт), чудеса (100 × число известных), Хаос (100 + 1 Скверна) */
function mgLearnCost(c,s){const t=mgRowT(s),sch=mgRowSch(s)||'',known=(c.spells||[]).filter(x=>x!==s&&mgRowT(x)===t&&x.lrn!=='g');
 if(t==='s'&&/^Простейшие/.test(sch)){const n=known.filter(x=>/^Простейшие/.test(mgRowSch(x)||'')).length,b=Math.max(1,B(chVal(c,8)));return {xp:50*(Math.floor(n/b)+1),why:'простейшее заклинание №'+(n+1)+' (Бонус СВ '+b+')'};}
 if(t==='s'&&/Хаос|Нургл|Слаанеш|Тзинч/.test(sch))return {xp:100,corr:1,why:'Магия Хаоса: +1 уровень таланта и 1 Скверна'};
 if(t==='s'){const n=known.filter(x=>{const z=mgRowSch(x)||'';return !/^Простейшие/.test(z)&&!/Хаос|Нургл|Слаанеш|Тзинч/.test(z);}).length,b=Math.max(1,B(chVal(c,7)));return {xp:100*(Math.floor(n/b)+1),why:'заклинание школы №'+(n+1)+' (Бонус Инт '+b+')'};}
 if(t==='m'){const n=(c.spells||[]).filter(x=>x!==s&&mgRowT(x)==='m').length;return {xp:100*Math.max(1,n),why:'чудо №'+(n+1)+' (100 × '+Math.max(1,n)+' известных)'};}
 return null;}

/* ---------- Путь меча (домашнее правило кампании) ---------- */
/* Атака со стойкой (домашнее правило): стойка + атака одним действием */
const SWD_ST={
 'Путь мороза':{dur:(c,sl,ex)=>B(chVal(c,0)),fx:(c,ex)=>({note:'Успешные атаки игнорируют 1 пункт брони; +'+(10*Math.max(1,ex+1))+' к броскам по таблице травм'})},
 'Путь солнца':{dur:(c,sl,ex)=>B(chVal(c,8)),fx:(c,ex)=>({tal:Array(1+ex).fill('Командир'),note:'+'+(1+ex)+' ур. таланта «Командир» (лишние УУ можно вместо этого потратить на раунды)'})},
 'Путь дождя':{dur:(c,sl,ex)=>B(chVal(c,6))+ex,fx:(c,ex)=>({skills:[{re:'^Уклонение',v:0,sl:1+ex}]})},
 'Путь бури':{dur:(c,sl,ex)=>B(chVal(c,4))+Math.max(0,sl),fx:(c,ex)=>({note:'Можно защищаться от стрельбы Рукопашным боем (двуручное): стрелы ломаются, пули рассекаются'})}
};
function stanceOpen(c,s){const sp=mgRowSpell(s);if(!SWD_ST[sp.name])return;const g=swdGate(c);if(g){toast(g);return;}
 const k=c.swd?skillKey(c,'Путь меча'):skillKey(c,'Рукопашный бой (двуручное)');if(!k){toast(c.swd?'Нужен навык «Путь меча»':'Нужен навык «Рукопашный бой (двуручное)»');return;}
 const r=c.rnd||0,tr=c.stTry;if(tr&&((r&&tr.r===r)||(!r&&Date.now()-tr.t<30000))){toast('В этом раунде уже была попытка стойки — одна за раунд'+(r?'':' (отметь конец раунда во вкладке «Состояния», если бой идёт)'));return;}
 c.stTry={r,t:Date.now()};svc(c);
 RL.mo={sid:sp.sid,grim:false,ingr:false,taint:false,winds:0,arm:0,armAuto:0};
 openRoll(c,{kind:'skill',sel:k,spell:sp,combat:true,action:'Атака со стойкой: '+sp.name});RL.stance=sp.name;}
function stanceApply(c,name,sl,cn){const d=SWD_ST[name],ex=Math.max(0,sl-cn),n=Math.max(1,d.dur(c,sl,ex));c.fx=(c.fx||[]).filter(f=>!f.stance);const f=Object.assign({k:'st:'+name,n:'Стойка: '+name,dur:n+' раунд.',stance:true,left:n},d.fx(c,ex));fxAdd(c,f);return {n,f};}
function stanceWeapon(c){const W=c.weapons||[];const want=c.swd?(c.swd.trad==='loec'?/клинок лоэка/i:/клинок итилмара/i):/двуручный меч хоэта/i;let i=W.findIndex(w=>want.test(wBase(w)));if(i<0)i=W.findIndex(w=>!isRanged(w));return i;}
function swdBlades(c){const n=c.swd?SWD_B[c.swd.trad]:'Двуручный меч Хоэта';return (c.weapons||[]).filter(w=>lc(w.name||'').startsWith(lc(n))||lc(w.base||'')===lc(n)).length;}
function swdGate(c){if(c.swd){if(!c.swd.ok)return 'Путь меча ждёт разрешения мастера';if(!c.swd.tuned)return 'Клинок не настроен — сначала неделя настройки';if(!swdBlades(c))return 'Нужен '+SWD_B[c.swd.trad]+' в оружии героя';return '';}
 if(talLvl(c,'Танец меча')){if(!swdBlades(c))return 'Нужен Двуручный меч Хоэта в оружии героя';return '';}return 'Техники танца меча доступны только с талантом «Танец меча» или по Пути меча';}
function swdKnown(c){return (c.spells||[]).filter(s=>mgRowSpell(s).sch==='Техники танца меча').length;}
function swdHtml(c,ed){const can=c.swd||talLvl(c,'Танец меча');if(!can&&!(ed&&isElfR(c)))return '';let h='<h3><span>⚔ Путь меча</span></h3>';
 if(!can){return h+'<div class="note edonly">Эльф может пойти по Пути меча (домашнее правило): один навык текущей карьеры заменяется навыком «Путь меча» (Инт). Нужен свой клинок и разрешение мастера. <button class="btn s" id="swd-take">⚔ Взять Путь меча</button></div>';}
 const known=swdKnown(c),cost=100*Math.max(1,known),T=mgAll().filter(x=>x.sch==='Техники танца меча'),have=new Set((c.spells||[]).map(s=>s.sid));
 if(c.swd){const s=c.swd;h+='<div class="note"><b>'+E(SWD_T[s.trad])+'</b> · отдан навык: <b>'+E(s.lost||'—')+'</b><br>'+(s.ok?'✅ мастер разрешил':'⏳ <b>ждёт разрешения мастера</b>')+(isGM()?' <button class="btn g s" id="swd-ok">'+(s.ok?'Отозвать':'🗝 Разрешить')+'</button>':'')+' · '+(s.tuned?'🔗 клинок настроен':'⛓ клинок не настроен')+(ed?' <button class="btn g s" id="swd-tune">'+(s.tuned?'Сбросить настройку':'🧘 Неделя настройки')+'</button>':'')+' · клинков: '+swdBlades(c)+(s.trad==='loec'&&swdBlades(c)>=2?' (пара: +1 УУ к Пути меча)':'')+
  '<div class="mut" style="font-size:13px;margin-top:4px">Техники проверяются навыком «Путь меча». Провал с дублем (11, 22, 33…) — слабая магическая отдача. Где ведущий применяет «Неспокойные ветра», модификатор Ветра клинка идёт к Пути меча. Новый или чужой клинок: неделя медитаций с ритуалом очищения, затем Путь меча (+20); провал — ещё неделя.</div>'+(ed&&isGM()?' <button class="rm" id="swd-drop" title="Убрать Путь меча">✕ убрать</button>':'')+'</div>';}
 if(ed){const left=T.filter(x=>!have.has(x.id));if(left.length)h+='<details class="gdet"><summary>Изучить технику — <b>'+cost+' опыта</b> <span class="mut">(100 × известных: '+known+')</span></summary>'+left.map(x=>'<div class="rowx" style="gap:8px;margin:4px 0"><span class="mgcn">'+E(x.cn)+'</span><b style="flex:1" title="'+E(x.d)+'">'+E(x.n)+'</b><button class="btn s" data-swdl="'+E(x.id)+'">Изучить</button></div>').join('')+'</details>';}
 return h;}
function swdBind(c,root){const g=id=>root.querySelector('#'+id);
 if(g('swd-take'))g('swd-take').onclick=()=>{const L=careerSkills(c).filter(x=>x!==SWD);if(!L.length){toast('Нет навыков карьеры');return;}const n=prompt('Какой навык текущей карьеры отдать за «Путь меча»?\n'+L.map((x,i)=>(i+1)+'. '+x).join('\n'),'');const i=parseInt(n)-1;if(!(i>=0&&i<L.length))return;c.swd={trad:swdTrad(c),lost:L[i],ok:false,tuned:false};if(!(SWD in c.skills))c.skills[SWD]=0;const rit=mgAll().find(x=>x.sch==='Техники танца меча'&&/Ритуал очищения/.test(x.n));if(rit)mgAddTo(c,rit);save();renderSheet();toast('Путь меча взят — ждёт разрешения мастера');};
 if(g('swd-ok'))g('swd-ok').onclick=()=>{if(!isGM())return;c.swd.ok=!c.swd.ok;save();renderSheet();};
 if(g('swd-tune'))g('swd-tune').onclick=()=>{if(c.swd.tuned){if(!confirm('Сбросить настройку клинка?'))return;c.swd.tuned=false;save();renderSheet();return;}const k=skillKey(c,SWD);if(!k){toast('Нужен навык «Путь меча»');return;}
  if(confirm('Неделя медитаций с ритуалом очищения прошла?\nОК — бросок Пути меча (+20). Если успех — отметь клинок настроенным.')){openRoll(c,{kind:'skill',sel:k,action:'Настройка клинка (+20)'});setTimeout(()=>{if(confirm('Проверка настройки успешна?')){c.swd.tuned=true;save();renderSheet();}},400);}};
 if(g('swd-drop'))g('swd-drop').onclick=()=>{if(!confirm('Убрать Путь меча у героя? Навык «Путь меча» останется в листе, но станет некарьерным.'))return;delete c.swd;save();renderSheet();};
 root.querySelectorAll('[data-swdl]').forEach(b=>b.onclick=()=>{const x=mgGet(b.dataset.swdl);if(!x)return;const cost=100*Math.max(1,swdKnown(c));if(!confirm('Изучить «'+x.n+'» за '+cost+' опыта?'))return;if(!spend(cost,'Техника танца меча: '+x.n))return;mgAddTo(c,x);save();renderSheet();toast('Изучено: '+x.n);});}
