/* ===================== СОСТОЯНИЯ (книга правил, стр. 167–169) ===================== */
const CONDS=[
 {k:'bleed',n:'Истекает кровью',ic:'🩸',st:1,eor:'В конце раунда −1 рана за каждое (РВ и КБ не защищают). При 0 ран — без сознания, и каждое кровотечение даёт 10% умереть в конце раунда; дубль на этом броске снимает одно.',rm:'Проверка лечения снимает 1+УУ; лечащие заклинания и молитвы — по одному за каждую восстановленную рану. Сняв все — устаёт.',fat:1},
 {k:'poison',n:'Отравлен',ic:'☠',st:1,all:-10,eor:'В конце раунда −1 рана за каждое (РВ и КБ не защищают). Без сознания — через [РВ] раундов проверка стойкости, провал — смерть.',rm:'В конце раунда проверка стойкости (или лечения) снимает 1+УУ. Сняв все — устаёт.',test:{sk:'Стойкость'},fat:1},
 {k:'fire',n:'Охвачен огнём',ic:'🔥',st:1,eor:'В конце раунда 1d10 урона, +1 за каждое сверх первого, минус РВ и КБ самой слабой зоны (не меньше 1).',rm:'Проверка атлетики снимает 1+УУ; сложность — по обстановке.',test:{sk:'Атлетика'}},
 {k:'stun',n:'Ошеломлён',ic:'💫',st:1,all:-10,noact:'не может предпринимать действие, ходит вполовину скорости; защищаться может',eor:'Противник, атакующий его в ближнем бою, сначала получает +1 преимущество.',rm:'В конце раунда проверка стойкости снимает 1+УУ. Сняв все — устаёт (если ещё не устал).',test:{sk:'Стойкость'},fat:2},
 {k:'fatig',n:'Устал',ic:'😩',st:1,all:-10,rm:'Отдых, заклинание или молитва; если причина — перегруз, достаточно её убрать.'},
 {k:'broken',n:'В панике',ic:'😱',st:1,all:-10,allx:'кроме бегства и укрытия',noact:'тратит ход на бегство и попытку спрятаться',rm:'Вне ближнего боя — проверка хладнокровия снимает 1+УУ; целый раунд в укрытии без врагов в поле зрения — снимается одно. Сняв все — устаёт.',test:{sk:'Хладнокровие'},fat:1},
 {k:'prone',n:'Сбит с ног',ic:'⤵',st:0,move:-20,eor:'Атакующие его в ближнем бою получают +20.',rm:'Встать — его перемещение (при 0 ран может только ползти).'},
 {k:'ent',n:'Обездвижен',ic:'⛓',st:1,move:-10,noact:'не может перемещаться',rm:'Действие: встречная проверка силы против причины — победа снимает 1+УУ.',test:{ch:2}},
 {k:'blind',n:'Ослеплён',ic:'🙈',st:1,sight:-10,eor:'Атакующие его получают +10. В конце каждого второго раунда одно снимается само.'},
 {k:'deaf',n:'Оглушён',ic:'🔇',st:1,hear:-10,eor:'Атакующие его получают +10. В конце каждого второго раунда одно снимается само.'},
 {k:'surpr',n:'Застигнут врасплох',ic:'❗',st:0,noact:'не действует, не перемещается и не защищается',eor:'Первый атакующий его в ближнем бою получает +20. Снимается в конце раунда или после первой атаки по нему.'},
 {k:'uncon',n:'Без сознания',ic:'💤',st:0,noact:'полностью беспомощен',eor:'Атакующий может применить «Я не подведу!» без траты упорства — или, по решению мастера, просто убить.',rm:'Зависит от причины (см. «Ранения», стр. 172). Придя в себя — сбит с ног и устал.'}];
const CMAP=Object.fromEntries(CONDS.map(x=>[x.k,x]));
const condN=(o,k)=>((o&&o.cond)||{})[k]||0;
const curW=c=>c.wounds==null?maxWounds(c):c.wounds;
function condSet(o,k,n,quiet){const d=CMAP[k];o.cond=o.cond||{};const was=condN(o,k);n=Math.max(0,d.st?n:Math.min(1,n));
 if(n>was&&(o.advantage||0)>0){o.advantage=0;if(!quiet)toast('Получив состояние, персонаж теряет всё преимущество');}
 if(n)o.cond[k]=n;else delete o.cond[k];
 if(was>0&&n===0){let note='';
  if(d.fat===1){o.cond.fatig=condN(o,'fatig')+1;note='теперь устал';}
  if(d.fat===2&&!condN(o,'fatig')){o.cond.fatig=1;note='теперь устал';}
  if(k==='uncon'){o.cond.prone=1;o.cond.fatig=condN(o,'fatig')+1;note='приходит в себя сбитым с ног и усталым';}
  if(note&&!quiet)toast(d.n+' — снято, '+note);}}
function condTip(d){return d.n+'\n'+[d.all?('Ко всем проверкам '+d.all+(d.st?' за каждое':'')+(d.allx?' ('+d.allx+')':'')):'',d.move?('К проверкам с движением '+d.move+(d.st?' за каждое':'')):'',d.sight?'К проверкам зрения −10 за каждое':'',d.hear?'К проверкам слуха −10 за каждое':'',d.noact?('Не может: '+d.noact):'',d.eor||'',d.rm?('Как снять: '+d.rm):''].filter(Boolean).join('\n');}
function condWorst(o){let best=null;CONDS.forEach(d=>{const n=condN(o,d.k);if(n&&d.all){const v=d.all*n;if(!best||v<best.v)best={v,n:d.n+(d.st?' ('+n+')':'')+(d.allx?', '+d.allx:'')};}});return best;}
function minAP(c){const A=apByLoc(c);return Math.min(...['Голова','Левая рука','Правая рука','Торс','Левая нога','Правая нога'].map(z=>A[z]||0));}
/* эффекты конца раунда: o — герой или противник; X={TB,AP,maxW,rnd} */
function endRound(o,X){const m=[];if(o.fx&&o.fx.some(f=>f.stance)){o.fx.forEach(f=>{if(f.stance)f.left=(f.left||1)-1;});const gone=o.fx.filter(f=>f.stance&&f.left<=0);if(gone.length){o.fx=o.fx.filter(f=>!(f.stance&&f.left<=0));m.push('🌀 '+gone.map(f=>f.n).join(', ')+' — закончилась');}else o.fx.filter(f=>f.stance).forEach(f=>m.push('🌀 '+f.n+': осталось '+f.left+' раунд.'));}let w=o.wounds==null?X.maxW:o.wounds;
 const b=condN(o,'bleed'),p=condN(o,'poison'),f=condN(o,'fire');
 if(f){const r=roll(1,10),dmg=Math.max(1,r+f-1-X.TB-X.AP);w=Math.max(0,w-dmg);m.push('🔥 Огонь: 1d10 = '+r+(f>1?' +'+(f-1):'')+' − РВ '+X.TB+' − КБ '+X.AP+' → −'+dmg+' ран');}
 if(p){if(w>0){w=Math.max(0,w-p);m.push('☠ Яд: −'+p+' ран');}else m.push('☠ Яд при 0 ран: раны не восстанавливаются, пока яд не снят'+(condN(o,'uncon')?'; через [РВ] раундов — проверка стойкости, провал — смерть':''));}
 if(b){const sv=(o.talents&&typeof talLvl==='function')?talLvl(o,'Суровый'):0,bl=Math.max(0,b-sv);if(w>0){w=Math.max(0,w-bl);m.push('🩸 Кровотечение: −'+bl+' ран'+(sv?' (Суровый −'+Math.min(sv,b)+')':''));}
  else{const r=d100(),dbl=r%11===0||r===100;if(r<=b*10)m.push('🩸 Кровотечение при 0 ран: d100 = '+r+' ≤ '+b*10+' — персонаж умирает.');
   else{m.push('🩸 Кровотечение при 0 ран: d100 = '+r+' > '+b*10+' — жив'+(dbl?'; дубль — одно кровотечение снято':''));if(dbl)condSet(o,'bleed',b-1,true);}}}
 o.wounds=w;
 if(w===0&&(b||p||f)&&!condN(o,'uncon')){condSet(o,'uncon',1,true);condSet(o,'prone',1,true);m.push('💤 Здоровье упало до 0 — без сознания и сбит с ног.');}
 if(condN(o,'surpr')){condSet(o,'surpr',0,true);m.push('❗ «Застигнут врасплох» снято.');}
 if(X.rnd%2===0)['blind','deaf'].forEach(k=>{if(condN(o,k)){condSet(o,k,condN(o,k)-1,true);m.push(CMAP[k].ic+' '+CMAP[k].n+': одно снято (каждый второй раунд).');}});
 ['poison','stun'].forEach(k=>{if(condN(o,k))m.push(CMAP[k].ic+' '+CMAP[k].n+': можно пройти проверку стойкости, чтобы снять 1+УУ.');});
 if(condN(o,'broken'))m.push('😱 В панике: вне ближнего боя — проверка хладнокровия.');
 if(condN(o,'fire'))m.push('🔥 Охвачен огнём: проверка атлетики, чтобы сбить пламя.');
 return m;}
function heroX(c,rnd){return {TB:B(chVal(c,3)),AP:minAP(c),maxW:maxWounds(c),rnd};}
H.st=H.st||new Map();
function heroSave(c){if(!canEdit(c))return;if(c===H.cur)return save();vitTouch(c);clearTimeout(H.st.get(c.id));H.st.set(c.id,setTimeout(()=>Store().save(c).catch(e=>{if(e.conflict){heroReplace(e.fresh);toast('«'+(c.name||'Герой')+'» только что изменили на другом устройстве — взял свежую версию, повтори изменение');}else toast('Не сохранилось: '+(e.message||e));}),500));}
function msgDlg(title,lines){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 box.innerHTML='<div class="parch rolld"><button class="rm" id="mg-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:24px">'+E(title)+'</h2>'+(Array.isArray(lines)?'<ul class="eorl">'+lines.map(l=>'<li>'+E(l)+'</li>').join('')+'</ul>':lines)+'<div class="rowx" style="justify-content:center;margin-top:12px"><button class="btn" id="mg-ok">Понятно</button></div></div>';
 const cl=()=>box.remove();q('mg-x').onclick=q('mg-ok').onclick=cl;box.onclick=e=>{if(e.target===box)cl();};}

/* блок состояний на листе героя */
function condChips(o,ed,pre){const act=CONDS.filter(d=>condN(o,d.k));
 return act.length?act.map(d=>{const n=condN(o,d.k);return '<span class="cchip" title="'+E(condTip(d))+'"><span class="cic">'+d.ic+'</span> '+E(d.n)+(d.st?' <b>('+n+')</b>':'')+(ed?' <button class="plus" data-cd="'+pre+d.k+':-1" title="Снять одно">−</button>'+(d.st?'<button class="plus" data-cd="'+pre+d.k+':1" title="Добавить">+</button>':''):'')+'</span>';}).join(''):'<span class="mut">нет</span>';}
function condSelect(id,pre){return '<select class="cadd" '+(id?'id="'+id+'"':'')+' data-ca2="'+pre+'"><option value="">+ состояние…</option>'+CONDS.map(d=>'<option value="'+d.k+'">'+d.ic+' '+E(d.n)+'</option>').join('')+'</select>';}
function condPanel(c,ed){const act=CONDS.filter(d=>condN(c,d.k));
 let h='<div class="condbox"><h3><span>Состояния</span></h3><div class="condrow">';
 h+=act.length?act.map(d=>{const n=condN(c,d.k);return '<span class="cchip" title="'+E(condTip(d))+'"><span class="cic">'+d.ic+'</span> '+E(d.n)+(d.st?' <b>('+n+')</b>':'')+(ed?'<span class="edonly"> <button class="plus" data-cd="'+d.k+':-1" title="Снять одно">−</button>'+(d.st?'<button class="plus" data-cd="'+d.k+':1" title="Добавить">+</button>':'')+(d.test?'<button class="plus" data-ct="'+d.k+'" title="Проверка, чтобы снять">🎲</button>':'')+((c.resolve||0)>0?'<button class="plus" data-cr="'+d.k+'" title="Потратить 1 решимость и снять одно">✦</button>':'')+'</span>':'')+'</span>';}).join(''):'<span class="mut">Нет — герой в порядке. Наведи на состояние, чтобы увидеть правила.</span>';
 h+='</div>';
 if(ed)h+='<div class="rowx edonly" style="margin-top:8px;flex-wrap:wrap">'+condSelect('s-cadd','')+'<button class="btn g s" id="s-eor" title="Кровотечение, яд, огонь и прочее — то, что срабатывает в конце раунда">⏳ Конец раунда</button>'+(c.rnd?'<span class="mut">раунд '+c.rnd+' <button class="plus" id="s-rnd0" title="Новый бой: сбросить счёт раундов">↺</button></span>':'')+'</div>';
 const pen=condWorst(c);if(pen)h+='<div class="mut" style="margin-top:6px">Ко всем проверкам <b>'+pen.v+'</b> — '+E(pen.n)+'. Подставляется в бросок само; разные состояния не складываются, действует худшее.</div>';
 const na=act.filter(d=>d.noact);if(na.length)h+='<div class="note warnn" style="margin-top:6px">'+na.map(d=>'<b>'+E(d.n)+':</b> '+E(d.noact)).join('<br>')+'</div>';
 return h+'</div>';}
function bindCond(c,root,after){
 root.querySelectorAll('.condbox [data-cd]').forEach(e=>e.onclick=()=>{const [k,d]=e.dataset.cd.split(':');condSet(c,k,condN(c,k)+(+d));heroSave(c);after();});
 root.querySelectorAll('[data-cr]').forEach(e=>e.onclick=()=>{const k=e.dataset.cr;if(!confirm('Потратить 1 решимость, чтобы снять «'+CMAP[k].n+'»?'+(k==='prone'?' Герой вскочит на ноги и восстановит 1 рану.':'')))return;c.resolve=(c.resolve||0)-1;condSet(c,k,condN(c,k)-1);if(k==='prone')c.wounds=Math.min(maxWounds(c),curW(c)+1);heroSave(c);after();});
 root.querySelectorAll('[data-ct]').forEach(e=>e.onclick=()=>{const k=e.dataset.ct,t=CMAP[k].test;openRoll(c,t.sk?{kind:'skill',sel:t.sk,action:'Снять: '+CMAP[k].n,condRm:k}:{kind:'char',sel:t.ch,action:'Снять: '+CMAP[k].n,condRm:k});});
 root.querySelectorAll('[data-cref]').forEach(e=>e.onclick=()=>{const k=e.dataset.cref;condSet(c,k,condN(c,k)+1);heroSave(c);after();toast(CMAP[k].n+' — добавлено');});
 const ad=q('s-cadd');if(ad)ad.onchange=()=>{const k=ad.value;if(!k)return;condSet(c,k,condN(c,k)+1);heroSave(c);after();};
 if(q('s-eor'))q('s-eor').onclick=()=>{c.rnd=(c.rnd||0)+1;const m=endRound(c,heroX(c,c.rnd));heroSave(c);after();msgDlg('Конец раунда '+c.rnd+' — '+(c.name||'герой'),m.length?m:['Состояния в конце раунда ничего не сделали.']);};
 if(q('s-rnd0'))q('s-rnd0').onclick=()=>{c.rnd=0;heroSave(c);after();};}

function condMini(c){const act=CONDS.filter(d=>condN(c,d.k));if(!act.length)return '';const pen=condWorst(c);
 return '<div class="cmini" id="s-cmini" title="Открыть вкладку «Состояния»"><b style="font-family:Kurale">Состояния:</b> '+act.map(d=>'<span class="cchip" title="'+E(condTip(d))+'"><span class="cic">'+d.ic+'</span> '+E(d.n)+(d.st?' <b>('+condN(c,d.k)+')</b>':'')+'</span>').join('')+(pen?'<span class="mut">ко всем проверкам '+pen.v+'</span>':'')+'</div>';}
function condRef(c,ed){let h='<h3><span>Все состояния</span></h3><ul class="crules"><li>Одинаковые состояния складываются: два «Истекает кровью» — вдвое больше потерь.</li><li>Штрафы <b>разных</b> состояний не складываются — действует худший.</li><li>Получив любое состояние, персонаж теряет всё преимущество.</li><li>Сняв последнее «Истекает кровью», «Отравлен», «Ошеломлён» или «В панике», персонаж получает «Устал».</li><li>Решимость: потратив 1, можно сразу снять одно состояние (кнопка ✦ у состояния).</li></ul><div class="cref">';
 CONDS.forEach(d=>{const n=condN(c,d.k);
  h+='<div class="crc'+(n?' on':'')+'"><h4>'+d.ic+' '+E(d.n)+'<span class="sp"></span>'+(n?'<span class="ntag">'+(d.st?'×'+n:'есть')+'</span>':'')+(ed?' <button class="plus edonly" data-cref="'+d.k+'" title="Добавить герою">+</button>':'')+'</h4>'+
  '<div class="mut">'+(d.st?'Складывается: можно получить несколько':'Не складывается: либо есть, либо нет')+'</div>'+
  [d.all?'<p><b>Проверки:</b> '+d.all+' ко всем'+(d.st?' за каждое':'')+(d.allx?' ('+E(d.allx)+')':'')+'</p>':'',d.move?'<p><b>Движение:</b> '+d.move+' к проверкам с движением'+(d.st?' за каждое':'')+'</p>':'',d.sight?'<p><b>Зрение:</b> −10 к проверкам зрения за каждое</p>':'',d.hear?'<p><b>Слух:</b> −10 к проверкам слуха за каждое</p>':'',d.noact?'<p><b>Не может:</b> '+E(d.noact)+'</p>':'',d.eor?'<p><b>В бою:</b> '+E(d.eor)+'</p>':'',d.rm?'<p><b>Как снять:</b> '+E(d.rm)+'</p>':'',d.test?'<p class="mut">Проверку для снятия можно бросить кнопкой 🎲 у состояния выше.</p>':''].join('')+'</div>';});
 return h+'</div><p class="mut" style="margin-top:8px">Книга правил, стр. 167–169.</p>';}

/* модификаторы от состояний для окна броска */
const MOVE_SK=/^(Атлетика|Уклонение|Лазание|Плавание|Акробатика|Верховая езда|Рукопашный бой|Скрытность)/,SIGHT_SK=/^(Наблюдательность|Стрельба|Выслеживание)/;
function condMods(c,out){const w=RL.kind==='attack'?(c.weapons||[])[RL.weapon]:null;
 const sn=RL.kind==='skill'?String(RL.sel||''):w?weaponSkill(w):(RL.kind==='char'&&RL.sel===5?'Атлетика':'');
 const L=[];CONDS.forEach(d=>{const n=condN(c,d.k);if(!n)return;const key='k_'+d.k;
  const mk=(v,lbl,auto)=>L.push({k:key,label:d.ic+' '+d.n+(d.st&&n>1?' ('+n+')':'')+': '+lbl,v,on:RL.mods[key]!=null?RL.mods[key]:auto});
  if(d.all)mk(d.all*n,d.allx?'все проверки, '+d.allx:'все проверки',!(d.k==='broken'&&/^(Скрытность|Атлетика)/.test(sn)));
  else if(d.move)mk(d.move*(d.st?n:1),'проверка с движением',MOVE_SK.test(sn));
  else if(d.sight)mk(-10*n,'проверка зрения',SIGHT_SK.test(sn));
  else if(d.hear)mk(-10*n,'проверка слуха',false);});
 const on=L.filter(m=>m.on);if(on.length>1){const wst=on.reduce((a,m)=>m.v<a.v?m:a);on.forEach(m=>{if(m!==wst){m.label+=' — не складывается, действует худшее';m.v=0;}});}
 L.forEach(m=>out.push(m));
 if(RL.kind==='attack'){[['tc_surpr','Цель застигнута врасплох (первая атака)',20],['tc_bd','Цель ослеплена или оглушена',10],['tc_stun','Цель ошеломлена: +1 преимущество перед ударом',10]].forEach(([k,l,v])=>out.push({k,label:l,v,on:!!RL.mods[k]}));}}

/* ===================== ВСТРЕЧНЫЕ ПРОВЕРКИ ===================== */
function oppDefault(){const c=RL.c,w=RL.kind==='attack'?(c.weapons||[])[RL.weapon]:null;return !!(w&&!isRanged(w));}
function oppHtml(){if(!RL.opp)RL.opp={on:oppDefault(),mode:'roll',sl:'',T:'',base:'',name:''};const o=RL.opp,def=oppDefault();
 let h='<div class="oppbox"><label class="rowx" style="gap:8px;cursor:pointer;align-items:center"><input type="checkbox" id="op-on"'+(o.on?' checked':'')+'> <b>Встречная проверка</b> <span class="mut">'+(def?'удар в ближнем бою — по правилам встречный':'против противника: побеждает больший УУ')+'</span></label>';
 if(o.on)h+='<div class="rowx" style="flex-wrap:wrap;margin-top:6px;gap:6px;align-items:center"><input id="op-n" placeholder="Противник" value="'+E(o.name)+'" style="width:150px"><span class="opt'+(o.mode==='roll'?' on':'')+'" data-om="roll">Брошу за него</span><span class="opt'+(o.mode==='sl'?' on':'')+'" data-om="sl">Он бросил сам</span>'+
  (o.mode==='roll'?'<span class="mut">его порог</span><input id="op-t" type="number" class="num" style="width:72px" value="'+E(o.T)+'">':'<span class="mut">его УУ</span><input id="op-sl" type="number" class="num" style="width:64px" value="'+E(o.sl)+'"><span class="mut" title="Нужно, только если УУ окажутся равны">его навык</span><input id="op-b" type="number" class="num" style="width:64px" value="'+E(o.base)+'">')+'</div>';
 return h+'</div>';}
function bindOpp(){const o=RL.opp;if(!o)return;
 if(q('op-on'))q('op-on').onchange=e=>{o.on=e.target.checked;drawRoll();};
 document.querySelectorAll('[data-om]').forEach(e=>e.onclick=()=>{o.mode=e.dataset.om;drawRoll();});
 [['op-n','name'],['op-t','T'],['op-sl','sl'],['op-b','base']].forEach(([id,f])=>{if(q(id))q(id).oninput=e=>o[f]=e.target.value;});}
function oppPrepare(){const o=RL.opp;if(!o||!o.on)return {};const opp={name:(o.name||'').trim()||'Противник'};
 if(o.mode==='roll'){const OT=parseInt(o.T);if(isNaN(OT)){toast('Впиши порог противника — или переключи на «Он бросил сам»');return null;}
  const od=d100();let ook=od<=OT;let osl=tens(OT)-tens(od===100?100:od);if(ook&&osl<0)osl=0;if(!ook&&osl>0)osl=0;Object.assign(opp,{d:od,T:OT,ok:ook,sl:osl,base:OT});}
 else{const s=parseInt(o.sl);if(isNaN(s)){toast('Впиши УУ противника');return null;}Object.assign(opp,{sl:s,base:parseInt(o.base)});}
 return {opp};}
function oppResolve(opp,sl,base0){const diff=sl-opp.sl;opp.diff=diff;opp.win=diff!==0?diff>0:(!isNaN(opp.base)&&opp.base!==base0?base0>opp.base:null);opp.byBase=diff===0&&opp.win!=null;}
function oppResultHtml(x){const o=x.opp;if(!o)return '';const f=v=>(v>0?'+':'')+v;
 let h='<div class="note" style="text-align:center">Встречная против <b>'+E(o.name)+'</b>: '+(o.d!=null?'бросок '+String(o.d===100?'00':o.d).padStart(2,'0')+' при пороге '+o.T+', ':'')+'его УУ <b>'+f(o.sl)+'</b>, твой <b>'+f(x.sl)+'</b>.<br>'+
  (o.win===true?'<b>Победа</b> на '+o.diff+' УУ':o.win===false?'<b>Поражение</b> на '+(-o.diff)+' УУ':'<b>Ничья</b> — сравните навыки без модификаторов или перебросьте')+(o.byBase?' (УУ равны — решил более высокий навык)':'')+'.</div>';
 if(o.win===false&&x.attack)h+='<p class="mut" style="text-align:center">Противник отразил удар и получает +1 преимущество.</p>';
 return h;}

/* ===================== ЭКРАН МАСТЕРА ===================== */
function encLoad(){try{return JSON.parse(localStorage.getItem('rv_enc')||'null')||{rnd:0,turn:0,foes:[],out:[]};}catch(e){return {rnd:0,turn:0,foes:[],out:[]};}}
function encSave(){try{localStorage.setItem('rv_enc',JSON.stringify(H.enc));}catch(e){}}
function encList(){const e=H.enc,out=new Set(e.out||[]);
 const hs=H.list.filter(c=>!out.has(c.id)).map(c=>({t:'h',id:c.id,o:c,name:c.name||'Безымянный',I:chVal(c,4)+10*talLvl(c,'Быстрая реакция'),Ag:chVal(c,5),w:curW(c),wm:maxWounds(c)}));
 const fs=e.foes.concat(typeof npcLoad==='function'?npcLoad().filter(n=>n.fight):[]).map(f=>({t:'f',id:f.id,o:f,name:f.name||'Противник',I:+f.I||0,Ag:+f.Ag||0,w:f.wounds==null?+f.wm||0:f.wounds,wm:+f.wm||0}));
 return hs.concat(fs).sort((a,b)=>b.I-a.I||b.Ag-a.Ag||a.name.localeCompare(b.name,'ru'));}
function renderGM(){H.view='gm';H.enc=H.enc||encLoad();const e=H.enc,L=encList();if(e.turn>=L.length)e.turn=0;
 let h=bar('<button class="btn g s" id="gm-back">← К списку</button> <button class="btn g s" id="gm-b">🐺 Бестиарий</button> <button class="btn g s" id="gm-j">📖 Журнал сессий</button>');
 h+='<div class="parch gmbox"><div class="gmhead"><h2 style="margin:0">Экран мастера</h2><span class="gmrnd">'+(e.rnd?'Раунд <b>'+e.rnd+'</b>':'Бой не начат')+'</span><span class="sp"></span>'+
  '<button class="btn" id="gm-new">⚔ Новый бой</button><button class="btn g" id="gm-next"'+(e.rnd?'':' disabled')+'>Следующий ход ▶</button><button class="btn g" id="gm-eor"'+(e.rnd?'':' disabled')+' title="Кровотечение, яд, огонь у всех; затем раунд +1">⏳ Конец раунда</button></div>';
 h+='<p class="mut" style="margin:4px 0 10px">Порядок — по Инициативе (при равенстве — по Ловкости). Раны, преимущество и состояния героев сохраняются в их листах. Противники хранятся на этом устройстве.</p>';
 h+='<div class="gmtab"><div class="gmr gmh"><span></span><span>Участник</span><span>И</span><span>❤ Здоровье</span><span>Преим.</span><span>Состояния</span><span>Ресурсы</span><span></span></div>';
 L.forEach((x,i)=>{const o=x.o,pre=x.t+':'+x.id+':',cur=e.rnd&&i===e.turn,pen=condWorst(o);
  h+='<div class="gmr'+(cur?' cur':'')+(x.w<=0?' down':'')+(x.t==='f'?(x.o.tab==='h'?' ally':' foe'):'')+'"><span class="gmm">'+(cur?'▶':'')+'</span>'+
  '<span class="gmn">'+(x.t==='h'?'<a href="#" data-gh="'+x.id+'">'+E(x.name)+'</a><small class="mut">'+E(((R().races[o.race]||{}).name||'')+(career(o)?' · '+career(o).name:''))+'</small>':'<input data-gf="'+x.id+':name" value="'+E(o.name)+'" placeholder="Противник"><small><input data-gf="'+x.id+':note" value="'+E(o.note||'')+'" placeholder="заметка: РВ, КБ, оружие…"></small>')+'</span>'+
  '<span>'+(x.t==='h'?'<b>'+x.I+'</b>':'<input class="num" data-gf="'+x.id+':I" value="'+E(o.I||'')+'" style="width:44px">')+'</span>'+
  '<span class="gmw"><button class="plus dmgb" data-gd="'+x.t+':'+x.id+'" title="Нанести урон: вычтет РВ и броню">💥</button><button class="plus" data-gw="'+pre+'-1">−</button><b>'+x.w+'</b>/'+(x.t==='h'?x.wm:'<input class="num" data-gf="'+x.id+':wm" value="'+E(o.wm||'')+'" style="width:40px">')+'<button class="plus" data-gw="'+pre+'1">+</button></span>'+
  '<span class="gmw"><button class="plus" data-ga="'+pre+'-1">−</button><b title="Не выше рейтинга инициативы">'+(o.advantage||0)+'<small class="mut">/'+(advCap(x.t==='h'?o:o)>50?'–':advCap(o))+'</small></b><button class="plus" data-ga="'+pre+'1">+</button></span>'+
  '<span class="gmc">'+condChips(o,true,pre)+condSelect('',pre)+(pen?'<small class="mut">к проверкам '+pen.v+'</small>':'')+'</span>'+
  '<span class="mut" style="font-size:13px">'+(x.t==='h'?'Судьба '+(o.fate||0)+' · Удача '+(o.fortune||0)+'<br>Упорство '+(o.resil||0)+' · Решимость '+(o.resolve||0):(o.bid&&bOf(o)?'<button class="btn s" data-groll="'+x.id+'" title="Бросок за существо">🎲</button> <a href="#" data-gbs="'+E(o.bid)+'" title="Открыть в бестиарии">📜</a>':'Пр '+(o.Ag||'—')))+'</span>'+
  '<span>'+(x.t==='h'?'<button class="rm" data-gout="'+x.id+'" title="Убрать из боя">✕</button>':'<button class="rm" data-gdel="'+x.id+'" title="Удалить противника">✕</button>')+'</span></div>';});
 if(!L.length)h+='<p class="mut">Пусто. Добавь противников ниже или создай героев.</p>';
 h+='</div><div class="rowx" style="margin-top:10px;flex-wrap:wrap;gap:6px"><input id="gm-fn" placeholder="Имя противника" style="width:180px"><input id="gm-fi" type="number" class="num" placeholder="И" style="width:60px"><input id="gm-fw" type="number" class="num" placeholder="Раны" style="width:70px"><input id="gm-fx" type="number" class="num" placeholder="Сколько" value="1" style="width:70px"><button class="btn g" id="gm-fadd">+ Противник</button>'+
  ((e.out||[]).length?'<span class="sp"></span><span class="mut">Вне боя: '+(e.out||[]).map(id=>{const c=H.list.find(x=>x.id===id);return c?'<a href="#" data-gin="'+id+'">'+E(c.name||'—')+'</a>':'';}).join(', ')+'</span>':'')+'</div>';
 if(e.log&&e.log.length)h+='<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Журнал боя ('+e.log.length+')</summary><ul class="eorl">'+e.log.slice(-40).reverse().map(l=>'<li>'+E(l)+'</li>').join('')+'</ul></details>';
 h+='<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Магия и молитвы: таблицы для ведущего</summary><div style="margin-top:6px">'+mgGmTables()+'</div></details>';
 h+='<details style="margin-top:8px"><summary class="mut" style="cursor:pointer">⚔ Театр войны: Сила армий</summary><div style="margin-top:6px">'+warHtml()+'</div></details>';
 h+='</div>';
 q('hz').innerHTML=h;bindGM();mgGmBind(q('hz'));warBind(q('hz'));}
function gmFind(t,id){return t==='h'?H.list.find(c=>c.id===id):H.enc.foes.find(f=>f.id===id)||npcLoad().find(f=>f.id===id);}
function gmTouch(t,o){if(t==='h')heroSave(o);else if(npcLoad().includes(o))npcSave();else encSave();}
function bindGM(){const e=H.enc,Z=q('hz');
 q('gm-back').onclick=()=>renderList();q('gm-j').onclick=()=>renderJournal();q('gm-b').onclick=()=>showBest();
 Z.querySelectorAll('[data-groll]').forEach(b=>b.onclick=()=>{const f=gmFind('f',b.dataset.groll),bb=bOf(f);if(bb)bRoll(bb,f);});
 Z.querySelectorAll('[data-gbs]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.bsel=a.dataset.gbs;H.bopen=true;showBest();});
 q('gm-new').onclick=()=>{if(e.rnd&&!confirm('Начать новый бой? Счёт раундов и журнал боя сбросятся.'))return;const keep=(e.foes.length||npcLoad().some(n=>n.fight))&&confirm('Оставить текущих противников?');e.rnd=1;e.turn=0;e.log=[];if(!keep){e.foes=[];npcLoad().forEach(n=>n.fight=false);npcSave();}encSave();renderGM();};
 q('gm-next').onclick=()=>{const L=encList();e.turn++;if(e.turn>=L.length){e.turn=0;toast('Все походили — нажми «Конец раунда»');}encSave();renderGM();};
 q('gm-eor').onclick=()=>{const L=encList(),all=[];L.forEach(x=>{const X=x.t==='h'?heroX(x.o,e.rnd):{TB:0,AP:0,maxW:x.wm,rnd:e.rnd};const m=endRound(x.o,X);if(m.length){all.push('— '+x.name+' —');m.forEach(s=>all.push(s));}gmTouch(x.t,x.o);});
  (e.log=e.log||[]).push('Раунд '+e.rnd+' окончен');all.forEach(s=>e.log.push(s));e.rnd++;e.turn=0;encSave();renderGM();msgDlg('Конец раунда '+(e.rnd-1),all.length?all:['Ни у кого состояния в конце раунда ничего не сделали.']);};
 Z.querySelectorAll('[data-gh]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.cur=H.list.find(c=>c.id===a.dataset.gh);H.adv=false;H.back='gm';renderSheet();});
 Z.querySelectorAll('[data-gw]').forEach(b=>b.onclick=()=>{const [t,id,d]=b.dataset.gw.split(':'),o=gmFind(t,id);if(!o)return;const wm=t==='h'?maxWounds(o):+o.wm||0,w=o.wounds==null?wm:o.wounds;o.wounds=Math.max(0,Math.min(wm||999,w+(+d)));gmTouch(t,o);renderGM();});
 Z.querySelectorAll('[data-gd]').forEach(b=>b.onclick=()=>{const [t,id]=b.dataset.gd.split(':'),o=gmFind(t,id);if(o)hitDlg(o,t,renderGM);});
 Z.querySelectorAll('[data-ga]').forEach(b=>b.onclick=()=>{const [t,id,d]=b.dataset.ga.split(':'),o=gmFind(t,id);if(!o)return;advSet(o,(o.advantage||0)+(+d));gmTouch(t,o);renderGM();});
 Z.querySelectorAll('.gmc [data-cd]').forEach(b=>b.onclick=()=>{const [t,id,k,d]=b.dataset.cd.split(':'),o=gmFind(t,id);if(!o)return;condSet(o,k,condN(o,k)+(+d));gmTouch(t,o);renderGM();});
 Z.querySelectorAll('[data-ca2]').forEach(s=>s.onchange=()=>{const [t,id]=s.dataset.ca2.split(':'),o=gmFind(t,id),k=s.value;if(!o||!k)return;condSet(o,k,condN(o,k)+1);gmTouch(t,o);renderGM();});
 Z.querySelectorAll('[data-gf]').forEach(i=>i.onchange=()=>{const [id,f]=i.dataset.gf.split(':'),o=gmFind('f',id);if(!o)return;o[f]=i.value;if(f==='wm'&&o.wounds==null)o.wounds=+i.value||0;gmTouch('f',o);if(f==='I'||f==='wm')renderGM();});
 Z.querySelectorAll('[data-gdel]').forEach(b=>b.onclick=()=>{const n=npcLoad().find(f=>f.id===b.dataset.gdel);if(n){n.fight=false;npcSave();}else{e.foes=e.foes.filter(f=>f.id!==b.dataset.gdel);encSave();}renderGM();});
 Z.querySelectorAll('[data-gout]').forEach(b=>b.onclick=()=>{(e.out=e.out||[]).push(b.dataset.gout);encSave();renderGM();});
 Z.querySelectorAll('[data-gin]').forEach(a=>a.onclick=ev=>{ev.preventDefault();e.out=(e.out||[]).filter(x=>x!==a.dataset.gin);encSave();renderGM();});
 q('gm-fadd').onclick=()=>{const n=q('gm-fn').value.trim()||'Противник',I=q('gm-fi').value,w=q('gm-fw').value,k=Math.max(1,Math.min(20,+q('gm-fx').value||1));
  for(let i=1;i<=k;i++)e.foes.push({id:'f'+Date.now().toString(36)+i,name:k>1?n+' '+i:n,I,wm:w,wounds:w===''?null:+w,advantage:0,cond:{}});encSave();renderGM();};}

/* ===================== ЖУРНАЛ СЕССИЙ ===================== */
function jLoad(){try{return JSON.parse(localStorage.getItem('rv_sess')||'[]');}catch(e){return[];}}
function jSave(L){try{localStorage.setItem('rv_sess',JSON.stringify(L));}catch(e){toast('Не удалось сохранить журнал');}}
const canAward=()=>H.mode!=='cloud'||H.role==='gm';
function renderJournal(){H.view='journal';const L=jLoad(),ed=canAward();
 let h=bar('<button class="btn g s" id="j-back">← К списку</button>'+(ed?' <button class="btn" id="j-new">✠ Новая сессия</button>':'')+' <button class="btn g s" id="j-exp">⬇ Весь журнал (.json)</button> <button class="btn g s" id="j-imp">⬆ Загрузить</button>');
 if(!L.length)h+='<div class="parch" style="max-width:720px"><h2>Журнал пуст</h2><p>После игры нажми «Новая сессия»: запиши, что случилось, и раздай опыт — он сам ляжет в листы героев, а в журнале опыта у каждого появится строка «Сессия N». Каждую запись можно скачать заметкой для Obsidian.</p><p class="mut">Журнал хранится на этом устройстве; перенести можно кнопками «Весь журнал» и «Загрузить».</p></div>';
 L.slice().sort((a,b)=>b.n-a.n).forEach(s=>{const tot=Object.values(s.xp||{}).reduce((a,x)=>a+(+x.v||0),0);
  h+='<div class="parch jcard" data-sid="'+s.id+'"><div class="jhd"><span class="seal">'+s.n+'</span><div><div class="nm">'+E(s.title||'Сессия '+s.n)+'</div><div class="mut">'+E(s.date||'')+(s.ig?' · в мире: '+E(s.ig):'')+(tot?' · опыт: '+tot+' на всех':'')+(s.applied?' · <span style="color:#3d6b2a">опыт начислен ✓</span>':'')+'</div></div><span class="sp"></span><button class="btn g s" data-jopen="'+s.id+'">Открыть</button><button class="btn g s" data-jmd="'+s.id+'">⬇ .md</button></div>'+
   (s.text?'<p class="jtx">'+E(s.text).slice(0,400).replace(/\n/g,'<br>')+(s.text.length>400?'…':'')+'</p>':'')+'</div>';});
 q('hz').innerHTML=h;
 q('j-back').onclick=()=>renderList();
 if(q('j-new'))q('j-new').onclick=()=>{const L2=jLoad(),n=L2.reduce((a,s)=>Math.max(a,s.n),0)+1;const s={id:'s'+Date.now().toString(36),n,date:new Date().toISOString().slice(0,10),ig:'',title:'',text:'',xp:{},why:'',applied:false};L2.push(s);jSave(L2);jEdit(s.id);};
 q('j-exp').onclick=()=>dl('Журнал сессий.json',JSON.stringify(jLoad(),null,1),'application/json');
 q('j-imp').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const A=JSON.parse(await i.files[0].text());if(!Array.isArray(A))throw 0;const cur=jLoad(),ids=new Set(cur.map(s=>s.id));A.forEach(s=>{if(!ids.has(s.id))cur.push(s);});jSave(cur);renderJournal();toast('Загружено');}catch(e){toast('Это не файл журнала');}};i.click();};
 document.querySelectorAll('[data-jopen]').forEach(b=>b.onclick=()=>jEdit(b.dataset.jopen));
 document.querySelectorAll('[data-jmd]').forEach(b=>b.onclick=()=>{const s=jLoad().find(x=>x.id===b.dataset.jmd);if(s)dl('Сессия '+s.n+'.md',jMD(s),'text/markdown');});}
function jEdit(id){H.view='journal';const L=jLoad(),s=L.find(x=>x.id===id);if(!s)return renderJournal();const ed=canAward(),lock=s.applied||!ed;
 let h=bar('<button class="btn g s" id="j-back">← К журналу</button>');
 h+='<div class="parch" style="max-width:900px"><div class="grid g3"><div><label>Номер</label><input id="j-n" type="number" class="num" value="'+s.n+'"'+(ed?'':' readonly')+'></div><div><label>Дата игры</label><input id="j-d" type="date" value="'+E(s.date)+'"'+(ed?'':' readonly')+'></div><div><label>Дата в мире</label><input id="j-ig" value="'+E(s.ig)+'" placeholder="например: 12 Нахексен 2399"'+(ed?'':' readonly')+'></div></div>'+
  '<label>Название</label><input id="j-t" value="'+E(s.title)+'" placeholder="Сессия '+s.n+'"'+(ed?'':' readonly')+'><label>Что произошло</label><textarea id="j-x" rows="9"'+(ed?'':' readonly')+'>'+E(s.text)+'</textarea>';
 h+='<h3><span>Опыт за сессию</span></h3><p class="mut">Обычно 20–100 за сессию; общий размер и причину можно раздать всем одной кнопкой, потом поправить по героям.</p>';
 if(!lock)h+='<div class="rowx" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><input id="j-all" type="number" class="num" placeholder="Всем" style="width:80px"><input id="j-why" value="'+E(s.why||'')+'" placeholder="за что (общая причина)" style="flex:1;min-width:200px"><button class="btn g s" id="j-fill">Раздать всем</button></div>';
 h+='<div class="jxp">'+H.list.map(c=>{const x=(s.xp||{})[c.id]||{},pn=H.acct&&c._owner&&((H.players||[]).find(p=>p.id===c._owner)||{}).name;return '<div class="jxr"><span>'+E(c.name||'Безымянный')+(pn?' <small class="mut">('+E(pn)+')</small>':'')+'</span><input type="number" class="num" data-jv="'+c.id+'" value="'+E(x.v||'')+'" placeholder="0"'+(lock?' readonly':'')+'><input data-jw="'+c.id+'" value="'+E(x.why||'')+'" placeholder="своя причина (необязательно)"'+(lock?' readonly':'')+'></div>';}).join('')+'</div>';
 h+='<div class="rowx" style="margin-top:12px;flex-wrap:wrap;gap:6px">'+(ed&&!s.applied?'<button class="btn" id="j-apply">✓ Начислить опыт героям</button>':'')+(ed&&s.applied?'<button class="btn g" id="j-undo">↶ Отменить начисление</button>':'')+'<span class="sp"></span><button class="btn g" id="j-md">⬇ Заметка для Obsidian</button>'+(ed?'<button class="btn g" id="j-del">Удалить запись</button>':'')+'</div>';
 if(s.applied)h+='<p class="mut">Опыт начислен — чтобы поправить суммы, сначала отмени начисление.</p>';
 h+='</div>';q('hz').innerHTML=h;
 const grab=()=>{const L2=jLoad(),t=L2.find(x=>x.id===id);if(!t)return null;if(ed){t.n=+q('j-n').value||t.n;t.date=q('j-d').value;t.ig=q('j-ig').value;t.title=q('j-t').value;t.text=q('j-x').value;if(q('j-why'))t.why=q('j-why').value;
   if(!t.applied){t.xp={};H.list.forEach(c=>{const v=+(document.querySelector('[data-jv="'+c.id+'"]')||{}).value||0,w=(document.querySelector('[data-jw="'+c.id+'"]')||{}).value||'';if(v||w)t.xp[c.id]={v,why:w,name:c.name||''};});}}jSave(L2);return t;};
 q('hz').querySelectorAll('input,textarea').forEach(i=>i.onchange=grab);
 q('j-back').onclick=()=>{grab();renderJournal();};
 if(q('j-fill'))q('j-fill').onclick=()=>{const v=q('j-all').value;document.querySelectorAll('[data-jv]').forEach(i=>i.value=v);grab();};
 if(q('j-apply'))q('j-apply').onclick=async()=>{const t=grab();const ent=Object.entries(t.xp||{}).filter(([,x])=>+x.v);if(!ent.length){toast('Впиши опыт хотя бы одному герою');return;}
  if(!confirm('Начислить опыт: '+ent.map(([cid,x])=>((H.list.find(c=>c.id===cid)||{}).name||x.name)+' +'+x.v).join(', ')+'?'))return;
  q('j-apply').disabled=true;const bad=[];let ok=0;
  for(const [cid,x] of ent){const c=H.list.find(h=>h.id===cid);if(!c){bad.push(x.name+' (не найден)');continue;}try{await xpApply(c,+x.v,{w:'Сессия '+t.n+((x.why||t.why)?': '+(x.why||t.why):''),ses:t.id});ok++;}catch(e){bad.push((c.name||'?')+': '+(e.message||e));}}
  const L2=jLoad(),u=L2.find(z=>z.id===id);u.applied=ok>0;jSave(L2);if(bad.length)alert('Начислено героям: '+ok+'.\n\nНе получилось:\n'+bad.join('\n'));else toast('Опыт начислен и сохранён: '+ok+' героям');jEdit(id);};
 if(q('j-undo'))q('j-undo').onclick=async()=>{const t=jLoad().find(z=>z.id===id);if(!confirm('Забрать начисленный за эту сессию опыт обратно?'))return;let short=[];
  for(const [cid,x] of Object.entries(t.xp||{})){const c=H.list.find(h=>h.id===cid);if(!c||!+x.v)continue;if((c.xp&&c.xp.cur||0)<+x.v)short.push(c.name);try{await xpApply(c,-(+x.v),{w:'отмена: Сессия '+t.n});}catch(e){short.push((c.name||'?')+' — не сохранилось');}}
  const L2=jLoad(),u=L2.find(z=>z.id===id);u.applied=false;jSave(L2);if(short.length)toast('У '+short.join(', ')+' часть опыта уже потрачена — свободный опыт обнулён');jEdit(id);};
 q('j-md').onclick=()=>{const t=grab();dl('Сессия '+t.n+'.md',jMD(t),'text/markdown');};
 if(q('j-del'))q('j-del').onclick=()=>{if(!confirm('Удалить запись о сессии? Начисленный опыт останется у героев.'))return;jSave(jLoad().filter(z=>z.id!==id));renderJournal();};}
function jMD(s){const xp=Object.entries(s.xp||{}).filter(([,x])=>+x.v);
 return '---\nтип: сессия\nномер: '+s.n+'\nдата: '+(s.date||'')+'\nдата_в_мире: "'+String(s.ig||'').replace(/"/g,"'")+'"\ntags: [сессия]\n---\n\n# Сессия '+s.n+(s.title?' — '+s.title:'')+'\n\n'+
  '**Дата игры:** '+(s.date||'—')+(s.ig?'  \n**В мире:** '+s.ig:'')+'\n\n## Что произошло\n\n'+(s.text||'_пусто_')+'\n\n## Опыт\n\n'+(xp.length?xp.map(([cid,x])=>'- '+(((H.list.find(c=>c.id===cid)||{}).name)||x.name||'герой')+': +'+x.v+((x.why||s.why)?' — '+(x.why||s.why):'')).join('\n'):'_не начислялся_')+'\n';}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}

/* ===================== УРОН ОДНОЙ КНОПКОЙ ===================== */
const ZONES6=['Голова','Левая рука','Правая рука','Торс','Левая нога','Правая нога'];
function injRoll(z){const r=R(),v=d100(),T=r.injuries[z.includes('рук')?'Руки':z.includes('ног')?'Ноги':z],x=T&&T.find(t=>v>=t[0]&&v<=t[1]);return x?{v,n:x[2],d:x[3],e:x[4]}:null;}
/* o — герой или противник; t — 'h' (герой) или 'f' */
function hitDlg(o,t,done){const isH=t==='h',b=!isH&&o.bid?bOf(o):null;
 const maxW=isH?maxWounds(o):(+o.wm||0),w0=o.wounds==null?maxW:o.wounds;
 const TB0=isH?B(chVal(o,3)):b?B(b.ch[4]||0):(+o.tb||0);
 const apOf=z=>isH?(apByLoc(o)[z]||0):b?bArmour(b):(+o.ap||0);
 let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const st={dmg:'',zone:'Торс',tb:TB0,ap:apOf('Торс'),noTB:false,noAP:false,res:null};
 const draw=()=>{const d=parseInt(st.dmg),tb=st.noTB?0:+st.tb||0,ap=st.noAP?0:+st.ap||0;let calc='';
  if(!isNaN(d)){const raw=d-tb-ap,lost=Math.max(1,raw),w2=w0-lost;calc='<div class="dmgcalc">'+d+' − РВ '+tb+' − КБ '+ap+' = '+raw+(raw<1?' → <b>минимум 1</b>':'')+'<br>Теряет <b>'+lost+'</b> здоровья: '+w0+' → <b>'+Math.max(0,w2)+'</b>'+(w2<0?'<div class="note warnn" style="margin-top:6px">Здоровье уходит ниже нуля на '+(-w2)+': <b>сбит с ног и получает травму</b> (зона — '+E(st.zone)+')'+(-w2<tb?'; минус меньше РВ — к броску травмы −20':'')+'.'+(isH?'':'<br><b>Немедленная смерть</b> (наш стол, стр. 170): рядовой противник сразу <b>мёртв или без сознания</b> — на выбор ведущего, без броска травмы. Важным злодеям — как героям.')+'</div>':'')+'</div>';}
  box.innerHTML='<div class="parch rolld" style="max-width:460px"><button class="rm" id="dm-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:24px">💥 Урон: '+E(o.name||'—')+'</h2>'+
  (st.res?st.res:'<div class="grid g2"><div><label>Урон от удара</label><input id="dm-d" type="number" class="num" value="'+E(st.dmg)+'" style="font-size:22px"></div><div><label>Зона попадания</label><select id="dm-z">'+ZONES6.map(z=>'<option'+(z===st.zone?' selected':'')+'>'+z+'</option>').join('')+'</select></div>'+
  '<div><label>Рейтинг выносливости</label><input id="dm-tb" type="number" class="num" value="'+st.tb+'"'+(st.noTB?' disabled':'')+'><label class="cml"><input type="checkbox" id="dm-ntb"'+(st.noTB?' checked':'')+'> не защищает</label></div>'+
  '<div><label>Броня в зоне (КБ)</label><input id="dm-ap" type="number" class="num" value="'+st.ap+'"'+(st.noAP?' disabled':'')+'><label class="cml"><input type="checkbox" id="dm-nap"'+(st.noAP?' checked':'')+'> не защищает</label></div></div>'+
  calc+'<div class="rowx" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="dm-go"'+(isNaN(d)?' disabled':'')+'>Нанести</button></div>')+'</div>';
  const cl=()=>{box.remove();done();};q('dm-x').onclick=cl;box.onclick=e=>{if(e.target===box)cl();};
  if(st.res){q('dm-ok').onclick=cl;if(q('dm-inj'))q('dm-inj').onclick=()=>{const x=injRoll(st.zone);q('dm-injr').innerHTML=x?'<p><b>'+x.v+': '+E(x.n)+'</b> — '+E(x.e)+'</p>':'';q('dm-inj').disabled=true;if(isH&&x){(o.injuries=o.injuries||[]).push({zone:st.zone,name:x.n,dmg:x.d,eff:x.e});(isH?heroSave:()=>{})(o);}};return;}
  const di=q('dm-d');di.oninput=()=>{st.dmg=di.value;draw();const n=q('dm-d');n.focus();};di.onkeydown=e=>{if(e.key==='Enter'&&q('dm-go'))q('dm-go').click();};
  q('dm-z').onchange=e=>{st.zone=e.target.value;st.ap=apOf(st.zone);draw();};
  q('dm-tb').onchange=e=>{st.tb=e.target.value;draw();};q('dm-ap').onchange=e=>{st.ap=e.target.value;draw();};
  q('dm-ntb').onchange=e=>{st.noTB=e.target.checked;draw();};q('dm-nap').onchange=e=>{st.noAP=e.target.checked;draw();};
  q('dm-go').onclick=()=>{const d=parseInt(st.dmg),tb=st.noTB?0:+st.tb||0,ap=st.noAP?0:+st.ap||0,lost=Math.max(1,d-tb-ap),w2=w0-lost;
   o.wounds=Math.max(0,w2);let msg=(o.name||'—')+': урон '+d+' ('+lc(st.zone)+') → −'+lost+' здоровья ('+o.wounds+'/'+maxW+')';
   if(w2<0){condSet(o,'prone',1,true);msg+=', сбит с ног, травма';}
   if(!isH&&!b){o.tb=st.tb;o.ap=st.ap;}
   if(H.enc&&H.view==='gm'){(H.enc.log=H.enc.log||[]).push(msg);encSave();}
   if(isH)heroSave(o);else gmTouch('f',o);
   st.res='<p style="font-size:18px">'+E(msg)+'.</p>'+(w2<0?'<div class="note warnn"><b>Травма!</b> Здоровье ушло ниже нуля — персонаж сбит с ног. <button class="btn s" id="dm-inj">🎲 Травма: '+E(st.zone)+'</button><div id="dm-injr"></div>'+(isH?'<div class="mut" style="font-size:12.5px">Выпавшая травма запишется в лист героя.</div>':'')+'</div>':'')+'<div class="rowx" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="dm-ok">Готово</button></div>';draw();};
  setTimeout(()=>{const n=q('dm-d');if(n&&document.activeElement!==n)n.focus();},30);};
 draw();}
