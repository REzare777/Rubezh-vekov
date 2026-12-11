/* ===================== СКВЕРНА, НЕДУГИ, ПСИХИКА · МЕЖДУ ПРИКЛЮЧЕНИЯМИ · ПОМОЩЬ ВЕДУЩЕГО ===================== */
/* быстрая проверка без окна броска: навык (или характеристика) + модификатор */
function qroll(c,name,mod){let T;if(typeof name==='number')T=chVal(c,name);else{const s=skillVal(c,name);T=s.v!=null?s.v:chVal(c,s.ci>=0?s.ci:7);}
 T=Math.max(0,T+(mod||0));const d=d100();let ok=d<=T;if(d<=5)ok=true;if(d>=96)ok=false;let sl=tens(T)-tens(d===100?100:d);if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;
 const dbl=d%11===0||d===100,r={d,T,ok,sl,dbl,what:(typeof name==='number'?R().chars[name][1]:name)+(mod?' ('+(mod>0?'+':'')+mod+')':'')};
 (c.rolls=c.rolls||[]).unshift({t:Date.now(),w:r.what,d,T,sl,ok,o:(ok?'успех':'провал')+' '+(sl>0?'+':'')+sl});c.rolls=c.rolls.slice(0,40);return r;}
const qrTxt=r=>'<b>'+String(r.d===100?'00':r.d).padStart(2,'0')+'</b> против '+r.T+' — '+(r.ok?'успех':'провал')+', УУ '+(r.sl>0?'+':'')+r.sl+(r.dbl?(r.ok?' ✦':' ✖'):'');
function rollExpr(s){s=String(s||'').replace(/\s/g,'');const m=s.match(/^(\d*)d(\d+)([+-]\d+)?/i);if(!m)return parseInt(s)||0;return roll(+(m[1]||1),+m[2])+(+(m[3]||0));}
function dcPost(c,title,text,color){const u=dcURL();if(!u)return;fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:((c&&c.name)||'Рубеж веков').slice(0,80),embeds:[{title,description:String(text).slice(0,1900),color:color||0x6b4a2a,footer:{text:'Рубеж веков · WFRP 4e'}}]})}).catch(()=>{});}
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText;};
function tblFind(T,v){return T.find(t=>v>=t[0]&&v<=t[1]);}
function nearDiff(v){const D=R().difficulty.map(d=>d[1]);return D.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a,D[0]);}
/* пароль мастера для любого раздела */
function gmGate(title,after){q('hz').innerHTML='<div class="hbar"><h1>'+E(title)+'</h1></div><div class="parch" style="max-width:460px"><h2>Только для мастера</h2><p class="mut">Открывается паролем мастера.</p><label>Пароль</label><input type="password" id="gg-pw" autocomplete="current-password"><p id="gg-err" class="mut" style="color:var(--rub)"></p><div class="rowx" style="justify-content:flex-end"><button class="btn" id="gg-ok">Открыть</button></div></div>';
 const go=async()=>{const v=q('gg-pw').value;if(!v)return;q('gg-err').textContent='Проверяю…';let ok=false;try{ok=await unlock(v,true);}catch(e){}if(H.sb){try{if(await joinCloud(v))ok=ok||H.role==='gm';}catch(e){}}
  if(ok&&isGM())after();else q('gg-err').textContent='Неверный пароль';};
 q('gg-ok').onclick=go;q('gg-pw').onkeydown=e=>{if(e.key==='Enter')go();};q('gg-pw').focus();}

/* ---------- свойства оружия и брони ---------- */
function qualFind(part){const Q=R().quals||{};const b=lc(String(part).replace(/\(.*?\)/g,'').replace(/[;—].*$/,'').trim());if(!b)return null;
 const k=Object.keys(Q).find(n=>lc(n)===b)||Object.keys(Q).find(n=>b.startsWith(lc(n).slice(0,Math.max(5,lc(n).length-2))));return k?[k,Q[k]]:null;}
function qualsOf(str){const out=[];String(str||'').split(/[,;]/).forEach(p=>{p=p.replace(/^.*—\s*/,'');const f=qualFind(p);if(f&&!out.some(o=>o[0]===f[0]))out.push(f);});return out;}
function gearQualHtml(c){const seen={};[...(c.weapons||[]),...(c.armour||[])].forEach(w=>qualsOf(w.q).forEach(f=>{(seen[f[0]]=seen[f[0]]||{f,who:[]}).who.push(w.name||'?');}));
 const L=Object.values(seen);let h='<h3><span>Свойства твоего снаряжения</span></h3>';
 h+=L.length?'<div class="qlist">'+L.map(o=>'<div class="qi"><b>'+E(o.f[0])+'</b> <span class="mut">· '+E(o.f[1][0])+' · '+E(o.who.join(', '))+'</span><div>'+E(o.f[1][1])+'</div></div>').join('')+'</div>':'<p class="mut">У оружия и брони нет особых свойств.</p>';
 h+='<details class="gdet"><summary>Повреждение, починка, перегруз, дистанции</summary>'+(R().gearRules||[]).map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+'</details>';return h;}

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
 h+='<h3><span>🧬 Мутации</span></h3><p class="mut" style="font-size:13px">Тело: '+mb+' из '+B(chVal(c,3))+' · Разум: '+mm+' из '+B(chVal(c,8))+'. Больше — герой уходит к Хаосу (стр. 183). Изменения характеристик вписывает ведущий.</p>';
 if(mb>B(chVal(c,3))||mm>B(chVal(c,8)))h+='<div class="note warnn"><b>Предел мутаций превышен.</b> Герой — во власти Хаоса и переходит к ведущему.</div>';
 h+=M.length?'<div class="mutl">'+M.map((m,i)=>'<div class="muti '+m.t+'"><span>'+(m.t==='b'?'🦴':'🧠')+'</span><div><b>'+E(m.n)+'</b>'+(m.v?' <span class="mut">('+m.v+')</span>':'')+'<div>'+E(m.e)+'</div></div>'+(ed?'<button class="rm" data-mrm="'+i+'">✕</button>':'')+'</div>').join('')+'</div>':'<p class="mut">Мутаций нет. Слава Сигмару.</p>';
 if(res.mut)h+='<div class="note warnn">'+res.mut+'</div>';
 if(isGM())h+='<div class="rowx" style="gap:6px;margin-top:6px"><button class="btn g s" data-mut="b">🎲 Мутация тела</button><button class="btn g s" data-mut="m">🎲 Мутация разума</button><span class="mut" style="font-size:12px;align-self:center">(ведущий)</span></div>';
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
 h+='<label style="margin-top:8px">Заметки о психике</label><textarea data-f="psych"'+(ed?'':' readonly')+'>'+E(c.psych||'')+'</textarea>';
 return h+'</div></div>';}
function mutRoll(c,t){const r=R(),v=d100(),x=tblFind(t==='b'?r.mutBody:r.mutMind,v);(c.muts=c.muts||[]).push({t,n:x[2],e:x[3],v});return {v,x};}
function cqBind(c,Z){const r=R(),done=()=>{svc(c);renderSheet();},setR=(k,v)=>{H.cqres=H.cqres||{};H.cqres[k]=v;};
 Z.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>{c.corr=Math.max(0,(c.corr||0)+(+b.dataset.cr));done();});
 if(q('cq-deal'))q('cq-deal').onclick=()=>{if(!confirm('Сделка с тьмой: +1 Скверна, и можно перебросить любую проверку. Согласен?'))return;c.corr=(c.corr||0)+1;setR('corr','🕯 Сделка заключена: +1 Скверна. Перебрось проверку.');dcPost(c,'Сделка с тьмой','+1 Скверна, переброс проверки',0x3b1a4e);done();};
 Z.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{H.cqlvl=+b.dataset.cl;renderSheet();});
 Z.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{const L=r.corrExpo[H.cqlvl||0],x=qroll(c,b.dataset.ct,0);const g=L[2].find(t=>(x.ok?x.sl:-99)>=t[0]||t[0]===-99);let n=x.ok?g[1]:L[2][L[2].length-1][1];c.corr=(c.corr||0)+n;
  const t=L[1]+' воздействие · '+b.dataset.ct+': '+qrTxt(x)+' → '+(n?'<b>+'+n+' Скверна</b>':'<b>устоял</b>');setR('corr',t);dcPost(c,'Оскверняющее воздействие',strip(t),0x5b1a6e);done();});
 const manifest=()=>{const x=qroll(c,'Стойкость',0);let t='Проверка проявления: '+qrTxt(x);
  if(x.ok)t+=' — тело и душа держатся. Следующий пункт Скверны — снова проверка.';
  else{c.corr=Math.max(0,(c.corr||0)-B(chVal(c,8)));const race=c.race||'human',sp=(r.mutSplit||{})[race]??50,v=d100(),tt=v<=sp?'b':'m';const m=mutRoll(c,tt);
   t+=' — <b>мутация!</b> Скверна −'+B(chVal(c,8))+'. d100 '+v+' → '+(tt==='b'?'тело':'разум')+'; '+m.v+': <b>'+E(m.x[2])+'</b> — '+E(m.x[3]);}
  setR('mut',t);dcPost(c,'Проявление Скверны',strip(t),0x5b1a6e);done();};
 if(q('cq-man'))q('cq-man').onclick=manifest;
 Z.querySelectorAll('[data-mut]').forEach(b=>b.onclick=()=>{const m=mutRoll(c,b.dataset.mut);const t=(b.dataset.mut==='b'?'Мутация тела':'Мутация разума')+' '+m.v+': <b>'+E(m.x[2])+'</b> — '+E(m.x[3]);setR('mut',t);dcPost(c,'Мутация',strip(t),0x5b1a6e);done();});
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
 Z.querySelectorAll('[data-fear]').forEach(b=>b.onclick=()=>{const lv=parseInt(prompt('Уровень '+(b.dataset.fear==='fear'?'страха':'ужаса')+' существа?','1'))||1,y=qroll(c,'Хладнокровие',0);let t;
  if(b.dataset.fear==='terror')t='Ужас ('+lv+'): '+qrTxt(y)+(y.ok?' — <b>не поддался</b>; дальше существо внушает Страх ('+lv+').':' — <b>'+Math.max(1,lv-y.sl)+' Паники</b>; дальше — Страх ('+lv+').');
  else{H.fearAcc=Math.max(0,(H.fearAcc||0)+y.sl);t='Страх ('+lv+'): '+qrTxt(y)+' — накоплено '+H.fearAcc+' из '+lv+(H.fearAcc>=lv?' — <b>страх преодолён</b>.':'. Пока −1 УУ против источника; подойти — Хладнокровие (+0).');if(H.fearAcc>=lv)H.fearAcc=0;}
  setR('psy',t);dcPost(c,'Психика',strip(t),0x2f5fa8);done();});}

/* ---------- вкладка «Между приключениями» ---------- */
function heroCareer(c){const r=R();const k=r.careers.find(x=>String(x.id)===String(c.careerId))||(c.path&&c.path.length?r.careers.find(x=>String(x.id)===String(c.path[c.path.length-1].id)):null);if(!k)return null;
 const L=k.levels[Math.max(0,(c.level||1)-1)]||k.levels[0];const st=String(L.status||'b1');return {k,L,cls:k.cls,tier:st[0],stand:+st.slice(1)||0,work:k.levels[0].skills||[]};}
function baHtml(c,ed){const r=R(),hc=heroCareer(c),b=c.btw=c.btw||{n:0,log:[],tok:[]},res=H.bares||{};
 let h='<div class="grid cqg"><div>';
 h+='<h3><span>🎲 Событие перерыва</span></h3><div class="rowx" style="gap:6px;flex-wrap:wrap"><button class="btn" id="ba-ev">🎲 Бросить событие (стр. 193)</button><button class="btn g s" id="ba-new" title="Начать новый перерыв: затеи с нуля">↻ Новый перерыв</button></div>';
 if(b.ev)h+='<div class="note"><b>'+b.ev.v+' — '+E(b.ev.n)+(/[!?.]$/.test(b.ev.n)?'':'.')+'</b> '+E(b.ev.d)+'</div>';
 h+='<h3><span>Затеи</span></h3><p>Использовано: <b class="chv">'+(b.n||0)+'</b> из 3 <span class="mut">(одна в неделю, не больше трёх за перерыв)</span>'+(ed?' <button class="plus" data-ban="-1">−</button><button class="plus" data-ban="1">+</button>':'')+'</p>';
 if(hc&&hc.stand&&+((c.level||1))>=3)h+='<div class="note warnn">Ступень '+c.level+': одна затея обязательно — «Извлечение прибыли», иначе спуск на ступень ниже (стр. 195).</div>';
 if(c.race==='elf')h+='<div class="note">Эльф: при отдыхе от трёх недель одна затея — связи с сородичами (стр. 195–196).</div>';
 const mine=e=>!e[2]||(hc&&e[2].split(/,\s*/).some(x=>lc(x)===lc(hc.cls)));
 const card=e=>{const cl=!!e[2],my=mine(e);let rb='';
  if(e[4]){const s=e[4][0];if(s==='__work')rb='<select data-bws="'+e[0]+'" style="width:auto">'+(hc?hc.work:[]).map(x=>'<option>'+E(x)+'</option>').join('')+'</select>';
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
  h+='<div class="rowx" style="gap:6px;flex-wrap:wrap"><select id="ba-ws" style="width:auto">'+hc.work.map(x=>'<option>'+E(x)+'</option>').join('')+'</select><button class="btn s" id="ba-inc">🎲 Заработать (+20)</button></div><p class="mut" style="font-size:12px">Рабочий навык в книге выделен курсивом у 1-й ступени — выбери его.</p>';}
 else h+='<p class="mut">У героя нет карьеры — заработок не посчитать.</p>';
 if(res.inc)h+='<div class="note">'+res.inc+'</div>';
 h+='<p class="mut" style="font-size:13px">'+E(r.incomeRule)+'</p>';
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
  setR('inc',t);log('заработок: '+sum+' '+inc[1]);dcPost(c,'Заработок',strip(t).replace('В кошелёк',''),0xa67c00);done();};
 if(q('ba-take'))q('ba-take').onclick=e=>{const s=+e.target.dataset.sum,u=e.target.dataset.u;c.money=c.money||{g:0,s:0,b:0};c.money[u]=(+c.money[u]||0)+s;setR('inc',(H.bares.inc||'').replace(/<button.*$/,'')+' ✓ в кошельке');done();};
 const num=id=>+(q(id)||{}).value||0;
 ['ba-bs','ba-bp','ba-st'].forEach(id=>{if(q(id))q(id).onchange=()=>{b.bank=b.bank||{};b.bank.sum=num('ba-bs');b.bank.pct=Math.min(10,Math.max(0,num('ba-bp')));b.stash=num('ba-st');svc(c);};});
 if(q('ba-bpct'))q('ba-bpct').onclick=()=>{b.bank=b.bank||{};b.bank.sum=num('ba-bs');b.bank.pct=roll(1,10);b.stash=num('ba-st');done();};
 if(q('ba-bout'))q('ba-bout').onclick=()=>{const bk=b.bank||{},v=d100();let t;if(!bk.sum){toast('Вклада нет');return;}
  if(v<=(bk.pct||0)){t='d100 '+v+' ≤ '+bk.pct+'% — <b>банк лопнул</b>, вклад '+bk.sum+' ш. пропал.';}else{const got=Math.round(bk.sum*(1+(bk.pct||0)/100)*100)/100;t='d100 '+v+' — сняли <b>'+got+' шиллингов</b> (вклад + '+bk.pct+'%).';}
  b.bank={sum:0,pct:0};setR('bank',t);log(strip(t));done();};
 if(q('ba-sout'))q('ba-sout').onclick=()=>{const s=num('ba-st'),v=d100();if(!s){toast('Заначки нет');return;}const t='d100 '+v+(v<=10?' — <b>кто-то нашёл заначку</b>, '+s+' ш. пропало.':' — заначка цела: <b>'+s+' шиллингов</b>.');b.stash=0;setR('bank',t);log(strip(t));done();};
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
 add('dice','🎲','Кубы и быстрые броски','<div class="rowx" style="gap:6px;flex-wrap:wrap"><input id="gd-x" value="1d100" style="width:120px"><button class="btn s" id="gd-go">Бросить</button><span id="gd-r" class="chv"></span></div><div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+['1d100','1d10','2d10','3d10','1d10+5'].map(x=>'<button class="btn g s" data-gdq="'+x+'">'+x+'</button>').join('')+'</div><div style="margin-top:8px">'+rollBtn('hit','Зона попадания')+'</div><div style="margin-top:6px"><input id="gd-t" type="number" class="num" placeholder="Порог" style="width:90px"> <button class="btn s" id="gd-tt">🎲 Проверка</button> <span id="gd-tr"></span></div>','кубы бросок');
 add('diff','⚖','Сложность и уровни успеха','<table class="ht gmt">'+r.difficulty.map(d=>'<tr><td>'+d[0]+'</td><td class="n">'+(d[1]>0?'+':'')+d[1]+'</td></tr>').join('')+'</table><table class="ht gmt" style="margin-top:8px">'+r.outcomes.map(o=>'<tr><td class="n">'+(o[0]<=-999?'−6 и ниже':(o[0]>0?'+':'')+o[0]+(o[0]>=6?' и выше':''))+'</td><td>'+o[1]+'</td></tr>').join('')+'</table><p class="mut">01–05 — всегда успех, 96–00 — всегда провал. Дубль: успех — удачный, провал — неудачный. Выше 100 — +1 УУ за каждые 10 (стр. 151).</p>','сложность ур успех');
 add('cmods','⚔','Боевые модификаторы','<table class="ht gmt">'+r.combatMods.map(m=>'<tr><td class="n">'+(m[0]>0?'+':'')+m[0]+'</td><td>'+E(m[1])+'</td></tr>').join('')+'</table>','бой модификатор');
 add('inj','🩸','Травмы и несчастья','<div class="rowx" style="gap:6px;flex-wrap:wrap">'+['Голова','Руки','Торс','Ноги'].map(z=>rollBtn('inj'+z,'Травма: '+z)).join('')+'</div><div style="margin-top:6px">'+rollBtn('fum','Таблица несчастий')+'</div>'+Object.keys(r.injuries).map(z=>'<details class="gdet"><summary>Травмы: '+z+'</summary><table class="ht gmt">'+r.injuries[z].map(t=>'<tr><td class="n">'+t[0]+'–'+t[1]+'</td><td><b>'+E(t[2])+'</b></td><td class="n">'+t[3]+'</td><td>'+E(t[4])+'</td></tr>').join('')+'</table></details>').join('')+'<details class="gdet"><summary>Несчастья</summary><table class="ht gmt">'+r.fumbles.map(t=>'<tr><td class="n">'+t[0]+'–'+t[1]+'</td><td>'+E(t[2])+'</td></tr>').join('')+'</table></details>','травма крит несчастье промах');
 add('cond','💫','Состояния',CONDS.map(d=>'<p><b>'+d.ic+' '+E(d.n)+'.</b> '+E([d.eor,d.noact,d.rm].filter(Boolean).join(' '))+'</p>').join(''),'состояние');
 add('qual','🗡','Свойства оружия и брони','<table class="ht gmt">'+Object.entries(r.quals||{}).map(([n,v])=>'<tr><td><b>'+E(n)+'</b><div class="mut" style="font-size:11px">'+E(v[0])+'</div></td><td>'+E(v[1])+'</td></tr>').join('')+'</table>'+(r.gearRules||[]).map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join(''),'оружие броня достоинство изъян перегруз');
 add('corr','🜏','Скверна и мутации',r.corrExpo.map(x=>'<p><b>'+x[1]+' воздействие:</b> '+E(x[3].join('; '))+'. <span class="mut">'+x[2].map(t=>(t[0]===-99?'провал':'УУ '+t[0]+'+')+' → '+t[1]).join(', ')+'</span></p>').join('')+r.corrRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+'<div class="rowx" style="gap:6px;flex-wrap:wrap">'+rollBtn('mutBody','Мутация тела')+rollBtn('mutMind','Мутация разума')+'</div><details class="gdet"><summary>Физические мутации</summary>'+tblHtml(r.mutBody)+'</details><details class="gdet"><summary>Ментальные мутации</summary>'+tblHtml(r.mutMind)+'</details>','скверна мутация хаос');
 add('dis','🤒','Болезни',r.diseases.map(d=>'<p><b>'+E(d[0])+'.</b> '+E(d[6])+' <i>Заражение:</i> '+E(d[1])+' <i>Инкубация</i> '+E(d[2])+', <i>длится</i> '+E(d[3])+'. <i>Симптомы:</i> '+E(d[4])+(d[5]?'. '+E(d[5]):'')+'</p>').join('')+'<details class="gdet"><summary>Симптомы</summary>'+r.symptoms.map(s=>'<p><b>'+E(s[0])+'.</b> '+E(s[1])+' <i>Лечение:</i> '+E(s[2])+'</p>').join('')+'</details>','болезнь симптом');
 add('psy','🌀','Психика','<p>'+E(r.psychRule)+'</p>'+r.psych.map(p=>'<p><b>'+E(p[0])+'.</b> '+E(p[1])+'</p>').join(''),'психика страх ужас ярость');
 add('magic','✨','Магия: отдача и ветра','<div class="rowx" style="gap:6px;flex-wrap:wrap">'+rollBtn('miscMinor','Слабая отдача')+rollBtn('miscMajor','Сильная отдача')+rollBtn('winds','Ветра магии')+'</div><details class="gdet"><summary>Слабая отдача (стр. 234)</summary>'+tblHtml(r.miscMinor)+'</details><details class="gdet"><summary>Сильная отдача (стр. 235)</summary>'+tblHtml(r.miscMajor)+'</details><p class="mut">Неспокойные ветра (стр. 238): d10 по каждому Ветру — 1: −30, 2–3: −10, 4–7: 0, 8–9: +10, 10: +30.</p>','магия отдача ветер');
 add('wrath','🙏','Молитвы и божественный гнев','<p>Провал с дублем или единицы ≤ греховности — гнев. +10 к броску за каждую греховность; после — −1 греховность (стр. 218–219).</p><div><input id="gw-s" type="number" class="num" value="0" style="width:70px"> греховность '+rollBtn('wrath','Гнев')+'</div><details class="gdet"><summary>Таблица гнева</summary>'+tblHtml(r.wrath)+'</details>','молитва гнев греховность');
 add('gods','⛪','Боги и церкви',(r.gods||[]).map(g=>'<details class="gdet"><summary>'+E(g.n)+' <span class="mut">· '+E(g.fol||'')+'</span></summary>'+(g.law?'<p><b>Заповеди:</b><br>'+E(g.law).replace(/\n/g,'<br>')+'</p>':'')+'<p style="font-size:14px">'+E(g.d||'').replace(/\n\n/g,'<br>')+'</p></details>').join(''),'бог церковь заповедь покаяние');
 add('btw','🏕','Между приключениями','<div>'+rollBtn('btwEvents','Событие')+'</div>'+r.btwRules.map(g=>'<p><b>'+E(g[0])+'.</b> '+E(g[1])+'</p>').join('')+r.btwEnd.map(e=>'<p><b>'+E(e[1])+'</b>'+(e[2]?' <span class="mut">('+E(e[2])+')</span>':'')+'. '+E(e[3])+'</p>').join('')+'<details class="gdet"><summary>Таблица событий</summary>'+tblHtml(r.btwEvents)+'</details>','затея событие перерыв заработок');
 add('travel','🛤','Путешествия','<p><b>Дороги</b> (стр. 261): тракты между городами сносные, окраины — грязь после каждого дождя; за проезд берут пошлину. Каретные дома («Круглый год» — крупнейший) ходят по главным дорогам; пешие могут не дойти до трактира к ночи.</p><p><b>Реки:</b> спокойнее, но нужно найти лодку туда, куда надо; пассажирские баржи — только между городами, на попутной грузовой может не хватить мест. Отработать проезд можно навыками.</p><p><b>Цены</b> (стр. 262): таблица стоимости — ориентир; быстрый транспорт вдвое дороже, медленный вдвое дешевле; дворяне платят от ×10. Еда и ночлег — отдельно (стр. 302).</p><p><b>Перегруз и походная усталость</b> — см. «Свойства оружия и брони».</p>','путешествие дорога река');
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
function bindGMH(){const Z=q('hz'),r=R();
 const gq=q('gh-q');gq.oninput=()=>{H.gq=gq.value;H.gsec='';renderGMH();const n=q('gh-q');n.focus();n.setSelectionRange(n.value.length,n.value.length);};
 Z.querySelectorAll('[data-gs]').forEach(a=>a.onclick=e=>{e.preventDefault();H.gsec=a.dataset.gs;H.gq='';renderGMH();Z.scrollTop=0;});
 Z.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{let f=gmfLoad();const id=b.dataset.gf;f=f.includes(id)?f.filter(x=>x!==id):f.concat([id]);gmfSave(f);renderGMH();});
 q('gh-nn').onclick=()=>{const L=gmnLoad(),n={id:'g'+Date.now().toString(36),t:'',tag:'',x:''};L.unshift(n);gmnSave(L);H.gsec='n:'+n.id;renderGMH();setTimeout(()=>q('gn-t')&&q('gn-t').focus(),30);};
 if(q('gn-x')){const id=H.gsec.slice(2),sv=()=>{const L=gmnLoad(),n=L.find(x=>x.id===id);if(!n)return;n.t=q('gn-t').value;n.tag=q('gn-tag').value;n.x=q('gn-x').value;gmnSave(L);};['gn-t','gn-tag','gn-x'].forEach(k=>q(k).oninput=sv);q('gn-t').onchange=()=>{sv();renderGMH();};
  q('gn-del').onclick=()=>{if(!confirm('Удалить заметку насовсем?'))return;gmnSave(gmnLoad().filter(x=>x.id!==id));gmfSave(gmfLoad().filter(x=>x!==id));H.gsec='';renderGMH();};}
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
 if(q('gd-go')){const go=x=>{const t=String(x).trim();q('gd-r').textContent=t+' = '+rollExpr(t);};q('gd-go').onclick=()=>go(q('gd-x').value);Z.querySelectorAll('[data-gdq]').forEach(b=>b.onclick=()=>{q('gd-x').value=b.dataset.gdq;go(b.dataset.gdq);});
  q('gd-tt').onclick=()=>{const T=+q('gd-t').value||0,d=d100();let ok=d<=T;if(d<=5)ok=true;if(d>=96)ok=false;let sl=tens(T)-tens(d);if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;const dbl=d%11===0||d===100;q('gd-tr').innerHTML=d+' — '+(ok?'успех':'провал')+', УУ '+(sl>0?'+':'')+sl+(dbl?(ok?' ✦ удачный':' ✖ неудачный'):'')+' · '+outcomeLabel(sl);};}}
