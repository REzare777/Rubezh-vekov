/* ===================== КНИГА МАГИИ: заклинания, благословения, чудеса ===================== */
function mgAll(){const r=R(),L=[];
 (r.spells||[]).forEach(s=>L.push(Object.assign({t:'s',cat:s.sch},s)));
 (r.blessings||[]).forEach(s=>L.push(Object.assign({t:'b',cat:'Благословения',cn:''},s)));
 (r.miracles||[]).forEach(s=>L.push(Object.assign({t:'m',cat:'Чудеса: '+s.god,cn:''},s)));
 return L;}
function mgGet(id){return mgAll().find(x=>x.id===id);}
function mgCats(){const r=R(),L=mgAll(),C=[];const seen={};L.forEach(x=>{if(!seen[x.cat]){seen[x.cat]={n:x.cat,k:0,t:x.t};C.push(seen[x.cat]);}seen[x.cat].k++;});return C;}
const MG_KIND={s:'Заклинание',b:'Благословение',m:'Чудо'};
function mgMeta(x){return [x.t==='s'&&x.cn!==''?'<span><b>Порог</b> '+E(x.cn)+'</span>':'',x.rg?'<span><b>Дальность</b> '+E(x.rg)+'</span>':'',x.tg?'<span><b>Цель</b> '+E(x.tg)+'</span>':'',x.dur?'<span><b>Длительность</b> '+E(x.dur)+'</span>':''].filter(Boolean).join('');}
function mgCardMini(x){return '<a href="#" class="parch mgc" data-mg="'+E(x.id)+'"><div class="mgn">'+E(x.n)+(x.t==='s'&&x.cn!==''?'<span class="mgcn" title="Порог сотворения">'+E(x.cn)+'</span>':'')+'</div><div class="mut mgs">'+E(x.t==='s'?x.sch:x.t==='b'?(x.gods||[]).join(', '):x.god)+' · '+E(x.src)+'</div><div class="mgd">'+E(x.d.length>150?x.d.slice(0,150)+'…':x.d)+'</div></a>';}
function mgDetail(x){const heroes=(H.list||[]).filter(c=>canEdit(c));
 let h='<div class="parch bcard mgfull"><div class="mut">'+MG_KIND[x.t]+' · '+E(x.t==='s'?x.sch:x.t==='b'?'боги: '+(x.gods||[]).join(', '):x.god)+'</div><h2 style="margin:2px 0 0">'+E(x.n)+'</h2>'+(x.en?'<div class="mut" style="font-style:italic">'+E(x.en)+'</div>':'')+
  '<div class="mgmeta">'+mgMeta(x)+'</div><p class="mgtext">'+E(x.d).replace(/\n/g,'<br>')+'</p><div class="mut" style="font-size:13px">Источник: '+E(x.src)+'</div>';
 if(heroes.length)h+='<div class="rowx" style="margin-top:12px;gap:8px;flex-wrap:wrap"><select id="mg-hero" style="width:auto">'+heroes.map(c=>'<option value="'+E(c.id)+'">'+E(c.name||'Безымянный')+'</option>').join('')+'</select><button class="btn" id="mg-take">➜ В лист героя</button></div>';
 return h+'</div>';}
function mgToRow(x){return {sid:x.id,name:x.n,cn:x.t==='s'?x.cn:(x.t==='b'?'благ.':'чудо'),range:x.rg||'',target:x.tg||'',dur:x.dur||'',eff:x.d.length>140?x.d.slice(0,140)+'…':x.d};}
function mgAddTo(c,x){c.spells=c.spells||[];if(c.spells.find(s=>s.sid===x.id)){toast('«'+x.n+'» уже есть в листе');return false;}c.spells.push(mgToRow(x));return true;}
function renderMagic(){H.view='magic';const tab=H.mtab||'s',ALL=mgAll(),all=ALL.filter(o=>tab==='s'?o.t==='s':o.t!=='s'),Mq=H.mq||'',Mg=H.mg||'',x=H.mopen?mgGet(H.msel):null;if(!x)H.mopen=false;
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
  const tiles=L=>'<div class="bcats">'+L.map(c=>'<a href="#" class="parch bcat mgcat" data-mgc="'+E(c.n)+'"><div class="bcn">'+E(c.n)+'</div><div class="mut bcs">'+c.k+'</div></a>').join('')+'</div>';
  if(tab==='s')h+=tiles(grp('s'));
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
 const draw=()=>{const all=mgAll().filter(x=>!opts.filter||opts.filter(x)),cats=[...new Set(all.map(x=>x.cat))];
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
function mgTalentNeeds(c){const T=c.talents||{},N=[];
 for(const t in T){const m=t.match(/^(Простейшая магия|Благословение|Божественное вмешательство)(?:\s*\((.+)\))?$/);if(!m)continue;
  if(m[1]==='Простейшая магия')N.push({k:'petty',t,n:B(chVal(c,8)),f:x=>x.t==='s'&&x.sch==='Простейшие заклинания',title:'Простейшие заклинания',note:'Талант «Простейшая магия»: выбери '+B(chVal(c,8))+' (рейтинг силы воли). Остальные — потом за опыт.'});
  else if(m[1]==='Благословение')N.push({k:'bless',t,god:m[2]||'',title:'Благословения'+(m[2]?' ('+m[2]+')':''),note:'Талант «Благословение»: все благословения своего бога.'});
  else N.push({k:'inv',t,god:m[2]||'',n:1,f:x=>x.t==='m'&&(!m[2]||x.god===m[2]),title:'Чудо'+(m[2]?' ('+m[2]+')':''),note:'Талант «Божественное вмешательство»: одно чудо своего бога; следующие — за опыт.'});}
 return N;}
function wMagic(){const w=H.wiz,c=w.c;const N=mgTalentNeeds(c);if(!N.length)return '';w.mg=w.mg||{};
 let h='<h3><span>Магия и вера</span></h3>';
 N.forEach((n,i)=>{const L=w.mg[n.t]||[];
  if(n.k==='bless'){const bl=(R().blessings||[]).filter(b=>!n.god||b.gods.includes(n.god));w.mg[n.t]=bl.map(b=>b.id);h+='<p><b>'+E(n.title)+':</b> '+(bl.length?E(bl.map(b=>b.n).join(', ')):'<span class="mut">список благословений ещё не загружен</span>')+'</p>';return;}
  h+='<p><b>'+E(n.title)+'</b> <span class="mut">('+L.length+' из '+n.n+')</span>: '+(L.length?E(L.map(id=>(mgGet(id)||{}).n).join(', ')):'<span class="mut">не выбрано</span>')+' <button class="btn g s" data-wmg="'+i+'">Выбрать</button></p><p class="mut" style="font-size:13px;margin-top:-6px">'+n.note+'</p>';});
 return h;}
function bindWMagic(){const w=H.wiz,c=w.c;const N=mgTalentNeeds(c);
 q('wbody').querySelectorAll('[data-wmg]').forEach(b=>b.onclick=()=>{const n=N[+b.dataset.wmg];const tmp={spells:(w.mg[n.t]||[]).map(id=>({sid:id}))};
  mgPick(tmp,{title:n.title,note:n.note,filter:n.f,save:()=>{if(tmp.spells.length>n.n){tmp.spells.length=n.n;toast('Можно выбрать только '+n.n);}w.mg[n.t]=tmp.spells.map(s=>s.sid);}},()=>renderWiz());});}
function wMagicApply(c){const w=H.wiz;if(!w||!w.mg)return;const keep=(c.spells||[]).filter(s=>!s.sid);const ids=[].concat(...Object.values(w.mg));c.spells=keep.concat(ids.map(id=>mgGet(id)).filter(Boolean).map(mgToRow));}
