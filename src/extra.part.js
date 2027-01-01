/* ===================== СКВЕРНА, НЕДУГИ, ПСИХИКА · МЕЖДУ ПРИКЛЮЧЕНИЯМИ · ПОМОЩЬ ВЕДУЩЕГО ===================== */
/* быстрая проверка без окна броска: навык (или характеристика) + модификатор */
function qroll(c,name,mod){let T;if(typeof name==='number')T=chVal(c,name);else{const s=skillVal(c,name);T=s.v!=null?s.v:chVal(c,s.ci>=0?s.ci:7);}
 T=Math.max(0,T+(mod||0));const d=d100();let ok=d<=T;let sl=tens(T)-tens(d===100?100:d);if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;
 const dbl=d%11===0||d===100,r={d,T,ok,sl,dbl,what:(typeof name==='number'?R().chars[name][1]:name)+(mod?' ('+(mod>0?'+':'')+mod+')':'')};
 (c.rolls=c.rolls||[]).unshift({t:Date.now(),w:r.what,d,T,sl,ok,o:(ok?'успех':'провал')+' '+(sl>0?'+':'')+sl});c.rolls=c.rolls.slice(0,40);return r;}
const qrTxt=r=>'<b>'+String(r.d===100?'00':r.d).padStart(2,'0')+'</b> против '+r.T+' — '+(r.ok?'успех':'провал')+', УУ '+(r.sl>0?'+':'')+r.sl+(r.dbl?(r.ok?' ✦':' ✖'):'');
/* ---------- Макросы мастера: хранятся только на этом устройстве (rv_gmmac); куда отправлять — выбирает мастер ---------- */
const GMTO={pub:['👁','игрокам (общий канал)'],gm:['🔒','в личный канал мастера'],off:['✖','никуда — только на экране']};
function gmMacL(){try{return JSON.parse(localStorage.getItem('rv_gmmac')||'[]');}catch(e){return [];}}
function gmMacSave(L){try{localStorage.setItem('rv_gmmac',JSON.stringify(L));}catch(e){toast('Не удалось сохранить');}}
function gmMacHtml(){const L=gmMacL();return '<h4 style="margin:14px 0 6px">☆ Мои макросы <span class="mut" style="font-size:12px;font-weight:normal">— только на этом устройстве; значок — куда уходит бросок (нажми, чтобы сменить)</span></h4>'+
 (L.length?'<div class="rowx" style="gap:6px;flex-wrap:wrap">'+L.map((m,i)=>'<span class="gmm" style="display:inline-flex;gap:2px;align-items:center"><button class="btn s" data-gmr="'+i+'" title="'+E((m.t==='test'?'проверка, порог '+m.x:m.x)+' → '+GMTO[m.to||'gm'][1])+'">🎲 '+E(m.n)+'</button><button class="btn g s" data-gmt="'+i+'" title="Куда: '+GMTO[m.to||'gm'][1]+'. Нажми — сменить">'+GMTO[m.to||'gm'][0]+'</button><button class="rm" data-gme="'+i+'" title="Изменить">✎</button><button class="rm" data-gmd="'+i+'" title="Удалить">✕</button></span>').join('')+'</div>':'<p class="mut" style="font-size:13px">Пока пусто. Например: «Урон огра» 1d10+8, «Скрытность засады» — проверка с порогом 45.</p>')+
 '<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center"><input id="gmm-n" placeholder="Название" style="width:150px"><select id="gmm-t" style="width:auto"><option value="expr">кубы</option><option value="test">проверка d100</option></select><input id="gmm-x" placeholder="1d10+8 или порог" style="width:130px"><select id="gmm-to" style="width:auto">'+Object.keys(GMTO).map(k=>'<option value="'+k+'"'+(k==='gm'?' selected':'')+'>'+GMTO[k][0]+' '+GMTO[k][1]+'</option>').join('')+'</select><button class="btn s" id="gmm-add">＋ Макрос</button></div>'+
 '<div id="gmm-r" class="chv" style="margin-top:6px"></div>'+(dcGM()?'':'<p class="mut" style="font-size:12px">Личный канал мастера не подключён: «🔒» броски никуда не уйдут. Подключить — «Действия» → Discord → «Канал мастера».</p>');}
function gmMacPost(m,title,text){if(m.to==='off')return '';let u='';try{u=m.to==='pub'?(localStorage.getItem('rv_dc')||''):dcGM();}catch(e){}if(!u)return ' · ⚠ '+(m.to==='pub'?'общий':'личный')+' канал не подключён';fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'Мастер',embeds:[{title,description:text,color:m.to==='pub'?0x6b4a2a:0x3a3a6b,footer:{text:'Рубеж веков · '+(m.to==='pub'?'бросок мастера':'личный бросок мастера')}}]})}).catch(()=>{});return ' · '+GMTO[m.to][0]+' отправлено';}
function gmMacRun(i){const m=gmMacL()[i];if(!m)return;let txt;if(m.t==='test'){const T=+m.x||0,d=d100();const ok=d<=T;let sl=tens(T)-tens(d);if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;txt='🎲 '+d+' против '+T+' — '+(ok?'успех':'провал')+', УУ '+(sl>0?'+':'')+sl+' · '+outcomeLabel(sl);}else{txt=m.x+' = '+rollExpr(m.x);}
 const r=q('gmm-r');const note=gmMacPost(m,m.n,txt);if(r)r.textContent=m.n+': '+txt+note;}
function gmMacBind(){const Z=q('gm-mac');if(!Z)return;const re=()=>{Z.innerHTML=gmMacHtml();gmMacBind();};
 Z.querySelectorAll('[data-gmr]').forEach(b=>b.onclick=()=>gmMacRun(+b.dataset.gmr));
 Z.querySelectorAll('[data-gmt]').forEach(b=>b.onclick=()=>{const L=gmMacL(),m=L[+b.dataset.gmt],K=Object.keys(GMTO);m.to=K[(K.indexOf(m.to||'gm')+1)%K.length];gmMacSave(L);re();toast(m.n+' → '+GMTO[m.to][1]);});
 Z.querySelectorAll('[data-gmd]').forEach(b=>b.onclick=()=>{const L=gmMacL();if(!confirm('Удалить макрос «'+L[+b.dataset.gmd].n+'»?'))return;L.splice(+b.dataset.gmd,1);gmMacSave(L);re();});
 Z.querySelectorAll('[data-gme]').forEach(b=>b.onclick=()=>{const L=gmMacL(),m=L[+b.dataset.gme];const n=prompt('Название:',m.n);if(n==null)return;const x=prompt(m.t==='test'?'Порог проверки:':'Кубы (например 2d10+3):',m.x);if(x==null)return;m.n=n||m.n;m.x=x||m.x;gmMacSave(L);re();});
 q('gmm-add').onclick=()=>{const n=q('gmm-n').value.trim(),t=q('gmm-t').value,x=q('gmm-x').value.trim(),to=q('gmm-to').value;if(!n||!x){toast('Впиши название и кубы (или порог)');return;}if(t==='expr'&&!/^\s*\d*d\d+\s*([+-]\s*\d+)?\s*$/i.test(x)&&!/^\d+$/.test(x)){toast('Кубы пиши так: 1d10, 2d6+3, 3d10-1');return;}if(t==='test'&&!/^\d+$/.test(x)){toast('Для проверки впиши порог числом');return;}const L=gmMacL();L.push({n,t,x,to});gmMacSave(L);re();};}
function rollExpr(s){s=String(s||'').replace(/\s/g,'');const m=s.match(/^(\d*)d(\d+)([+-]\d+)?/i);if(!m)return parseInt(s)||0;return roll(+(m[1]||1),+m[2])+(+(m[3]||0));}
function dcPost(c,title,text,color){const u=dcURL(c);if(!u)return;fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:((c&&c.name)||'Рубеж веков').slice(0,80),embeds:[{title,description:String(text).slice(0,1900),color:color||0x6b4a2a,footer:{text:'Рубеж веков · WFRP 4e'}}]})}).catch(()=>{});}
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText;};
function tblFind(T,v){return T.find(t=>v>=t[0]&&v<=t[1]);}
function nearDiff(v){const D=R().difficulty.map(d=>d[1]);return D.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a,D[0]);}
/* пароль мастера для любого раздела */
function gmGate(title,after,back){q('hz').innerHTML='<div class="hbar"><button class="btn g s" id="gg-back">← Назад</button><h1>'+E(title)+'</h1></div><div class="parch" style="max-width:460px"><h2>Только для мастера</h2><p class="mut">Открывается паролем мастера.</p><label>Пароль</label><input type="password" id="gg-pw" autocomplete="current-password"><p id="gg-err" class="mut" style="color:var(--rub)"></p><div class="rowx" style="justify-content:flex-end"><button class="btn" id="gg-ok">Открыть</button></div></div>';
 const go=async()=>{const v=q('gg-pw').value;if(!v)return;q('gg-err').textContent='Проверяю…';let ok=false;try{ok=await unlock(v,true);}catch(e){}if(H.sb){try{if(await joinCloud(v))ok=ok||H.role==='gm';}catch(e){}}
  if(ok&&isGM())after();else q('gg-err').textContent='Неверный пароль';};
 q('gg-back').onclick=()=>{if(back)back();else if(history.length>1)history.back();else renderList();};q('gg-ok').onclick=go;q('gg-pw').onkeydown=e=>{if(e.key==='Enter')go();};q('gg-pw').focus();}

/* ---------- свойства оружия и брони ---------- */
function qualFind(part){const Q=R().quals||{};const b=lc(String(part).replace(/\(.*?\)/g,'').replace(/[;—].*$/,'').trim());if(!b)return null;
 const k=Object.keys(Q).find(n=>lc(n)===b)||Object.keys(Q).find(n=>b.startsWith(lc(n).slice(0,Math.max(5,lc(n).length-2))));return k?[k,Q[k]]:null;}
function qtipHtml(s){return String(s||'').split(/([,;]\s*)/).map(n=>{if(/^[,;]\s*$/.test(n)||!n.trim())return E(n);const f=qualFind(n.replace(/^.*—\s*/,''));return f?'<span class="tt" data-qt="1" title="'+E(f[0]+': '+f[1][1])+'">'+E(n)+'</span>':E(n);}).join('');}
function qualsOf(str){const out=[];String(str||'').split(/[,;]/).forEach(p=>{p=p.replace(/^.*—\s*/,'');const f=qualFind(p);if(f&&!out.some(o=>o[0]===f[0]))out.push(f);});return out;}
function gearQualHtml(c){const seen={};[...(c.weapons||[]),...(c.armour||[])].forEach(w=>qualsOf(w.q).forEach(f=>{(seen[f[0]]=seen[f[0]]||{f,who:[]}).who.push(w.name||'?');}));
 const L=Object.values(seen);let h='<h3><span>Свойства твоего снаряжения</span></h3>';
 h+=L.length?'<div class="qlist">'+L.map(o=>'<div class="qi"><b>'+E(o.f[0])+'</b> <span class="mut">· '+E(o.f[1][0])+' · '+E(o.who.join(', '))+'</span><div>'+E(o.f[1][1])+'</div></div>').join('')+'</div>':'<p class="mut">У оружия и брони нет особых свойств.</p>';
 h+='<details class="gdet"><summary>Повреждение, починка, перегруз, дистанции</summary>'+(R().gearRules||[]).map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+'</details>';return h;}

/* ---------- мутации меняют характеристики ---------- */
const MUT_CH=[['Ближний бой',0],['Дистанционный бой',1],['Сила воли',8],['Сила',2],['Выносливость',3],['Инициатива',4],['Проворство',5],['Ловкость',6],['Интеллект',7],['Харизма',9]];
function mutParse(e){const o={};String(e||'').replace(/([+−-])\s*(\d+)\s+(Ближний бой|Дистанционный бой|Сила воли|Сила|Выносливость|Инициатива|Проворство|Ловкость|Интеллект|Харизма|Скорость|КБ на всех зонах|КБ головы)/g,(m,sg,n,w)=>{const v=(sg==='+'?1:-1)*(+n);const k=w==='Скорость'?'move':w==='КБ на всех зонах'?'ap':w==='КБ головы'?'aphead':MUT_CH.find(x=>x[0]===w)[1];o[k]=(o[k]||0)+v;return m;});return o;}
function mutMod(c,k){let t=0;(c.muts||[]).forEach(m=>{if(m.off)return;const o=m.mods||mutParse(m.e);t+=o[k]||0;});return t;}
/* ---------- вкладка «Скверна и недуги» ---------- */
const corrLim=c=>B(chVal(c,3))+B(chVal(c,8))+(typeof talLvl==='function'?talLvl(c,'Духовная чистота'):0);
function cqHtml(c,ed){const r=R(),lim=corrLim(c),cr=c.corr||0,M=c.muts||[],mb=M.filter(m=>m.t==='b').length,mm=M.filter(m=>m.t==='m').length,res=H.cqres||{};
 let h='<div class="grid cqg"><div>';
 h+='<h3><span>🜏 Скверна</span></h3><div class="corrbox"><div class="rowx" style="gap:10px;align-items:center"><button class="plus" data-cr="-1">−</button><b class="corrn'+(cr>lim?' over':'')+'">'+cr+'</b><button class="plus" data-cr="1">+</button><span class="mut">предел '+lim+' (бонус В + бонус СВ'+(talLvl(c,'Духовная чистота')?' + Духовная чистота':'')+')</span></div>';
 h+='<div class="hpbar" style="margin:6px 0"><i style="width:'+Math.min(100,lim?cr/lim*100:0)+'%;background:'+(cr>lim?'#5b1a6e':'#7d4a8a')+'"></i></div>';
 if(cr>lim)h+='<div class="note warnn"><b>Скверна выше предела!</b> Проверка Стойкости (+0): провал — мутация (стр. 183). <button class="btn s" id="cq-man">🎲 Проверка проявления</button></div>';
 h+='<div class="rowx" style="flex-wrap:wrap;gap:6px;margin-top:6px"><button class="btn g s" id="cq-deal" title="+1 Скверна и переброс любой проверки (стр. 182)">🕯 Сделка с тьмой</button></div>';
 h+='<div class="cqexpo"><b>Оскверняющее воздействие</b> <span class="mut">(стр. 182–183)</span><div class="rpick">'+r.corrExpo.map((x,i)=>'<span class="opt'+((H.cqlvl||0)===i?' on':'')+'" data-cl="'+i+'" title="'+E(x[3].join('; '))+'">'+x[1]+'</span>').join('')+'</div>';
 h+='<div class="mut" style="font-size:13px">Например: '+E(r.corrExpo[H.cqlvl||0][3].slice(0,3).join('; '))+'…</div><div class="rowx" style="gap:6px;margin-top:4px"><button class="btn s" data-ct="Стойкость">🎲 Стойкость (тело)</button><button class="btn s" data-ct="Хладнокровие">🎲 Хладнокровие (дух)</button></div></div>';
 if(res.corr)h+='<div class="note">'+res.corr+'</div>';
 h+='<details class="gdet"><summary>Правила скверны</summary>'+r.corrRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+'</details>';
 h+='<h3><span>🧬 Мутации</span></h3><p class="mut" style="font-size:13px">Тело: '+mb+' из '+B(chVal(c,3))+' · Разум: '+mm+' из '+B(chVal(c,8))+'. Больше — герой уходит к Хаосу (стр. 183). Изменения характеристик, скорости и КБ из мутаций сайт учитывает сам.</p>';
 if(mb>B(chVal(c,3))||mm>B(chVal(c,8)))h+='<div class="note warnn"><b>Предел мутаций превышен.</b> Герой — во власти Хаоса и переходит к ведущему.</div>';
 h+=M.length?'<div class="mutl">'+M.map((m,i)=>'<div class="muti '+m.t+'"><span>'+(m.t==='b'?'🦴':'🧠')+'</span><div><b>'+E(m.n)+'</b>'+(m.v?' <span class="mut">('+m.v+')</span>':'')+'<div>'+E(m.e)+'</div>'+(Object.keys(mutParse(m.e)).length?'<div class="mut" style="font-size:12px">'+(m.off?'⏸ не учитывается в листе':'✓ уже учтено в характеристиках листа')+(ed?' <a href="#" data-moff="'+i+'">'+(m.off?'учитывать':'не учитывать')+'</a>':'')+'</div>':'')+'</div>'+(ed?'<button class="rm" data-mrm="'+i+'">✕</button>':'')+'</div>').join('')+'</div>':'<p class="mut">Мутаций нет. Слава Сигмару.</p>';
 if(res.mut)h+='<div class="note warnn">'+res.mut+'</div>';
 if(isGM())h+='<div class="rowx" style="gap:6px;margin-top:6px"><button class="btn g s" data-mut="b">🎲 Мутация тела</button><button class="btn g s" data-mut="m">🎲 Мутация разума</button><span class="mut" style="font-size:12px;align-self:center">(ведущий)</span></div>';
 if(isGM()){const og=(lab,L,k)=>'<optgroup label="'+lab+'">'+L.map((x,i)=>x?'<option value="'+k+i+'">'+E(x[0])+'</option>':'').join('')+'</optgroup>';
  const bb=r.mutBody.filter(x=>!/выбор/i.test(x[2])).map(x=>[x[2],x[3]]),bm=r.mutMind.map(x=>[x[2],x[3]]),eb=(r.mutEiS||[]).filter(x=>x[1]==='b').map(x=>[x[0],x[2]]),em=(r.mutEiS||[]).filter(x=>x[1]==='m').map(x=>[x[0],x[2]]);
  H.mutPick={bb,bm,eb,em};
  h+='<div class="rowx" style="gap:6px;margin-top:6px;flex-wrap:wrap"><select id="cq-mpick" style="max-width:260px"><option value="">— выбрать мутацию —</option>'+og('Тело · Книга правил',bb,'bb')+og('Тело · Враг в тенях',eb,'eb')+og('Разум · Книга правил',bm,'bm')+og('Разум · Враг в тенях',em,'em')+'</select><button class="btn g s" id="cq-madd">+ Добавить</button></div><div id="cq-mprev" class="mut" style="font-size:12px;margin-top:4px"></div>';}
 if(c.mut)h+='<p class="mut" style="font-size:13px">Старые записи: '+E(c.mut)+'</p>';
 h+='</div><div>';
 /* болезни */
 const DL=c.dis||[];h+='<h3><span>🤒 Болезни</span></h3>';
 h+=DL.length?DL.map((d,i)=>{const x=r.diseases.find(y=>y[0]===d.n)||[d.n,'','','',d.sym||'','',''];const syms=String(x[4]).split(/,\s*/).filter(Boolean);
  return '<div class="discard"><div class="rowx" style="gap:8px"><b style="flex:1">'+E(d.n)+'</b>'+(ed?'<button class="btn g s" data-dcure="'+i+'">✓ Выздоровел</button>':'')+'</div>'+
   '<div class="mut" style="font-size:13px">Инкубация: '+E(x[2]||'—')+(d.inc!=null?' → <b>'+d.inc+'</b>':' <button class="plus" data-dinc="'+i+'" title="Бросить">🎲</button>')+' · Длится: '+E(x[3]||'—')+(d.dur!=null?' → <b>'+d.dur+'</b>':' <button class="plus" data-ddur="'+i+'" title="Бросить">🎲</button>')+'</div>'+
   '<div class="symc">'+syms.map(s=>{const sb=s.replace(/\s*\(.*\)/,'');const sy=r.symptoms.find(y=>y[0]===sb);return '<span class="sym" title="'+E(sy?sy[1]+' Лечение: '+sy[2]:'')+'">'+E(s)+'</span>';}).join('')+'</div>'+
   '<div class="rowx" style="gap:6px;flex-wrap:wrap">'+syms.map(s=>{const m=s.match(/^(Летальный исход|Гангрена|Незаживающая рана|Осложнения)\s*(?:\((.*)\))?/);if(!m)return '';let mod=m[1]==='Летальный исход'?(/очень/.test(m[2]||'')?20:/вероят/.test(m[2]||'')?40:60):m[1]==='Осложнения'?parseInt(m[2]||'0'):20;return '<button class="btn s" data-dchk="'+i+'|'+E(m[1])+'|'+mod+'">🎲 '+E(m[1])+' ('+(mod>=0?'+':'')+mod+')</button>';}).join('')+'</div>'+(d.res?'<div class="note">'+d.res+'</div>':'')+'</div>';}).join(''):'<p class="mut">Здоров.</p>';
 h+='<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:6px"><select id="cq-dsel" style="width:auto">'+r.diseases.map((d,i)=>'<option value="'+i+'">'+E(d[0])+'</option>').join('')+'</select><button class="btn s" id="cq-dtest" title="Стойкость против заражения">🎲 Заразился?</button>'+(ed?'<button class="btn g s" id="cq-dadd">+ Болеет</button>':'')+'</div>';
 {const x=r.diseases[+(H.cqd||0)]||r.diseases[0];h+='<p class="mut" style="font-size:13px;margin:4px 0 0">'+E(x[6])+' <b>Заражение:</b> '+E(x[1])+'</p>';}
 if(res.dis)h+='<div class="note">'+res.dis+'</div>';
 h+='<details class="gdet"><summary>Все симптомы (стр. 188–189)</summary>'+r.symptoms.map(s=>'<p><b>'+E(s[0])+'.</b> '+E(s[1])+' <i>Лечение:</i> '+E(s[2])+'</p>').join('')+'</details>';
 /* психика */
 const PL=c.psy||[];h+='<h3><span>🌀 Психика</span></h3><p class="mut" style="font-size:13px">'+E(r.psychRule)+'</p>';
 h+=PL.length?PL.map((p,i)=>{const x=r.psych.find(y=>y[0]===p.n)||[p.n,''];return '<div class="psyi"><div class="rowx" style="gap:6px"><b style="flex:1">'+E(p.n.replace(/\(.*\)/,'('+(p.g||'…')+')'))+'</b><button class="btn s" data-pchk="'+i+'">🎲 Проверка психики</button>'+(ed?'<button class="rm" data-prm="'+i+'">✕</button>':'')+'</div><div style="font-size:14px">'+E(x[1])+'</div></div>';}).join(''):'<p class="mut">Особых психических черт нет.</p>';
 if(ed)h+='<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:6px"><select id="cq-psel" style="width:auto">'+r.psych.map((p,i)=>'<option value="'+i+'">'+E(p[0])+'</option>').join('')+'</select><input id="cq-pg" placeholder="к кому / чему (зверолюди, огонь…)" style="width:220px"><button class="btn g s" id="cq-padd">+ Добавить</button></div>';
 h+='<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn g s" data-fear="fear">😨 Страх (уровень)</button><button class="btn g s" data-fear="terror">😱 Ужас (уровень)</button></div>';
 if(res.psy)h+='<div class="note">'+res.psy+'</div>';
 {const wp=chVal(c,8),pn=c.panicN||0;h+='<div class="cqexpo"><b>Психические расстройства</b> <span class="mut">(Архивы II, стр. 92)</span><div class="rowx" style="gap:6px;align-items:center;margin-top:4px"><span>Паники от ужаса, всего:</span><button class="plus" data-pn="-1">−</button><b class="chv">'+pn+'</b><button class="plus" data-pn="1">+</button><span class="mut">из '+wp+' (сила воли)</span></div>'+(pn>=wp?'<div class="note warnn">Счёт дошёл до силы воли — герой получает <b>фобию</b>, связанную с источником ужаса; счёт обнуляется. <button class="btn s" id="cq-phob">+ Фобия</button></div>':'')+'<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn g s" id="cq-fate" title="Потратил Судьбу, чтобы не умереть: Хладнокровие (+0), провал — враждебность к обидчику (уже была — ненависть)">💀 Судьба спасла от смерти</button><button class="btn g s" id="cq-amb" title="На глазах у героя амбиция стала невозможной: Хладнокровие (+20), провал — Потрясение">💔 Амбиция рухнула</button></div></div>';}
 h+='<label style="margin-top:8px">Заметки о психике</label><textarea data-f="psych"'+(ed?'':' readonly')+'>'+E(c.psych||'')+'</textarea>';
 return h+'</div></div>';}
function mutRoll(c,t){const r=R(),v=d100(),x=tblFind(t==='b'?r.mutBody:r.mutMind,v);(c.muts=c.muts||[]).push({t,n:x[2],e:x[3],v});return {v,x};}
function cqBind(c,Z){const r=R(),done=()=>{svc(c);renderSheet();},setR=(k,v)=>{H.cqres=H.cqres||{};H.cqres[k]=v;};
 Z.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>{c.corr=Math.max(0,(c.corr||0)+(+b.dataset.cr));done();});
 if(q('cq-deal'))q('cq-deal').onclick=()=>{if(!confirm('Сделка с тьмой: +1 Скверна, и можно перебросить любую проверку. Согласен?'))return;c.corr=(c.corr||0)+1;setR('corr','🕯 Сделка заключена: +1 Скверна. Перебрось проверку.');dcPost(c,'Сделка с тьмой','+1 Скверна, переброс проверки',0x3b1a4e);done();};
 Z.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{H.cqlvl=+b.dataset.cl;renderSheet();});
 Z.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{const L=r.corrExpo[H.cqlvl||0],x=qroll(c,b.dataset.ct,(c.mark&&c.mark.g==='tzeentch')?-10:0);const g=L[2].find(t=>(x.ok?x.sl:-99)>=t[0]||t[0]===-99);let n=x.ok?g[1]:L[2][L[2].length-1][1];c.corr=(c.corr||0)+n;
  const t=L[1]+' воздействие · '+b.dataset.ct+': '+qrTxt(x)+' → '+(n?'<b>+'+n+' Скверна</b>':'<b>устоял</b>');setR('corr',t);dcPost(c,'Оскверняющее воздействие',strip(t),0x5b1a6e);done();});
 const manifest=()=>{const x=qroll(c,'Стойкость',0);let t='Проверка проявления: '+qrTxt(x);
  if(x.ok)t+=' — тело и душа держатся. Следующий пункт Скверны — снова проверка.';
  else{c.corr=Math.max(0,(c.corr||0)-B(chVal(c,8)));const race=c.race||'human',sp=(r.mutSplit||{})[race]??50,v=d100(),tt=v<=sp?'b':'m';const m=mutRoll(c,tt);
   t+=' — <b>мутация!</b> Скверна −'+B(chVal(c,8))+'. d100 '+v+' → '+(tt==='b'?'тело':'разум')+'; '+m.v+': <b>'+E(m.x[2])+'</b> — '+E(m.x[3]);}
  setR('mut',t);dcPost(c,'Проявление Скверны',strip(t),0x5b1a6e);done();};
 if(q('cq-man'))q('cq-man').onclick=manifest;
 Z.querySelectorAll('[data-mut]').forEach(b=>b.onclick=()=>{const m=mutRoll(c,b.dataset.mut);const t=(b.dataset.mut==='b'?'Мутация тела':'Мутация разума')+' '+m.v+': <b>'+E(m.x[2])+'</b> — '+E(m.x[3]);setR('mut',t);dcPost(c,'Мутация',strip(t),0x5b1a6e);done();});
 {const sel=q('cq-mpick');const gx=v=>{const k=v.slice(0,2),P=H.mutPick||{};return P[k]&&P[k][+v.slice(2)]?{t:k[1]==='b'?'b':'m',x:P[k][+v.slice(2)]}:null;};
  if(sel)sel.onchange=()=>{const g=gx(sel.value);q('cq-mprev').innerHTML=g?E(g.x[1]):'';};
  if(q('cq-madd'))q('cq-madd').onclick=()=>{const g=sel&&gx(sel.value);if(!g)return;(c.muts=c.muts||[]).push({t:g.t,n:g.x[0],e:g.x[1],v:0});const t='Мутация '+(g.t==='b'?'тела':'разума')+' (выбор ведущего): <b>'+E(g.x[0])+'</b> — '+E(g.x[1]);setR('mut',t);dcPost(c,'Мутация',strip(t),0x5b1a6e);done();};}
 Z.querySelectorAll('[data-moff]').forEach(b=>b.onclick=e=>{e.preventDefault();const m=c.muts[+b.dataset.moff];m.off=!m.off;done();});
 Z.querySelectorAll('[data-mrm]').forEach(b=>b.onclick=()=>{if(!confirm('Убрать мутацию?'))return;c.muts.splice(+b.dataset.mrm,1);done();});
 /* болезни */
 const ds=q('cq-dsel');if(ds){ds.value=H.cqd||0;ds.onchange=()=>{H.cqd=+ds.value;renderSheet();};}
 const addDis=i=>{const x=r.diseases[i];(c.dis=c.dis||[]).push({n:x[0],inc:/^нет|^отсутст/.test(x[2])?0:null,dur:null});};
 if(q('cq-dtest'))q('cq-dtest').onclick=()=>{const i=+(H.cqd||0),x=r.diseases[i],mod=parseInt((x[1].match(/\(([+−-]?\d+)\)/)||[0,'0'])[1].replace('−','-'))||0,y=qroll(c,'Стойкость',mod);
  let t=x[0]+': Стойкость: '+qrTxt(y)+(y.ok?' — <b>обошлось</b>.':' — <b>заразился</b>.');if(!y.ok)addDis(i);setR('dis',t);dcPost(c,'Заражение: '+x[0],strip(t),0x6b8e23);done();};
 if(q('cq-dadd'))q('cq-dadd').onclick=()=>{addDis(+(H.cqd||0));done();};
 Z.querySelectorAll('[data-dcure]').forEach(b=>b.onclick=()=>{c.dis.splice(+b.dataset.dcure,1);done();});
 Z.querySelectorAll('[data-dinc],[data-ddur]').forEach(b=>b.onclick=()=>{const inc='dinc' in b.dataset,i=+(inc?b.dataset.dinc:b.dataset.ddur),d=c.dis[i],x=r.diseases.find(y=>y[0]===d.n);if(!x)return;const ex=inc?x[2]:x[3];d[inc?'inc':'dur']=rollExpr(ex)+' '+(ex.match(/(час\S*|дн\S*|минут\S*)/)||[''])[0];done();});
 Z.querySelectorAll('[data-dchk]').forEach(b=>b.onclick=()=>{const [i,n,m]=b.dataset.dchk.split('|'),d=c.dis[+i],y=qroll(c,'Стойкость',+m);let t=n+': Стойкость: '+qrTxt(y)+' — ';
  if(n==='Летальный исход')t+=y.ok?'<b>пережил ночь</b>.':'<b>смерть</b>, если не потратить Судьбу.';
  else if(n==='Гангрена')t+=y.ok?'гниль не растёт.':'гниль растёт (провалов больше бонуса В — как ампутация).';
  else if(n==='Незаживающая рана')t+=y.ok?'рана чистая.':'<b>нагноение</b>.';
  else t+=y.ok?'<b>выздоровел без последствий</b>.':y.sl>=-1?'болезнь ещё на d10 дней.':y.sl>=-5?'<b>нагноение</b>.':'<b>кровяная гниль</b>.';
  d.res=t;dcPost(c,d.n+' — '+n,strip(t),0x6b8e23);done();});
 /* психика */
 if(q('cq-padd'))q('cq-padd').onclick=()=>{const p=r.psych[+q('cq-psel').value];(c.psy=c.psy||[]).push({n:p[0],g:q('cq-pg').value.trim()});done();};
 Z.querySelectorAll('[data-prm]').forEach(b=>b.onclick=()=>{c.psy.splice(+b.dataset.prm,1);done();});
 Z.querySelectorAll('[data-pchk]').forEach(b=>b.onclick=()=>{const p=c.psy[+b.dataset.pchk];openRoll(c,{kind:'skill',sel:skillKey(c,'Хладнокровие')||'Хладнокровие',action:'Проверка психики: '+p.n.replace(/\(.*\)/,'('+(p.g||'…')+')')});});
 Z.querySelectorAll('[data-pn]').forEach(b=>b.onclick=()=>{c.panicN=Math.max(0,(c.panicN||0)+(+b.dataset.pn));done();});
 if(q('cq-phob'))q('cq-phob').onclick=()=>{const g=prompt('Чего боится герой? (связано с источником ужаса)','')||'';(c.psy=c.psy||[]).push({n:'Фобия (что-то)',g});c.panicN=0;setR('psy','Новая фобия: '+E(g||'…')+'. Счёт паник обнулён.');done();};
 if(q('cq-fate'))q('cq-fate').onclick=()=>{const y=qroll(c,'Хладнокровие',0);let t='Судьба спасла от смерти — Хладнокровие: '+qrTxt(y);if(y.ok)t+=' — <b>держится</b>.';else{const g=prompt('Кто чуть не убил героя? (свой народ — узко: «стражники»; чужой — весь народ: «орки»)','')||'…';const L=c.psy=c.psy||[],ex=L.find(p=>/^Враждебность/.test(p.n)&&lc(p.g||'')===lc(g));if(ex){ex.n='Ненависть (к группе)';t+=' — враждебность к «'+E(g)+'» стала <b>ненавистью</b>.';}else{L.push({n:'Враждебность (к группе)',g});t+=' — <b>враждебность</b> к «'+E(g)+'».';}}setR('psy',t);dcPost(c,'Психика',strip(t),0x2f5fa8);done();};
 if(q('cq-amb'))q('cq-amb').onclick=()=>{const y=qroll(c,'Хладнокровие',20);let t='Амбиция рухнула — Хладнокровие (+20): '+qrTxt(y);if(y.ok)t+=' — <b>справился</b>.';else{const g=prompt('Какое Потрясение? (обсудите с игроком: запретное действие, кошмары, фобия…)','')||'';(c.psy=c.psy||[]).push({n:'Потрясение',g});t+=' — <b>Потрясение</b>'+(g?': '+E(g):'')+'.';}setR('psy',t);dcPost(c,'Психика',strip(t),0x2f5fa8);done();};
 Z.querySelectorAll('[data-fear]').forEach(b=>b.onclick=()=>{const lv=parseInt(prompt('Уровень '+(b.dataset.fear==='fear'?'страха':'ужаса')+' существа?','1'))||1,y=qroll(c,'Хладнокровие',0);let t;
  if(b.dataset.fear==='terror')t='Ужас ('+lv+'): '+qrTxt(y)+(y.ok?' — <b>не поддался</b>; дальше существо внушает Страх ('+lv+').':' — <b>'+Math.max(1,lv-y.sl)+' Паники</b>; дальше — Страх ('+lv+').');
  else{H.fearAcc=Math.max(0,(H.fearAcc||0)+y.sl);t='Страх ('+lv+'): '+qrTxt(y)+' — накоплено '+H.fearAcc+' из '+lv+(H.fearAcc>=lv?' — <b>страх преодолён</b>.':'. Пока −1 УУ против источника; подойти — Хладнокровие (+0).');if(H.fearAcc>=lv)H.fearAcc=0;}
  setR('psy',t);dcPost(c,'Психика',strip(t),0x2f5fa8);done();});}

/* ---------- вкладка «Между приключениями» ---------- */
function heroCareer(c){const r=R();const k=r.careers.find(x=>String(x.id)===String(c.careerId))||(c.path&&c.path.length?r.careers.find(x=>String(x.id)===String(c.path[c.path.length-1].id)):null);if(!k)return null;
 const L=k.levels[Math.max(0,(c.level||1)-1)]||k.levels[0];const st=String(L.status||'b1');const w0=k.levels[0].skills||[];const ws=k.work?(w0.find(x=>lc(x)===lc(k.work))||w0.find(x=>lc(base(x))===lc(base(k.work)))||k.work):'';const own=ws?(Object.keys(c.skills||{}).find(x=>lc(x)===lc(ws))||Object.keys(c.skills||{}).find(x=>lc(base(x))===lc(base(ws)))||ws):'';return {k,L,cls:k.cls,tier:st[0],stand:+st.slice(1)||0,ws:own,work:own&&!w0.includes(own)?[own].concat(w0):w0};}
function baHtml(c,ed){const r=R(),hc=heroCareer(c),b=c.btw=c.btw||{n:0,log:[],tok:[]},res=H.bares||{};
 let h='<div class="grid cqg"><div>';
 h+='<h3><span>🎲 Событие перерыва</span></h3><div class="rowx" style="gap:6px;flex-wrap:wrap"><button class="btn" id="ba-ev">🎲 Бросить событие (стр. 193)</button><button class="btn g s" id="ba-new" title="Начать новый перерыв: затеи с нуля">↻ Новый перерыв</button></div>';
 if(b.ev)h+='<div class="note"><b>'+b.ev.v+' — '+E(b.ev.n)+(/[!?.]$/.test(b.ev.n)?'':'.')+'</b> '+E(b.ev.d)+'</div>';
 h+='<h3><span>Затеи</span></h3><p>Использовано: <b class="chv">'+(b.n||0)+'</b> из 3 <span class="mut">(одна в неделю, не больше трёх за перерыв)</span>'+(ed?' <button class="plus" data-ban="-1">−</button><button class="plus" data-ban="1">+</button>':'')+'</p>';
 if(hc&&hc.stand&&+((c.level||1))>=3)h+='<div class="note warnn">Ступень '+c.level+': одна затея обязательно — «Извлечение прибыли», иначе спуск на ступень ниже (стр. 195).</div>';
 if(c.race==='elf')h+='<div class="note">Эльф: при отдыхе от трёх недель одна затея — связи с сородичами (стр. 195–196).</div>';
 const mine=e=>!e[2]||(hc&&e[2].split(/,\s*/).some(x=>lc(x)===lc(hc.cls)));
 const card=e=>{const cl=!!e[2],my=mine(e);let rb='';
  if(e[4]){const s=e[4][0];if(s==='__work')rb='<select data-bws="'+e[0]+'" style="width:auto">'+(hc?hc.work:[]).map(x=>'<option'+(x===hc.ws?' selected':'')+'>'+E(x)+'</option>').join('')+'</select>';
   else if(s==='__fight')rb='<select data-bws="'+e[0]+'" style="width:auto">'+Object.keys(c.skills||{}).filter(k=>/^(Рукопашный бой|Стрельба)/.test(k)).concat(['Рукопашный бой (основное)']).filter((v,i,a)=>a.indexOf(v)===i).map(x=>'<option>'+E(x)+'</option>').join('')+'</select>';
   else if(s==='Знание'||s==='Ремесло'){const ks=Object.keys(c.skills||{}).filter(k=>lc(base(k))===lc(s));rb='<select data-bws="'+e[0]+'" style="width:auto">'+(ks.length?ks:[s+' (…)']).map(x=>'<option>'+E(x)+'</option>').join('')+'</select>';}
   rb+='<button class="btn s" data-bgo="'+e[0]+'">🎲 Проверка'+(cl&&!my?' (−10, чужой класс)':'')+'</button>';}
  const tok={expert:'совет специалиста',combat:'хитрый приём',mark:'ценное наблюдение'}[e[0]];
  return '<details class="bae'+(my&&cl?' my':'')+'" data-bae="'+e[0]+'"'+((H.baopen||{})[e[0]]?' open':'')+'><summary><b>'+E(e[1])+'</b>'+(cl?' <span class="mut">· '+E(e[2])+(my?' — твой класс':'')+'</span>':'')+'</summary><p>'+E(e[3])+'</p><div class="rowx" style="gap:6px;flex-wrap:wrap"><button class="btn g s" data-bdo="'+e[0]+'">✚ Затеять</button>'+rb+(tok?'<button class="btn g s" data-btok="'+tok+'">+ '+tok+'</button>':'')+'</div></details>';};
 h+='<div class="mut" style="font-size:13px;margin-bottom:4px">Общие</div>'+r.btwEnd.filter(e=>!e[2]).map(card).join('');
 h+='<div class="mut" style="font-size:13px;margin:8px 0 4px">Классовые (стр. 200–201): чужой класс — проверки на 10 сложнее</div>'+r.btwEnd.filter(e=>e[2]).sort((a,b2)=>mine(b2)-mine(a)).map(card).join('');
 if(res.end)h+='<div class="note">'+res.end+'</div>';
 h+='</div><div>';
 /* деньги */
 h+='<h3><span>💰 Заработок и прибыль</span></h3>';
 if(hc){const inc=r.income[hc.tier]||r.income.b;h+='<p>Карьера: <b>'+E(hc.k.name)+' — '+E(hc.L.name)+'</b> · класс '+E(hc.cls)+' · статус <b>'+STAT[hc.tier]+' '+hc.stand+'</b><br><span class="mut">Доход: '+inc[0]+' × '+hc.stand+' '+inc[1]+'</span></p>';
  h+='<div class="rowx" style="gap:6px;flex-wrap:wrap"><select id="ba-ws" style="width:auto">'+hc.work.map(x=>'<option'+(x===hc.ws?' selected':'')+'>'+E(x)+'</option>').join('')+'</select><button class="btn s" id="ba-inc">🎲 Заработать (+20)</button></div><p class="mut" style="font-size:12px">'+(hc.ws?'Рабочий навык по книге — «'+E(hc.ws)+'» (выделен курсивом у 1-й ступени). Ведущий может разрешить другой.':'Выбери рабочий навык.')+'</p>';}
 else h+='<p class="mut">У героя нет карьеры — заработок не посчитать.</p>';
 if(res.inc)h+='<div class="note">'+res.inc+'</div>';
 h+='<p class="mut" style="font-size:13px">'+E(r.incomeRule)+'</p>';
 if(hc){const half=Math.max(1,Math.floor(hc.stand/2)),u={b:'пенни',s:'шиллинг(а)',g:'крон(ы)'}[hc.tier];h+='<h3><span>👑 Статус и лоск</span></h3><p>Чтобы держать статус <b>'+STAT[hc.tier]+' '+hc.stand+'</b>, тратить в день не меньше <b>'+half+' '+u+'</b> (стр. 51). Не держишь — для окружающих Положение −1 в неделю; на 0 — сословие ниже.</p><div class="rowx" style="gap:6px;align-items:center"><span>Видимое Положение:</span><button class="plus" data-bst="-1">−</button><b class="chv">'+(b.seen??hc.stand)+'</b><button class="plus" data-bst="1">+</button><span class="mut" style="font-size:12px">(инкогнито — медный 3)</span></div>';}
 const stn=[];if(talLvl(c,'Благородная кровь'))stn.push('Благородная кровь: подобающе одетый — Статус считается выше, чем у любого вокруг (кроме других благородных).');if(talLvl(c,'Преступник'))stn.push('Преступник ×'+talLvl(c,'Преступник')+': окружающие считают его Статус ниже своего (кроме других преступников); стража подозрительна.'+(talLvl(c,'Большая шишка')?' Большая шишка: этот урон Статусу можно не учитывать.':''));if(talLvl(c,'Простолюдин'))stn.push('Простолюдин: знать не замечает его, пока это уместно; знатные противники не получают Преимуществ, атакуя его.');if(talLvl(c,'Альтер эго'))stn.push('Альтер эго: в роли — Статус выбранной карьеры.');if(stn.length)h+='<div class="note">🎓 '+stn.map(E).join('<br>🎓 ')+'</div>';
 /* сбережения */
 const bk=b.bank||{},st=b.stash||0;
 h+='<h3><span>🏦 Сбережения</span></h3><div class="grid g2"><div><label>Вклад, шиллингов</label><input id="ba-bs" type="number" class="num" value="'+(bk.sum||0)+'"'+(ed?'':' readonly')+'></div><div><label>Процент (= риск)</label><input id="ba-bp" type="number" class="num" value="'+(bk.pct||0)+'"'+(ed?'':' readonly')+'></div></div><div class="rowx" style="gap:6px;margin-top:4px"><button class="btn g s" id="ba-bpct">🎲 d10 процент</button><button class="btn s" id="ba-bout">🎲 Снять вклад</button></div>';
 h+='<div class="grid g2" style="margin-top:6px"><div><label>Заначка, шиллингов</label><input id="ba-st" type="number" class="num" value="'+st+'"'+(ed?'':' readonly')+'></div><div style="align-self:end"><button class="btn s" id="ba-sout">🎲 Достать заначку</button></div></div>';
 if(res.bank)h+='<div class="note">'+res.bank+'</div>';
 /* жетоны и услуги */
 h+='<h3><span>✦ Переброс на приключение</span></h3>'+((b.tok||[]).length?(b.tok||[]).map((t,i)=>'<span class="sym tok">'+E(t)+' <button class="rm" data-btu="'+i+'" title="Использован">✕</button></span>').join(''):'<p class="mut">Нет. Их дают консультация, боевая подготовка и изучение жертвы.</p>');
 h+='<h3><span>🤝 Услуги</span></h3><textarea id="ba-fav" placeholder="Кто кому должен: небольшая / крупная / огромная услуга"'+(ed?'':' readonly')+'>'+E(b.fav||'')+'</textarea>';
 h+='<details class="gdet"><summary>Правила перерыва</summary>'+r.btwRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+'</details>';
 if((b.log||[]).length)h+='<details class="gdet"><summary>Журнал перерывов ('+b.log.length+')</summary><ul class="eorl">'+b.log.slice(-30).reverse().map(l=>'<li>'+E(l)+'</li>').join('')+'</ul></details>';
 return h+'</div></div>';}
function baBind(c,Z){const r=R(),b=c.btw=c.btw||{n:0,log:[],tok:[]},done=()=>{svc(c);renderSheet();},setR=(k,v)=>{H.bares=H.bares||{};H.bares[k]=v;},hc=heroCareer(c),log=t=>{(b.log=b.log||[]).push(new Date().toLocaleDateString('ru')+': '+t);};
 if(q('ba-ev'))q('ba-ev').onclick=()=>{const v=d100(),x=tblFind(r.btwEvents,v);b.ev={v,n:x[2],d:x[3]};log('событие '+v+' — '+x[2]);dcPost(c,'Между приключениями: '+x[2],v+' — '+x[3],0x8a6a3a);done();};
 if(q('ba-new'))q('ba-new').onclick=()=>{if(!confirm('Начать новый перерыв? Счётчик затей и событие сбросятся.'))return;b.n=0;b.ev=null;log('— новый перерыв —');H.bares={};done();};
 Z.querySelectorAll('[data-bae]').forEach(d=>d.ontoggle=()=>{H.baopen=H.baopen||{};H.baopen[d.dataset.bae]=d.open;});
 Z.querySelectorAll('[data-ban]').forEach(x=>x.onclick=()=>{b.n=Math.max(0,(b.n||0)+(+x.dataset.ban));done();});
 Z.querySelectorAll('[data-bdo]').forEach(x=>x.onclick=()=>{const e=r.btwEnd.find(y=>y[0]===x.dataset.bdo);if((b.n||0)>=3&&!confirm('Уже три затеи за этот перерыв. Всё равно?'))return;b.n=(b.n||0)+1;log('затея: '+e[1]);setR('end','Затея «'+E(e[1])+'» — '+(b.n)+'-я в этом перерыве.');done();});
 Z.querySelectorAll('[data-bgo]').forEach(x=>x.onclick=()=>{const e=r.btwEnd.find(y=>y[0]===x.dataset.bgo),sel=Z.querySelector('[data-bws="'+e[0]+'"]');let s=e[4][0],m=e[4][1];const my=!e[2]||(hc&&e[2].split(/,\s*/).some(y=>lc(y)===lc(hc.cls)));if(!my)m-=10;
  if(s==='?'){openRoll(c,{kind:'char',diff:nearDiff(m),action:'Затея: '+e[1]});return;}
  if(sel)s=sel.value;if(/\(…\)$/.test(s)){if(e[4][0]==='Знание'){openRoll(c,{kind:'char',sel:7,diff:nearDiff(-10-(my?0:10)),action:'Затея: '+e[1]+' (Интеллект, без знания)'});return;}toast('Нет нужного навыка');return;}
  openRoll(c,{kind:'skill',sel:skillKey(c,s)||s,diff:nearDiff(m),action:'Затея: '+e[1]});});
 Z.querySelectorAll('[data-btok]').forEach(x=>x.onclick=()=>{(b.tok=b.tok||[]).push(x.dataset.btok);log('получен '+x.dataset.btok);done();});
 Z.querySelectorAll('[data-btu]').forEach(x=>x.onclick=()=>{b.tok.splice(+x.dataset.btu,1);done();});
 if(q('ba-inc'))q('ba-inc').onclick=()=>{const s=q('ba-ws').value,y=qroll(c,skillKey(c,s)||s,20),inc=r.income[hc.tier]||r.income.b;let per=hc.tier==='b'?roll(2,10):hc.tier==='s'?roll(1,10):1,sum=per*hc.stand;
  if(!y.ok)sum=y.sl<=-6?0:Math.floor(sum/2);const unit=hc.tier==='b'?'b':hc.tier==='s'?'s':'g';
  const t=s+' (+20): '+qrTxt(y)+' — '+(y.sl<=-6&&!y.ok?'<b>ужасная неделя, ничего</b>':'<b>'+sum+' '+inc[1]+'</b>'+(y.ok?'':' (половина)'))+' <button class="btn g s" id="ba-take" data-sum="'+sum+'" data-u="'+unit+'">В кошелёк</button>';
  const tx=talIncome(c);const t2=tx.length?'<br>'+tx.map(x=>'🎓 '+x[2]+': <b>'+x[0]+' '+UNITN[x[1]]+'</b> <button class="btn g s" data-take="'+x[0]+'" data-u="'+x[1]+'">В кошелёк</button>').join('<br>'):'';
  const t3=talLvl(c,'Расхититель')?'<br>🎓 Расхититель: <button class="btn s" id="ba-emb">Прикарманить у нанимателя (встречная Интеллекта)</button>':'';
  setR('inc',t+t2+t3);log('заработок: '+sum+' '+inc[1]);dcPost(c,'Заработок',strip(t).replace('В кошелёк',''),0xa67c00);done();};
 Z.querySelectorAll('[data-take]').forEach(x=>x.onclick=()=>{const s=+x.dataset.take,u=x.dataset.u;c.money=c.money||{g:0,s:0,b:0};c.money[u]=(+c.money[u]||0)+s;x.replaceWith('✓');log('в кошелёк '+s+' '+UNITN[u]);svc(c);});
 if(q('ba-emb'))q('ba-emb').onclick=()=>{const v=prompt('Интеллект нанимателя (порог его проверки)?','35');if(v==null)return;const T=chVal(c,7),me=d100(),op=d100(),oT=+v||35,sl=Math.floor(T/10)-Math.floor(me/10),osl=Math.floor(oT/10)-Math.floor(op/10),win=sl>osl||(sl===osl&&T>oT),net=sl-osl;
  let out='Расхититель: ты '+me+' / '+T+' (УУ '+(sl>=0?'+':'')+sl+'), наниматель '+op+' / '+oT+' (УУ '+(osl>=0?'+':'')+osl+'). ';
  if(win){const tier=hc?hc.tier:'b',S=Math.max(0,sl),amt=tier==='b'?roll(2,10)+S:tier==='s'?roll(1,10)+S:1+S,u=tier==='b'?'b':tier==='s'?'s':'g';out+='<b>Незаметно прикарманил '+amt+' '+UNITN[u]+'.</b> <button class="btn g s" data-take="'+amt+'" data-u="'+u+'">В кошелёк</button>';}
  else out+=(-net>=6?'<b>Наниматель раскрыл хищение</b> (его итог +6 УУ и выше) — деньги ты получил, но последствия на усмотрение ведущего.':'Ничего не вышло, но никто не заметил.');
  setR('inc',(H.bares.inc||'')+'<br>'+out);log('расхищение: '+(win?'успех':'неудача'));dcPost(c,'Расхититель',strip(out).replace('В кошелёк',''),0xa67c00);done();};
 if(q('ba-take'))q('ba-take').onclick=e=>{const s=+e.target.dataset.sum,u=e.target.dataset.u;c.money=c.money||{g:0,s:0,b:0};c.money[u]=(+c.money[u]||0)+s;setR('inc',(H.bares.inc||'').replace(/<button.*$/,'')+' ✓ в кошельке');done();};
 const num=id=>+(q(id)||{}).value||0;
 ['ba-bs','ba-bp','ba-st'].forEach(id=>{if(q(id))q(id).onchange=()=>{b.bank=b.bank||{};b.bank.sum=num('ba-bs');b.bank.pct=Math.min(10,Math.max(0,num('ba-bp')));b.stash=num('ba-st');svc(c);};});
 if(q('ba-bpct'))q('ba-bpct').onclick=()=>{b.bank=b.bank||{};b.bank.sum=num('ba-bs');b.bank.pct=roll(1,10);b.stash=num('ba-st');done();};
 if(q('ba-bout'))q('ba-bout').onclick=()=>{const bk=b.bank||{},v=d100();let t;if(!bk.sum){toast('Вклада нет');return;}
  if(v<=(bk.pct||0)){t='d100 '+v+' ≤ '+bk.pct+'% — <b>банк лопнул</b>, вклад '+bk.sum+' ш. пропал.';}else{const got=Math.round(bk.sum*(1+(bk.pct||0)/100)*100)/100;t='d100 '+v+' — сняли <b>'+got+' шиллингов</b> (вклад + '+bk.pct+'%).';}
  b.bank={sum:0,pct:0};setR('bank',t);log(strip(t));done();};
 if(q('ba-sout'))q('ba-sout').onclick=()=>{const s=num('ba-st'),v=d100();if(!s){toast('Заначки нет');return;}const t='d100 '+v+(v<=10?' — <b>кто-то нашёл заначку</b>, '+s+' ш. пропало.':' — заначка цела: <b>'+s+' шиллингов</b>.');b.stash=0;setR('bank',t);log(strip(t));done();};
 Z.querySelectorAll('[data-bst]').forEach(x=>x.onclick=()=>{b.seen=Math.max(0,(b.seen??(hc?hc.stand:0))+(+x.dataset.bst));done();});
 if(q('ba-fav'))q('ba-fav').oninput=e=>{b.fav=e.target.value;svc(c);};}

/* ---------- раздел «Помощь и закладки ведущего» ---------- */
const GMN_K='rv_gmnotes',GMF_K='rv_gmfav';
const gmnLoad=()=>{try{return JSON.parse(localStorage.getItem(GMN_K)||'[]');}catch(e){return [];}};
const gmnSave=L=>{try{localStorage.setItem(GMN_K,JSON.stringify(L));}catch(e){}};
const gmfLoad=()=>{try{return JSON.parse(localStorage.getItem(GMF_K)||'[]');}catch(e){return [];}};
const gmfSave=L=>{try{localStorage.setItem(GMF_K,JSON.stringify(L));}catch(e){}};
function tblHtml(T,cols){return '<table class="ht gmt">'+(cols?'<tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>':'')+T.map(t=>'<tr><td class="n" style="white-space:nowrap">'+(t[0]===t[1]?t[0]:t[0]+'–'+(t[1]>=999?'…':t[1]))+'</td><td><b>'+E(t[2])+'</b></td><td>'+E(t[3]||'')+'</td></tr>').join('')+'</table>';}
function rollBtn(key,label){return '<button class="btn s" data-gro="'+key+'">🎲 '+label+'</button><span class="gror" id="gro-'+key+'"></span>';}
function gmSections(){const r=R();const S=[];const add=(id,ic,t,body,tags)=>S.push({id,ic,t,body,tags:tags||''});
 add('dice','🎲','Кубы и быстрые броски','<div class="rowx" style="gap:6px;flex-wrap:wrap"><input id="gd-x" value="1d100" style="width:120px"><button class="btn s" id="gd-go">Бросить</button><span id="gd-r" class="chv"></span></div><div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+['1d100','1d10','2d10','3d10','1d10+5'].map(x=>'<button class="btn g s" data-gdq="'+x+'">'+x+'</button>').join('')+'</div><div style="margin-top:8px">'+rollBtn('hit','Зона попадания')+'</div><div style="margin-top:6px"><input id="gd-t" type="number" class="num" placeholder="Порог" style="width:90px"> <button class="btn s" id="gd-tt">🎲 Проверка</button> <span id="gd-tr"></span></div><div id="gm-mac">'+gmMacHtml()+'</div>','кубы бросок макросы мастера');
 add('diff','⚖','Сложность и уровни успеха','<table class="ht gmt">'+r.difficulty.map(d=>'<tr><td>'+d[0]+'</td><td class="n">'+(d[1]>0?'+':'')+d[1]+'</td></tr>').join('')+'</table><table class="ht gmt" style="margin-top:8px">'+r.outcomes.map(o=>'<tr><td class="n">'+(o[0]<=-999?'−6 и ниже':(o[0]>0?'+':'')+o[0]+(o[0]>=6?' и выше':''))+'</td><td>'+o[1]+'</td></tr>').join('')+'</table><p class="mut">Успех или провал решает только порог с модификаторами (у нас нет автоматических 01–05 и 96–00). Дубль: успех — удачный, провал — неудачный. Выше 100 — +1 УУ за каждые 10 (стр. 151).</p>','сложность ур успех');
 add('cmods','⚔','Боевые модификаторы','<table class="ht gmt">'+r.combatMods.map(m=>'<tr><td class="n">'+(m[0]>0?'+':'')+m[0]+'</td><td>'+E(m[1])+'</td></tr>').join('')+'</table>','бой модификатор');
 add('inj','🩸','Травмы и несчастья','<div class="rowx" style="gap:6px;flex-wrap:wrap">'+['Голова','Руки','Торс','Ноги'].map(z=>rollBtn('inj'+z,'Травма: '+z)).join('')+'</div><div style="margin-top:6px">'+rollBtn('fum','Таблица несчастий')+'</div>'+Object.keys(r.injuries).map(z=>'<details class="gdet"><summary>Травмы: '+z+'</summary><table class="ht gmt">'+r.injuries[z].map(t=>'<tr><td class="n">'+t[0]+'–'+t[1]+'</td><td><b>'+E(t[2])+'</b></td><td class="n">'+t[3]+'</td><td>'+E(t[4])+'</td></tr>').join('')+'</table></details>').join('')+'<details class="gdet"><summary>Несчастья</summary><table class="ht gmt">'+r.fumbles.map(t=>'<tr><td class="n">'+t[0]+'–'+t[1]+'</td><td>'+E(t[2])+'</td></tr>').join('')+'</table></details>','травма крит несчастье промах');
 add('cond','💫','Состояния',CONDS.map(d=>'<p><b>'+d.ic+' '+E(d.n)+'.</b> '+E([d.eor,d.noact,d.rm].filter(Boolean).join(' '))+'</p>').join(''),'состояние');
 add('qual','🗡','Свойства оружия и брони','<table class="ht gmt">'+Object.entries(r.quals||{}).map(([n,v])=>'<tr><td><b>'+E(n)+'</b><div class="mut" style="font-size:11px">'+E(v[0])+'</div></td><td>'+E(v[1])+'</td></tr>').join('')+'</table>'+(r.gearRules||[]).map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join(''),'оружие броня достоинство изъян перегруз');
 add('geard','📜','Оружие и доспехи: описания',[['weapons','Оружие'],['armour','Доспехи']].map(([k,t])=>'<details class="gdet"><summary>'+t+'</summary>'+(r[k]||[]).filter(w=>w.d).map(w=>'<p><b>'+E(w.name)+'.</b> '+E(w.d).replace(/\n\n/g,'<br>')+'</p>').join('')+'</details>').join(''),'оружие доспех броня описание снаряжение');
 add('corr','🜏','Скверна и мутации',r.corrExpo.map(x=>'<p><b>'+x[1]+' воздействие:</b> '+E(x[3].join('; '))+'. <span class="mut">'+x[2].map(t=>(t[0]===-99?'провал':'УУ '+t[0]+'+')+' → '+t[1]).join(', ')+'</span></p>').join('')+r.corrRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+'<div class="rowx" style="gap:6px;flex-wrap:wrap">'+rollBtn('mutBody','Мутация тела')+rollBtn('mutMind','Мутация разума')+'</div><details class="gdet"><summary>Физические мутации</summary>'+tblHtml(r.mutBody)+'</details>'+((r.mutEiS||[]).length?'<details class="gdet"><summary>Ещё мутации из «Врага в тенях» ('+r.mutEiS.length+')</summary><p class="mut">Бросковых таблиц по богам в переводе нет — ведущий выбирает сам, например вместо результата «На выбор ведущего».</p>'+[['b','Тело'],['m','Разум']].map(([k,t])=>'<h3><span>'+t+'</span></h3>'+r.mutEiS.filter(m=>m[1]===k).map(m=>'<p><b>'+E(m[0])+'.</b> '+E(m[2])+'</p>').join('')).join('')+'</details>':'')+'<details class="gdet"><summary>Ментальные мутации</summary>'+tblHtml(r.mutMind)+'</details>','скверна мутация хаос');
 add('dis','🤒','Болезни',r.diseases.map(d=>'<p><b>'+E(d[0])+'.</b> '+E(d[6])+' <i>Заражение:</i> '+E(d[1])+' <i>Инкубация</i> '+E(d[2])+', <i>длится</i> '+E(d[3])+'. <i>Симптомы:</i> '+E(d[4])+(d[5]?'. '+E(d[5]):'')+'</p>').join('')+'<details class="gdet"><summary>Симптомы</summary>'+r.symptoms.map(s=>'<p><b>'+E(s[0])+'.</b> '+E(s[1])+' <i>Лечение:</i> '+E(s[2])+'</p>').join('')+'</details>','болезнь симптом');
 add('psy','🌀','Психика','<p>'+E(r.psychRule)+'</p>'+r.psych.map(p=>'<p><b>'+E(p[0])+'.</b> '+E(p[1])+'</p>').join(''),'психика страх ужас ярость');
 add('magic','✨','Магия: отдача и ветра','<div class="rowx" style="gap:6px;flex-wrap:wrap">'+rollBtn('miscMinor','Слабая отдача')+rollBtn('miscMajor','Сильная отдача')+rollBtn('winds','Ветра магии')+'</div><details class="gdet"><summary>Слабая отдача (стр. 234)</summary>'+tblHtml(r.miscMinor)+'</details><details class="gdet"><summary>Сильная отдача (стр. 235)</summary>'+tblHtml(r.miscMajor)+'</details><p class="mut">Неспокойные ветра (стр. 238): d10 по каждому Ветру — 1: −30, 2–3: −10, 4–7: 0, 8–9: +10, 10: +30.</p>','магия отдача ветер');
 add('wrath','🙏','Молитвы и божественный гнев','<p>Провал с дублем или единицы ≤ греховности — гнев. +10 к броску за каждую греховность; после — −1 греховность (стр. 218–219).</p><div><input id="gw-s" type="number" class="num" value="0" style="width:70px"> греховность '+rollBtn('wrath','Гнев')+'</div><details class="gdet"><summary>Таблица гнева</summary>'+tblHtml(r.wrath)+'</details>','молитва гнев греховность');
 add('gods','⛪','Боги и церкви',(r.gods||[]).map(g=>'<details class="gdet"><summary>'+E(g.n)+' <span class="mut">· '+E(g.fol||'')+'</span></summary>'+(g.law?'<p><b>Заповеди:</b><br>'+E(g.law).replace(/\n/g,'<br>')+'</p>':'')+'<p style="font-size:14px">'+E(g.d||'').replace(/\n\n/g,'<br>')+'</p></details>').join(''),'бог церковь заповедь покаяние');
 add('btw','🏕','Между приключениями','<div>'+rollBtn('btwEvents','Событие')+'</div>'+r.btwRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+r.btwEnd.map(e=>'<p><b>'+E(e[1])+'</b>'+(e[2]?' <span class="mut">('+E(e[2])+')</span>':'')+'. '+E(e[3])+'</p>').join('')+'<details class="gdet"><summary>Таблица событий</summary>'+tblHtml(r.btwEvents)+'</details>','затея событие перерыв заработок');
 add('travel','🛤','Путешествия','<table class="ht gmt"><tr><th>Транспорт</th><th>Скорость</th><th>Цена</th><th></th></tr>'+r.travel.rows.map(t=>'<tr><td>'+t[0]+'</td><td class="n">'+t[1]+'</td><td class="n">'+t[2]+'</td><td>'+t[3]+'</td></tr>').join('')+'</table><p class="mut">Стр. 262.</p>'+r.travel.notes.map(n=>'<p>'+E(n)+'</p>').join('')+'<h3><span>События в пути (стр. 263)</span></h3><p>'+E(r.travelEvRule)+'</p><div>'+rollBtn('travelEv','Событие в пути (d10)')+'</div><details class="gdet"><summary>Таблица событий</summary>'+tblHtml(r.travelEv)+'</details>','путешествие дорога река дилижанс баржа цена событие');
 add('chase','🏃','Погони (стр. 166–167)','<div class="chase"><div class="rowx" style="gap:10px;align-items:center"><span>Дистанция:</span><button class="plus" data-chd="-1">−</button><b class="corrn" id="ch-d">'+(H.chd??4)+'</b><button class="plus" data-chd="1">+</button><span class="mut">0 — догнали, 10 — ушли</span></div><div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:6px"><input id="ch-f" type="number" class="num" placeholder="худший УУ беглецов" style="width:170px"><input id="ch-p" type="number" class="num" placeholder="лучший УУ погони" style="width:170px"><button class="btn s" id="ch-go">Раунд</button><button class="btn g s" id="ch-r">Сброс (4)</button></div><div id="ch-out" class="mut" style="margin-top:6px">'+(H.cho||'')+'</div></div>'+r.chase.map(c=>'<p><b>'+E(c[0])+'.</b> '+E(c[1])+'</p>').join(''),'погоня бегство дистанция');
 add('mount','🐎','Бой верхом (стр. 163)','<ul>'+r.mounted.map(m=>'<li>'+E(m)+'</li>').join('')+'</ul>','верхом всадник конь скакун');
 add('status','👑','Статус и лоск','<table class="ht gmt"><tr><th>Статус</th><th>Расходы в день</th></tr>'+[['Медный 2','1 пенни'],['Медный 4','2 пенни'],['Серебряный 2','1 шиллинг'],['Серебряный 4','2 шиллинга'],['Золотой 2','1 крона']].map(x=>'<tr><td>'+x[0]+'</td><td>'+x[1]+'</td></tr>').join('')+'</table>'+r.statusRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join(''),'статус сословие положение лоск расходы');
 add('reik','🏰','Рейкланд',r.reikland.map((g,i)=>'<p'+(i===0?' class="note warnn"':'')+'><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join(''),'рейкланд альтдорф провинция');
 add('intr','🕸','Интриги (для любого двора)',inRules()+'<p><button class="btn s" id="gin-lev">🎲 Рычаг давления (1d100)</button> <span id="gin-out"></span></p>','интрига двор убеждение рычаг повестка');
 add('uwind','🌪','Неспокойные ветра (книга правил)','<p>Книга правил, глава «Магия», раздел «Заклинания», с. 238 (в PDF 236). Дополнительное правило: применяй, только когда, по мнению ведущего, ветра ведут себя особенно непредсказуемо — после мощного колдовства, у насыщенных магией мест, у врат Хаоса, в полнолуние Моррслиба. В начале каждой сцены — 1d10 за каждый Ветер, который может сыграть роль; при особенно сильном возмущении — в начале каждого раунда. Модификатор идёт к сотворению заклинаний этой Школы и к Концентрации этого Ветра. «Второе зрение» замечает неспокойные ветра проверкой Наблюдательности (+40).</p><table class="ht"><tr><th>1d10</th><th>Модификатор</th></tr><tr><td>1</td><td>−30</td></tr><tr><td>2–3</td><td>−10</td></tr><tr><td>4–7</td><td>—</td></tr><tr><td>8–9</td><td>+10</td></tr><tr><td>10</td><td>+30</td></tr></table><p class="mut">В таблицах магических предметов это же правило называется «Круговорот ветров». По Пути меча модификатор Ветра клинка идёт к проверке Пути меча.</p><div class="rowx" style="gap:6px;flex-wrap:wrap;margin:6px 0"><button class="btn s" data-uwr="all">🎲 Все восемь Ветров</button><button class="btn g s" data-uwr="Акши (Огонь)">Акши (Огонь)</button><button class="btn g s" data-uwr="Азир (Небеса)">Азир (Небеса)</button><button class="btn g s" data-uwr="Чамон (Металл)">Чамон (Металл)</button><button class="btn g s" data-uwr="Гур (Звери)">Гур (Звери)</button><button class="btn g s" data-uwr="Гайран (Жизнь)">Гайран (Жизнь)</button><button class="btn g s" data-uwr="Хиш (Свет)">Хиш (Свет)</button><button class="btn g s" data-uwr="Шиш (Смерть)">Шиш (Смерть)</button><button class="btn g s" data-uwr="Ульгу (Тени)">Ульгу (Тени)</button></div><div id="uwr-out"></div>','неспокойные ветра круговорот ветров магия модификатор бросок ветер');
 add('swd','⚔','Путь меча (домашнее правило)','<p><b>Кто:</b> высшие и лесные эльфы любой карьеры, с разрешения ведущего. Галочка — при создании героя (шаг навыков) или в листе, вкладка «Магия и вера».</p><p><b>Цена:</b> один навык текущей карьеры заменяется навыком <b>«Путь меча»</b> (Инт — сила танца в сосредоточении, а не в руке); шаги в старом навыке остаются, но он больше не карьерный. Техники танца меча — как заклинания, <b>100 опыта × число известных</b>; ритуал очищения даётся сразу.</p><p><b>Проверка техники:</b> «Путь меча» (у Мастеров меча Хоэта по книге — Рукопашный бой (двуручное)). Провал с дублем — <b>слабая магическая отдача</b>. Доспех не мешает. Где ведущий применяет «Неспокойные ветра», бросок за Ветер клинка (его цвет), модификатор идёт к Пути меча.</p><p><b>Атака со стойкой</b> (Путь мороза, солнца, дождя, бури; и у Мастеров меча Хоэта): одно действие. Сначала проверка техники против ПС: успех — стойка на срок из описания (лишние УУ усиливают) и сразу атака рукопашным боем с <b>−10</b>; не дотянул до ПС — действие потеряно; провал с дублем — ещё и слабая отдача. <b>Одна стойка за раз</b> (новая заменяет старую), <b>одна попытка за раунд</b>. Срок в раундах идёт по «⏳ Конец раунда». На листе — кнопка «⚔ Атака со стойкой» у техники.</p><p><b>Клинок обязателен и настраивается:</b> резонирует только свой. Новый или чужой — неделя ежедневных медитаций с ритуалом очищения, затем Путь меча (+20); провал — ещё неделя.</p><table class="ht"><tr><th></th><th>Клинок итилмара (высшие)</th><th>Клинки Лоэка (лесные)</th></tr><tr><td>Вид</td><td>двуручный, изогнут как сабля, ровный холодный свет</td><td>одноручный, гибкий, узор древесины, свет дрожит как листва</td></tr><tr><td>Урон</td><td>+РС+5</td><td>+РС+4 (каждый)</td></tr><tr><td>Свойства</td><td>Грозное, Разрубающее, Прочное (2), Красивое</td><td>Быстрое, Красивое</td></tr><tr><td>Особое</td><td>бьёт страшно и рубит доспех, сам почти не ломается</td><td>второй докупается; пара — +1 УУ к Пути меча; удар второй рукой −20 без «Двурукости»</td></tr></table>','путь меча танец меча эльф клинок итилмар лоэк техники стойка атака со стойкой');
 add('shop','⚖','Общий рынок (книга правил)',shopHtml(),'рынок товар цена снаряжение купить лавка');
 add('goods','🍃','Эльфийский рынок',goodsHtml()+'<h4>Оружие и броня асуров</h4><p class="mut">'+E(r.elfGearRule||'')+'</p>','травы эльфы зачарованные вещи');
 add('items','🔮','Магические предметы (Архивы II)','<button class="btn" id="mi-go">🎲 Случайный магический предмет</button><div id="mi-out" class="note" style="'+(H.mio?'':'display:none')+'">'+(H.mio||'')+'</div><details class="gdet"><summary>Все правила и таблицы (стр. 51–67)</summary>'+mdHtml(r.itemsMd,'it')+'</details>','магический предмет артефакт причуда проклятие оружие кольцо свиток');
 add('war','⚔','Театр войны (Архивы II)',warHtml()+'<details class="gdet"><summary>Правила: занятия перед битвой, сцены, обстановка, машины (стр. 82–91)</summary>'+mdHtml(r.warMd,'war')+'</details>','война армия битва сила осада');
 add('hosp','🏥','Великая больница Шаллии',mdHtml(r.hospiceMd,'hs'),'больница шаллия фредерхайм безумие');
 add('disord','🧠','Психические расстройства (Архивы II)',mdHtml(r.disordersMd,'ds'),'расстройство фобия травма психика');
 add('ogre','🍖','Имена огров (Архивы II)','<button class="btn" id="og-go">🎲 Имя огра</button> <button class="btn g s" id="og-go5">×5</button><div id="og-out" class="note" style="'+(H.ogo?'':'display:none')+'">'+(H.ogo||'')+'</div><p>'+E(r.ogreNames.rule)+'</p><h3><span>Великие имена</span></h3>'+r.ogreNames.big.map(b=>'<p><b>'+E(b[0])+'.</b> '+E(b[1])+'</p>').join(''),'огр имя прозвище');
 return S;}
async function showGMH(){await show(true,'gmh');if(!H.rulesOK)return;if(isGM())renderGMH();else{H.view='gmhlock';gmGate('Помощь ведущего',()=>renderGMH());}}
function renderGMH(){H.view='gmh';const S=gmSections(),fav=gmfLoad(),N=gmnLoad(),qx=lc(H.gq||''),sec=H.gsec||'';
 const vis=S.filter(s=>!qx||lc(s.t+' '+s.tags+' '+strip(s.body)).includes(qx));
 let h='<div class="hbar"><h1>Помощь ведущего</h1><span class="sp"></span><input id="gh-q" placeholder="🔍 Найти в правилах и заметках…" value="'+E(H.gq||'')+'" style="width:300px"></div>';
 h+='<div class="ghwrap"><nav class="ghnav"><div class="mut ghcap">Закладки</div>'+(fav.length?fav.map(id=>{const s=S.find(x=>x.id===id);if(s)return '<a href="#" data-gs="'+s.id+'" class="'+(sec===s.id?'on':'')+'">★ '+s.ic+' '+E(s.t)+'</a>';const n=N.find(x=>x.id===id);return n?'<a href="#" data-gs="n:'+n.id+'" class="'+(sec==='n:'+n.id?'on':'')+'">★ 📝 '+E(n.t||'Заметка')+'</a>':'';}).join(''):'<div class="mut" style="font-size:12px;padding:2px 8px">Нажми ☆ у раздела, чтобы закрепить его здесь.</div>');
 h+='<div class="mut ghcap">Мои заметки <button class="plus" id="gh-nn" title="Новая заметка">＋</button></div>'+N.map(n=>'<a href="#" data-gs="n:'+n.id+'" class="'+(sec==='n:'+n.id?'on':'')+'">📝 '+E(n.t||'Без названия')+'</a>').join('');
 h+='<div class="mut ghcap">Правила и таблицы</div>'+S.map(s=>'<a href="#" data-gs="'+s.id+'" class="'+(sec===s.id?'on':'')+'">'+s.ic+' '+E(s.t)+'</a>').join('')+'<div class="mut ghcap">Быстро</div><a href="#" id="gh-scr">🛡 Ширма и бой</a><a href="#" id="gh-best">🐺 Бестиарий</a><a href="#" id="gh-bak">💾 Резервная копия</a></nav><div class="ghmain">';
 const body=s=>{const isF=fav.includes(s.id);return '<div class="parch ghsec" id="gs-'+s.id+'"><div class="rowx"><h2 style="flex:1;margin:0">'+s.ic+' '+E(s.t)+'</h2><button class="plus" data-gf="'+s.id+'" title="'+(isF?'Убрать из закладок':'В закладки')+'">'+(isF?'★':'☆')+'</button></div>'+s.body+'</div>';};
 if(sec.startsWith('n:')){const n=N.find(x=>'n:'+x.id===sec);if(n){const isF=fav.includes(n.id);h+='<div class="parch ghsec"><div class="rowx" style="gap:6px"><input id="gn-t" value="'+E(n.t||'')+'" placeholder="Название" style="flex:1;font-size:20px"><button class="plus" data-gf="'+n.id+'">'+(isF?'★':'☆')+'</button><button class="rm" id="gn-del" title="Удалить заметку">🗑</button></div><input id="gn-tag" value="'+E(n.tag||'')+'" placeholder="Метки: сюжет, НИП, Убершрайк…" style="margin:6px 0"><textarea id="gn-x" class="tall" style="min-height:52vh" placeholder="Что угодно: заготовки, имена, тайны, кто что знает…">'+E(n.x||'')+'</textarea><p class="mut" style="font-size:12px">Сохраняется само, хранится на этом устройстве и попадает в резервную копию.</p></div>';}}
 else if(qx){const nn=N.filter(n=>lc((n.t||'')+' '+(n.tag||'')+' '+(n.x||'')).includes(qx));h+=nn.map(n=>'<div class="parch ghsec"><a href="#" data-gs="n:'+n.id+'"><b>📝 '+E(n.t||'Заметка')+'</b></a><p>'+E((n.x||'').slice(0,240))+'</p></div>').join('')+vis.map(body).join('')||'<p class="mut">Ничего не нашлось.</p>';}
 else if(sec){const s=S.find(x=>x.id===sec);h+=s?body(s):'';}
 else{h+='<div class="parch ghsec"><h2 style="margin-top:0">Пульт ведущего</h2><p class="mut">Слева — закладки, твои заметки и все правила. ☆ закрепляет раздел наверху. Поиск ищет и в правилах, и в заметках.</p><div class="ghtiles">'+S.map(s=>'<a href="#" class="parch ghtile" data-gs="'+s.id+'">'+s.ic+'<br>'+E(s.t)+'</a>').join('')+'</div></div>';
  fav.forEach(id=>{const s=S.find(x=>x.id===id);if(s)h+=body(s);});}
 h+='</div></div>';q('hz').innerHTML=h;bindGMH();}
function bindGMH(){const Z=q('hz'),r=R();shopBind();uwBind();
 const gl=q('gin-lev');if(gl)gl.onclick=()=>{const I=r.intrigue,v=d100(),l=I.lev.find(t=>v>=t[0]&&v<=t[1]);q('gin-out').innerHTML='<b>'+v+'</b>: '+E(l[2])+' — цель '+E(l[3])+' (+'+l[4]+' УУ)'+(d100()<=5?' · ⚠ сейчас сработает наоборот':'');};
 const gq=q('gh-q');gq.oninput=()=>{H.gq=gq.value;H.gsec='';renderGMH();const n=q('gh-q');n.focus();n.setSelectionRange(n.value.length,n.value.length);};
 Z.querySelectorAll('[data-gs]').forEach(a=>a.onclick=e=>{e.preventDefault();H.gsec=a.dataset.gs;H.gq='';renderGMH();Z.scrollTop=0;});
 Z.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{let f=gmfLoad();const id=b.dataset.gf;f=f.includes(id)?f.filter(x=>x!==id):f.concat([id]);gmfSave(f);renderGMH();});
 q('gh-nn').onclick=()=>{const L=gmnLoad(),n={id:'g'+Date.now().toString(36),t:'',tag:'',x:''};L.unshift(n);gmnSave(L);H.gsec='n:'+n.id;renderGMH();setTimeout(()=>q('gn-t')&&q('gn-t').focus(),30);};
 if(q('gn-x')){const id=H.gsec.slice(2),sv=()=>{const L=gmnLoad(),n=L.find(x=>x.id===id);if(!n)return;n.t=q('gn-t').value;n.tag=q('gn-tag').value;n.x=q('gn-x').value;gmnSave(L);};['gn-t','gn-tag','gn-x'].forEach(k=>q(k).oninput=sv);q('gn-t').onchange=()=>{sv();renderGMH();};
  q('gn-del').onclick=()=>{if(!confirm('Удалить заметку насовсем?'))return;gmnSave(gmnLoad().filter(x=>x.id!==id));gmfSave(gmfLoad().filter(x=>x!==id));H.gsec='';renderGMH();};}
 mdBind(Z);warBind(Z);
 if(q('mi-go'))q('mi-go').onclick=()=>{H.mio=mItemRoll();const o=q('mi-out');o.style.display='';o.innerHTML=H.mio;};
 const og=n=>{const L=[];for(let i=0;i<n;i++){const x=ogreName();L.push('<b>'+E(x.n)+'</b> по прозвищу <i>'+E(x.t)+'</i>');}H.ogo=L.join('<br>');const o=q('og-out');o.style.display='';o.innerHTML=H.ogo;};if(q('og-go')){q('og-go').onclick=()=>og(1);q('og-go5').onclick=()=>og(5);}
 q('gh-scr').onclick=e=>{e.preventDefault();railOn('r-her');renderGM();};q('gh-best').onclick=e=>{e.preventDefault();showBest();};q('gh-bak').onclick=e=>{e.preventDefault();bakDlg();};
 const out=(k,h)=>{const o=q('gro-'+k);if(o)o.innerHTML=h;};
 Z.querySelectorAll('[data-gro]').forEach(b=>b.onclick=()=>{const k=b.dataset.gro;
  if(k==='hit'){const v=d100(),z=hitZone(v);out(k,' '+v+' → <b>'+z.z+'</b>');return;}
  if(k.startsWith('inj')){const z=k.slice(3),x=injRoll(z==='Руки'?'Левая рука':z==='Ноги'?'Левая нога':z);out(k,x?' '+x.v+': <b>'+E(x.n)+'</b> — '+E(x.d||'')+(x.e?' ('+E(x.e)+')':''):'—');return;}
  if(k==='fum'){const v=d100(),x=tblFind(r.fumbles,v);out(k,' '+v+': '+E(x[2]));return;}
  if(k==='wrath'){const w=wrathRoll(+(q('gw-s').value||0));out(k,w.h);return;}
  if(k==='winds'){out(k,'<br>'+WIND_N.map(n=>{const v=1+Math.floor(Math.random()*10),m=v===1?-30:v<=3?-10:v<=7?0:v<=9?10:30;return E(n)+': <b>'+(m>0?'+':'')+m+'</b>';}).join(' · '));return;}
  if(k==='miscMinor'||k==='miscMajor'){out(k,mgTblRoll(k));return;}
  const T=r[k];if(T){const v=d100(),x=tblFind(T,v);out(k,' '+v+': <b>'+E(x[2])+'</b> — '+E(x[3]||''));}});
 if(q('ch-go')){const upd=t=>{q('ch-d').textContent=H.chd;H.cho=t;q('ch-out').innerHTML=t;};H.chd=H.chd??4;Z.querySelectorAll('[data-chd]').forEach(b=>b.onclick=()=>{H.chd=Math.max(0,H.chd+(+b.dataset.chd));upd(H.cho||'');});
  q('ch-r').onclick=()=>{H.chd=4;upd('');};q('ch-go').onclick=()=>{const f=+q('ch-f').value||0,p=+q('ch-p').value||0,dd=f-p;H.chd=Math.max(0,H.chd+dd);upd('Разница '+(dd>0?'+':'')+dd+' → дистанция <b>'+H.chd+'</b>'+(H.chd<=0?' — <b>догнали!</b>':H.chd>=10?' — <b>ушли!</b>':''));};}
 if(q('gd-go')){const go=x=>{const t=String(x).trim();q('gd-r').textContent=t+' = '+rollExpr(t);};q('gd-go').onclick=()=>go(q('gd-x').value);Z.querySelectorAll('[data-gdq]').forEach(b=>b.onclick=()=>{q('gd-x').value=b.dataset.gdq;go(b.dataset.gdq);});
  gmMacBind();
  q('gd-tt').onclick=()=>{const T=+q('gd-t').value||0,d=d100();let ok=d<=T;let sl=tens(T)-tens(d);if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;const dbl=d%11===0||d===100;q('gd-tr').innerHTML=d+' — '+(ok?'успех':'провал')+', УУ '+(sl>0?'+':'')+sl+(dbl?(ok?' ✦ удачный':' ✖ неудачный'):'')+' · '+outcomeLabel(sl);};}}

/* ===================== АРХИВЫ II: генераторы, Театр войны, расстройства ===================== */
function mdInline(s){return E(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/`(.+?)`/g,'<code>$1</code>');}
function mdRng(t){t=String(t).trim().replace(/—/g,'–');const m=t.match(/^(\d+)(?:[–-](\d+))?$/);if(!m)return null;let a=+m[1],b=m[2]!=null?+m[2]:a;if(a===0)a=100;if(b===0)b=100;return [a,b];}
function mdHtml(md,key){const L=String(md||'').split('\n');let h='',i=0,inL=false,tn=0;const close=()=>{if(inL){h+='</ul>';inL=false;}};
 while(i<L.length){const l=L[i];
  if(/^\|/.test(l)){close();const rows=[];while(i<L.length&&/^\|/.test(L[i])){rows.push(L[i].replace(/^\||\|$/g,'').split('|').map(x=>x.trim()));i++;}
   const hd=rows[0],body=rows.slice(2),dice=/^d\d+|^1d\d+/i.test(hd[0]||''),id=(key||'md')+'-'+(tn++);
   h+=(dice?'<div>'+'<button class="btn g s" data-mdr="'+id+'">🎲 '+E(hd[0])+'</button><span class="gror" id="mdo-'+id+'"></span></div>':'')+'<table class="ht gmt" data-mdt="'+id+'"><tr>'+hd.map(c=>'<th>'+mdInline(c)+'</th>').join('')+'</tr>'+body.map(r=>'<tr>'+r.map((c,j)=>'<td'+(j===0?' class="n"':'')+'>'+mdInline(c)+'</td>').join('')+'</tr>').join('')+'</table>';continue;}
  let m;if((m=l.match(/^(#{1,4})\s+(.*)/))){close();const n=Math.min(4,m[1].length+1);h+='<h'+n+' class="mdh">'+mdInline(m[2])+'</h'+n+'>';}
  else if((m=l.match(/^\s*[-*]\s+(.*)/))){if(!inL){h+='<ul>';inL=true;}h+='<li>'+mdInline(m[1])+'</li>';}
  else if(l.trim()){close();h+='<p>'+mdInline(l)+'</p>';}else close();
  i++;}
 close();return h;}
function mdBind(Z){Z.querySelectorAll('[data-mdr]').forEach(b=>b.onclick=()=>{const id=b.dataset.mdr,t=Z.querySelector('[data-mdt="'+id+'"]');if(!t)return;const rows=[...t.querySelectorAll('tr')].slice(1),hd=t.querySelector('th').innerText,mx=/d10\b/i.test(hd)&&!/d100/i.test(hd)?10:100,v=1+Math.floor(Math.random()*mx);
  const r=rows.find(tr=>{const g=mdRng(tr.cells[0].innerText);return g&&v>=g[0]&&v<=g[1];});rows.forEach(tr=>tr.classList.remove('hit'));if(r){r.classList.add('hit');}const o=q('mdo-'+id);if(o)o.innerHTML=' '+v+(r?': '+[...r.cells].slice(1).map(c=>c.innerHTML).join(' — '):'');});}
/* генератор магического предмета */
function mItemRoll(){const r=R(),S=r.mitems||[],sec=t=>S.find(s=>s.t.startsWith(t)),rt=(tb,mx)=>{const v=1+Math.floor(Math.random()*(mx||(tb.d==='d10'?10:100)));return {v,x:tb.rows.find(x=>v>=x[0]&&v<=x[1])};};
 const out=[];const typ=rt(sec('Находка').tabs[0]);if(!typ.x)return 'Ошибка таблицы';out.push('<b>Предмет:</b> '+typ.v+' → <b>'+E(typ.x[2])+'</b>'+(typ.x[3]?' <span class="mut">('+E(typ.x[3])+')</span>':''));
 const map={'Оружие':'Оружие','Стрелы':'Стрелы','Броня':'Броня','Щит':'Щиты','Свиток':'Свитки','Жезл':'Жезлы','Посох':'Посохи','Кольцо':'Кольца','Талисман':'Талисманы','Диковина':'Диковины'};
 const k=Object.keys(map).find(k=>typ.x[2].startsWith(k)),s=k&&sec(map[k]);
 if(s){if(!s.tabs.length)out.push('<span class="mut">'+mdInline(s.md.split('\n').filter(Boolean).slice(0,3).join(' '))+'</span>');
  s.tabs.forEach(tb=>{const y=rt(tb);if(!y.x)return;out.push('<b>'+E(tb.n)+':</b> '+y.v+' → '+mdInline(y.x[2])+(y.x[3]?' — '+mdInline(y.x[3]):''));
   if(/Погибель|Погибели/.test(y.x[2]+y.x[3])){const c=sec('Случайный вид');if(c&&c.tabs[0]){const z=rt(c.tabs[0]);if(z.x)out.push('<b>Против:</b> '+z.v+' → '+E(z.x[2]));}}
   if(/Легендарное|ещё дважды|еще дважды/.test(y.x[2]+y.x[3]))for(let n=0;n<2;n++){const w=rt(tb);if(w.x)out.push('<span style="margin-left:14px">↳ '+w.v+' → '+mdInline(w.x[2])+(w.x[3]?' — '+mdInline(w.x[3]):'')+'</span>');}});}
 const qk=sec('Причуды');if(qk&&qk.tabs[0]){const y=rt(qk.tabs[0],100);if(y.x)out.push('<b>Причуда (тайно):</b> '+y.v+' → '+mdInline(y.x[2])+(y.x[3]?' — '+mdInline(y.x[3]):''));}
 return out.join('<br>');}
/* имя огра */
function ogreName(){const o=R().ogreNames,p=a=>a[Math.floor(Math.random()*a.length)];const n=p(o.e1)+p(o.e2);const t=p(o.t1)+p(o.t2);return {n,t};}
/* Театр войны: Сила армий */
const WAR_K='rv_war';const warLoad=()=>{try{return JSON.parse(localStorage.getItem(WAR_K)||'null')||{a:50,e:50,am:0,em:0,a0:50,e0:50,rd:0,log:[]};}catch(e){return {a:50,e:50,am:0,em:0,a0:50,e0:50,rd:0,log:[]};}};
const warSave=w=>{try{localStorage.setItem(WAR_K,JSON.stringify(w));}catch(e){}};
function warHtml(){const w=warLoad();const side=(k,n,cl)=>'<div class="warside '+cl+'"><div class="mut">'+n+'</div><div class="rowx" style="gap:6px;align-items:center;justify-content:center"><button class="plus" data-wv="'+k+':-10">−10</button><button class="plus" data-wv="'+k+':-1">−</button><b class="warn">'+w[k]+'</b><button class="plus" data-wv="'+k+':1">+</button><button class="plus" data-wv="'+k+':10">+10</button></div><div class="hpbar"><i style="width:'+Math.max(0,Math.min(100,w[k]))+'%"></i></div><div class="rpick" style="justify-content:center">'+[-20,-10,0,10,20].map(v=>'<span class="opt'+((w[k+'m']||0)===v?' on':'')+'" data-wm="'+k+':'+v+'">'+(v>0?'+':'')+v+'</span>').join('')+'</div><div class="mut" style="font-size:11px">модификатор к проверке Силы</div></div>';
 let h='<div class="war"><div class="rowx" style="gap:6px;flex-wrap:wrap;margin-bottom:6px"><span class="mut">Расклад:</span>'+[['Ничтожное',30,70],['Невыгодное',40,60],['Равное',50,50],['Выгодное',60,40],['Подавляющее',70,30]].map(p=>'<button class="btn g s" data-wp="'+p[1]+':'+p[2]+'">'+p[0]+' '+p[1]+'/'+p[2]+'</button>').join('')+'</div>';
 h+='<div class="warg">'+side('a','Наша армия','us')+side('e','Враг','them')+'</div>';
 h+='<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="war-go">⚔ Раунд битвы: проверка Силы</button><button class="btn g s" id="war-env">🎲 Обстановка (d10)</button><button class="btn g s" id="war-rs">↻ Новая битва</button><span class="mut">Раунд: <b>'+w.rd+'</b></span></div>';
 if(w.log.length)h+='<ul class="eorl">'+w.log.slice(-8).reverse().map(l=>'<li>'+l+'</li>').join('')+'</ul>';
 h+='<p class="mut" style="font-size:12px">Каждая армия бросает против своей Силы и снимает с врага 10 + УУ (минимум 5). Сцены не поднимают Силу выше начальной. В конце побеждает тот, у кого Силы больше.</p></div>';return h;}
function warBind(Z){const w=warLoad(),re=()=>{warSave(w);const box=Z.querySelector('.war');if(box){box.outerHTML=warHtml();warBind(Z);}};
 Z.querySelectorAll('[data-wv]').forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.wv.split(':');w[k]=Math.max(0,Math.min(150,w[k]+(+v)));re();});
 Z.querySelectorAll('[data-wm]').forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.wm.split(':');w[k+'m']=+v;re();});
 Z.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{const [a,e]=b.dataset.wp.split(':').map(Number);Object.assign(w,{a,e,a0:a,e0:e,rd:0,log:[]});re();});
 const go=Z.querySelector('#war-go');if(go)go.onclick=()=>{const t=(S,m)=>{const T=Math.max(0,S+m),d=d100();let ok=d<=T;let sl=tens(T)-tens(d);if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;return {d,T,sl,hit:Math.max(5,10+sl)};};
  const A=t(w.a,w.am||0),En=t(w.e,w.em||0);w.rd++;w.e=Math.max(0,w.e-A.hit);w.a=Math.max(0,w.a-En.hit);
  const msg='Раунд '+w.rd+': мы '+A.d+'/'+A.T+' (УУ '+A.sl+') → враг −'+A.hit+'; враг '+En.d+'/'+En.T+' (УУ '+En.sl+') → мы −'+En.hit+'. Итог <b>'+w.a+' : '+w.e+'</b>'+(w.a<=0||w.e<=0?' — <b>'+(w.a>w.e?'враг сломлен!':w.e>w.a?'наша армия сломлена!':'взаимное истребление')+'</b>':'');w.log.push(msg);dcPost(null,'Театр войны',strip(msg),0x8e2116);re();};
 const env=Z.querySelector('#war-env');if(env)env.onclick=()=>{const m=(R().warMd||'').match(/\| d10 \| Обстановка \|[\s\S]*?(?=\n\n|$)/);if(!m)return;const rows=m[0].split('\n').slice(2),v=roll(1,10),row=rows.find(r=>r.split('|')[1].trim()===String(v));w.log.push('Обстановка '+v+': '+(row?mdInline(row.split('|')[2].trim()):''));re();};
 const rs=Z.querySelector('#war-rs');if(rs)rs.onclick=()=>{if(!confirm('Начать новую битву?'))return;Object.assign(w,{a:w.a0||50,e:w.e0||50,rd:0,log:[]});re();};}

/* ===================== ИНТРИГИ («Эльфы», гл. 6) — для любых дворов Империи ===================== */
const IN_ST={ok3:'🏆 устойчивый приоритет цели',ok2:'✔ твёрдая приверженность',ok1:'✔ мимолётный интерес',sym:'≈ сочувствует, но не берёт',plus:'… обдумывает (+1 УУ дальше)',none:'— равнодушна',fail:'✖ раскрыто',run:'идёт'};
const IN_SZ={'м':'малая','с':'средняя','к':'крупная'};
function inRow(T,sl){return T.find(r=>sl>=r[0])||T[T.length-1];}
function inRules(){const I=R().intrigue;if(!I)return '';const tb=(rows,h)=>'<table class="ht"><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.join('')+'</table>';
 const slT=(a,i,T)=>{const lo=T[i+1]?T[i+1][0]+1:null;return a[0]===-99?(lo!=null?'≤ '+(T[i-1][0]-1):'хуже'):(i===0?'+'+a[0]+' и выше':(a[0]<0?a[0]:'+'+a[0])+'…'+(T[i-1][0]-1>0?'+':'')+(T[i-1][0]-1));};
 let h='<p class="mut">Интрига — склонить важное лицо к своей позиции, не раскрывая намерений: намёки, «случайные» разговоры, подстроенные события. Правила годятся для любого двора — Альтдорф, курфюрсты, храмы, гильдии, Мариенбург. Если игрок убедил отыгрышем — правила не нужны.</p>';
 h+='<h4>Шаги</h4><ol class="mut"><li><b>Цель и повестка</b> — на кого влияем и что она должна поддержать (повестка должна подходить характеру цели — иначе не примет никогда).</li><li><b>Сложность</b> (решает мастер): '+Object.values(I.size).map(x=>'<br>• '+E(x)).join('')+'</li><li><b>Тактика</b> — навык проверки убеждения (ниже).</li><li><b>Проверка убеждения</b> — не чаще раза в 48 часов (в бурные времена и на больших событиях — чаще); учитываются рычаги и арена.</li><li><b>Развитие</b> — по таблице результатов; интриган не знает итога, пока не проверит реакцию цели.</li></ol>';
 h+='<h4>Тактики</h4>'+tb(I.tac.map(t=>'<tr><td><b>'+E(t[0])+'</b></td><td class="mut">'+E(t[1])+'</td></tr>'),['Навык','Суть']);
 h+='<h4>Рычаги давления</h4><p class="mut">Слабость цели к определённой тактике: +УУ к убеждению, если выбрать подходящую (но признаться, что знаешь рычаг, — выдать себя). Разведать: понаблюдать и пройти Наблюдательность+Интуицию (−20) или Сплетничество (−10). Иногда рычаг срабатывает наоборот (цель устала от лести, или не в настроении): +УУ становятся −УУ.</p>'+tb(I.scout.map((a,i)=>'<tr><td>'+slT(a,i,I.scout)+'</td><td class="mut">'+E(a[1])+(a[2]>0?' Шанс обратной реакции '+a[2]+'%.':'')+'</td></tr>'),['УУ разведки','Итог']);
 h+='<details><summary class="mut" style="cursor:pointer">Таблица рычагов (1d100)</summary>'+tb(I.lev.map(l=>'<tr><td>'+String(l[0]).padStart(2,'0')+'–'+(l[1]===100?'00':String(l[1]).padStart(2,'0'))+'</td><td>'+E(l[2])+'</td><td class="mut">'+E(l[3])+'</td><td>+'+l[4]+' УУ</td></tr>'),['d100','Тактика','Цель…','Бонус'])+'</details>';
 h+='<h4>Арены (примеры для Империи)</h4>'+tb(I.arena.map(a=>'<tr><td>'+E(a[0])+'</td><td class="mut">'+E(a[1])+'</td><td>'+(a[2]>0?'+':'')+a[2]+' УУ</td></tr>'),['Где и когда','Что продвигать','УУ']);
 h+='<h4>Результат убеждения</h4>'+Object.keys(I.prog).map(k=>'<p><b>'+IN_SZ[k][0].toUpperCase()+IN_SZ[k].slice(1)+' интрига</b></p>'+tb(I.prog[k].map((a,i)=>'<tr><td>'+slT(a,i,I.prog[k])+'</td><td class="mut">'+E(a[1])+'</td></tr>'),['УУ','Итог'])).join('');
 h+='<h4>Проверить реакцию цели</h4><p class="mut">Встречная Интуиция против цели — рискованно.</p>'+tb(I.susp.map((a,i)=>'<tr><td>'+slT(a,i,I.susp)+'</td><td class="mut">'+E(a[1])+'</td></tr>'),['УУ','Итог']);
 h+='<p class="mut">Принятая повестка: мимолётный интерес → краткосрочная амбиция (месяцы); твёрдая приверженность → долгосрочная (около года); устойчивый приоритет → мотивация или одержимость. В Между приключениями интригу можно вести как занятие (без арен и разведки, если нет особого события).</p>';
 return h;}
function inHtml(c,ed){const I=R().intrigue;if(!I)return '<p class="mut">Нет данных об интригах.</p>';const L=c.intr=c.intr||[];const res=H.inres||{};
 let h='<div class="parch" style="padding:12px"><h3><span>🕸 Интриги</span></h3>';
 h+=L.length?'':'<p class="mut">Пока ни одной интриги. Заведи первую — кого и к чему склоняем.</p>';
 L.forEach((x,i)=>{const st=x.state||'run',fin=['ok3','ok2','ok1','fail'].includes(st);
  h+='<div class="intr'+(st==='fail'?' bad':fin?' good':'')+'" style="border:1px solid rgba(120,80,30,.35);border-radius:8px;padding:8px 10px;margin:8px 0">';
  h+='<div class="grid g2"><div><label>Цель (кого склоняем)</label><input data-in="'+i+':tgt" value="'+E(x.tgt||'')+'"'+(ed?'':' readonly')+'></div><div><label>Повестка (к чему)</label><input data-in="'+i+':ag" value="'+E(x.ag||'')+'"'+(ed?'':' readonly')+'></div></div>';
  h+='<div class="grid g4" style="margin-top:6px"><div><label>Сложность</label><select data-in="'+i+':size">'+Object.keys(IN_SZ).map(k=>'<option value="'+k+'"'+((x.size||'м')===k?' selected':'')+'>'+IN_SZ[k]+'</option>').join('')+'</select></div>'
   +'<div><label>Тактика</label><select data-in="'+i+':tac">'+I.tac.map(t=>'<option'+((x.tac||'Обаяние')===t[0]?' selected':'')+'>'+E(t[0])+'</option>').join('')+'</select></div>'
   +'<div><label>Рычаг, УУ</label><input type="number" data-in="'+i+':lev" value="'+(x.lev||0)+'" style="width:70px"></div>'
   +'<div><label>Арена, УУ</label><select data-in="'+i+':ar"><option value="0">нет</option>'+I.arena.map((a,j)=>'<option value="'+(j+1)+'"'+(x.ar==j+1?' selected':'')+'>'+E(a[0]+': '+a[1])+' ('+(a[2]>0?'+':'')+a[2]+')</option>').join('')+'</select></div></div>';
  h+='<p style="margin:6px 0"><b>Состояние:</b> '+E(IN_ST[st]||st)+(x.plus?' · копится +'+x.plus+' УУ':'')+(x.levTxt&&isGM()?' · <span class="mut">🗝 рычаг: '+E(x.levTxt)+'</span>':'')+'</p>';
  h+='<div class="rowx" style="flex-wrap:wrap;gap:6px"><button class="btn s" data-inp="'+i+'">🎲 Убеждение</button><button class="btn g s" data-ins="'+i+'">🔍 Разведать рычаг</button><button class="btn g s" data-inr="'+i+'">👁 Реакция цели</button>'+(isGM()?'<button class="btn g s" data-inl="'+i+'">🗝 Бросить рычаг</button>':'')+(ed?'<button class="btn g s" data-ind="'+i+'">✕</button>':'')+'</div>';
  if(res[i])h+='<div class="note" style="margin-top:6px">'+res[i]+'</div>';
  if((x.log||[]).length)h+='<details style="margin-top:6px"><summary class="mut" style="cursor:pointer">Журнал ('+x.log.length+')</summary>'+x.log.map(l=>'<div class="mut">• '+E(l)+'</div>').join('')+'</details>';
  h+='<textarea data-in="'+i+':note" placeholder="Заметки: что знаем о цели, кто ещё замешан…" rows="2" style="width:100%;margin-top:6px">'+E(x.note||'')+'</textarea></div>';});
 h+=ed?'<button class="btn" id="in-new">+ Новая интрига</button>':'';
 h+='</div><details class="parch" style="padding:12px;margin-top:12px"'+(L.length?'':' open')+'><summary style="cursor:pointer;font-family:Kurale;color:var(--rub)">📜 Правила интриг</summary>'+inRules()+'</details>';return h;}
function inBind(c,Z){const I=R().intrigue;if(!I)return;const L=c.intr=c.intr||[];const done=()=>{svc(c);renderSheet();};H.inres=H.inres||{};
 Z.querySelectorAll('[data-in]').forEach(e=>e.onchange=()=>{const [i,f]=e.dataset.in.split(':');let v=e.value;if(f==='lev'||f==='ar')v=+v||0;L[+i][f]=v;svc(c);});
 const nw=q('in-new');if(nw)nw.onclick=()=>{L.push({tgt:'',ag:'',size:'м',tac:'Обаяние',lev:0,ar:0,state:'run',log:[]});done();};
 const lg=(x,t)=>{(x.log=x.log||[]).unshift(new Date().toLocaleDateString('ru-RU')+': '+t);x.log=x.log.slice(0,30);};
 Z.querySelectorAll('[data-ind]').forEach(b=>b.onclick=()=>{if(!confirm('Удалить интригу?'))return;L.splice(+b.dataset.ind,1);H.inres={};done();});
 Z.querySelectorAll('[data-inp]').forEach(b=>b.onclick=()=>{const i=+b.dataset.inp,x=L[i];if(x.state==='fail'){toast('Интрига раскрыта');return;}
  const sk=(x.tac||'Обаяние').replace(/\s*\(актёрство или сказительство\)/,' (актёрство)');const r=qroll(c,sk,0);const ar=x.ar?I.arena[x.ar-1][2]:0;const tot=r.sl+(x.lev||0)+ar+(x.plus||0);
  const row=inRow(I.prog[x.size||'м'],tot);let eff=row[2];
  if(['м','с','к'].includes(eff)){x.size=eff;x.state='run';}else if(eff==='plus'){x.plus=(x.plus||0)+1;x.state='run';}else x.state=eff;
  if(['ok1','ok2','ok3'].includes(eff))x.plus=0;
  const txt='Убеждение ('+E(sk)+'): '+qrTxt(r)+' · рычаг '+(x.lev||0)+', арена '+ar+(x.plus&&eff!=='plus'?', копилка':'')+' → <b>итог '+(tot>0?'+':'')+tot+' УУ</b><br>'+(isGM()?E(row[1]):'<span class="mut">Итог знает мастер — проверь реакцию цели, чтобы понять.</span>');
  H.inres[i]=txt;lg(x,'убеждение '+(tot>0?'+':'')+tot+' УУ → '+row[1]);dcPost(c,'🕸 Интрига: '+(x.tgt||'цель'),strip(txt.replace(/<br>.*$/,''))+(x.ag?'\nПовестка: '+x.ag:''));
  done();});
 Z.querySelectorAll('[data-ins]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ins,x=L[i];const useG=confirm('Разведать через Сплетничество (−10)?\nОК — Сплетничество, Отмена — Наблюдательность (−20) (+ Интуиция по решению мастера)');
  const r=useG?qroll(c,'Сплетничество',-10):qroll(c,'Наблюдательность',-20);const row=inRow(I.scout,r.sl<0&&!r.ok?r.sl:r.sl);
  if(row[2]===-2){x.state='fail';}
  const txt=(useG?'Сплетничество (−10)':'Наблюдательность (−20)')+': '+qrTxt(r)+'<br>'+E(row[1])+(row[2]>0?' Шанс обратной реакции '+row[2]+'%.':'')+(row[2]>=0&&row[2]<20?'<br><span class="mut">Мастер называет рычаг (или бросает его кнопкой 🗝).</span>':'');
  H.inres[i]=txt;lg(x,'разведка: '+row[1]);done();});
 Z.querySelectorAll('[data-inr]').forEach(b=>b.onclick=()=>{const i=+b.dataset.inr,x=L[i];const r=qroll(c,'Интуиция',0);const row=inRow(I.susp,r.sl);
  let st=x.state||'run';const known=row[0]>=0;H.inres[i]='Интуиция (встречная, итог цели вычти сам): '+qrTxt(r)+'<br>'+E(row[1])+(known?'<br><b>Цель сейчас:</b> '+E(IN_ST[st]||st):'');
  lg(x,'проверка реакции: '+row[1]);done();});
 Z.querySelectorAll('[data-inl]').forEach(b=>b.onclick=()=>{const i=+b.dataset.inl,x=L[i];const v=d100();const l=I.lev.find(t=>v>=t[0]&&v<=t[1]);const back=d100()<=5;
  x.levTxt=v+': '+l[2]+' — '+l[3]+' (+'+l[4]+' УУ)'+(back?' ⚠ обратная реакция: −'+l[4]+' УУ':'');if((x.tac||'').startsWith(l[2]))x.lev=back?-l[4]:l[4];
  H.inres[i]='🗝 Рычаг цели: <b>'+E(x.levTxt)+'</b>'+((x.tac||'').startsWith(l[2])?'<br>Тактика совпала — бонус вписан.':'<br><span class="mut">Тактика другая — бонус не вписан.</span>');done();});}
/* эльфийский рынок */
function shopMoney(p){p=Math.round(p);const g=Math.floor(p/240),sh=Math.floor(p%240/12),d=p%12;return [g?g+' зк':'',sh?sh+' ш':'',d?d+' п':''].filter(Boolean).join(' ')||'—';}
/* цена из строк книги: «16КР», «10/6», «12/–», «1КР 2/6» → пенни */
function priceP(t){t=String(t||'');let p=0,ok=false;const g=t.match(/(\d+)\s*КР/i);if(g){p+=240*+g[1];ok=true;}const m=t.replace(/\d+\s*КР/i,'').match(/(\d+)\s*\/\s*(\d+|–|-)?/);if(m){p+=12*+m[1]+(/\d/.test(m[2]||'')?+m[2]:0);ok=true;}return ok?p:0;}
/* доступность: Распространённый → Common, Редкий → Scarce, Раритетный → Rare, Экзотический → Exotic */
const AV=['Распространённый','Редкий','Раритетный','Экзотический'];
function avIdx(a){a=String(a||'').toLowerCase();return a.startsWith('распр')?0:a.startsWith('редк')?1:a.startsWith('рарит')?2:a.startsWith('экзот')?3:-1;}
/* Книга правил, таблица доступности: шанс найти в продаже и запас (деревня / город / большой город) */
const AVT={v:[[100,'2'],[30,'1'],[15,'1'],[0,'0']],t:[[100,'2d10'],[60,'1d10'],[30,'1d5'],[0,'0']],c:[[100,'∞'],[90,'∞'],[45,'∞'],[0,'0']]};
const SETT={v:'Деревня',t:'Город',c:'Большой город'};
const GQ={good:['Красивый','Облегчённый','Практичный','Прочный'],bad:['Громоздкий','Некрасивый','Неудобный','Хлипкий']};
function rollDice(x){if(x==='∞'||/^\d+$/.test(x))return x;const m=x.match(/(\d+)d(\d+)/);let t=0;for(let k=0;k<+m[1];k++)t+=1+Math.floor(Math.random()*+m[2]);return String(t);}
function shopList(){const r=R(),L=[];(r.shop||[]).forEach((x,i)=>L.push({k:'s'+i,n:x.n,p:x.p,w:x.w,a:x.a,t:x.t,src:x.src,kind:'t',x}));
 (r.weapons||[]).forEach((w,i)=>{const p=priceP(w.price);if(!p)return;L.push({k:'w'+i,n:w.name,p,w:w.enc,a:w.avail,t:'Оружие: '+(w.group||''),q:w.q,kind:'w',x:w});});
 (r.armour||[]).forEach((a,i)=>{const p=priceP(a.price);if(!p)return;L.push({k:'a'+i,n:a.name,p,w:a.enc,a:'',t:'Доспехи: '+(a.type||''),q:a.q,kind:'a',x:a});});return L;}
function shopHtml(){const S=shopList(),T=[...new Set(S.map(x=>x.t))];
 const tools='<div class="note" id="gtr"><div class="rowx" style="gap:8px;flex-wrap:wrap;align-items:center"><b>Где торгуем:</b>'+Object.entries(SETT).map(([k,v])=>'<label><input type="radio" name="gsett" value="'+k+'"'+((H.gsett||'t')===k?' checked':'')+'> '+v+'</label>').join(' ')+'</div><div id="gtr-it" class="mut" style="margin-top:6px">Нажми ➜ у товара — здесь появится сделка: качество, бросок наличия, продажа герою, скупка.</div></div>'
 +'<details class="gdet"><summary>💱 Конвертация монет</summary><div class="rowx" style="gap:6px;flex-wrap:wrap;align-items:center"><input id="gcv-g" type="number" min="0" placeholder="зк" style="width:80px"> зк <input id="gcv-s" type="number" min="0" placeholder="ш" style="width:80px"> ш <input id="gcv-d" type="number" min="0" placeholder="п" style="width:80px"> п</div><p id="gcv-o" class="chv" style="margin:6px 0"></p><p class="mut" style="font-size:12px">1 золотая крона = 20 серебряных шиллингов = 240 медных пенни; 1 шиллинг = 12 пенни.</p></details>';
 return '<p class="mut">Обычные товары, оружие и доспехи по книге правил и дополнениям. Цены базовые. Поиск — в поле ниже.</p>'+tools+'<input id="gshop-q" placeholder="Найти товар…" style="width:100%;margin:6px 0">'+T.map(t=>{const G=S.filter(x=>x.t===t);return '<details class="gdet gshop"><summary>'+E(t)+' <span class="mut">· '+G.length+'</span></summary><table class="ht"><tr><th>Товар</th><th>Цена</th><th>Вес</th><th>Доступность</th><th></th></tr>'+G.map(x=>'<tr><td><b>'+E(x.n)+'</b>'+(x.q&&x.q!=='—'?'<div class="mut" style="font-size:11px">'+qtipHtml(x.q)+'</div>':'')+(x.x&&x.x.d?'<details style="font-size:12px"><summary class="mut" style="cursor:pointer">описание</summary>'+E(x.x.d)+'</details>':'')+(x.kind==='w'&&x.x?'<details style="font-size:12px"><summary class="mut" style="cursor:pointer">тип: '+E(x.x.group||'—')+'</summary>'+E(wgrpRule(x.x))+'</details>':'')+(x.src&&x.src!=='Книга правил'?'<div class="mut" style="font-size:11px">'+E(x.src)+'</div>':'')+'</td><td class="n">'+shopMoney(x.p)+'</td><td class="n">'+E(x.w||'0')+'</td><td>'+E(x.a||'—')+'</td><td><button class="plus" data-gtk="'+x.k+'" title="Сделка">➜</button></td></tr>').join('')+'</table></details>';}).join('');}
function gtrState(){const S=shopList(),x=S.find(y=>y.k===H.gtk);if(!x)return null;const Q=H.gtq||[];const ng=Q.filter(q=>GQ.good.includes(q)).length,nb=Q.filter(q=>GQ.bad.includes(q)).length;let a=avIdx(x.a);if(H.gta!=null&&a<0)a=H.gta;
 let p=x.p*Math.pow(2,ng);if(a!==3)p=p/Math.pow(2,nb);let ae=a<0?-1:Math.max(0,Math.min(3,a+ng-nb));const hg=+(H.gth||0);return {x,Q,ng,nb,a,ae,p,hg};}
function gpSave(){try{if(H.gpurse==null)localStorage.removeItem('rv_gpurse');else localStorage.setItem('rv_gpurse',String(H.gpurse));}catch(e){}}
function gtrRender(){if(H.gpurse===undefined){try{const v=localStorage.getItem('rv_gpurse');H.gpurse=v==null?null:+v;}catch(e){H.gpurse=null;}}const o=document.getElementById('gtr-it');if(!o)return;const st=gtrState();if(!st){return;}const {x,Q,ae,p,hg}=st,n=Math.max(1,+(H.gtn||1));
 const buy=Math.round(p*n*(1-hg/100)),sell=Math.round(p/2*n*(1+hg/100));const heroes=(H.list||[]);
 o.className='';o.innerHTML='<div class="rowx" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b style="font-size:17px">'+E(x.n)+'</b><span class="mut">база '+shopMoney(x.p)+(x.q&&x.q!=='—'?' · '+E(x.q):'')+'</span><button class="rm" id="gtr-x" title="Закрыть">✕</button></div>'
 +(st.a<0?'<p class="mut" style="margin:4px 0">Доступность в данных не указана — выбери: <select id="gtr-av"><option value="">—</option>'+AV.map((v,k)=>'<option value="'+k+'"'+(H.gta===k?' selected':'')+'>'+v+'</option>').join('')+'</select></p>':'')
 +'<p style="margin:6px 0 2px"><b>Качество</b> <span class="mut" style="font-size:12px">(стр. 292: достоинство — цена ×2 и доступность на ступень реже; изъян — цена ÷2 и на ступень чаще, экзотику не удешевляет)</span></p><div class="rowx" style="gap:10px;flex-wrap:wrap">'+GQ.good.map(q=>'<label title="'+E((R().quals[q]||[])[1]||'')+'"><input type="checkbox" data-gtq="'+q+'"'+(Q.includes(q)?' checked':'')+'> '+q+'</label>').join('')+'</div><div class="rowx" style="gap:10px;flex-wrap:wrap">'+GQ.bad.map(q=>'<label title="'+E((R().quals[q]||[])[1]||'')+'" style="color:#8a3b2e"><input type="checkbox" data-gtq="'+q+'"'+(Q.includes(q)?' checked':'')+'> '+q+'</label>').join('')+'</div>'
 +'<p style="margin:8px 0 4px">Цена с качеством: <b>'+shopMoney(p)+'</b> · доступность: <b>'+(ae<0?'—':AV[ae])+'</b></p>'
 +'<div class="rowx" style="gap:8px;flex-wrap:wrap;align-items:center">Кол-во <input id="gtr-n" type="number" min="1" value="'+n+'" style="width:60px"> Торг <select id="gtr-h"><option value="0">нет</option><option value="10"'+(hg===10?' selected':'')+'>выиграл, 10%</option><option value="20"'+(hg===20?' selected':'')+'>6+ УУ или «Коммерсант», 20%</option></select><button class="btn s" id="gtr-av-roll">🎲 Есть в продаже?</button><span id="gtr-avr" class="chv">'+(H.gtav||'')+'</span></div>'
 +'<div class="rowx" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><select id="gtr-hero"><option value="">— герой —</option>'+heroes.map(c=>'<option value="'+c.id+'"'+(H.gthero===c.id?' selected':'')+'>'+E(c.name||'Безымянный')+' · '+shopMoney(((+((c.money||{}).g)||0)*240+(+((c.money||{}).s)||0)*12+(+((c.money||{}).b)||0))||0)+'</option>').join('')+'</select>'
 +'<button class="btn s" id="gtr-buy">Продать герою за '+shopMoney(buy)+'</button><button class="btn g s" id="gtr-give">Отдать даром</button></div>'
 +'<div class="rowx" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><b>Скупка у героя:</b> <span class="mut">торговец даёт половину цены</span> → <b>'+shopMoney(sell)+'</b>'+(hg?' <span class="mut">(с торгом +'+hg+'%)</span>':'')+'<button class="btn s" id="gtr-byr">🎲 Есть покупатель?</button><button class="btn s" id="gtr-sell">Заплатить герою</button></div>'
 +'<div class="rowx" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px" title="Домашнее правило стола: в книге кошелька торговца нет"><b>💰 Кошелёк торговца:</b> <b class="chv">'+(H.gpurse==null?'не задан':shopMoney(H.gpurse))+'</b><button class="btn g s" id="gtr-pr" title="Деревня 2d10 ш · город 2d10 зк · большой город 5d10 зк">🎲 '+(SETT[H.gsett||'t']||'')+'</button><button class="btn g s" id="gtr-pe">✎</button><span class="mut" style="font-size:12px">дом. правило: продажа герою пополняет, скупка тратит</span></div>'+'<p class="mut" style="font-size:12px;margin:6px 0 0">Покупатель ищется тем же броском, что и товар в продаже. Изъяны торговцы прячут — их выдаёт Оценка.</p>';
 gtrBind();}
function heroMoneyP(c){const m=c.money||{};return (+m.g||0)*240+(+m.s||0)*12+(+m.b||0);}
function heroMoneySet(c,p){let r=Math.max(0,Math.round(p));c.money={g:Math.floor(r/240),s:Math.floor(r%240/12),b:r%12};}
async function gtrSave(c,msg){try{await Store().save(c);toast(msg);gtrRender();}catch(e){toast(e&&e.conflict?'Лист героя только что изменили — открой его заново и повтори':'Не удалось сохранить: '+(e&&e.message||e));}}
function gtrRoll(out){const st=gtrState();if(!st)return;if(st.ae<0){toast('Сначала выбери доступность');return;}const sett=H.gsett||'t',[ch,stock]=AVT[sett][st.ae];
 let t;if(ch>=100)t='есть всегда'+(out==='buy'?' · запас '+rollDice(stock):'');else if(ch<=0)t='нет: экзотика не продаётся просто так — только особые связи и приключение';else{const v=1+Math.floor(Math.random()*100);t=v+' против '+ch+'% — '+(v<=ch?(out==='buy'?'✓ есть · запас '+rollDice(stock):'✓ покупатель нашёлся'):(out==='buy'?'✗ нет в наличии (через неделю можно спросить снова)':'✗ покупателя нет'));}
 H.gtav=SETT[sett]+': '+t;const e=document.getElementById('gtr-avr');if(e)e.textContent=H.gtav;}
function gtrItem(st){const {x,Q}=st,qs=Q.join(', ');if(x.kind==='w'){const w=x.x;return ['weapons',{name:w.name,group:w.group,enc:w.enc,reach:w.reach,dmg:w.dmg,q:[w.q&&w.q!=='—'?w.q:'',qs].filter(Boolean).join(', ')}];}
 if(x.kind==='a'){const a=x.x;return ['armour',{name:a.name,loc:a.loc,enc:a.enc,ap:a.ap,q:[a.q&&a.q!=='—'?a.q:'',qs].filter(Boolean).join(', ')}];}
 return ['trappings',{name:x.n+(qs?' ('+qs+')':''),enc:String(x.w||'')==='0'?'':String(x.w||'')}];}
function gtrBind(){const g=id=>document.getElementById(id);
 g('gtr-x').onclick=()=>{H.gtk=null;H.gtav='';const o=g('gtr-it');o.className='mut';o.innerHTML='Нажми ➜ у товара — здесь появится сделка: качество, бросок наличия, продажа герою, скупка.';};
 document.querySelectorAll('[data-gtq]').forEach(c=>c.onchange=()=>{const q=c.dataset.gtq;H.gtq=(H.gtq||[]).filter(z=>z!==q).concat(c.checked?[q]:[]);H.gtav='';gtrRender();});
 if(g('gtr-av'))g('gtr-av').onchange=e=>{H.gta=e.target.value===''?null:+e.target.value;gtrRender();};
 g('gtr-n').onchange=e=>{H.gtn=Math.max(1,+e.target.value||1);gtrRender();};g('gtr-h').onchange=e=>{H.gth=+e.target.value;gtrRender();};
 g('gtr-hero').onchange=e=>{H.gthero=e.target.value;};
 g('gtr-pr').onclick=()=>{const k=H.gsett||'t';H.gpurse=k==='v'?roll(2,10)*12:k==='c'?roll(5,10)*240:roll(2,10)*240;gpSave();gtrRender();toast('Кошелёк торговца: '+shopMoney(H.gpurse));};
 g('gtr-pe').onclick=()=>{const v=prompt('Сколько денег у торговца? Например: 12 зк 5 ш 3 п (просто число — шиллинги)',H.gpurse==null?'':shopMoney(H.gpurse));if(v==null)return;const t=String(v).toLowerCase().replace(/кр/g,'зк');let p=0,any=false;t.replace(/(\d+)\s*(зк|з|ш|п)?/g,(m,n,u)=>{any=true;p+=(+n)*(u==='зк'||u==='з'?240:u==='п'?1:12);return m;});H.gpurse=any?p:null;gpSave();gtrRender();};
 g('gtr-av-roll').onclick=()=>gtrRoll('buy');g('gtr-byr').onclick=()=>gtrRoll('sell');
 const hero=()=>{const c=(H.list||[]).find(z=>z.id===H.gthero);if(!c)toast('Выбери героя');return c;};
 const give=(c,pay)=>{const st=gtrState(),n=Math.max(1,+(H.gtn||1)),[k,it]=gtrItem(st);c[k]=c[k]||[];for(let z=0;z<n;z++)c[k].push(Object.assign({},it));if(pay){heroMoneySet(c,heroMoneyP(c)-pay);}return st.x.n+(n>1?' ×'+n:'');};
 g('gtr-buy').onclick=()=>{const c=hero();if(!c)return;const st=gtrState(),n=Math.max(1,+(H.gtn||1)),pay=Math.round(st.p*n*(1-(st.hg||0)/100));if(heroMoneyP(c)<pay){toast('У героя не хватает денег: '+shopMoney(heroMoneyP(c))+' из '+shopMoney(pay));return;}const nm=give(c,pay);if(H.gpurse!=null){H.gpurse+=pay;gpSave();}gtrSave(c,(c.name||'Герой')+' купил: '+nm+' за '+shopMoney(pay));};
 g('gtr-give').onclick=()=>{const c=hero();if(!c)return;const nm=give(c,0);gtrSave(c,(c.name||'Герою')+' отдано: '+nm);};
 g('gtr-sell').onclick=()=>{const c=hero();if(!c)return;const st=gtrState(),n=Math.max(1,+(H.gtn||1)),get=Math.round(st.p/2*n*(1+(st.hg||0)/100));
  if(H.gpurse!=null&&H.gpurse<get&&!confirm('У торговца только '+shopMoney(H.gpurse)+', а нужно '+shopMoney(get)+'. Заплатить всё равно?'))return;
  const [k,it]=gtrItem(st),L=c[k]||[],base=st.x.n.toLowerCase();let idx=L.findIndex(z=>String(z.name||'').toLowerCase().startsWith(base));
  let note='';if(idx>=0&&confirm('Убрать «'+L[idx].name+'» из листа героя?')){L.splice(idx,1);note=' (предмет убран из листа)';}
  heroMoneySet(c,heroMoneyP(c)+get);if(H.gpurse!=null){H.gpurse=Math.max(0,H.gpurse-get);gpSave();}gtrSave(c,(c.name||'Герой')+' получил '+shopMoney(get)+note);};}
function uwBind(){const W=['Акши (Огонь)','Азир (Небеса)','Чамон (Металл)','Гур (Звери)','Гайран (Жизнь)','Хиш (Свет)','Шиш (Смерть)','Ульгу (Тени)'];
 const one=w=>{const v=1+Math.floor(Math.random()*10),m=v===1?'−30':v<=3?'−10':v<=7?'—':v<=9?'+10':'+30',col=v===1?'#8a2a1e':v<=3?'#a0562e':v<=7?'inherit':v<=9?'#3d6b3a':'#1f5f8b';return '<tr><td>'+w+'</td><td class="n">'+v+'</td><td class="n" style="color:'+col+';font-weight:700">'+m+'</td></tr>';};
 document.querySelectorAll('[data-uwr]').forEach(b=>b.onclick=()=>{const k=b.dataset.uwr,L=k==='all'?W:[k],o=document.getElementById('uwr-out');if(!o)return;o.innerHTML='<table class="ht"><tr><th>Ветер</th><th class="n">1d10</th><th class="n">Модификатор</th></tr>'+L.map(one).join('')+'</table><p class="mut" style="font-size:12px">Бросок '+new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'</p>';});}
function shopBind(){const i=document.getElementById('gshop-q');if(!i||i._b)return;i._b=1;
 i.oninput=()=>{const v=i.value.trim().toLowerCase();document.querySelectorAll('.gshop').forEach(d=>{let k=0;d.querySelectorAll('tr').forEach((tr,j)=>{if(!j)return;const ok=!v||tr.cells[0].textContent.toLowerCase().includes(v);tr.style.display=ok?'':'none';if(ok)k++;});d.style.display=k?'':'none';if(v)d.open=!!k;});};
 document.querySelectorAll('[name=gsett]').forEach(r=>r.onchange=()=>{H.gsett=r.value;H.gtav='';gtrRender();});
 document.querySelectorAll('[data-gtk]').forEach(b=>b.onclick=async()=>{H.gtk=b.dataset.gtk;H.gtq=[];H.gta=null;H.gtav='';H.gtn=1;H.gth=0;if(!(H.list||[]).length){try{H.list=await Store().list();}catch(e){}}gtrRender();document.getElementById('gtr').scrollIntoView({behavior:'smooth',block:'start'});});
 const cv=()=>{const P=(+document.getElementById('gcv-g').value||0)*240+(+document.getElementById('gcv-s').value||0)*12+(+document.getElementById('gcv-d').value||0);document.getElementById('gcv-o').textContent=P?('= '+shopMoney(P)+' · всего '+P+' п = '+(P/12).toFixed(P%12?2:0).replace('.',',')+' ш = '+(P/240).toFixed(P%240?2:0).replace('.',',')+' зк'):'';};
 ['gcv-g','gcv-s','gcv-d'].forEach(id=>document.getElementById(id).oninput=cv);
 if(H.gtk)gtrRender();}
function goodsHtml(){const G=R().goods||[];return '<p class="mut">'+E(R().goodsRule||'')+'</p><table class="ht"><tr><th>Товар</th><th>Цена</th><th>Вес</th><th>Доступность</th></tr>'+G.map(g=>'<tr><td><b>'+E(g.n)+'</b><div class="mut">'+E(g.d)+'</div></td><td>'+E(g.p)+'</td><td>'+E(g.w)+'</td><td>'+E(g.a)+'</td></tr>').join('')+'</table>';}

/* ===================== МЕТКИ ХАОСА (своё правило кампании) ===================== */
function markOf(c){const M=R().marks||{};return c&&c.mark&&c.mark.g&&!c.mark.off?M[c.mark.g]:null;}
function markCh(c,i){const m=markOf(c);return m&&m.ch[String(i)]||0;}
function markSk(c,name){const m=markOf(c);if(!m||!name)return 0;let t=0;const nl=name.toLowerCase();for(const k in m.sk){const kl=k.toLowerCase();if(/\(/.test(kl)?nl.startsWith(kl.slice(0,-1)):(nl===kl||nl.startsWith(kl+' (')))t+=m.sk[k];}return t;}
function markW(c){const m=markOf(c);return m?m.w||0:0;}
function markCard(m,k,sel,tal){return '<div class="clan'+(sel?' on':'')+'" data-mk="'+k+'" style="border-color:'+m.col+'"><b style="color:'+m.col+'">'+m.ico+' '+E(m.n)+'</b> <span class="mut">— '+E(m.god)+'</span><div><span class="cl">Плюсы:</span><ul style="margin:2px 0 4px 18px">'+m.pro.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul></div><div><span class="cl">Минусы:</span><ul style="margin:2px 0 0 18px">'+m.con.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul></div>'+(sel&&m.tal.length>1?'<div style="margin-top:6px"><label>Талант метки</label><select id="mk-tal">'+m.tal.map(t=>'<option'+(t===tal?' selected':'')+'>'+E(t)+'</option>').join('')+'</select></div>':'')+'</div>';}
function markWizHtml(c){const M=R().marks||{};const cur=c.mark&&c.mark.g||'';let h='<h3><span>🜏 Метка Хаоса</span></h3><p class="mut">Скрытая приверженность одному из Тёмных богов — поставлена при рождении или зачатии. Герой знает о ней; окружающие — нет, но её можно найти. Даёт силу и проклятие. <b>Своё правило кампании.</b></p><div class="clans"><div class="clan'+(cur?'':' on')+'" data-mk=""><b>Без метки</b><div class="mut">Обычный человек (насколько это возможно в этом мире).</div></div>';
 for(const k in M)h+=markCard(M[k],k,cur===k,c.mark&&c.mark.tal);return h+'</div>';}
function markWizBind(c){document.querySelectorAll('[data-mk]').forEach(e=>e.onclick=ev=>{if(ev.target.closest('select'))return;const k=e.dataset.mk;if(!k){delete c.mark;}else{const m=R().marks[k];c.mark={g:k,tal:m.tal[0]||'',wk:0};}renderWiz();});
 const ts=q('mk-tal');if(ts)ts.onchange=()=>{c.mark.tal=ts.value;};}
function markApply(c){const m=markOf(c);if(!m||!c.mark.tal)return;c.talents=c.talents||{};if(!c.talents[c.mark.tal])c.talents[c.mark.tal]=1;}
function markHtml(c,ed){const m=markOf(c),gm=isGM();let h='';
 if(m){h+='<h3><span>'+m.ico+' Метка Хаоса</span></h3>'+markCard(m,c.mark.g,false,'');
  if(m.week){const wk=c.mark.wk||0;h+='<div class="rowx" style="flex-wrap:wrap;gap:6px;margin-top:6px"><span>Недель без «'+E(m.week.toLowerCase())+'»: <b>'+wk+'</b></span>'+(ed?'<button class="btn s" data-mkw="ok">✔ '+E(m.week)+'</button><button class="btn g s" data-mkw="miss">⌛ Неделя прошла впустую</button>':'')+'</div>'+(wk&&c.mark.g==='slaanesh'?'<p class="note warnn">Не утолён: −10 ко всем проверкам (учтено в бросках).</p>':'')+(wk&&c.mark.g==='khorne'?'<p class="note warnn">Голод Кровавого бога: в первом же бою — Ярость без проверки.</p>':'');}
  if(c.mark.tal)h+='<p class="mut">Талант метки: '+E(c.mark.tal)+'</p>';}
 if(gm){const M=R().marks||{};h+='<details style="margin-top:8px"><summary class="mut" style="cursor:pointer">🗝 Мастер: метка</summary><div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:6px"><select id="mk-gm"><option value="">— нет —</option>'+Object.keys(M).map(k=>'<option value="'+k+'"'+(c.mark&&c.mark.g===k?' selected':'')+'>'+M[k].ico+' '+E(M[k].n)+'</option>').join('')+'</select><button class="btn g s" id="mk-gmset">Поставить / снять</button></div><div class="mut" style="margin-top:6px">'+(R().markFind||[]).map(x=>'• '+E(x)).join('<br>')+'</div></details>';}
 return h;}
function markBind(c,Z){const done=()=>{svc(c);renderSheet();};
 Z.querySelectorAll('[data-mkw]').forEach(b=>b.onclick=()=>{const m=markOf(c);if(!m)return;if(b.dataset.mkw==='ok'){c.mark.wk=0;toast('Метка насыщена');}else{c.mark.wk=(c.mark.wk||0)+1;if(c.mark.g==='khorne'){c.corr=(c.corr||0)+c.mark.wk;toast('+'+c.mark.wk+' Скверна: Кровавый бог голоден');}else toast('Метка не утолена: −10 ко всем проверкам');}done();});
 const st=q('mk-gmset');if(st)st.onclick=()=>{const k=q('mk-gm').value;if(!k){if(c.mark&&!confirm('Снять метку с героя?'))return;delete c.mark;}else{const m=R().marks[k];c.mark={g:k,tal:m.tal[0]||'',wk:0};markApply(c);}done();};}

/* ---------- Созвездия («Архивы Империи II») ---------- */
const STAR_CK=['ББ','ДБ','С','В','И','Пр','Л','Инт','СВ','Х'];
function starOf(c){return c&&c.star&&(R().stars||[]).find(s=>s.id===c.star.id)||null;}
function starD10(s,c){return s&&s.d10&&c.star&&c.star.d10?s.d10.find(x=>c.star.d10>=x[0]&&c.star.d10<=x[1]):null;}
function starCh(c,i){const s=starOf(c);if(!s)return 0;let v=s.ch[i]||0;const d=starD10(s,c);if(d&&i===2)v+=d[3];return v;}
function starTals(c){const s=starOf(c);if(!s)return [];const d=starD10(s,c);return d?[d[2]]:s.tal;}
function starFx(s,c){const p=[];Object.keys(s.ch).sort((x,y)=>(s.ch[y]>0)-(s.ch[x]>0)||x-y).forEach(i=>p.push(STAR_CK[i]+' '+(s.ch[i]>0?'+':'−')+Math.abs(s.ch[i])));
 if(s.d10){const d=c&&starD10(s,c);if(d)p.push('Талант «'+d[2]+'»'+(d[3]?', С −'+(-d[3]):'')+' (d10 = '+c.star.d10+')');else p.push('d10: 1–3 «Шестое чувство»; 4–6 «Второе зрение», С −3; 7–9 «Простейшая магия», С −3; 10 «Ведьма», С −5');}
 s.tal.forEach(t=>p.unshift('Талант «'+t+'»'));return p.join(', ');}
function starSvg(s,sz){sz=sz||96;let g='';(s.ln||[]).forEach(l=>{const a=s.pts[l[0]],b=s.pts[l[1]];g+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#9fb6e8" stroke-opacity=".55" stroke-width="1.2"/>';});
 (s.pts||[]).forEach((p,i)=>{const big=s.pts.length===1,r=big?5:(i%3?1.8:2.6);g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(r*3)+'" fill="#c9d8ff" opacity=".18"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="#f4f7ff"/>';});
 if(!(s.pts||[]).length)g+='<text x="48" y="54" text-anchor="middle" font-size="9" fill="#7d8bb0" font-style="italic">пустота</text>';
 return '<svg viewBox="0 0 96 96" width="'+sz+'" height="'+sz+'" style="flex:none;border-radius:10px;background:radial-gradient(circle at 40% 35%,#2b3358,#0d0f1e 75%)">'+g+'</svg>';}
function starCard(s,c,full){return '<div class="clan on" style="display:flex;gap:12px;align-items:flex-start;cursor:default">'+starSvg(s,full?110:72)+'<div style="flex:1;min-width:0"><b style="font-family:Kurale;font-size:1.1em">✶ '+E(s.n)+'</b> <span class="mut">('+E(s.en)+') · '+E(s.sign)+'</span><div style="margin:4px 0"><span class="cl">Эффект:</span> <b>'+E(starFx(s,c))+'</b></div>'+(s.note?'<div class="mut">'+E(s.note)+'</div>':'')+
 (full?'<div style="margin-top:6px;white-space:pre-line">'+E(s.desc)+'</div>':'')+'<div class="mut" style="margin-top:6px">Покровитель: '+E(s.god)+' · '+E(s.dates)+' ('+E(s.when.toLowerCase())+') · Вид на небе: '+E(s.look.toLowerCase())+'</div></div></div>';}
function starPick(c,id,rolled,d100){const s=(R().stars||[]).find(x=>x.id===id);if(!s){delete c.star;return;}const ob=c.star&&c.star.bd;c.star={id,rolled:!!rolled};if(ob!=null&&starRange(s).includes(ob))c.star.bd=ob;if(d100)c.star.d100=d100;if(s.d10)c.star.d10=1+Math.floor(Math.random()*10);}
function wStars(){const w=H.wiz,c=w.c,S=R().stars||[],s=starOf(c);
 let h='<h2>Созвездие</h2><p class="mut">'+E(R().starsRule||'')+' Правило из «Архивов Империи II».</p><div class="rowx" style="flex-wrap:wrap;gap:8px;margin:8px 0"><button class="btn" id="st-roll"'+(c.star&&c.star.rolled?' disabled':'')+'>🎲 Бросить d100</button><select id="st-sel" style="max-width:320px"><option value="">— выбрать вручную (без +25 ПО) —</option>'+S.map(x=>'<option value="'+x.id+'"'+(s&&s.id===x.id&&!c.star.rolled?' selected':'')+'>'+String(x.r[0]).padStart(2,'0')+'–'+(x.r[1]===100?'00':String(x.r[1]).padStart(2,'0'))+' · '+E(x.n)+'</option>').join('')+'</select>'+'</div>';
 if(s)h+=(c.star.rolled?'<p>Выпало <b>'+String(c.star.d100).padStart(2,'0')+'</b> — герой родился под этим знаком. <b style="color:#f0d79a">+25 ПО</b> за доверие к звёздам.</p>':'<p class="mut">Выбрано вручную — без бонусного опыта.</p>')+starCard(s,c,true)+starBdHtml(c,s,true,true);
 else h+='<p class="mut">Каждый рождён под каким-то знаком — брось кубик или выбери вручную.</p>';
 h+='<details style="margin-top:12px"><summary>Таблица созвездий</summary><table class="ht"><tr><th>d100</th><th>Созвездие</th><th>Эффект</th></tr>'+S.map(x=>'<tr><td>'+String(x.r[0]).padStart(2,'0')+'–'+(x.r[1]===100?'00':String(x.r[1]).padStart(2,'0'))+'</td><td>'+E(x.n)+'</td><td>'+E(starFx(x,null))+'</td></tr>').join('')+'</table></details>';return h;}
function bindStars(){const w=H.wiz,c=w.c;
 q('st-roll').onclick=()=>{const d=d100(),s=(R().stars||[]).find(x=>d>=x.r[0]&&d<=x.r[1]);starPick(c,s.id,true,d);w.bonus.star=25;renderWiz();};
 q('st-sel').onchange=e=>{if(!e.target.value)return;starPick(c,e.target.value,false);w.bonus.star=0;renderWiz();};
 if(q('st-clear'))q('st-clear').onclick=()=>{delete c.star;w.bonus.star=0;renderWiz();};
 starBdBind(c,()=>renderWiz(),true);}
function starApply(c){c.talents=c.talents||{};starTals(c).forEach(t=>{c.talents[t]=(c.talents[t]||0)+1;});}
function starSheetHtml(c,ed){const s=starOf(c),gm=isGM();let h='<h3><span>✶ Созвездие</span></h3>';
 h+=s?starCard(s,c,true)+starBdHtml(c,s,ed,false):'<p class="mut">Герой родился под неизвестными звёздами.</p>';
 if(gm)h+='<details style="margin-top:6px"><summary>🗝 Мастер: созвездие</summary><div class="rowx" style="gap:6px;margin-top:6px"><select id="st-gm">'+(R().stars||[]).map(x=>'<option value="'+x.id+'"'+(s&&s.id===x.id?' selected':'')+'>'+E(x.n)+'</option>').join('')+'</select><button class="btn s" id="st-gmset">Поставить</button></div><p class="mut">Меняет характеристики сразу; таланты созвездия добавь или убери вручную во вкладке «Навыки и таланты».</p></details>';
 return h;}
function starBind(c,root){starBdBind(c,()=>renderSheet(),false);if(!H.cal&&!H.calLd&&starOf(c)){H.calLd=1;CalStore.load().then(()=>{if(H.view==='sheet'&&H.tab==='me')renderSheet();}).catch(()=>{});}
 const b=root&&root.querySelector('#st-gmset');if(b)b.onclick=()=>{const v=root.querySelector('#st-gm').value;if(v){const keep=c.star&&c.star.id===v?c.star:null;if(keep)return;starPick(c,v,false);}else delete c.star;save();renderSheet();};}

/* ---------- Календарь кампании ---------- */
const CAL_SEQ=[['f','Хексенстаг','Новый год. Ночь ведьм: обе луны полны, мёртвые неспокойны. Морр, Старая вера.'],['m','Нахексен',32,'После ведьм','зима'],['m','Ярдрунг',33,'Поворот года','весна'],['f','Миттерфрюль','Весеннее равноденствие. Манн, Таал, Ульрик, Старая вера.'],['m','Пфлюгцайт',33,'Пора пахоты','весна'],['m','Зигмарцайт',33,'Пора Зигмара','весна'],['m','Зоммерцайт',33,'Летняя пора','лето'],['f','Зоннштилль','Летнее солнцестояние. Таал, Рия, Старая вера.'],['m','Форгехайм',33,'Перед тайной','лето'],['f','Гехаймнистаг','День тайны. Ночь тайн: обе луны полны и ближе всего — тёмная магия сильна. Морр, Старая вера.'],['m','Нахгехайм',32,'После тайны','лето'],['m','Эрнтецайт',33,'Пора жатвы','осень'],['f','Миттхербст','Осеннее равноденствие. Ульрик, Рия, Таал, Старая вера.'],['m','Браузайт',33,'Пора пивоварения','осень'],['m','Кальдецайт',33,'Пора холодов','осень'],['f','Мондштилле','Зимнее солнцестояние. Ульрик, Таал, Рия, Старая вера.'],['m','Ульрикцайт',33,'Пора Ульрика','зима'],['m','Форхексен',33,'Перед ведьмами','зима']];
const CAL_WD=['Веллентаг','Аубентаг','Марктаг','Бакертаг','Бецальтаг','Кёнигстаг','Ангестаг','Фестаг'];
const CAL_Y0=2399,CAL_COL=['#b8322a','#d9822b','#c9a227','#4f8a3c','#2f7f8f','#3b5fb0','#7a4fb0','#b04f8f','#6b6b6b'];
const CAL_IC={note:['📌','Заметка'],ev:['⚔','Событие'],bd:['🎂','День рождения'],fest:['🎉','Праздник'],due:['⏳','Срок'],trip:['🧭','Поход'],morr:['🌒','Полный Моррслиб'],sess:['🎲','Сессия']};
const CAL_GOD={'Нахексен 1':'Верена','Пфлюгцайт 33':'Грунгни','Зигмарцайт 18':'Зигмарсфест — Зигмар','Зоммерцайт 10':'День дураков','Форгехайм 33':'Грунгни','Эрнтецайт 1':'Начало Пирожной недели полуросликов (1–8)','Браузайт 33':'Грунгни','Форхексен 33':'Грунгни'};
const CAL_MON=(()=>{const L=[];let d=0;CAL_SEQ.forEach((s,i)=>{const n=s[0]==='f'?1:s[2];L.push({i,start:d,len:n,f:s[0]==='f',name:s[1],s});d+=n;});return L;})();
const CAL_MONTHS=CAL_MON.filter(x=>!x.f);
function calParse(doy){const s=CAL_MON.find(x=>doy>=x.start&&doy<x.start+x.len);return {seg:s,d:doy-s.start+1};}
function calDoy(mname,d){const s=CAL_MON.find(x=>x.name===mname);return s?s.start+(d||1)-1:0;}
function calNF(y,doy){let n=(y-CAL_Y0)*394;CAL_MON.forEach(s=>{if(s.f||s.start>=doy)return;n+=Math.min(s.len,doy-s.start);});return n;}
function calWd(y,doy){if(calParse(doy).seg.f)return -1;const w0=(H.cal&&H.cal.today&&H.cal.today.wd0)||0;return(((w0+calNF(y,doy))%8)+8)%8;}
function calLabel(y,doy,wd){const p=calParse(doy);const w=calWd(y,doy);return (p.seg.f?p.seg.name:p.d+' '+p.seg.name)+' '+y+' ИК'+(wd&&w>=0?', '+CAL_WD[w]:'');}
function calMoon(y,doy){const a=((y-CAL_Y0)*400+doy)%25;const k=(a+25)%25;return k===0?['🌕','Полный Маннслиб']:k===12||k===13?['🌑','Новый Маннслиб']:k<12?(k<6?['🌖','Убывающий Маннслиб']:['🌗','Убывающий Маннслиб']):(k<19?['🌒','Растущий Маннслиб']:['🌔','Растущий Маннслиб']);}
function calStarsAt(doy){const out=[];(R().stars||[]).forEach(s=>{const m=s.dates.match(/^(\S+)\s+(\d+)/);if(m&&calDoy(m[1],+m[2])===doy)out.push(s);});return out;}
function calStarOf(doy){let best=null,bd=-1;(R().stars||[]).forEach(s=>{const m=s.dates.match(/^(\S+)\s+(\d+)/);if(!m)return;const st=calDoy(m[1],+m[2]);const dist=(doy-st+400)%400;if(bd<0||dist<bd){bd=dist;best=s;}});return best;}
function calBuiltin(y,doy){const p=calParse(doy),o=[];if(p.seg.f)o.push(['✶',p.seg.name+' — '+p.seg.s[2]]);const g=CAL_GOD[p.seg.name+' '+p.d];if(!p.seg.f&&g)o.push(['★',g]);calStarsAt(doy).forEach(s=>o.push(['✶','Восходит созвездие «'+s.n+'»']));const mn=calMoon(y,doy);if(mn[0]==='🌕')o.push(['🌕',mn[1]]);return o;}
/* хранилище: облако (таблица rv_cal) или устройство */
const CalStore={
 local(){try{return JSON.parse(localStorage.getItem('rv_cal')||'{"ev":[],"today":null}');}catch(e){return {ev:[],today:null};}},
 lsave(o){try{localStorage.setItem('rv_cal',JSON.stringify(o));}catch(e){}},
 async load(){H.cal=H.cal||{};if(H.mode==='cloud'){const {data,error}=await H.sb.from('rv_cal').select('id,owner,kind,data,updated_at');if(!error){H.cal.cloud=true;H.cal.ev=data.filter(r=>r.kind==='ev').map(r=>Object.assign({},r.data,{id:r.id,_own:r.owner}));const TT=data.filter(r=>r.kind==='today').sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)));const t=TT[0];H.cal.today=t?Object.assign({},t.data,{id:t.id}):null;
    if(TT.length>1&&isGM()){TT.slice(1).forEach(r=>{H.sb.from('rv_cal').delete().eq('id',r.id).then(()=>{});});}
    if(!H.cal.rt){try{H.cal.rt=H.sb.channel('rvcal').on('postgres_changes',{event:'*',schema:'public',table:'rv_cal'},()=>{clearTimeout(H.cal.rtT);H.cal.rtT=setTimeout(async()=>{if(H.view==='cal'){await CalStore.load();renderCal();}},500);}).subscribe();}catch(e){}}return;}
   H.cal.cloud=false;H.cal.err=error.message||String(error);}
  const o=CalStore.local();H.cal.ev=o.ev||[];H.cal.today=o.today;},
 async add(e){if(H.cal.cloud){const {error}=await H.sb.from('rv_cal').insert({kind:'ev',data:e});if(error)throw error;}else{const o=CalStore.local();e.id='l'+Date.now().toString(36);e._own='me';o.ev.push(e);CalStore.lsave(o);}},
 async upd(id,e){if(H.cal.cloud){const d=Object.assign({},e);delete d.id;delete d._own;const {error}=await H.sb.from('rv_cal').update({data:d}).eq('id',id);if(error)throw error;}else{const o=CalStore.local();const i=o.ev.findIndex(x=>x.id===id);if(i>=0)o.ev[i]=Object.assign({},e,{id,_own:'me'});CalStore.lsave(o);}},
 async del(id){if(H.cal.cloud){const {error}=await H.sb.from('rv_cal').delete().eq('id',id);if(error)throw error;}else{const o=CalStore.local();o.ev=o.ev.filter(x=>x.id!==id);CalStore.lsave(o);}},
 async setToday(t){const d=Object.assign({},H.cal.today||{},t);delete d.id;if(H.cal.cloud){if(H.cal.today&&H.cal.today.id){const {error}=await H.sb.from('rv_cal').update({data:d}).eq('id',H.cal.today.id);if(error)throw error;}else{const {data:row,error}=await H.sb.from('rv_cal').insert({kind:'today',data:d}).select('id').single();if(error)throw error;H.cal.today=Object.assign({},d,{id:row.id});return;}}else{const o=CalStore.local();o.today=d;CalStore.lsave(o);}H.cal.today=Object.assign({},d,{id:H.cal.today&&H.cal.today.id});}};
function calMine(e){return !H.cal.cloud||e._own===H.me;}
function calCan(e){return calMine(e)||isGM();}
function calEvAt(y,doy){return (H.cal.ev||[]).filter(e=>e.doy===doy&&(e.y===y||(e.rep&&y>=e.y)));}
function calWho(){const c=(H.list||[]).find(x=>x._owner===H.me)||null;return isGM()?'Мастер':(c&&c.name)||'Игрок';}
function calToday(){const t=H.cal.today;return t&&t.y?{y:t.y,doy:t.doy||0}:{y:CAL_Y0,doy:calDoy('Нахексен',1)};}
async function showCal(){await show(true,'cal');if(!H.rulesOK)return;if(H.mode==='join'){renderJoin();return;}try{await CalStore.load();}catch(e){}const t=calToday();if(H.cy==null){H.cy=t.y;H.cm=CAL_MONTHS.findIndex(m=>m.start<=t.doy&&t.doy<m.start+m.len);if(H.cm<0)H.cm=CAL_MONTHS.findIndex(m=>m.start>t.doy);if(H.cm<0)H.cm=0;H.csel=t.doy;}renderCal();}
function calCss(){if(q('calcss'))return;const s=document.createElement('style');s.id='calcss';s.textContent=`
.calw{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}@media(max-width:900px){.calw{grid-template-columns:1fr}}
.calg{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}.calg .wh{font:600 .78em Kurale,serif;text-align:center;color:#7a5a2a;padding:2px 0}
.cd{min-height:74px;background:rgba(255,250,235,.55);border:1px solid rgba(120,85,40,.25);border-radius:6px;padding:3px 5px;cursor:pointer;position:relative;font-size:.85em;overflow:hidden}
.cd:hover{border-color:#a5782c}.cd.sel{outline:2px solid #a5782c}.cd.tod{background:rgba(214,172,90,.35);border-color:#a5782c}.cd.emp{background:none;border:none;cursor:default}
.cd .n{font-weight:700}.cd .bi{position:absolute;right:4px;top:2px;font-size:.9em}.cd .ev{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:3px;padding:0 3px;margin-top:2px;color:#fff;font-size:.82em}
.cd.past{opacity:.72}.cfest{display:flex;gap:8px;align-items:center;margin:8px 0;padding:8px 10px;border:1px dashed #a5782c;border-radius:8px;background:rgba(214,172,90,.18);cursor:pointer}.cfest.sel{outline:2px solid #a5782c}.cfest.tod{background:rgba(214,172,90,.45)}
.ccol{display:inline-block;width:22px;height:22px;border-radius:50%;border:2px solid transparent;cursor:pointer;vertical-align:middle}.ccol.on{border-color:#2a1d0e;box-shadow:0 0 0 2px #fff inset}
.cevl{border-left:4px solid;padding:4px 8px;margin:6px 0;background:rgba(255,250,235,.6);border-radius:4px}`;document.head.appendChild(s);}
function calCell(y,doy,t){const p=calParse(doy),ev=calEvAt(y,doy),bi=calBuiltin(y,doy),isT=t.y===y&&t.doy===doy,past=y<t.y||(y===t.y&&doy<t.doy);
 return '<div class="cd'+(isT?' tod':'')+(H.csel===doy?' sel':'')+(past?' past':'')+'" data-cd="'+doy+'" title="'+E(calLabel(y,doy,true))+'"><span class="n">'+p.d+'</span><span class="bi">'+bi.map(b=>b[0]).join('')+'</span>'+ev.slice(0,3).map(e=>'<span class="ev" style="background:'+(e.col||'#6b6b6b')+(e.ok===false?';opacity:.55;outline:1px dashed #fff':'')+'">'+(e.ok===false?'⏳':(CAL_IC[e.ic]||CAL_IC.note)[0])+' '+E(e.t)+'</span>').join('')+(ev.length>3?'<span class="mut" style="font-size:.8em">ещё '+(ev.length-3)+'</span>':'')+'</div>';}
function calFest(y,seg,t){const doy=seg.start,ev=calEvAt(y,doy),isT=t.y===y&&t.doy===doy;return '<div class="cfest'+(isT?' tod':'')+(H.csel===doy?' sel':'')+'" data-cd="'+doy+'"><b style="font-family:Kurale">✶ '+E(seg.name)+'</b><span class="mut">'+E(seg.s[2])+'</span><span class="sp" style="flex:1"></span>'+ev.map(e=>'<span class="ev" style="background:'+(e.col||'#6b6b6b')+';color:#fff;border-radius:3px;padding:0 4px'+(e.ok===false?';opacity:.55':'')+'">'+(e.ok===false?'⏳':(CAL_IC[e.ic]||CAL_IC.note)[0])+' '+E(e.t)+'</span>').join(' ')+'</div>';}
function calUpcoming(t,n){const out=[];for(let k=0;k<n;k++){let y=t.y,doy=t.doy+k;while(doy>=400){doy-=400;y++;}calBuiltin(y,doy).forEach(b=>{if(b[0]!=='🌕')out.push({k,y,doy,ic:b[0],t:b[1],col:'#a5782c'});});calEvAt(y,doy).forEach(e=>out.push({k,y,doy,ic:(CAL_IC[e.ic]||CAL_IC.note)[0],t:e.t+(e.ok===false?' (ждёт добра мастера)':''),col:e.col}));}return out;}
function renderCal(){H.view='cal';calCss();const t=calToday(),y=H.cy,m=CAL_MONTHS[H.cm],gm=isGM();
 let h='<div class="hbar"><h1>Календарь</h1><span class="sp"></span><span class="hst">'+(H.cal.cloud?'☁ Общий для группы':'💾 Только на этом устройстве')+'</span></div>';
 if(!H.cal.cloud&&H.mode==='cloud'&&gm)h+='<div class="note">Общий календарь ещё не подключён к базе: выполни в Supabase файл <b>tools/supabase_calendar.sql</b> (один раз). Пока отметки хранятся только на этом устройстве.</div>';
 const mn=calMoon(t.y,t.doy),st=calStarOf(t.doy);
 h+='<div class="parch" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center"><div><div class="mut">Сегодня в кампании</div><div style="font:700 1.35em Kurale,serif">'+E(calLabel(t.y,t.doy,true))+'</div><div class="mut">'+mn[0]+' '+mn[1]+(st?' · созвездие «'+E(st.n)+'»':'')+'</div></div><span style="flex:1"></span>'+
  (gm?'<div class="rowx" style="gap:6px;flex-wrap:wrap"><button class="btn g s" data-tadd="-1">← день</button><button class="btn s" data-tadd="1">день →</button><button class="btn s" data-tadd="8">неделя →</button><button class="btn g s" id="cal-go">К сегодняшнему</button></div>':'<button class="btn g s" id="cal-go">К сегодняшнему</button>')+'</div>';
 h+='<details class="parch" style="margin-top:12px"'+(H.calInfo?' open':'')+' id="cal-info"><summary><b style="font-family:Kurale;font-size:1.1em">📜 Как устроен имперский календарь</b> <span class="mut">— месяцы, праздники, недели, луны</span></summary>'+calInfoHtml()+'</details>';
 h+='<div class="calw"><div class="parch"><div class="rowx" style="gap:8px;align-items:center;margin-bottom:8px"><button class="btn g s" id="cal-pm">◀</button><div style="flex:1;text-align:center"><b style="font:700 1.25em Kurale,serif">'+E(m.name)+'</b> <span class="mut">('+E(m.s[3])+', '+E(m.s[4])+')</span><br><span class="mut">'+(H.cm+1)+'-й месяц · '+m.len+' дн. · </span><input id="cal-y" type="number" value="'+y+'" style="width:90px"> <span class="mut">ИК</span></div><button class="btn g s" id="cal-nm">▶</button></div>';
 const fb=CAL_MON.find(s=>s.f&&s.start+1===m.start);if(fb)h+=calFest(y,fb,t);
 h+='<div class="calg">'+CAL_WD.map(w=>'<div class="wh" title="'+w+'">'+w.slice(0,3)+'</div>').join('');const w0=calWd(y,m.start);for(let i=0;i<w0;i++)h+='<div class="cd emp"></div>';for(let d=0;d<m.len;d++)h+=calCell(y,m.start+d,t);h+='</div>';
 h+='<div class="rowx" style="flex-wrap:wrap;gap:4px;margin-top:10px">'+CAL_MONTHS.map((x,i)=>'<button class="btn '+(i===H.cm?'':'g ')+'s" data-cm="'+i+'">'+E(x.name)+'</button>').join('')+'</div></div>';
 h+='<div>'+calDayPanel(y,H.csel,t)+'<div class="parch" style="margin-top:12px"><h3><span>Ближайшие 40 дней</span></h3>'+(()=>{const U=calUpcoming(t,40);return U.length?U.map(u=>'<div class="cevl" style="border-color:'+(u.col||'#a5782c')+'"><b>'+(u.k?'через '+u.k+' дн.':'сегодня')+'</b> · '+E(calLabel(u.y,u.doy))+'<br>'+u.ic+' '+E(u.t)+'</div>').join(''):'<p class="mut">Пусто.</p>';})()+'</div></div></div>';
 q('hz').innerHTML=h;calBind();}
function calDayPanel(y,doy,t){if(doy==null)return '<div class="parch"><p class="mut">Выбери день.</p></div>';const ev=calEvAt(y,doy),bi=calBuiltin(y,doy),gm=isGM(),mn=calMoon(y,doy),st=calStarOf(doy),ed=H.cal.edit&&ev.find(e=>e.id===H.cal.edit);
 let h='<div class="parch"><div style="font:700 1.2em Kurale,serif;color:#8a2a1a">'+E(calLabel(y,doy,true))+'</div><div class="mut">'+mn[0]+' '+mn[1]+(st?' · под созвездием «'+E(st.n)+'»':'')+'</div>';
 bi.forEach(b=>{if(b[0]!=='🌕')h+='<div class="cevl" style="border-color:#a5782c">'+b[0]+' '+E(b[1])+'</div>';});
 ev.forEach(e=>{const ic=CAL_IC[e.ic]||CAL_IC.note;h+='<div class="cevl" style="border-color:'+(e.col||'#6b6b6b')+'"><b>'+ic[0]+' '+E(e.t)+'</b>'+(e.rep?' <span class="mut">↻ каждый год</span>':'')+(e.ok===false?' <span style="color:#b8322a">⏳ ждёт добра мастера</span>':e.hero&&e.ok?' <span style="color:#4f8a3c">✔ мастер одобрил</span>':'')+(e.sc==='me'?' <span class="mut">🔒 только я</span>':e.sc==='gm'?' <span class="mut">🗝 я и мастер</span>':'')+(e.d?'<div style="white-space:pre-line">'+E(e.d)+'</div>':'')+'<div class="mut">'+E(ic[1])+' · '+E(e.by||'')+(e.ok===false&&isGM()?' · <a href="#" data-cok="'+e.id+'"><b>✔ Дать добро</b></a>':'')+(calCan(e)?' · <a href="#" data-ced="'+e.id+'">править</a> · <a href="#" data-cdel="'+e.id+'">удалить</a>':'')+'</div></div>';});
 const f=ed||{t:'',d:'',ic:'note',col:H.cal.col||CAL_COL[0],sc:'all',rep:false};
 h+='<details'+(ed?' open':'')+' style="margin-top:8px"><summary><b>'+(ed?'✎ Править отметку':'＋ Отметить этот день')+'</b></summary><div class="grid" style="gap:6px;margin-top:6px"><input id="ce-t" placeholder="Что случилось / что будет" value="'+E(f.t)+'"><textarea id="ce-d" rows="2" placeholder="Подробности (необязательно)">'+E(f.d||'')+'</textarea>'+
  '<select id="ce-ic">'+Object.entries(CAL_IC).filter(([k])=>k!=='morr'||gm).map(([k,v])=>'<option value="'+k+'"'+(f.ic===k?' selected':'')+'>'+v[0]+' '+v[1]+'</option>').join('')+'</select>'+
  '<div>'+CAL_COL.map(c=>'<span class="ccol'+(f.col===c?' on':'')+'" data-ccol="'+c+'" style="background:'+c+'"></span>').join(' ')+'</div>'+
  '<select id="ce-sc"><option value="all"'+(f.sc==='all'?' selected':'')+'>Видят все</option><option value="me"'+(f.sc==='me'?' selected':'')+'>Только я</option>'+(gm?'':'<option value="gm"'+(f.sc==='gm'?' selected':'')+'>Я и мастер</option>')+'</select>'+
  '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ce-rep"'+(f.rep?' checked':'')+' style="width:auto"> Повторять каждый год</label><div class="rowx" style="gap:6px"><button class="btn s" id="ce-save">'+(ed?'Сохранить':'Отметить')+'</button>'+(ed?'<button class="btn g s" id="ce-cancel">Отмена</button>':'')+'</div></div></details>';
 if(gm)h+='<div class="rowx" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn g s" id="cal-settoday">🗝 Сделать сегодняшним днём</button></div>'+(doy===calDoy('Нахексен',1)?'<div class="rowx" style="gap:6px;margin-top:6px;align-items:center"><span class="mut">1 Нахексена '+CAL_Y0+' — это</span><select id="cal-wd0">'+CAL_WD.map((w,i)=>'<option value="'+i+'"'+(((H.cal.today&&H.cal.today.wd0)||0)===i?' selected':'')+'>'+w+'</option>').join('')+'</select></div>':'');
 return h+'</div>';}
function calBind(){const hz=q('hz'),t=calToday();
 if(q('cal-info'))q('cal-info').ontoggle=e=>{H.calInfo=e.target.open;};
 const go=(y,doy)=>{H.cy=y;const i=CAL_MONTHS.findIndex(m=>m.start<=doy&&doy<m.start+m.len);H.cm=i>=0?i:Math.max(0,CAL_MONTHS.findIndex(m=>m.start>doy));if(H.cm<0)H.cm=0;H.csel=doy;H.cal.edit=null;renderCal();};
 q('cal-pm').onclick=()=>{if(H.cm===0){H.cm=11;H.cy--;}else H.cm--;H.csel=null;renderCal();};
 q('cal-nm').onclick=()=>{if(H.cm===11){H.cm=0;H.cy++;}else H.cm++;H.csel=null;renderCal();};
 q('cal-y').onchange=e=>{const v=parseInt(e.target.value);if(v)H.cy=v;renderCal();};
 q('cal-go').onclick=()=>go(t.y,t.doy);
 hz.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{H.cm=+b.dataset.cm;H.csel=null;renderCal();});
 hz.querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{H.csel=+b.dataset.cd;H.cal.edit=null;renderCal();});
 hz.querySelectorAll('[data-tadd]').forEach(b=>b.onclick=async()=>{let y=t.y,doy=t.doy+ +b.dataset.tadd;while(doy>=400){doy-=400;y++;}while(doy<0){doy+=400;y--;}try{await CalStore.setToday({y,doy});go(y,doy);}catch(e){toast('Не удалось: '+(e.message||e));}});
 if(q('cal-settoday'))q('cal-settoday').onclick=async()=>{try{await CalStore.setToday({y:H.cy,doy:H.csel});toast('Новый день кампании: '+calLabel(H.cy,H.csel,true));renderCal();}catch(e){toast('Не удалось: '+(e.message||e));}};
 if(q('cal-wd0'))q('cal-wd0').onchange=async e=>{try{await CalStore.setToday({wd0:+e.target.value,y:t.y,doy:t.doy});renderCal();}catch(er){toast('Не удалось: '+(er.message||er));}};
 hz.querySelectorAll('[data-ccol]').forEach(b=>b.onclick=()=>{H.cal.col=b.dataset.ccol;hz.querySelectorAll('[data-ccol]').forEach(x=>x.classList.toggle('on',x===b));});
 hz.querySelectorAll('[data-ced]').forEach(b=>b.onclick=e=>{e.preventDefault();H.cal.edit=b.dataset.ced;const ev=H.cal.ev.find(x=>x.id===H.cal.edit);if(ev)H.cal.col=ev.col;renderCal();});
 hz.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(!confirm('Удалить отметку?'))return;try{await CalStore.del(b.dataset.cdel);await CalStore.load();renderCal();}catch(er){toast('Не удалось: '+(er.message||er));}});
 hz.querySelectorAll('[data-cok]').forEach(b=>b.onclick=async e=>{e.preventDefault();const ev=H.cal.ev.find(x=>x.id===b.dataset.cok);if(!ev)return;try{await CalStore.upd(ev.id,Object.assign({},ev,{ok:true}));await CalStore.load();renderCal();toast('Добро дано');}catch(er){toast('Не удалось: '+(er.message||er));}});
 if(q('ce-cancel'))q('ce-cancel').onclick=()=>{H.cal.edit=null;renderCal();};
 if(q('ce-save'))q('ce-save').onclick=async()=>{const tx=q('ce-t').value.trim();if(!tx){toast('Напиши, что отметить');return;}
  const old=H.cal.edit&&H.cal.ev.find(x=>x.id===H.cal.edit);const e={y:old?old.y:H.cy,doy:H.csel,t:tx,d:q('ce-d').value.trim(),ic:q('ce-ic').value,col:H.cal.col||(old&&old.col)||CAL_COL[0],sc:q('ce-sc').value,rep:q('ce-rep').checked,by:old?old.by:calWho()};if(old&&old.hero){e.hero=old.hero;e.ok=isGM()?old.ok:(old.doy!==e.doy?false:old.ok);}
  try{if(old)await CalStore.upd(old.id,e);else await CalStore.add(e);H.cal.edit=null;await CalStore.load();renderCal();}catch(er){toast('Не удалось сохранить: '+(er.message||er));}};}

function calInfoHtml(){const ss=n=>{const L=(R().stars||[]).filter(s=>s.dates.includes(n)).map(s=>s.n);return L.join(', ');};
 let h='<p style="margin-top:8px">Года считаются <b>от коронации Зигмара</b> — пишется «ИК», имперский календарь (сейчас идёт <b>'+calToday().y+' ИК</b>). В году <b>400 дней</b>: <b>12 месяцев</b> по 32–33 дня (всего 394 дня) и <b>6 праздничных дней вне месяцев</b> — у них нет числа и дня недели. Неделя длится <b>8 дней</b>. Год начинается в середине зимы, в ночь ведьм.</p>';
 h+='<h3><span>Месяцы и праздники по порядку</span></h3><table class="ht"><tr><th>№</th><th>Название</th><th>Оригинал</th><th>Значение</th><th class="n">Дней</th><th>Сезон</th><th>Созвездия</th></tr>';
 const DE={'Хексенстаг':'Hexenstag','Нахексен':'Nachexen','Ярдрунг':'Jahrdrung','Миттерфрюль':'Mitterfrühl','Пфлюгцайт':'Pflugzeit','Зигмарцайт':'Sigmarzeit','Зоммерцайт':'Sommerzeit','Зоннштилль':'Sonnstill','Форгехайм':'Vorgeheim','Гехаймнистаг':'Geheimnistag','Нахгехайм':'Nachgeheim','Эрнтецайт':'Erntezeit','Миттхербст':'Mittherbst','Браузайт':'Brauzeit','Кальдецайт':'Kaldezeit','Мондштилле':'Mondstille','Ульрикцайт':'Ulriczeit','Форхексен':'Vorhexen'};
 let n=0;CAL_SEQ.forEach(x=>{if(x[0]==='f')h+='<tr style="background:rgba(214,172,90,.22)"><td>✶</td><td><b>'+x[1]+'</b></td><td class="mut">'+DE[x[1]]+'</td><td colspan="4">'+E(x[2])+'</td></tr>';else{n++;h+='<tr><td>'+n+'</td><td><b>'+x[1]+'</b></td><td class="mut">'+DE[x[1]]+'</td><td>'+x[3]+'</td><td class="n">'+x[2]+'</td><td>'+x[4]+'</td><td class="mut">'+E(ss(x[1]))+'</td></tr>';}});
 h+='</table><p class="mut">Короткие месяцы (по 32 дня) — Нахексен и Нахгехайм. ✶ — праздник вне месяцев: стоит между месяцами, не имеет числа и дня недели.</p>';
 h+='<h3><span>Дни недели</span></h3><table class="ht"><tr><th>№</th><th>День</th><th>Оригинал</th><th>Значение</th></tr>'+[['Wellentag','рабочий день'],['Aubentag','день повинностей'],['Marktag','рыночный день'],['Backertag','день пекарей'],['Bezahltag','день податей'],['Königstag','королевский день'],['Angestag','начало недели'],['Festag','выходной, храмовый день — жрецы читают проповеди']].map((w,i)=>'<tr><td>'+(i+1)+'</td><td><b>'+CAL_WD[i]+'</b></td><td class="mut">'+w[0]+'</td><td>'+w[1]+'</td></tr>').join('')+'</table><p class="mut">Почему дни так названы, в Империи почти забыли. Праздники вне месяцев не входят в неделю, поэтому каждый год дни недели сдвигаются на 2.</p>';
 h+='<h3><span>Праздники богов</span></h3><ul style="margin:4px 0 0 18px">'+Object.entries(CAL_GOD).map(([k,v])=>'<li><b>'+k.replace(/^(\S+) (\d+)$/,'$2 $1')+'</b> — '+E(v)+'</li>').join('')+'<li><b>Хексенстаг и Гехаймнистаг</b> — Морр, Старая вера</li><li><b>Солнцестояния и равноденствия</b> — Таал, Рия, Ульрик, Старая вера</li></ul>';
 h+='<h3><span>Луны</span></h3><p><b>Маннслиб</b> («любимица Манна») — обычная серебристая луна: от полнолуния до полнолуния <b>25 дней</b>, 16 лунных месяцев в году. Полна в Хексенстаг и Гехаймнистаг. <b>Моррслиб</b> («любимица Морра», Луна Хаоса) — зелёная и непредсказуемая: то ближе, то дальше. Обе луны полны в ночь ведьм и в ночь тайн; полный Моррслиб в другое время — дурной знак, его отмечает мастер (🌒).</p>';
 h+='<h3><span>Значки в календаре</span></h3><p>✶ праздник вне месяцев или восход созвездия · ★ праздник бога · 🌕 полный Маннслиб · подсвеченная клетка — сегодняшний день кампании · бледные клетки — прошедшие дни. Свои отметки: '+Object.values(CAL_IC).map(v=>v[0]+' '+v[1].toLowerCase()).join(', ')+'.</p>';
 return h;}

/* день рождения в пределах созвездия */
function starRange(s){const m=s.dates.match(/^(\S+)\s+(\d+)\s*[–-]\s*(?:(\S+)\s+)?(\d+)$/);if(!m)return [];const a=calDoy(m[1],+m[2]),b=calDoy(m[3]||m[1],+m[4]);const L=[];for(let d=a;;d=(d+1)%400){L.push(d);if(d===b||L.length>60)break;}return L;}
function calDayName(doy){const p=calParse(doy);return p.seg.f?p.seg.name+' (праздник)':p.d+' '+p.seg.name;}
function bdEv(c){return H.cal&&(H.cal.ev||[]).find(e=>e.hero===c.id&&e.ic==='bd');}
function starBdHtml(c,s,ed,wiz){const L=starRange(s),bd=c.star&&c.star.bd;let h='<div class="rowx" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><b>🎂 День рождения:</b>';
 if(ed)h+='<select id="st-bd"><option value="">— выбрать в пределах знака —</option>'+L.map(d=>'<option value="'+d+'"'+(bd===d?' selected':'')+'>'+E(calDayName(d))+'</option>').join('')+'</select>';else h+='<span>'+(bd!=null?E(calDayName(bd)):'<span class="mut">не выбран</span>')+'</span>';
 if(bd!=null){if(wiz)h+='<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="st-tocal" style="width:auto"'+(c.star.toCal!==false?' checked':'')+'> внести в календарь кампании (мастер должен дать добро)</label>';
  else{const e=bdEv(c);h+=e?(e.ok===false?'<span style="color:#b8322a">📅 в календаре — ⏳ ждёт добра мастера</span>':'<span style="color:#4f8a3c">📅 в календаре — ✔ мастер одобрил</span>')+(e.doy!==bd&&ed?' <button class="btn g s" id="st-bdcal">Перенести дату в календаре</button>':''):(ed&&c.id?'<button class="btn s" id="st-bdcal">📅 Внести в календарь</button>':'');}}
 return h+'</div><p class="mut" style="margin:4px 0 0">Можно выбрать только день, когда созвездие «'+E(s.n)+'» на небе ('+E(s.dates)+'). В календаре отметка появится с пометкой «ждёт добра мастера», пока мастер её не одобрит.</p>';}
function starBdBind(c,rer,wiz){const sel=q('st-bd');if(sel)sel.onchange=()=>{c.star.bd=sel.value===''?null:+sel.value;if(!wiz)save();rer();};
 const tc=q('st-tocal');if(tc)tc.onchange=()=>{c.star.toCal=tc.checked;};
 const b=q('st-bdcal');if(b)b.onclick=async()=>{try{await calAddBd(c);toast('День рождения отправлен в календарь — ждёт добра мастера');rer();}catch(e){toast('Не удалось: '+(e.message||e));}};}
async function calAddBd(c){if(!c||!c.star||c.star.bd==null||!c.id)return;await CalStore.load();const old=bdEv(c);
 const e={y:-9999,doy:c.star.bd,t:'День рождения — '+(c.name||'герой'),d:'Созвездие «'+((starOf(c)||{}).n||'')+'»',ic:'bd',col:'#b04f8f',sc:'all',rep:true,by:calWho(),hero:c.id,ok:isGM()};
 if(old){if(old.doy===e.doy)return;await CalStore.upd(old.id,Object.assign({},old,{doy:e.doy,t:e.t,d:e.d,ok:isGM()}));}else await CalStore.add(e);await CalStore.load();}

const UNITN={b:'медных пенни',s:'серебряных шиллингов',g:'золотых крон'};
/* доход от талантов при заработке и «Извлечении прибыли» */
function talIncome(c){const o=[],lv=+(c.level||1);const rich=talLvl(c,'Богач');if(rich)o.push([rich,'g','Богач ×'+rich]);
 const cr=talLvl(c,'Преступник');if(cr){let sum=0;for(let i=0;i<cr;i++)sum+=lv<=1?roll(2,10):lv===2?roll(1,10):lv===3?roll(2,10):1;o.push([sum,lv<=1?'b':lv>=4?'g':'s','Преступник ×'+cr+' (ступень '+lv+')']);}
 return o;}

/* ---------- Хроника Империи ---------- */
const CHS={ev:['⚔','События'],emp:['👑','Императоры'],ter:['🗺','Земли'],tech:['⚙','Технологии']};
async function showChron(){await show(true,'chron');if(!H.rulesOK)return;if(H.mode==='join'){renderJoin();return;}try{await CalStore.load();}catch(e){}
 if(isGM())await gmSecretTry();await chPubLoad();renderChron();if(isGM())chPublish();}
/* Хроника: игрокам — события до начала кампании из правил + то, что мастер уже открыл (таблица rv_pub).
   Мастеру — полная хроника из его части данных. */
const CHP={rows:{},ok:false,err:''};
const chKey=it=>'chron/item/'+it.y+'/'+String(it.t).slice(0,60);
async function chPubLoad(){CHP.rows={};CHP.err='';if(H.mode!=='cloud'||!H.sb)return;const {data,error}=await H.sb.from('rv_pub').select('k,data').like('k','chron/%');
 if(error){CHP.err=error.message||String(error);return;}(data||[]).forEach(r=>CHP.rows[r.k]=r.data);CHP.ok=true;}
function chFull(){try{if(isGM()&&typeof gmSecretOK==='function'&&gmSecretOK()&&D.CHRON)return D.CHRON;}catch(e){}return null;}
function chData(){const F=chFull();if(F&&!H.chPl)return F;const P=R().chron||{items:[],emps:[],ter:[]};
 const items=P.items.slice(),keys=new Set(items.map(chKey));const emps=P.emps.map(x=>Object.assign({},x));const ter=P.ter.map(x=>Object.assign({},x));
 const src=F?chPlayerPreview(F):CHP.rows;
 Object.keys(src).forEach(k=>{const v=src[k];if(k.startsWith('chron/item/')&&!keys.has(k)){items.push(v);keys.add(k);}
  else if(k.startsWith('chron/emp/')){const i=emps.findIndex(e=>e.id===v.id);if(i>=0)emps[i]=v;else emps.push(v);}
  else if(k.startsWith('chron/ter/')){const p=ter.find(x=>x.n===v.n);if(p)p.lost=v.lost;}});
 emps.sort((a,b)=>a.y0-b.y0);return {items,emps,ter};}
function chPlayerPreview(F){const T=calToday(),o={};chToPublish(F,T).forEach(([k,v])=>o[k]=v);return o;}
function chToPublish(F,T){const out=[];
 (F.items||[]).forEach(it=>{if(!it.gm&&chronSeen(it,T))out.push([chKey(it),it]);});
 (F.emps||[]).forEach(e=>{if(e.y0<=T.y){const o={id:e.id,n:e.n,y0:e.y0,y1:e.y1<=T.y?e.y1:9999,r:e.y1<=T.y?e.r:e.r.split('–')[0]+'–…',house:e.house,court:e.court,pub:e.pub};if(e.y1<=T.y)o.end=e.end;out.push(['chron/emp/'+e.id,o]);}});
 (F.ter||[]).forEach(p=>{if(p.lost&&p.lost.y<=T.y)out.push(['chron/ter/'+p.n,{n:p.n,lost:p.lost}]);});
 return out;}
async function chPublish(){const F=chFull();if(!F||H.mode!=='cloud'||!H.sb)return;const T=calToday();const want=chToPublish(F,T),wk=new Set(want.map(x=>x[0]));
 const up=want.filter(([k,v])=>JSON.stringify(CHP.rows[k])!==JSON.stringify(v)).map(([k,v])=>({k,data:v}));
 const del=Object.keys(CHP.rows).filter(k=>!wk.has(k));
 try{if(up.length){const r=await H.sb.from('rv_pub').upsert(up);if(r.error)throw r.error;}
  if(del.length){const r=await H.sb.from('rv_pub').delete().in('k',del);if(r.error)throw r.error;}
  up.forEach(x=>CHP.rows[x.k]=x.data);del.forEach(k=>delete CHP.rows[k]);CHP.err='';}
 catch(e){CHP.err=e.message||String(e);const el=q('ch-pub');if(el)el.innerHTML='⚠ Игрокам новые события не открываются: выполни в Supabase файл tools/supabase_pub.sql';}}
function chronNow(){const t=calToday();return t;}
function chronSeen(it,T){if(it.gm)return false;return it.y<T.y||(it.y===T.y&&(it.doy==null||it.doy<=T.doy));}
function renderChron(){H.view='chron';const R0=chData();const hz=q('hz');if(!R0){hz.innerHTML='<div class="parch">Хроника ещё не загружена.</div>';return;}
 const gm=isGM()&&!H.chPl,T=chronNow(),tab=H.chtab||'all';
 const vis=it=>gm||chronSeen(it,T),fut=it=>!chronSeen(it,T)&&!it.gm?'fut':it.gm?'sec':'';
 const tag=it=>(gm&&it.gm?'<span class="ctag sec">🔒 тайна мастера</span>':'')+(gm&&!it.gm&&!chronSeen(it,T)?'<span class="ctag fut">⏳ ещё не случилось</span>':'')+(gm&&it.st==='h'?'<span class="ctag h">наша кампания</span>':'')+(gm&&it.st==='d'?'<span class="ctag d">⚠ даты спорны</span>':'');
 const row=it=>'<div class="crow '+(gm?fut(it):'')+'"><div class="cy">'+E(it.yl)+'</div><div class="cic" title="'+CHS[it.sec][1]+'">'+CHS[it.sec][0]+'</div><div class="cb"><b>'+E(it.t)+'</b>'+tag(it)+(it.d?'<div>'+E(it.d)+'</div>':'')+'</div></div>';
 const timeline=L=>{L=L.filter(vis).sort((a,b)=>a.y-b.y);if(!L.length)return '<p class="mut">Пока ничего.</p>';let h='',era=null;
  L.forEach(it=>{const e=it.y<2399?'До начала кампании':Math.floor(it.y/10)*10+'-е годы';if(e!==era){era=e;h+='<h3 class="cera"><span>'+e+'</span></h3>';}h+=row(it);});return h;};
 let h='<div class="hbar"><h1>Хроника Империи</h1><span class="sp"></span>'+(isGM()?'<button class="btn g s" id="ch-pl">'+(H.chPl?'🗝 Как мастер':'👁 Как видят игроки')+'</button>':'')+'</div>';
 h+='<p class="hst" style="color:#e2c27c">Сегодня в кампании: <b>'+E(calLabel(T.y,T.doy))+'</b>'+(gm?' · ты видишь всю историю, будущее помечено ⏳':' · хроника пополняется по мере того, как идёт время')+'</p>'+(isGM()?'<p class="hst" id="ch-pub">'+(!chFull()?'🔒 Сейчас видна только открытая часть. <a href="#" id="ch-unl">Открыть полную хронику</a> (пароль мастера).':CHP.err?'⚠ Игрокам новые события не открываются: выполни в Supabase файл tools/supabase_pub.sql':'Наступившие события открываются игрокам сами, когда ты заходишь в Хронику.')+'</p>':'');
 h+='<div class="htabs">'+[['all','📜 Всё'],['ev','⚔ События'],['emp','👑 Императоры'],['ter','🗺 Земли'],['tech','⚙ Технологии']].map(([k,n])=>'<span class="htab'+(tab===k?' on':'')+'" data-cht="'+k+'">'+n+'</span>').join('')+'</div>';
 const I=R0.items||[];
 if(tab==='emp'){const E0=(R0.emps||[]).filter(x=>gm||x.y0<=T.y),cur=(R0.emps||[]).find(x=>x.y0<=T.y&&T.y<x.y1)||(R0.emps||[]).filter(x=>x.y0<=T.y).pop();
  h+='<div class="cemps">'+E0.map((x,i)=>{const f=x.y0>T.y,now=cur&&cur.id===x.id;return (i?'<div class="carr">→</div>':'')+'<div class="parch cemp'+(now?' now':'')+(f?' fut':'')+'"><div class="cen">'+E(x.n)+'</div><div class="mut">'+E(gm||x.y1<=T.y?x.r:x.r.split('–')[0]+'–…')+'</div><div class="cem">'+E(x.house)+' · двор: '+E(x.court)+'</div>'+(now?'<div class="ntag">правит сейчас</div>':'')+(f?'<div class="ctag fut">⏳ будущее</div>':'')+
   '<p>'+E(x.pub)+'</p>'+(gm?'<details><summary>🗝 Как мыслит</summary><p>'+E(x.mind)+'</p><p class="mut"><b>Итог:</b> '+E(x.end)+'</p></details>'+(x.st!=='c'?'<div class="ctag d">⚠ даты спорны</div>':''):(x.y1<=T.y?'<p class="mut">'+E(x.end)+'</p>':''))+'</div>';}).join('')+'</div>';
  h+='<h2 style="color:#e2c27c;margin-top:24px">Выборы, смерти, перевороты</h2>'+timeline(I.filter(x=>x.sec==='emp'));}
 else if(tab==='ter'){
  h+='<div class="cters">'+(R0.ter||[]).map(p=>{const indep=p.lost&&p.lost.y<=T.y;return '<div class="parch cter'+(indep?' lost':'')+'"><b>'+E(p.n)+'</b><div class="mut">'+E(p.cap)+'</div><div>'+E(p.d)+'</div>'+(indep?'<div class="ctag sec">'+E(p.lost.t)+'</div>':(gm&&p.lost?'<div class="ctag fut">⏳ '+E(p.lost.t)+'</div>':''))+'</div>';}).join('')+'</div>';
  h+='<h2 style="color:#e2c27c;margin-top:24px">Как менялась карта</h2>'+timeline(I.filter(x=>x.sec==='ter'));}
 else h+=timeline(tab==='all'?I:I.filter(x=>x.sec===tab));
 h+='<p class="mut" style="margin-top:18px;font-size:12.5px;color:#b9a27a">Источники: книги WFRP и Warhammer (пересказ по Лексиканум и Warhammer Wiki). Спорные даты и события нашей кампании видит только мастер.</p>';
 hz.innerHTML=h;
 hz.querySelectorAll('[data-cht]').forEach(t=>t.onclick=()=>{H.chtab=t.dataset.cht;renderChron();});
 if(q('ch-pl'))q('ch-pl').onclick=()=>{H.chPl=!H.chPl;renderChron();};
 if(q('ch-unl'))q('ch-unl').onclick=e=>{e.preventDefault();gmSecretForm('Хроника',async()=>{await chPubLoad();renderChron();chPublish();});};
 if(typeof navMark==='function')navMark();}

/* ---------- Магазин для игроков: только просмотр ---------- */
async function showShop(){await show(true,'shop');if(!H.rulesOK)return;renderShop();}
function renderShop(){H.view='shop';const r=R(),S=shopList(),T=[...new Set(S.map(x=>x.t))],Q=r.quals||{};
 const qtip=qtipHtml;
 const grp=(ty)=>{const L=Object.entries(Q).filter(([k,v])=>v[0]===ty).sort((a,b)=>a[0].localeCompare(b[0],'ru'));return L.length?'<h3><span>'+E(ty)+'</span></h3><table class="ht">'+L.map(([k,v])=>'<tr><td style="width:190px"><b>'+E(k)+'</b></td><td>'+E(v[1])+'</td></tr>').join('')+'</table>':'';};
 const types=[...new Set(Object.values(Q).map(v=>v[0]))];
 q('hz').innerHTML='<div class="hbar"><h1>Магазин</h1></div><div class="parch">'
 +'<p class="mut">Цены из книги правил и дополнений — базовые; что есть в продаже и почём на самом деле, решает ведущий. Наведи на свойство — увидишь, что оно даёт.</p>'
 +'<div class="rowx" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><button class="btn s on" data-shv="g">Товары, оружие, доспехи</button><button class="btn g s" data-shv="q">Свойства оружия и брони</button><button class="btn g s" data-shv="c">Монеты и доступность</button></div>'
 +'<div id="shv-g"><input id="gshop-q" placeholder="Найти товар…" style="width:100%;margin:6px 0">'+T.map(t=>{const G=S.filter(x=>x.t===t);return '<details class="gdet gshop"><summary>'+E(t)+' <span class="mut">· '+G.length+'</span></summary><table class="ht"><tr><th>Товар</th><th>Цена</th><th>Вес</th><th>Доступность</th></tr>'+G.map(x=>{const w=x.x||{},d=w.d||'';return '<tr><td><b>'+E(x.n)+'</b>'+(x.kind==='w'?'<div class="mut" style="font-size:12px">'+E(w.reach||'')+' · урон '+E(w.dmg||'')+'</div><details style="font-size:12px"><summary class="mut" style="cursor:pointer">тип: '+E(w.group||'—')+'</summary>'+E(wgrpRule(w))+'</details>':x.kind==='a'?'<div class="mut" style="font-size:12px">'+E(w.loc||'')+' · КБ '+E(w.ap||'')+'</div>':'')+(x.q&&x.q!=='—'?'<div style="font-size:12px">'+qtip(x.q)+'</div>':'')+(d?'<details style="font-size:12px"><summary class="mut" style="cursor:pointer">описание</summary>'+E(d)+'</details>':'')+(x.src&&x.src!=='Книга правил'?'<div class="mut" style="font-size:11px">'+E(x.src)+'</div>':'')+'</td><td class="n">'+shopMoney(x.p)+'</td><td class="n">'+E(x.w||'0')+'</td><td>'+E(x.a||'—')+'</td></tr>';}).join('')+'</table></details>';}).join('')+'</div>'
 +'<div id="shv-q" style="display:none">'+types.map(grp).join('')+'</div>'
 +'<div id="shv-c" style="display:none"><h3><span>Монеты</span></h3><p>1 золотая крона (зк) = 20 серебряных шиллингов (ш) = 240 медных пенни (п); 1 шиллинг = 12 пенни.</p><div class="rowx" style="gap:6px;flex-wrap:wrap;align-items:center"><input id="gcv-g" type="number" min="0" placeholder="зк" style="width:80px"> зк <input id="gcv-s" type="number" min="0" placeholder="ш" style="width:80px"> ш <input id="gcv-d" type="number" min="0" placeholder="п" style="width:80px"> п</div><p id="gcv-o" class="chv"></p>'
 +'<h3><span>Найдётся ли товар (книга правил)</span></h3><table class="ht"><tr><th>Доступность</th><th>Деревня</th><th>Город</th><th>Большой город</th></tr>'+AV.map((a,i)=>'<tr><td>'+a+'</td>'+['v','t','c'].map(k=>{const [ch,st]=AVT[k][i];return '<td>'+(ch>=100?'всегда':ch?ch+' %':'нет')+(st&&st!=='0'?' · запас '+st:'')+'</td>';}).join('')+'</tr>').join('')+'</table><p class="mut">Продать вещь торговцу можно обычно за половину цены — сперва надо найти покупателя тем же броском. Торговля: победа — цена −10 %, 6+ УУ или «Коммерсант» — −20 %.</p></div>'
 +'</div>';
 const Z=q('hz');Z.querySelectorAll('[data-shv]').forEach(b=>b.onclick=()=>{Z.querySelectorAll('[data-shv]').forEach(x=>{x.classList.toggle('on',x===b);x.classList.toggle('g',x!==b);});['g','q','c'].forEach(k=>{const e=q('shv-'+k);if(e)e.style.display=k===b.dataset.shv?'':'none';});});
 const i=q('gshop-q');i.oninput=()=>{const v=i.value.trim().toLowerCase();Z.querySelectorAll('.gshop').forEach(d=>{let k=0;d.querySelectorAll('tr').forEach((tr,j)=>{if(!j)return;const ok=!v||tr.cells[0].textContent.toLowerCase().includes(v);tr.style.display=ok?'':'none';if(ok)k++;});d.style.display=k?'':'none';if(v)d.open=!!k;});};
 const cv=()=>{const P=(+q('gcv-g').value||0)*240+(+q('gcv-s').value||0)*12+(+q('gcv-d').value||0);q('gcv-o').textContent=P?('= '+shopMoney(P)+' · всего '+P+' п = '+(P/12).toFixed(P%12?2:0).replace('.',',')+' ш = '+(P/240).toFixed(P%240?2:0).replace('.',',')+' зк'):'';};['gcv-g','gcv-s','gcv-d'].forEach(id=>q(id).oninput=cv);}
