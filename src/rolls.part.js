/* ---------- действия и броски ---------- */
const ZONES_HIT=[[1,9,'Голова'],[10,24,'Левая рука'],[25,44,'Правая рука'],[45,79,'Торс'],[80,89,'Левая нога'],[90,100,'Правая нога']];
const RL={};
const tens=v=>Math.floor(Math.max(0,v)/10);
function hitZone(d){const n=d%100,rev=(n%10)*10+Math.floor(n/10)||100;return {v:rev,z:ZONES_HIT.find(x=>rev>=x[0]&&rev<=x[1])[2]};}
function outcomeLabel(sl){for(const [m,l] of R().outcomes)if(sl>=m)return l;return '';}
function skillKey(c,name){const b=lc(base(name)),sp=(name.match(/\((.*)\)/)||[])[1];const ks=Object.keys(c.skills||{});
 return ks.find(k=>lc(k)===lc(name))||(sp?ks.find(k=>lc(base(k))===b&&lc(k).includes(lc(sp))):null)||(!sp?ks.find(k=>lc(base(k))===b):null)||null;}
function skillVal(c,name){if(!name)return {v:null,ci:7,trained:false,key:null};const k=skillKey(c,name),ci=CK.indexOf(skillChar(name));const trained=k!=null;
 if(!trained&&!isBasic(name))return {v:null,ci,trained:false,key:null};return {v:chVal(c,ci)+(trained?c.skills[k]||0:0)+markSk(c,k||name),ci,trained,key:k||name};}
function weaponSkill(w){const g=lc(w.group||'');if(w.ranged||/луки|арбалет|пращ|метат|пороход|инженер|взрыв|ловч/.test(g))return 'Стрельба ('+lc(w.group||'')+')';return 'Рукопашный бой ('+lc(w.group||'основное')+')';}
/* правила типов оружия (Книга правил, «Руководство покупателя», с. 295–296) */
const WGRP_MELEE='Без единого шага в этом навыке атакуешь проверкой Ближнего боя (характеристика ББ): все изъяны оружия действуют, а достоинства — нет.';
const WGRP={'основное':'Рукопашный бой (основное) — общий навык, им может пользоваться любой.',
 'кавалерийское':'Предназначено для боя верхом. Пешим двуручным кавалерийским оружием без помех сражается только тот, у кого есть и Рукопашный бой (кавалерийское), и Рукопашный бой (двуручное); одноручным пешим — скорее всего, никак. '+WGRP_MELEE,
 'парирующее':'Навыком Рукопашный бой (парирующее) можно пользоваться любым одноручным оружием с достоинством «Защитное». В защите он работает без штрафа −20 за неосновную руку. '+WGRP_MELEE,
 'цепы':'Без навыка Рукопашный бой (цепы) оружие этого типа ещё и считается опасным (вдобавок к своим изъянам). '+WGRP_MELEE,
 'арбалеты':'Исключение для стрелков: без навыка можно стрелять за счёт Дистанционного боя (ДБ), но оружие теряет все достоинства и сохраняет изъяны.',
 'метательное':'Исключение для стрелков: без навыка можно бросать за счёт Дистанционного боя (ДБ), но оружие теряет все достоинства и сохраняет изъяны.',
 'инженерное':'Без своей специализации можно стрелять навыком Стрельба (пороховое), но оружие теряет все достоинства и сохраняет изъяны.',
 'пороховое':'Стрельба (инженерное) тоже позволяет без помех пользоваться пороховым оружием и взрывчаткой.',
 'взрывчатка':'Стрельба (инженерное) тоже позволяет без помех пользоваться взрывчаткой и пороховым оружием.'};
const WGRP_RANGED='Без единого шага в этой специализации Стрельбы пользоваться оружием нельзя.';
function wgrpRule(w){const g=lc(w&&w.group||'');const rng=!!(w&&(w.ranged||/луки|арбалет|пращ|метат|пороход|инженер|взрыв|ловч/.test(g)));const t=WGRP[g];if(rng)return (/арбалет|метат|инженер/.test(g)?'':WGRP_RANGED+' ')+(t||'');return t||WGRP_MELEE;}
function wgrpLack(c,w){const sk=weaponSkill(w);if(/основное\)$/.test(sk))return '';const k=skillKey(c,sk);if(k&&(c.skills[k]||0)>0)return '';const g=lc(w.group||'');if(g==='пороховое'&&(c.skills[skillKey(c,'Стрельба (инженерное)')]||0)>0)return '';return sk;}
function weaponDamage(c,w){const s=String(w.dmg||'').replace(/\s/g,'');const SB=B(chVal(c,2));let m=s.match(/^\+?РС\+?(-?\d+)?$/i);if(/РС/i.test(s)){const n=parseInt((s.match(/[+-]\d+$/)||['0'])[0]);return SB+n;}m=s.match(/^\+?(\d+)$/);return m?+m[1]:null;}
function talentSL(c,skillName){const out=[];for(const t in c.talents||{}){const ti=talInfo(t);if(!ti||!ti.tests)continue;const tt=lc(ti.tests),b=lc(base(skillName));if(b&&tt.includes(b.split(' ')[0]))out.push({t,n:c.talents[t]||1});}return out;}

function openRoll(c,opts){Object.assign(RL,{c,kind:'skill',sel:null,diff:0,mods:{},custom:[],adv:true,weapon:null,action:null,res:null,label:'',tsize:'A',preset:[],condRm:null,opp:null,spell:null,chan:null,pray:null,medit:null,macro:null,stance:null,combat:false},opts||{});drawRoll();}
function rollTargetBase(){const c=RL.c;if((RL.kind==='char'||RL.kind==='skill')&&(RL.sel==null||RL.sel===''))return null;if(RL.kind==='char')return chVal(c,RL.sel);if(RL.kind==='skill'){const s=skillVal(c,RL.sel);return s.v;}if(RL.kind==='attack'){const w=(c.weapons||[])[RL.weapon];if(!w)return null;const s=skillVal(c,weaponSkill(w));return s.v!=null?s.v:chVal(c,s.ci);}return +RL.customT||0;}
const svc=c=>c.beast?bAfter(c):save();
/* стол: преимущество не выше рейтинга инициативы (Книга правил, стр. 164) */
function advCap(o){if(!o)return 99;if(o.beast)return B(chVal(o,4));if(o.ch&&o.ch[CK[4]])return B(chVal(o,4));if(o.bid&&typeof bGet==='function'){const b=o.ov||bGet(o.bid);if(b)return B(b.ch[5]||0);}const I=parseInt(o.I);return isNaN(I)?99:B(I);}
function advSet(o,v){const cap=advCap(o),n=Math.max(0,Math.min(cap,v));if(v>cap&&typeof toast==='function')toast('Преимущество не выше рейтинга инициативы ('+cap+')');o.advantage=n;return n;}
const heroSize=c=>c.size||((R().races[c.race]||{}).size)||(c.race==='halfling'?'S':'A');
const SIZE_N={A:'обычная',L:'крупная (огр, тролль)',S:'маленькая (полурослик)'};
function rollModsList(){const c=RL.c,r=R(),out=[];
 out.push({k:'diff',label:'Сложность: '+r.difficulty.find(d=>d[1]===RL.diff)[0],v:RL.diff,on:true,lock:true});
 if(c.mark&&c.mark.g==='slaanesh'&&(c.mark.wk||0)>0&&!c.mark.off)out.push({k:'mks',label:'💜 Метка не утолена',v:-10,on:true,lock:true});
 fxTestMods(c).forEach(m=>out.push(m));
 if((c.advantage||0)>0&&(RL.kind==='attack'||RL.combat))out.push({k:'adv',label:'Преимущество ×'+c.advantage,v:10*c.advantage,on:RL.adv});
 if(RL.kind==='skill'&&/^(Рукопашный бой|Уклонение)/.test(String(RL.sel||'')))out.push({k:'gd',label:'🛡 Ушёл в защиту (стр. 155)',v:20,on:RL.mods.gd!=null?RL.mods.gd:!!c.guard});
 if(RL.kind==='attack'&&(c.weapons||[])[RL.weapon]&&isRanged(c.weapons[RL.weapon]))out.push({k:'sm',label:'Цель сцепилась в ближнем бою (стр. 159)',v:-20,on:!!RL.mods.sm});
 if(RL.kind==='attack'){const w1=(c.weapons||[])[RL.weapon];if(w1&&!isRanged(w1)){if(c.closeIn&&!/корот|компакт/i.test(w1.reach||''))out.push({k:'cin',label:'⚠ Накоротке: «'+(w1.name||'оружие')+'» длиннее короткого — считается импровизированным (урон +РС+1, «Щадящее»: КБ цели вдвое больше)',v:0,on:true,lock:true});out.push({k:'gl',label:'Цель в клинче, у неё меньше Преимуществ, чем у её противника (с. 163)',v:20,on:!!RL.mods.gl&&!RL.mods.gm});out.push({k:'gm',label:'Цель в клинче, у неё больше Преимуществ, чем у её противника (с. 163)',v:10,on:!!RL.mods.gm});}}
 if(RL.kind==='attack'&&c.aim&&(c.weapons||[])[RL.weapon]&&isRanged(c.weapons[RL.weapon]))out.push({k:'aim',label:'Прицелился заранее',v:20,on:RL.mods.aim!==false,once:true});
 if(RL.kind==='attack'){const w0=(c.weapons||[])[RL.weapon];if(w0&&isRanged(w0)&&skillKey(c,weaponSkill(w0))&&/меткое/.test(lc(w0.q||'')))out.push({k:'qacc',label:'«Меткое» оружие',v:10,on:true,lock:true});}
 if(RL.kind==='attack'&&RL.tsize==='L'&&heroSize(c)!=='L')out.push({k:'tL',label:'Цель крупная (огр): по ней легче попасть',v:10,on:true,lock:true});
 if(RL.kind==='skill'&&RL.sel){const sn=String(RL.sel);
  if(isOgre(c)){if(/^(Обаяние|Сплетничество|Торговля|Подкуп)/.test(sn))out.push({k:'o1',label:'Огр-чужак (собеседник его не знает)',v:-10,on:RL.mods.o1!==false});
   if(/^Запугивание/.test(sn))out.push({k:'o2',label:'Огр пугает одним видом',v:10,on:RL.mods.o2!==false});
   if(/^Скрытность/.test(sn))out.push({k:'o3',label:'Огру не спрятаться (город, толпа)',v:-20,on:RL.mods.o3!==false});}
  if(/^Рукопашный бой/.test(sn)){out.push({k:'qdef',label:'Защищаюсь оружием с достоинством «Защитное» (+1 УУ)',v:0,sl:1,on:!!RL.mods.qdef});out.push({k:'qfast',label:'Меня атакуют «Быстрым» оружием, а у моего его нет (−10)',v:-10,on:!!RL.mods.qfast});}
  if(/^(Рукопашный бой|Уклонение)/.test(sn))out.push({k:'qslow',label:'Меня атакуют «Медленным» оружием (+1 УУ при защите)',v:0,sl:1,on:!!RL.mods.qslow});
  if(/^Рукопашный бой/.test(sn)&&heroSize(c)!=='L')out.push({k:'dL',label:'Защищаюсь от огра (крупного)',v:0,sl:heroSize(c)==='S'?-4:-2,on:!!RL.mods.dL});}
 mgModsAdd(out);condMods(c,out);talMods(out);
 r.combatMods.forEach((m,i)=>{if(RL.mods['c'+i])out.push({k:'c'+i,label:m[1],v:m[0],on:true});});
 (RL.preset||[]).forEach((m,i)=>out.push({k:'p'+i,label:m.l,v:m.v,on:m.on!==false,preset:true}));
 RL.custom.forEach((m,i)=>out.push({k:'u'+i,label:m.l||'Свой модификатор',v:m.v,on:m.on!==false,custom:i}));
 return out;}
const isRanged=w=>!!w&&(w.ranged||/^(\d|РС\s*[×x]|РС$)/.test(String(w.reach||'').trim()));
function drawRoll(){const c=RL.c,r=R();let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}
 box.className='rollwrap';
 if(RL.res){box.innerHTML='<div class="parch rolld">'+rollResultHtml()+'</div>';bindResult();return;}
 const tabs=[['char','Характеристика'],['skill','Навык'],['attack','Атака оружием'],['custom','Свой бросок d100'],['dice','🎲 Кубы (1d10, 2d6…)']];
 let h='<div class="parch rolld"><button class="rm" id="rl-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">'+(RL.action?E(RL.action):'Бросок')+'</h2>';
 {const na=CONDS.filter(d=>d.noact&&condN(c,d.k));if(na.length)h+='<div class="note warnn" style="margin:4px 0 8px">'+na.map(d=>d.ic+' <b>'+E(d.n)+':</b> '+E(d.noact)).join('<br>')+'</div>';}
 h+=mgPanel();if(!mgMode())h+='<div class="rtabs">'+tabs.map(t=>'<span class="opt'+(RL.kind===t[0]?' on':'')+'" data-rk="'+t[0]+'">'+t[1]+'</span>').join('')+'</div>';
 if(RL.kind==='char')h+='<div class="rpick">'+CK.map((k,i)=>'<span class="opt'+(RL.sel===i?' on':'')+'" data-rs="'+i+'">'+r.chars[i][1]+' <b>'+chVal(c,i)+'</b></span>').join('')+'</div>';
 if(RL.kind==='skill'&&mgMode()){const v=skillVal(c,RL.sel);h+='<p class="mut" style="margin:4px 0">Проверка: <b>'+E(RL.sel)+' '+(v.v??'')+'</b></p>';}
 else if(RL.kind==='skill'){const rows=[...new Set([...r.basic.filter(b=>!r.groups.includes(b)||b==='Рукопашный бой').map(b=>b==='Рукопашный бой'?'Рукопашный бой (основное)':b),...Object.keys(c.skills||{})])].sort((a,b)=>a.localeCompare(b,'ru'));
  h+='<input id="rl-q" placeholder="Найти навык…" value="'+E(RL.q||'')+'" style="margin:4px 0 6px"><div class="rpick" style="max-height:170px;overflow:auto">'+rows.filter(s=>!RL.q||lc(s).includes(lc(RL.q))).map(s=>{const v=skillVal(c,s);return '<span class="opt'+(RL.sel===s?' on':'')+(v.v==null?' dis':'')+'" data-rs="'+E(s)+'" title="'+(v.v==null?'Навык не изучен — проверка невозможна':'')+'">'+E(s)+' <b>'+(v.v==null?'—':v.v)+'</b></span>';}).join('')+'</div>';}
 if(RL.kind==='attack'){h+=(c.weapons||[]).length?'<div class="rpick">'+c.weapons.map((w,i)=>{const sv=skillVal(c,weaponSkill(w));return '<span class="opt'+(RL.weapon===i?' on':'')+'" data-rw="'+i+'">'+E(w.name||'Оружие')+' <b>'+(sv.v!=null?sv.v:chVal(c,sv.ci))+'</b><span class="mut"> · урон '+(weaponDamage(c,w)??E(w.dmg))+'</span></span>';}).join('')+'</div>':'<p class="mut">В листе нет оружия — добавь его в разделе «Оружие».</p>';
  const w=(c.weapons||[])[RL.weapon];if(w){h+='<div class="rpick" style="margin-top:4px"><span class="mut" style="align-self:center">Цель:</span>'+['A','L','S'].map(z=>'<span class="opt'+((RL.tsize||'A')===z?' on':'')+'" data-tz="'+z+'">'+SIZE_N[z]+'</span>').join('')+'</div>';const sv=skillVal(c,weaponSkill(w));h+='<p class="mut" style="margin:4px 0">Проверка: <b>'+E(weaponSkill(w))+'</b>'+(sv.trained||c.beast?'':' — навык не изучен, бросок по характеристике «'+r.chars[sv.ci][1]+'»')+'. Защитник отвечает встречной проверкой (рукопашный бой, уклонение).</p>';}}
 if(RL.kind==='attack'){const w0=(c.weapons||[])[RL.weapon];const Q=w0?qualsOf(w0.q):[];if(Q.length)h+='<div class="qmini">'+Q.map(f=>'<span class="sym" title="'+E(f[1][1])+'">'+E(f[0])+'</span>').join('')+'<span class="mut" style="font-size:12px"> — наведи, чтобы прочитать'+(skillKey(c,weaponSkill(w0))?'':'; без навыка достоинства не работают, изъяны — да')+'</span></div>';}
 if(RL.kind==='custom')h+='<div class="grid g2"><div><label>Что проверяем</label><input id="rl-cn" value="'+E(RL.customN||'')+'"></div><div><label>Порог</label><input id="rl-ct" type="number" class="num" value="'+E(RL.customT||'')+'"></div></div>';
 h+='<h3><span>Сложность</span></h3><div class="rpick">'+r.difficulty.map(d=>'<span class="opt'+(RL.diff===d[1]?' on':'')+'" data-rd="'+d[1]+'">'+d[0]+' '+(d[1]>0?'+':'')+d[1]+'</span>').join('')+'</div>';
 h+='<h3><span>Модификаторы</span></h3><div id="rl-mods">'+rollModsList().map(m=>'<div class="rmod'+(m.on?'':' off')+'">'+(m.lock?'<span class="rmk">●</span>':'<input type="checkbox" data-rm="'+m.k+'"'+(m.on?' checked':'')+'>')+'<span class="rml">'+E(m.label)+(m.preset?' <span class="mut" style="font-size:12px">· из действия</span>':'')+'</span><b class="rmv">'+(m.tsl?'+'+m.tsl+' УУ':m.dmg?'+'+m.dmg+' ур.':m.sl!=null?m.sl+' УУ':(m.v>0?'+':'')+m.v)+'</b>'+(m.custom!=null?'<button class="rm" data-rmd="'+m.custom+'">✕</button>':'')+'</div>').join('')+'</div>';
 h+='<div class="rowx" style="margin-top:6px;flex-wrap:wrap"><input id="rl-ml" placeholder="Свой модификатор (за что)" style="flex:1;min-width:160px"><button class="plus" data-mv="-10">−</button><b id="rl-mvv" style="min-width:34px;text-align:center">'+(RL.mv>0?'+':'')+(RL.mv||0)+'</b><button class="plus" data-mv="10">+</button><button class="btn g s" id="rl-madd">Добавить</button></div>';
 const combat=RL.kind==='attack'||RL.combat;
 const nC=r.combatMods.filter((m,i)=>RL.mods['c'+i]).length;
 h+='<details class="cmods"'+(RL.cOpen?' open':'')+'><summary class="mut" style="cursor:pointer;margin-top:10px">Боевые модификаторы из книги'+(nC?' (выбрано: '+nC+')':'')+' ▸</summary><div style="columns:2;column-gap:18px;margin-top:6px">'+r.combatMods.map((m,i)=>'<label class="cml"><input type="checkbox" data-cm="'+i+'"'+(RL.mods['c'+i]?' checked':'')+'> <b>'+(m[0]>0?'+':'')+m[0]+'</b> '+E(m[1])+'</label>').join('')+'</div></details>';
 h+=oppHtml();
 const base0=rollTargetBase(),sum=rollModsList().filter(m=>m.on).reduce((a,m)=>a+m.v,0);
 h+='<div class="rfoot"><div>'+(base0==null?'<span class="mut">Выбери, что проверяешь</span>':'Порог: <b class="chv" style="font-size:26px">'+Math.max(0,base0+sum)+'</b> <span class="mut">= '+base0+(sum?(sum>0?' + ':' − ')+Math.abs(sum):'')+'</span>')+'</div><button class="btn" id="rl-go"'+(base0==null?' disabled':'')+'>🎲 Бросить!</button></div></div>';
 box.innerHTML=h;bindRoll();}
function bindRoll(){const box=q('rollbox'),c=RL.c;
 q('rl-x').onclick=()=>box.remove();box.onclick=e=>{if(e.target===box)box.remove();};
 bindOpp();
 box.querySelectorAll('[data-rk]').forEach(e=>e.onclick=()=>{if(e.dataset.rk==='dice'){openDice(c);return;}RL.kind=e.dataset.rk;RL.sel=null;RL.opp=null;if(RL.kind==='attack'&&RL.weapon==null&&(c.weapons||[]).length)RL.weapon=0;drawRoll();});
 box.querySelectorAll('[data-rs]').forEach(e=>e.onclick=()=>{RL.sel=RL.kind==='char'?+e.dataset.rs:e.dataset.rs;drawRoll();});
 box.querySelectorAll('[data-rw]').forEach(e=>e.onclick=()=>{RL.weapon=+e.dataset.rw;RL.opp=null;drawRoll();});
 box.querySelectorAll('[data-tz]').forEach(e=>e.onclick=()=>{RL.tsize=e.dataset.tz;drawRoll();});
 box.querySelectorAll('[data-rd]').forEach(e=>e.onclick=()=>{RL.diff=+e.dataset.rd;drawRoll();});
 box.querySelectorAll('[data-rm]').forEach(e=>e.onchange=()=>{const k=e.dataset.rm;if(k==='adv')RL.adv=e.checked;else if(k==='aim')RL.mods.aim=e.checked;else if(k==='gd'||k==='sm')RL.mods[k]=e.checked;else if(k[0]==='c'||k[0]==='o'||k==='dL'||k.startsWith('k_')||k.startsWith('tc_')||k.startsWith('t:')||k.startsWith('d:')||k.startsWith('m:')||k.startsWith('ma:'))RL.mods[k]=e.checked;else if(k[0]==='u')RL.custom[+k.slice(1)].on=e.checked;else if(k[0]==='p')RL.preset[+k.slice(1)].on=e.checked;drawRoll();});
 box.querySelectorAll('[data-rmd]').forEach(e=>e.onclick=()=>{RL.custom.splice(+e.dataset.rmd,1);drawRoll();});
 box.querySelectorAll('[data-cm]').forEach(e=>e.onchange=()=>{RL.mods['c'+e.dataset.cm]=e.checked;drawRoll();});
 box.querySelectorAll('[data-mv]').forEach(e=>e.onclick=()=>{RL.mv=(RL.mv||0)+(+e.dataset.mv);RL.ml=q('rl-ml').value;drawRoll();q('rl-ml').value=RL.ml||'';});
 q('rl-madd').onclick=()=>{const l=q('rl-ml').value.trim();if(!RL.mv){toast('Выстави значение кнопками − / +');return;}RL.custom.push({l,v:RL.mv,on:true});RL.mv=0;RL.ml='';drawRoll();};
 if(q('rl-q'))q('rl-q').oninput=e=>{RL.q=e.target.value;drawRoll();const i=q('rl-q');i.focus();i.setSelectionRange(i.value.length,i.value.length);};
 if(q('rl-cn'))q('rl-cn').oninput=e=>RL.customN=e.target.value;
 if(q('rl-ct'))q('rl-ct').oninput=e=>{RL.customT=e.target.value;};if(q('rl-ct'))q('rl-ct').onchange=()=>drawRoll();
 box.querySelectorAll('.cmods').forEach(e=>e.ontoggle=()=>RL.cOpen=e.open);
 mgBindPanel();q('rl-go').onclick=doRoll;}
function doRoll(){const c=RL.c,r=R();const base0=rollTargetBase();if(base0==null)return;
 const pr=oppPrepare();if(pr===null)return;const opp=pr.opp||null;
 const mods=rollModsList().filter(m=>m.on),sum=mods.reduce((a,m)=>a+m.v,0),T=Math.max(0,base0+sum);const tslM=mods.filter(m=>m.tsl),dmgM=mods.filter(m=>m.dmg);
 const d=d100();let ok=d<=T;let sl=tens(T)-tens(d===100?100:d);
 if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;const slAdj=mods.filter(m=>m.sl).reduce((a,m)=>a+m.sl,0);sl+=slAdj;const over100=ok&&base0>100?Math.floor((base0-100)/10):0;sl+=over100;
 const dbl=d%11===0||d===100;const attack=RL.kind==='attack',w=attack?c.weapons[RL.weapon]:null;
 const res={d,T,base:base0,sum,mods:mods.map(m=>[m.label,m.sl!=null?m.sl+' УУ':m.v]).concat(over100?[['Навык выше 100 (стр. 151)','+'+over100+' УУ']]:[]),ok,rok:ok,sl,dbl,attack,slAdj,over100};
 if(attack&&w){const maQ=' '+mods.filter(m=>m.maq).map(m=>m.maq).join(' ').toLowerCase(),maOn=talLvl(c,'Боевые искусства')&&isFist(w),q0=lc(w.q||'')+maQ,gq=!!skillKey(c,weaponSkill(w));if(gq&&/(^|[^е])точное/.test(q0)&&!/неточн/.test(q0)&&ok){sl+=1;res.sl=sl;res.mods.push(['Точное оружие','+1 УУ']);}if(/неточн/.test(q0)){sl-=1;res.sl=sl;res.mods.push(['Неточное оружие','−1 УУ']);}}
 if(ok&&tslM.length){const a=tslM.reduce((x,m)=>x+m.tsl,0);sl+=a;res.sl=sl;tslM.forEach(m=>res.mods.push([m.label.replace(/: \+\d+ УУ при успехе$/,''),'+'+m.tsl+' УУ']));}
 /* модификаторы УУ могут перевернуть результат: итог ниже 0 — провал, выше 0 — успех */
 if(ok&&sl<0){ok=false;res.ok=res.rok=false;res.flip='f';}else if(!ok&&sl>0){ok=true;res.ok=res.rok=true;res.flip='s';}res.sl=sl;
 let what=RL.kind==='char'?r.chars[RL.sel][1]:RL.kind==='skill'?RL.sel:attack?(w.name+' · '+weaponSkill(w)):(RL.customN||'Свой бросок');
 res.what=(RL.action?RL.action+': ':'')+what;
 if(opp){oppResolve(opp,sl,base0);res.opp=opp;}
 const win=opp?opp.win===true:ok;
 const sname=RL.kind==='skill'?RL.sel:attack?weaponSkill(w):null;res.tal=[];res.flipT=talFlipOpts(Object.assign({},res,{ok:win,opp}));res.unitT=talUnitOpts(Object.assign({},res,{ok:win}));res.tnotes=talNotes(c,Object.assign({},res,{ok:win}));
 if(attack){const maQ2=' '+mods.filter(m=>m.maq).map(m=>m.maq).join(' ').toLowerCase(),qs=lc(w.q||'')+maQ2,soft=(/щадящ/.test(qs)&&!(talLvl(c,'Боевые искусства')&&isFist(w)))||!skillKey(c,weaponSkill(w)),heavy=/массивн/.test(qs);if(win){const eff=opp?Math.max(0,opp.diff):sl;res.hit=hitZone(d);const dm0=weaponDamage(c,w),dm=dm0!=null?dm0+dmgM.reduce((a,m)=>a+m.dmg,0):null;res.dmg=dm!=null?dm+eff:null;if(dmgM.length&&dm!=null)res.dmgTal=dmgM.map(m=>m.label.split(':')[0].replace('⚔ ','')+' +'+m.dmg).join(', ');res.crit=dbl&&ok;if(!res.crit&&ok&&skillKey(c,weaponSkill(w))&&/пронзающ/.test(qs)&&d%10===0){res.crit=true;res.critWhy='«Пронзающее»: результат кратен 10';}
   const ts=RL.tsize||'A',big=heroSize(c)==='L',u=d%10;res.tsize=ts;
   if(big&&ts!=='L'&&dm!=null){const add=Math.max(eff,u);res.dmg=dm+add;res.dmgNote='урон оружия + '+(u>eff?'единицы на кубике ('+u+')':'УУ')+' — «грозное» против меньшего';
    if(ts==='S'){res.dmg=(dm+add+u)*2;res.dmgNote+=', + единицы ('+u+') — «сокрушающее», и всё ×2 против маленького';}
    if(!isRanged(w))res.deathblow=Math.max(1,B(chVal(c,0)));}
   if(dm!=null&&!soft&&!heavy&&!res.dmgNote){if(/грозн/.test(qs)&&u>eff){res.dmg=dm+u;res.dmgNote='урон оружия + единицы на кубике ('+u+') — «Грозное»';}if(/сокрушающ/.test(qs)){res.dmg+=u;res.dmgNote=(res.dmgNote||'урон оружия + '+(opp?'разница УУ':'УУ'))+' + единицы ('+u+') — «Сокрушающее»';}}
   if(heavy&&/грозн|сокрушающ/.test(qs))res.dmgNote=(res.dmgNote||'урон оружия + УУ')+'; «Массивное»: грозное/сокрушающее — только при атаке с разгона';
   if(opp&&!res.dmgNote)res.dmgNote='урон оружия + разница УУ ('+eff+')';}
  else{res.fumble=(dbl||(/опасн/.test(qs)&&(d%10===9||Math.floor(d/10)%10===9)))&&!ok;if(res.fumble&&!dbl)res.fumbleWhy='«Опасное»: девятка на кубике';res.boom=res.fumble&&d%2===0&&/пороход|инженер|взрыв/.test(lc(w.group||''));}
  if(mods.some(m=>m.label==='Прицелился заранее'))c.aim=false;}
 if(attack&&!win&&!opp&&mods.some(m=>m.k==='sm')&&d<=T+20&&d<96)res.smHit=true;
 res.ok=win;if(dbl&&!(attack&&!opp)){res.dS=ok;res.dF=!ok;}
 res.out=attack?(win?(res.crit?'Удачное попадание!':'Попадание'):(res.fumble?'Неудачный промах!':opp?(opp.win===null?'Ничья':'Удар отражён'):'Промах'))
  :opp?(opp.win===true?'Победа во встречной проверке':opp.win===false?'Поражение во встречной проверке':'Ничья'):outcomeLabel(ok?Math.max(0,sl):Math.min(-1,sl));
 if(!attack&&dbl&&!mgMode())res.out+=ok?' · дубль: невероятный успех ✦ (доп. правило, с. 153)':' · дубль: ужасающий провал ✖ (доп. правило, с. 153)';
 if(mgMode())mgResolve(res);
 RL.res=res;sendDiscord(c,res);(c.rolls=c.rolls||[]).unshift({t:Date.now(),w:res.what,d,T,sl,ok:win,o:res.out+(opp?' (vs '+opp.name+')':'')+(res.hit?' · '+res.hit.z:'')+(res.dmg!=null&&win?' · урон '+res.dmg:'')});c.rolls=c.rolls.slice(0,40);svc(c);
 drawRoll();}
function rollResultHtml(){const x=RL.res;const slT=(x.sl>0?'+':'')+x.sl;
 let h='<button class="rm" id="rl-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><div class="mut" style="text-align:center">'+E(x.what)+'</div>';
 h+='<div class="rbig '+(x.ok?'ok':'fail')+' roll">'+String(x.d===100?'00':x.d).padStart(2,'0')+'</div>';
 h+='<div style="text-align:center" class="mut">порог '+x.T+' = '+x.base+(x.sum?(x.sum>0?' + ':' − ')+Math.abs(x.sum):'')+'</div>';
 h+='<div class="rverd '+(x.ok?'ok':'fail')+'">'+E(x.out)+'</div><div style="text-align:center;font-family:Kurale,serif;font-size:20px">Уровень успеха: <b>'+slT+'</b>'+(x.tal&&x.tal.length?' <span class="mut" title="'+E(x.tal.map(t=>t.t).join(', '))+'">(+ таланты: до +'+x.tal.reduce((a,t)=>a+t.n,0)+')</span>':'')+'</div>';
 if(x.flipT&&x.flipT.length){const dd=x.d===100?100:x.d,rv=(dd%10)*10+Math.floor(dd/10)%10,rvv=rv===0?100:rv;h+='<div class="note" style="text-align:center">'+x.flipT.map(f=>'🎓 <b>'+E(f.t)+'</b>'+(f.cond?' <span class="mut">('+E(f.cond)+')</span>':'')).join('<br>')+'<br>'+(rvv<=x.T?'<button class="btn s" id="rl-tflip">Перевернуть: '+String(dd===100?'00':dd).padStart(2,'0')+' → '+String(rvv===100?'00':rvv).padStart(2,'0')+' — успех</button>':'<span class="mut">Перевёрнутое число ('+String(rvv===100?'00':rvv).padStart(2,'0')+') тоже не проходит — талант не поможет.</span>')+'</div>';}
 if(x.unitT&&x.unitT.length)h+='<div class="note" style="text-align:center">'+x.unitT.map(f=>'🎓 <b>'+E(f.t)+'</b>'+(f.cond?' <span class="mut">('+E(f.cond)+')</span>':'')).join('<br>')+'<br><button class="btn s" id="rl-tunit">Взять единицы кубика: УУ = '+x.unitT[0].u+'</button></div>';
 if(x.tnotes&&x.tnotes.length)h+='<div class="mut" style="text-align:center;margin:6px 0">'+x.tnotes.map(E).join('<br>')+'</div>';
 if(x.flip)h+='<p class="mut" style="text-align:center">Модификаторы уровня успеха '+(x.flip==='s'?'вытянули провал в <b>успех</b>':'превратили успех в <b>провал</b>')+'.</p>';
 if(x.over100)h+='<p class="mut" style="text-align:center">Значение выше 100: +'+x.over100+' УУ (стр. 151).</p>';
 h+=oppResultHtml(x);h+=mgResultHtml(x);
 if(!x.attack&&!x.mg&&(x.dS||x.dF))h+='<div class="note'+(x.dF?' warnn':'')+'" style="text-align:center">Дубль ('+String(x.d===100?'00':x.d).padStart(2,'0')+'): '+(x.dS?'<b>Невероятный успех!</b> По правилам нашего стола дубль работает в любой проверке: ведущий добавляет заметную удачу сверх обычного успеха':'<b>Ужасающий провал!</b> По правилам нашего стола дубль работает в любой проверке: ведущий добавляет заметную беду сверх обычного провала')+' (стр. 150).</div>';
 if(x.smHit)h+='<div class="note warnn" style="text-align:center"><b>Шальной выстрел:</b> промах случился из-за штрафа −20 — пуля или стрела попадает в <b>противника цели</b> (случайного, если их несколько). Урон — по решению ведущего (стр. 159).</div>';
 if(RL.condRm&&x.rok&&condN(RL.c,RL.condRm))h+='<div class="note" style="text-align:center"><button class="btn s" id="rl-crm">Снять '+(1+Math.max(0,x.sl))+' — '+E(CMAP[RL.condRm].n)+'</button></div>';
 if(x.attack&&x.ok){h+='<div class="note" style="text-align:center">Зона попадания: <b>'+x.hit.z+'</b> <span class="mut">(перевёрнуто '+String(x.d%100).padStart(2,'0')+' → '+String(x.hit.v===100?'00':x.hit.v).padStart(2,'0')+')</span>'+(x.dmg!=null?'<br>Урон: <b>'+x.dmg+'</b> <span class="mut">= '+(x.dmgNote||'урон оружия + УУ')+(x.dmgTal?'; таланты: '+E(x.dmgTal):'')+'; цель вычтет РВ и КБ</span>':'')+(x.deathblow?'<br><b>Смертельный удар:</b> можешь шагнуть на место цели и атаковать другого, меньшего противника — до '+x.deathblow+' раз за ход, каждого не больше раза.':'')+'</div>';
  if(x.crit)h+='<div class="note warnn" style="text-align:center"><b>Удачное попадание:</b> противник получает травму'+(x.critWhy?' <span class="mut">('+E(x.critWhy)+')</span>':'')+'. <button class="btn s" id="rl-crit">🎲 Травма: '+x.hit.z+'</button><div id="rl-critr"></div></div>';
  h+='<p class="mut" style="text-align:center">Победа во встречной проверке даёт +1 преимущество. <button class="btn g s" id="rl-adv">+1 преимущество</button></p>';}
 if(x.attack&&!x.ok&&x.fumble)h+='<div class="note warnn" style="text-align:center"><b>Неудачный промах'+(x.fumbleWhy?' <span class="mut">('+E(x.fumbleWhy)+')</span>':'')+':</b> <button class="btn s" id="rl-fum">🎲 Таблица несчастий</button><div id="rl-fumr"></div>'+(x.boom?'<div style="margin-top:6px"><b>Взрывная осечка!</b> Оружие взрывается в руках: обычный урон по основной руке, УУ — по единицам кубика; оружие уничтожено.</div>':'')+'</div>';
 h+='<div class="mut" style="text-align:center;margin-top:8px;font-size:13px">'+(dcURL(RL.c)?(x.dc==='ok'?'✓ отправлено в Discord':x.dc==='err'?'⚠ в Discord не ушло':'… отправляю в Discord'):'Discord не подключён — «⋯» → Discord')+'</div>';
 h+='<div class="rowx" style="justify-content:center;margin-top:14px"><button class="btn g" id="rl-again">Ещё раз</button>'+(RL.macro||RL.c.beast||x.mg?'':'<button class="btn g" id="rl-mac">☆ В макросы</button>')+'<button class="btn" id="rl-done">Готово</button></div>';
 return h;}
function bindResult(){const box=q('rollbox'),c=RL.c,r=R();const back=()=>{box.remove();c.beast?bBack():renderSheet();};q('rl-x').onclick=q('rl-done').onclick=back;box.onclick=e=>{if(e.target===box)back();};
 q('rl-again').onclick=()=>{RL.res=null;drawRoll();};mgBindResult();
 if(q('rl-mac'))q('rl-mac').onclick=()=>{const n=prompt('Название макроса:',RL.res.what);if(!n)return;(c.macros=c.macros||[]).push({n,cfg:macroCfg()});save();toast('Макрос «'+n+'» сохранён — кнопка появилась над листом (☆ Макросы — включить/выключить)');q('rl-mac').disabled=true;};
 if(q('rl-crit'))q('rl-crit').onclick=()=>{const z=RL.res.hit.z,v=d100(),T=r.injuries[z.includes('рук')?'Руки':z.includes('ног')?'Ноги':z],x=T.find(t=>v>=t[0]&&v<=t[1]);q('rl-critr').innerHTML='<p><b>'+v+': '+E(x[2])+'</b> (урон '+x[3]+') — '+E(x[4])+'</p>';q('rl-crit').disabled=true;};
 if(q('rl-fum'))q('rl-fum').onclick=()=>{const v=d100(),x=r.fumbles.find(t=>v>=t[0]&&v<=t[1]);q('rl-fumr').innerHTML='<p><b>'+v+':</b> '+E(x[2])+'</p>';q('rl-fum').disabled=true;};
 if(q('rl-adv'))q('rl-adv').onclick=()=>{advSet(c,(c.advantage||0)+1);svc(c);q('rl-adv').disabled=true;toast('Преимущество: '+c.advantage);};
 if(q('rl-tflip'))q('rl-tflip').onclick=()=>{const x=RL.res,dd=x.d===100?100:x.d,rv=(dd%10)*10+Math.floor(dd/10)%10,v=rv===0?100:rv;x.d=v;x.ok=x.rok=true;x.sl=Math.max(0,tens(x.T)-tens(v));if(x.flipT.every(f=>f.t==='Полевая перевязка'||f.t==='Рулевой'))x.sl=Math.min(1,x.sl);x.out=outcomeLabel(x.sl)+' (перевёрнуто талантом '+x.flipT.map(f=>f.t).join('/')+')';x.flipT=[];x.unitT=talUnitOpts(x);drawRoll();};
 if(q('rl-tunit'))q('rl-tunit').onclick=()=>{const x=RL.res;x.sl=x.unitT[0].u;x.out=outcomeLabel(x.sl)+' (единицы кубика — '+x.unitT[0].t+')';x.unitT=[];drawRoll();};
 if(q('rl-crm'))q('rl-crm').onclick=()=>{const k=RL.condRm,n=1+Math.max(0,RL.res.sl);condSet(c,k,condN(c,k)-n);svc(c);q('rl-crm').disabled=true;q('rl-crm').textContent='Снято ✓';};}

/* каталог действий (как у Кузи: кнопка сверху → перечень с условиями) */
const AGROUPS=[['atk','Атаки'],['def','Защита — в ответ на атаку'],['grap','🤼 Клинч (с. 163)'],['prep','Подготовка и перемещение'],['test','Проверки и психика'],['magic','Магия и молитвы'],['luck','Удача и судьба']];
const AT={act:'Действие',move:'Перемещение',free:'Свободно',resp:'В ответ',ext:'Несколько раундов'};
const meleeIdx=c=>(c.weapons||[]).findIndex(w=>!isRanged(w)),rangedIdx=c=>(c.weapons||[]).findIndex(isRanged);
const ACTCAT=[
 {g:'atk',n:'Атака в ближнем бою',t:'act',w:'melee',when:'Ты в ближнем бою с противником (вплотную).',how:'Встречная проверка: твой рукопашный бой против защиты цели (рукопашный бой или уклонение). Больше УУ — попал. Победитель получает +1 преимущество. Урон = урон оружия + твой УУ; цель вычитает РВ и КБ зоны.',test:'Рукопашный бой (группа оружия)',go:c=>({kind:'attack',weapon:meleeIdx(c)})},
 {g:'atk',n:'Атака с разгона',t:'act',w:'melee',when:'В начале хода ты не в ближнем бою и можешь добежать до противника (в пределах бега).',how:'Перемещение и атака в одном ходу. За натиск сразу +1 преимущество, затем обычная атака в ближнем бою.',test:'Рукопашный бой',fx:c=>{c.advantage=(c.advantage||0)+1;},go:c=>({kind:'attack',weapon:meleeIdx(c)})},
 {g:'atk',n:'Прицельный удар в зону',t:'act',w:'any',when:'Хочешь попасть в конкретную часть тела.',how:'Атака со сложностью на шаг тяжелее (−20). При успехе попадание приходится в выбранную зону вместо перевёрнутого броска.',test:'Рукопашный бой или стрельба',mods:[['Прицельный удар в выбранную зону',-20]],go:c=>({kind:'attack',weapon:Math.max(0,meleeIdx(c))})},
 {g:'atk',n:'Стрельба',t:'act',w:'ranged',when:'Оружие дальнего боя заряжено. В ближнем бою можно стрелять только из оружия с достоинством «пистолет».',how:'Обычная проверка стрельбы, защититься рукопашным боем от выстрела нельзя (только большим щитом). При попадании +1 преимущество. Учитывай дистанцию, размер цели, укрытие.',test:'Стрельба (группа оружия)',go:c=>({kind:'attack',weapon:rangedIdx(c)})},
 {g:'atk',n:'Стрельба после прицеливания',t:'act',w:'ranged',when:'В прошлый ход ты потратил действие на «Прицелиться».',how:'Как стрельба, но с +20 (заурядная сложность).',test:'Стрельба',need:c=>c.aim?null:'Сначала «Прицелиться»',go:c=>({kind:'attack',weapon:rangedIdx(c)})},
 {g:'grap',n:'Войти в клинч',t:'act',w:'none',when:'Ты в ближнем бою и хочешь сцепиться с противником, чтобы сковать его. Объяви клинч ДО броска.',how:'Атака без оружия встречной проверкой рукопашного боя (кулачное). Урона нет. Победил — вы в клинче, противник получает «Обездвижен». Потом отметь клинч действием «Клинч: отметить начало / конец».',test:'Рукопашный бой (кулачное) — встречная',need:c=>c.grap?'Ты уже в клинче':null,go:c=>({kind:'skill',sel:skillKey(c,'Рукопашный бой (кулачное)')||'Рукопашный бой (кулачное)',label:'Вход в клинч'})},
 {g:'grap',n:'Клинч: отметить начало / конец',t:'free',when:'Ты вошёл в клинч (сам или тебя схватили) — или вышел из него.',how:'Ставит или снимает в листе отметку «в клинче». Пока она стоит, доступны действия клинча, а на листе видно, что ты сцеплен.',info:c=>c.grap?'сейчас: в клинче':'сейчас: не в клинче',fx:c=>{c.grap=!c.grap;logEvent(c,'🤼 '+(c.name||'Герой'),c.grap?'сцепился в клинче':'вышел из клинча');},done:'Отметка клинча переключена'},
 {g:'grap',n:'Клинч: борьба (встречная Силы)',t:'act',when:'Ты в клинче, и это твоё действие на ход.',how:'Встречная проверка Силы. Победитель выбирает одно: урон [рейтинг Силы + УУ] без учёта брони (зона — по броску Силы), ещё одно «Обездвижен» противнику или снять с себя [1 + УУ] «Обездвижен». Проигравший беспомощно барахтается, а противник получает +1 Преимущество. Ведущий может разрешить вместо Силы другой навык: Язык (магический), Обаяние, Лидерство.',test:'Сила — встречная',need:c=>c.grap?null:'Сначала отметь, что ты в клинче',go:c=>({kind:'char',sel:2,label:'Борьба в клинче'})},
 {g:'grap',n:'Клинч: победа — урон',t:'free',when:'Ты победил во встречной проверке Силы в клинче и выбрал урон.',how:'Спросит твой УУ и посчитает урон: рейтинг Силы + УУ. Броня цели не учитывается, вычитается только её рейтинг Выносливости. Зона — по перевёрнутому результату проверки Силы.',need:c=>c.grap?null:'Ты не в клинче',fx:c=>{const v=prompt('Твой УУ во встречной проверке Силы:','1');if(v==null)return;const sl=Math.max(0,parseInt(v)||0),d=B(chVal(c,2))+sl;logEvent(c,'🤼 '+(c.name||'Герой')+' — урон в клинче',d+' урона (рейтинг Силы '+B(chVal(c,2))+' + УУ '+sl+'). Броня не защищает, цель вычитает только рейтинг Выносливости.');toast('Урон в клинче: '+d+' (броня не учитывается)');},done:'Урон записан'},
 {g:'grap',n:'Клинч: победа — обездвижить противника',t:'free',when:'Ты победил во встречной проверке Силы и решил связать противника сильнее.',how:'Противник получает ещё одно состояние «Обездвижен». Запись уйдёт в журнал и Discord, состояние противнику ставит ведущий.',need:c=>c.grap?null:'Ты не в клинче',fx:c=>{logEvent(c,'🤼 '+(c.name||'Герой'),'в клинче: противник получает ещё одно «Обездвижен»');},done:'Записано: противнику +1 «Обездвижен»'},
 {g:'grap',n:'Клинч: победа — освободиться',t:'free',when:'Ты победил во встречной проверке Силы и хочешь вырваться.',how:'Спросит УУ и снимет с тебя [1 + УУ] состояний «Обездвижен». Если их не осталось и противник тебя больше не держит — отметь конец клинча.',need:c=>condN(c,'ent')?null:'На тебе нет «Обездвижен»',fx:c=>{const v=prompt('Твой УУ во встречной проверке Силы:','0');if(v==null)return;const k=1+Math.max(0,parseInt(v)||0),was=condN(c,'ent');condSet(c,'ent',was-k,true);toast('Снято «Обездвижен»: '+Math.min(was,k));},done:'Готово'},
 {g:'grap',n:'Клинч: выйти перемещением',t:'move',when:'В начале твоего хода у тебя больше Преимуществ, чем у противника по клинчу.',how:'Ты просто выходишь из клинча своим перемещением, без проверки. Иначе остаётся только борьба (встречная Силы).',need:c=>c.grap?null:'Ты не в клинче',fx:c=>{c.grap=false;logEvent(c,'🤼 '+(c.name||'Герой'),'вышел из клинча перемещением (больше Преимуществ)');},done:'Вышел из клинча'},
 {g:'atk',n:'Безоружная атака / захват',t:'act',w:'none',when:'Нет оружия в руках или хочешь схватить противника.',how:'Встречная проверка рукопашного боя (кулачное). Урон РС + УУ (щадящий). Захват: победа во встречной проверке — цель «обездвижена», пока не вырвется встречной проверкой силы. По правилам нашего стола (стр. 160) ведущий может разрешить в захвате другой навык вместо силы — например, магию, обаяние или лидерство.',test:'Рукопашный бой (кулачное)',go:c=>({kind:'skill',sel:'Рукопашный бой (кулачное)'})},
 {g:'atk',n:'Сражение накоротке',t:'act',w:'melee',when:'Ты в ближнем бою и хочешь сблизиться с противником вплотную (или он пытается сделать это с тобой).',how:'Дополнительное правило книги «Длина оружия и сражение накоротке» (глава «Руководство покупателя», раздел об оружии). Действие: встречная проверка рукопашного боя. Победитель выбирает — продолжить бой как прежде или перейти накоротке. Накоротке любое оружие длиннее короткого считается импровизированным. Выйти из сражения накоротке можно, только выйдя из ближнего боя или сбив противника с ног. После броска отметь итог действием «Накоротке: перейти / выйти».',test:'Рукопашный бой — встречная',go:c=>{const w=(c.weapons||[])[AUI.w];const k=(w&&skillKey(c,weaponSkill(w)))||skillKey(c,'Рукопашный бой (основное)')||'Рукопашный бой (основное)';return {kind:'skill',sel:k,label:'Сражение накоротке'};}},
 {g:'atk',n:'Накоротке: перейти / выйти',t:'free',when:'Встречная проверка решена: победитель выбрал бой накоротке — или вы из него вышли.',how:'Переключает в листе отметку «накоротке». Пока она стоит, при атаке оружием длиннее короткого бросок напомнит, что оно импровизированное (урон +РС+1, «Щадящее»: КБ цели вдвое больше).',fx:c=>{c.closeIn=!c.closeIn;},done:'Отметка «накоротке» переключена'},
 {g:'def',n:'Защита оружием или щитом',t:'resp',when:'Тебя атакуют в ближнем бою. Отдельного действия не тратит.',how:'Встречная проверка рукопашного боя против атаки. Победил — атака отражена и +1 преимущество тебе; при дубле на успехе — удачное попадание и по атакующему.',test:'Рукопашный бой',go:c=>({kind:'skill',sel:skillKey(c,'Рукопашный бой (основное)')||'Рукопашный бой (основное)'})},
 {g:'def',n:'Уклонение',t:'resp',when:'Тебя атакуют в ближнем бою, или стреляют в пределах ближней дистанции оружия.',how:'Встречная проверка уклонения против атаки. Сбитым с ног или верхом — тяжёлая (−20).',test:'Уклонение',go:c=>({kind:'skill',sel:'Уклонение'})},
 {g:'def',n:'Защита другим навыком',t:'resp',when:'Ведущий позволяет ответить запугиванием, обаянием, лидерством и т. п.',how:'Встречная проверка выбранного навыка против атаки. Удачного попадания по атакующему такая защита не даёт.',test:'Любой навык',go:c=>({kind:'skill'})},
 {g:'prep',n:'Прицелиться',t:'act',when:'У тебя оружие дальнего боя и есть время.',how:'Тратит действие без проверки. Следующий выстрел получит +20. Отметка держится до выстрела.',fx:c=>{c.aim=true;},done:'Прицелился: +20 к следующему выстрелу'},
 {g:'def',n:'Уход в защиту',t:'act',when:'Хочешь продержаться: тратишь действие на оборону (стр. 155, принято за нашим столом).',how:'Действие без проверки. До начала твоего следующего хода +20 ко всем проверкам защиты выбранным навыком (рукопашный бой или уклонение). Отметка снимается кнопкой в начале твоего хода.',fx:c=>{c.guard=true;},done:'Ушёл в защиту: +20 к защите до следующего хода'},
 {g:'def',n:'Выйти из защиты',t:'free',when:'Начался твой новый ход, а ты уходил в защиту.',how:'Снимает бонус +20 от ухода в защиту.',fx:c=>{c.guard=false;},done:'Бонус защиты снят'},
 {g:'prep',n:'Перезарядка',t:'act',w:'ranged',when:'Оружие с достоинством «перезарядка (N)» разряжено.',how:'Продолжительная проверка стрельбы: накопи N уровней успеха (по броску за действие) — оружие заряжено. Без этого достоинства перезарядка не нужна.',test:'Стрельба',go:c=>({kind:'attack',weapon:rangedIdx(c),label:'Перезарядка'})},
 {g:'prep',n:'Перемещение',t:'move',when:'Каждый ход, вдобавок к действию.',how:'Шагом — до 2 × Скорость ярдов, бегом — до 4 × Скорость (бег тратит и действие). Подняться, если сбит с ног, — это всё перемещение хода.',info:c=>'Шаг: '+2*moveV(c)+' ярдов · бег: '+4*moveV(c)+' ярдов'},
 {g:'prep',n:'Выход из ближнего боя',t:'move',when:'Хочешь отойти от противника.',how:'Если у тебя больше преимущества, чем у противников, просто уходишь. Иначе — встречная проверка уклонения против их рукопашного боя; провал — остаёшься в бою.',test:'Уклонение',go:c=>({kind:'skill',sel:'Уклонение'})},
 {g:'prep',n:'Преимущество',t:'free',when:'Победа во встречной проверке, натиск, удачный манёвр.',how:'Каждое преимущество даёт +10 ко всем проверкам в бою. Сбрасывается, если ты пропустил удар или ход прошёл без действий против врага.',adv:true},
 {g:'test',n:'Проверка инициативы',t:'free',when:'Начало боя, если ведущий решает бросать очерёдность.',how:'Проверка инициативы, порядок хода — по УУ.',test:'Инициатива',go:c=>({kind:'char',sel:4})},
 {g:'test',n:'Страх и ужас',t:'ext',when:'Встреча с пугающим существом: страх (N) или ужас (N).',how:'Продолжительная проверка хладнокровия: накопи N уровней успеха. Пока не накопил — «испуг»: не можешь приблизиться к источнику без проверки. Ужас — сначала проверка, провал даёт «панику».',test:'Хладнокровие',go:c=>({kind:'skill',sel:'Хладнокровие'})},
 {g:'test',n:'Проверка стойкости',t:'free',when:'Яд, болезнь, усталость, тяжёлая травма, пытка.',how:'Обычная проверка стойкости; сложность и последствия задаёт ведущий или описание эффекта.',test:'Стойкость',go:c=>({kind:'skill',sel:'Стойкость'})},
 {g:'test',n:'Наблюдательность',t:'free',when:'Заметить засаду, ловушку, скрытого врага.',how:'Обычная или встречная проверка (против скрытности).',test:'Наблюдательность',go:c=>({kind:'skill',sel:'Наблюдательность'})},
 {g:'test',n:'Свой бросок кубов',t:'free',when:'Нужно бросить любые кубы: урон, таблицу, 1d10, 2d10, 1d6, 1d100 и т. п.',how:'Пиши выражение вроде 2d10+3 или жми готовые кнопки. Результат уходит в журнал бросков и в Discord группы (если подключён).',test:'—',dice:true},
 {g:'magic',n:'Сотворить заклинание',t:'act',when:'Ты знаешь заклинание и можешь говорить.',how:'Проверка языка (магический): нужно набрать УУ не меньше порога сотворения (ПС). Удобнее кнопкой 🎲 у заклинания во вкладке «Магия»: там порог, гримуар, ингредиент, отдача. Дубль на успехе — удачное сотворение, на провале — слабая отдача.',test:'Язык (магический)',need:c=>skillKey(c,'Язык (магический)')?null:'Нужен навык «Язык (магический)»',go:c=>({kind:'skill',sel:skillKey(c,'Язык (магический)')})},
 {g:'magic',n:'Концентрация',t:'ext',when:'Перед сложным заклинанием — накопить силу ветров магии.',how:'Продолжительная проверка концентрации: накопленные УУ прибавляются к следующей попытке сотворения. Удобнее кнопкой 🌀 у заклинания во вкладке «Магия». Провал с дублем или с 0 на единицах — сильная отдача.',test:'Концентрация',need:c=>Object.keys(c.skills||{}).some(k=>lc(base(k))==='концентрация')?null:'Нужен навык «Концентрация»',go:c=>({kind:'skill',sel:Object.keys(c.skills||{}).find(k=>lc(base(k))==='концентрация')})},
 {g:'magic',n:'Молитва',t:'act',when:'Ты жрец с благословениями или чудесами.',how:'Проверка молитвословия (+0). Удобнее кнопкой 🙏 у молитвы во вкладке «Магия»: там учтены греховность и гнев. Провал с дублем или единицы на кубике не больше греховности — божественный гнев (стр. 218).',test:'Молитвословие',need:c=>skillKey(c,'Молитвословие')?null:'Нужен навык «Молитвословие»',go:c=>({kind:'skill',sel:'Молитвословие'})},
 {g:'luck',n:'Потратить удачу',t:'free',when:'После неудачного броска или чтобы добавить успеха.',how:'1 очко удачи: перебросить проверку или +1 УУ к уже пройденной. Удача восстанавливается в начале сессии до значения судьбы.',need:c=>(c.fortune||0)>0?null:'Удача на нуле',fx:c=>{c.fortune=Math.max(0,(c.fortune||0)-1);},done:'−1 удача'},
 {g:'luck',n:'Сжечь судьбу',t:'free',when:'Неминуемая смерть.',how:'1 очко судьбы навсегда: герой выживает, но выходит из сцены (без сознания, унесён течением…), ведущий решает как. Судьба и удача уменьшаются на 1.',need:c=>(c.fate||0)>0?null:'Судьбы не осталось',confirm:'Сжечь очко судьбы навсегда?',fx:c=>{c.fate=Math.max(0,(c.fate||0)-1);c.fortune=Math.min(c.fortune||0,c.fate);},done:'−1 судьба'},
 {g:'luck',n:'Потратить решимость',t:'free',when:'Страх, состояния, травма, или нужно прийти в себя.',how:'1 очко решимости: снять одно состояние, игнорировать штрафы травмы до конца сцены или пройти проверку психики автоматически. Восстанавливается, когда герой следует мотивации.',need:c=>(c.resolve||0)>0?null:'Решимость на нуле',fx:c=>{c.resolve=Math.max(0,(c.resolve||0)-1);},done:'−1 решимость'}];
const AUI={g:null,sel:null,w:null};
function topBar(c){return '<span class="topact"><button class="btn" id="s-actbtn" title="Бросок и действие"><svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" style="vertical-align:-3px"><rect x="2" y="2" width="14" height="14" rx="2.5"/><circle cx="6" cy="6" r="1" fill="currentColor"/><circle cx="12" cy="6" r="1" fill="currentColor"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg> Действия ▾</button><button class="btn g" id="s-macbtn" title="Макросы: включай нужные — они появятся кнопками здесь">☆ Макросы</button>'+(c.macros||[]).map((m,i)=>m.on===false?'':'<button class="btn s macq" data-mq="'+i+'" title="'+E(macroDesc(c,m.cfg))+'">🎲 '+E(m.n)+'</button>').join('')+'<span class="advchip" title="Преимущество: +10 за каждое к проверкам в бою">✦ <button class="plus" data-advd="-1">−</button><b>'+(c.advantage||0)+'</b><button class="plus" data-advd="1">+</button></span>'+(c.aim?'<span class="advchip on" id="s-aim" title="Нажми, чтобы отменить">◎ +20</span>':'')+((c.fx||[]).length?'<span class="advchip on" title="Действующие эффекты: '+E(c.fx.map(f=>f.n).join(', '))+' — подробности во вкладке «Состояния»">🧪 '+c.fx.length+'</span>':'')+(c.grap?'<span class="advchip on" id="s-grap" title="В клинче. Нажми, чтобы открыть действия клинча" style="cursor:pointer">🤼 клинч</span>':'')+(c.closeIn?'<span class="advchip on" title="Сражение накоротке">⚔ накоротке</span>':'')+'<div class="actmenu hidden" id="s-actmenu"><button data-am="roll">🎲 Совершить бросок</button><button data-am="act">⚔ Совершить действие</button><button data-am="log">📜 Журнал бросков</button><button data-am="mac">☆ Макросы…</button>'+'<button data-am="dc">⚙ Discord…</button></div></span>';}
function openActions(c,sel){AUI.sel=sel==null?AUI.sel:sel;let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const a=AUI.sel!=null?ACTCAT[AUI.sel]:null;
 let h='<div class="parch rolld" style="width:min(760px,95vw)"><button class="rm" id="ac-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">Совершить действие</h2>';
 if(a){const need=a.need&&a.need(c);
  h+='<div class="actsel"><div class="rowx" style="justify-content:space-between"><b class="actname">'+E(a.n)+'</b><span class="badge">'+AT[a.t]+'</span></div>'+
  '<div class="actrow"><span>Когда</span><p>'+E(a.when)+'</p></div><div class="actrow"><span>Как работает</span><p>'+E(a.how)+'</p></div>'+(a.test?'<div class="actrow"><span>Проверка</span><p>'+E(a.test)+'</p></div>':'')+(a.mods?'<div class="actrow"><span>Модификаторы</span><p>'+a.mods.map(m=>E(m[0])+' <b>'+(m[1]>0?'+':'')+m[1]+'</b>').join(', ')+'</p></div>':'')+(a.info?'<div class="actrow"><span>У тебя</span><p><b>'+E(a.info(c))+'</b></p></div>':'');
  if(a.w&&a.w!=='none'){const list=(c.weapons||[]).map((w,i)=>[w,i]).filter(([w])=>a.w==='any'||(a.w==='ranged')===isRanged(w));if(AUI.w==null||!list.some(x=>x[1]===AUI.w))AUI.w=list.length?list[0][1]:null;
   h+='<div class="actrow"><span>Оружие</span><p>'+(list.length?list.map(([w,i])=>'<span class="opt'+(AUI.w===i?' on':'')+'" data-aw="'+i+'">'+E(w.name||'Оружие')+'</span>').join(''):'<i>Нет подходящего оружия в листе</i>')+'</p></div>';}
  if(a.adv)h+='<div class="actrow"><span>Сейчас</span><p class="rowx"><button class="plus" data-advd="-1">−</button><b class="chv">'+(c.advantage||0)+'</b><button class="plus" data-advd="1">+</button><button class="btn g s" data-advd="0">сбросить</button></p></div>';
  h+='<div class="rowx" style="justify-content:flex-end;margin-top:10px">'+(need?'<span class="mut" style="color:var(--rub)">'+E(need)+'</span>':'')+(a.go||a.fx||a.dice?'<button class="btn" id="ac-go"'+(need?' disabled':'')+'>'+(a.go||a.dice?'🎲 Совершить':'✓ Применить')+'</button>':'')+'</div></div>';}
 else h+='<p class="mut">Выбери действие — покажу, когда его можно совершить, как оно работает и что проверяется. Наведи на кнопку, чтобы увидеть кратко.</p>';
 AGROUPS.forEach(([g,l])=>{const items=ACTCAT.map((x,i)=>[x,i]).filter(([x])=>x.g===g);h+='<details class="agrp"'+(AUI['c'+g]?'':' open')+' data-ag="'+g+'"><summary>'+l+'</summary><div class="achips">'+items.map(([x,i])=>{const nd=x.need&&x.need(c);return '<button class="achip'+(AUI.sel===i?' on':'')+(nd?' dim':'')+'" data-ai="'+i+'" title="'+E(x.when+' '+x.how)+'">'+E(x.n)+'<small>'+AT[x.t]+'</small></button>';}).join('')+'</div></details>';});
 h+='</div>';box.innerHTML=h;
 box.onclick=e=>{if(e.target===box)box.remove();};q('ac-x').onclick=()=>box.remove();
 box.querySelectorAll('[data-ai]').forEach(e=>e.onclick=()=>{AUI.sel=+e.dataset.ai;AUI.w=null;openActions(c);box.querySelector('.rolld').scrollTop=0;});
 box.querySelectorAll('[data-ag]').forEach(e=>e.ontoggle=()=>AUI['c'+e.dataset.ag]=!e.open);
 box.querySelectorAll('[data-aw]').forEach(e=>e.onclick=()=>{AUI.w=+e.dataset.aw;openActions(c);});
 box.querySelectorAll('[data-advd]').forEach(e=>e.onclick=()=>{const d=+e.dataset.advd;advSet(c,d===0?0:(c.advantage||0)+d);save();openActions(c);});
 if(q('ac-go'))q('ac-go').onclick=()=>{if(a.confirm&&!confirm(a.confirm))return;if(a.dice){box.remove();openDice(c);return;}if(a.fx)a.fx(c);save();
  if(a.go){const o=a.go(c)||{};if(o.kind==='attack')o.weapon=AUI.w!=null?AUI.w:(o.weapon>=0?o.weapon:null);o.action=o.label||a.n;o.combat=a.g==='atk'||a.g==='def'||a.g==='prep';o.preset=(a.mods||[]).map(m=>({l:m[0],v:m[1],on:true}));box.remove();openRoll(c,o);}
  else{box.remove();renderSheet();toast(a.done||'Готово');}};}
function openDice(c){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const Q=['1d100','1d10','2d10','3d10','1d6','2d6','1d4','1d8','1d12','1d20','1d5','1d3'];
 box.innerHTML='<div class="parch rolld" style="width:min(560px,95vw)"><button class="rm" id="dc-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">🎲 Свой бросок кубов</h2>'
 +'<div class="rowx" style="gap:6px;flex-wrap:wrap;align-items:center"><input id="dc-e" value="'+E(H.dcE||'1d10')+'" style="width:140px"><input id="dc-w" placeholder="за что (необязательно)" value="" style="flex:1;min-width:140px"><button class="btn" id="dc-go">Бросить</button></div>'
 +'<div class="rowx" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+Q.map(x=>'<button class="btn g s" data-dcq="'+x+'">'+x+'</button>').join('')+'</div><div id="dc-o" style="margin-top:12px"></div></div>';
 const go=x=>{const t=String(x||'').replace(/\s/g,''),m=t.match(/^(\d*)d(\d+)([+-]\d+)?$/i);if(!m){toast('Формат: 2d10+3');return;}const n=Math.min(50,+(m[1]||1)),f=+m[2],b=+(m[3]||0);if(!f){toast('Формат: 2d10+3');return;}
  const L=[];for(let i=0;i<n;i++)L.push(1+Math.floor(Math.random()*f));const tot=L.reduce((a,v)=>a+v,0)+b,w=q('dc-w').value.trim();H.dcE=t;
  q('dc-o').innerHTML='<div class="note"><b style="font-size:28px">'+tot+'</b> <span class="mut">'+E(t)+(n>1||b?' = '+L.join(' + ')+(b?' '+(b>0?'+ ':'− ')+Math.abs(b):''):'')+'</span>'+(w?'<div>'+E(w)+'</div>':'')+'</div>';
  (c.rolls=c.rolls||[]).unshift({t:Date.now(),w:(w?w+' · ':'')+t,d:tot,T:'',sl:'',ok:true,o:L.join('+')+(b?(b>0?'+':'')+b:'')});c.rolls=c.rolls.slice(0,40);save();
  const u=dcURL(c);if(u){try{fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:(c.name||'Герой').slice(0,80),embeds:[{title:'🎲 '+(w||'Бросок кубов')+' · '+t,color:0xa5782c,description:'**'+tot+'**'+(n>1||b?' ('+L.join(' + ')+(b?' '+(b>0?'+':'−')+' '+Math.abs(b):'')+')':''),footer:{text:'Рубеж веков · WFRP 4e'}}]})});}catch(e){}}};
 q('dc-go').onclick=()=>go(q('dc-e').value);q('dc-e').onkeydown=e=>{if(e.key==='Enter')go(q('dc-e').value);};
 box.querySelectorAll('[data-dcq]').forEach(b=>b.onclick=()=>{q('dc-e').value=b.dataset.dcq;go(b.dataset.dcq);});
 q('dc-x').onclick=()=>box.remove();box.onclick=e=>{if(e.target===box)box.remove();};}
function openLog(c){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const L=c.rolls||[];box.innerHTML='<div class="parch rolld"><button class="rm" id="lg-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">Журнал бросков</h2>'+(L.length?'<table class="ht">'+L.map(x=>'<tr><td class="mut" style="width:86px">'+new Date(x.t).toLocaleString('ru',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</td><td>'+E(x.w)+'</td>'+(x.T==='ev'?'<td colspan="2">📝 '+E(x.o)+'</td></tr>':x.T===''?'<td class="n"><b>'+x.d+'</b></td><td>🎲 '+E(x.o)+'</td></tr>':'<td class="n"><b style="color:'+(x.ok?'#2f6b2f':'var(--rub)')+'">'+String(x.d===100?'00':x.d).padStart(2,'0')+'</b>/'+x.T+'</td><td>'+(x.sl>0?'+':'')+x.sl+' УУ · '+E(x.o)+'</td></tr>')).join('')+'</table>':'<p class="mut">Бросков ещё не было.</p>')+'</div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('lg-x').onclick=()=>box.remove();}
function bindActions(c){if(q('s-grap'))q('s-grap').onclick=()=>{AUI.cgrap=false;openActions(c,ACTCAT.findIndex(x=>x.n==='Клинч: борьба (встречная Силы)'));};
 const btn=q('s-actbtn'),menu=q('s-actmenu');if(btn){btn.onclick=e=>{e.stopPropagation();menu.classList.toggle('hidden');};}
 document.querySelectorAll('[data-am]').forEach(e=>e.onclick=()=>{menu.classList.add('hidden');const m=e.dataset.am;if(m==='roll')openRoll(c,{kind:'skill'});else if(m==='act')openActions(c);else if(m==='mac')macrosDlg(c);else if(m==='dc')discordDlg();else openLog(c);});
 document.querySelectorAll('[data-amr]').forEach(e=>e.onclick=()=>{menu.classList.add('hidden');runMacro(c,+e.dataset.amr);});
 if(q('s-macbtn'))q('s-macbtn').onclick=()=>macrosDlg(c);document.querySelectorAll('[data-mq]').forEach(e=>e.onclick=()=>runMacro(c,+e.dataset.mq));
 document.querySelectorAll('.stool [data-advd]').forEach(e=>e.onclick=()=>{const d=+e.dataset.advd;advSet(c,(c.advantage||0)+d);save();renderSheet();});
 if(q('s-aim'))q('s-aim').onclick=()=>{c.aim=false;save();renderSheet();};
 const S=q('sheet');
 S.querySelectorAll('[data-rollch]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'char',sel:+e.dataset.rollch}));
 S.querySelectorAll('[data-rollsk]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'skill',sel:e.dataset.rollsk}));
 S.querySelectorAll('[data-rollw]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'attack',weapon:+e.dataset.rollw,combat:true,action:isRanged(c.weapons[+e.dataset.rollw])?'Стрельба':'Атака в ближнем бою'}));}

/* Discord и макросы */
/* два вебхука: игроков (rv_dc) и мастера (rv_dc_gm). Существа, НИП и броски ширмы/таблиц мастера идут в канал мастера, если он задан */
function dcGM(){try{return localStorage.getItem('rv_dc_gm')||'';}catch(e){return '';}}
function dcIsGM(c){return c===null||!!(c&&(c.beast||c.npc||c.foe||c.gmRoll));}
function dcURL(c){let u='';try{u=localStorage.getItem('rv_dc')||'';}catch(e){}const g=dcGM();if(g&&(arguments.length&&dcIsGM(c)))return g;return u;}
function sendDiscord(c,x){const u=dcURL(c);if(!u)return;x.dc='wait';
 const f=[];if(x.attack&&x.ok){f.push({name:'Зона',value:x.hit.z,inline:true});if(x.dmg!=null)f.push({name:'Урон',value:String(x.dmg),inline:true});}
 if(x.opp)f.push({name:'Встречная',value:'против '+x.opp.name+': его УУ '+x.opp.sl+' → '+(x.opp.win===true?'победа':x.opp.win===false?'поражение':'ничья')+' (разница '+x.opp.diff+')',inline:false});
 if(x.crit)f.push({name:'Удачное попадание',value:'противник получает травму',inline:false});if(x.fumble)f.push({name:'Неудачный промах',value:'бросок по таблице несчастий',inline:false});mgDcFields(x,f);
 if(x.mods&&x.mods.length)f.push({name:'Модификаторы',value:x.mods.filter(m=>m[1]).map(m=>m[0]+' '+(m[1]>0?'+':'')+m[1]).join('\n')||'—',inline:false});
 const body={username:(c.name||'Герой').slice(0,80),embeds:[{title:x.what,color:x.ok?0x3f7a35:0x8e2116,
  description:'**'+String(x.d===100?'00':x.d).padStart(2,'0')+'** против **'+x.T+'** — '+x.out+'\nУровень успеха: **'+(x.sl>0?'+':'')+x.sl+'**',fields:f,footer:{text:'Рубеж веков · WFRP 4e'}}]};
 if(c.art&&/^https?:/.test(c.artUrl||''))body.avatar_url=c.artUrl;
 let art=c.beast?bArt()[c.bid]:null,req;
 if(art){body.embeds[0].thumbnail={url:'attachment://art.jpg'};const fd=new FormData();fd.append('payload_json',JSON.stringify(body));fd.append('files[0]',dataBlob(art),'art.jpg');req={method:'POST',body:fd};}
 else req={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
 fetch(u,req).then(r=>{x.dc=r.ok?'ok':'err';}).catch(()=>{x.dc='err';}).finally(()=>{if(RL.res===x&&q('rollbox'))drawRoll();});}
/* события листа без бросков (здоровье, удача, состояния, снадобья) — в журнал и в Discord */
function dcPost(c,title,desc,color){const u=dcURL(c);if(!u)return;const body={username:(c.name||'Герой').slice(0,80),embeds:[{title:String(title).slice(0,250),color:color||0x6b8e3a,description:String(desc||'').slice(0,3900)}]};if(/^https?:/.test(c.artUrl||''))body.avatar_url=c.artUrl;try{fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{});}catch(e){}}
function logEvent(c,title,desc,color){(c.rolls=c.rolls||[]).unshift({t:Date.now(),w:title,d:'',T:'ev',sl:'',ok:true,o:desc||''});c.rolls=c.rolls.slice(0,40);dcPost(c,title,desc,color);}
const VIT_F=[['w','❤ Здоровье',c=>c.wounds==null?maxWounds(c):c.wounds],['fo','🍀 Удача',c=>+c.fortune||0],['fa','✦ Судьба',c=>+c.fate||0],['rv','🛡 Решимость',c=>+c.resolve||0],['rl','⛰ Упорство',c=>+c.resil||0],['co','☣ Скверна',c=>+c.corr||0]];
const VIT={snap:{},t:{}};
function vitOf(c){const o={};VIT_F.forEach(f=>{try{o[f[0]]=f[2](c);}catch(e){}});o.cond=Object.assign({},c.cond||{});o.inj=(c.injuries||[]).map(x=>x.name||'травма');o.mw=(()=>{try{return maxWounds(c);}catch(e){return null;}})();return o;}
function vitBase(c){if(c&&c.id&&!c.beast)VIT.snap[c.id]=vitOf(c);}
function vitDiff(c){const a=VIT.snap[c.id],b=vitOf(c);if(!a)return[];const L=[];
 VIT_F.forEach(f=>{const k=f[0];if(a[k]!==b[k]&&b[k]!=null){const d=b[k]-a[k];L.push(f[1]+': '+a[k]+' → **'+b[k]+'**'+(k==='w'&&b.mw?' из '+b.mw:'')+' ('+(d>0?'+':'')+d+')');}});
 (typeof CONDS!=='undefined'?CONDS:[]).forEach(d=>{const x=a.cond[d.k]||0,y=b.cond[d.k]||0;if(x!==y)L.push(d.ic+' '+d.n+': '+(y?(d.st?x+' → **'+y+'**':'**получено**'):'снято'));});
 if(b.inj.length>a.inj.length)L.push('🦴 Травма: '+b.inj.slice(a.inj.length).join(', '));
 return L;}
function vitFlush(c){if(!c||!c.id)return;clearTimeout(VIT.t[c.id]);delete VIT.t[c.id];const L=vitDiff(c);vitBase(c);if(L.length)dcPost(c,(c.name||'Герой')+' · состояние героя',L.join('\n'),0x8a2c2c);}
function vitTouch(c){if(!c||!c.id||c.beast)return;if(!VIT.snap[c.id])return vitBase(c);clearTimeout(VIT.t[c.id]);VIT.t[c.id]=setTimeout(()=>vitFlush(c),2500);}
function vitPend(c){return !!(c&&VIT.t[c.id]);}
function discordDlg(){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 box.innerHTML='<div class="parch rolld"><button class="rm" id="dc-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">Броски в Discord</h2><p class="mut">Каждый бросок из листа будет уходить в канал Discord карточкой: кто, что проверял, кубик, порог, уровень успеха, зона и урон.</p><ol style="font-size:14.5px;padding-left:20px;margin:8px 0"><li>В Discord: настройки канала → <b>Интеграция</b> → <b>Вебхуки</b> → <b>Новый вебхук</b>.</li><li>Назови его, например, «Рубеж веков», нажми <b>Копировать URL вебхука</b>.</li><li>Вставь адрес сюда и нажми «Сохранить».</li></ol><label>Адрес вебхука</label><input id="dc-u" value="'+E(dcURL())+'" placeholder="https://discord.com/api/webhooks/…"><p class="mut" style="font-size:12.5px">Адрес хранится только на этом устройстве. Не публикуй его: по нему любой сможет писать в канал.</p><div class="rowx" style="justify-content:flex-end;margin-top:10px"><button class="btn g" id="dc-t">Проверить</button><button class="btn g" id="dc-off">Отключить</button><button class="btn" id="dc-s">Сохранить</button></div><p id="dc-m" class="mut"></p></div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('dc-x').onclick=()=>box.remove();
 const ok=v=>/^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+/.test(v);
 q('dc-s').onclick=()=>{const v=q('dc-u').value.trim();if(!ok(v)){q('dc-m').textContent='Это не похоже на адрес вебхука Discord';return;}try{localStorage.setItem('rv_dc',v);}catch(e){}q('dc-m').textContent='Сохранено ✓';};
 q('dc-off').onclick=()=>{try{localStorage.removeItem('rv_dc');}catch(e){}q('dc-u').value='';q('dc-m').textContent='Отключено';};
 if(isGM()){const pd=box.querySelector('.rolld'),d=document.createElement('div');d.innerHTML='<hr style="margin:14px 0;border:0;border-top:1px solid rgba(165,120,44,.4)"><h3 style="margin:0 0 4px">🗝 Канал мастера</h3><p class="mut" style="font-size:14px">Сюда пойдут броски существ из бестиария, НИП и врагов, проверки на ширме, Театр войны и таблицы раздела «Ведущий». Броски героев — в канал выше. Пусто — всё идёт в один канал.</p><input id="dcg-u" placeholder="https://discord.com/api/webhooks/…" value="'+E(dcGM())+'"><div class="rowx" style="gap:6px;margin-top:6px"><button class="btn g s" id="dcg-t">Проверить</button><button class="btn s" id="dcg-s">Сохранить</button><button class="btn g s" id="dcg-off">Отключить</button></div><p id="dcg-m" class="mut"></p>';pd.appendChild(d);
  q('dcg-s').onclick=()=>{const v=q('dcg-u').value.trim();if(!ok(v)){q('dcg-m').textContent='Это не похоже на адрес вебхука Discord';return;}try{localStorage.setItem('rv_dc_gm',v);}catch(e){}q('dcg-m').textContent='Сохранено ✓';};
  q('dcg-off').onclick=()=>{try{localStorage.removeItem('rv_dc_gm');}catch(e){}q('dcg-u').value='';q('dcg-m').textContent='Отключено — броски мастера пойдут в общий канал';};
  q('dcg-t').onclick=()=>{const v=q('dcg-u').value.trim();if(!ok(v)){q('dcg-m').textContent='Это не похоже на адрес вебхука Discord';return;}q('dcg-m').textContent='Отправляю…';fetch(v,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'Рубеж веков · мастер',content:'🗝 Броски мастера будут приходить в этот канал.'})}).then(r=>q('dcg-m').textContent=r.ok?'Пришло? Если да — нажми «Сохранить» ✓':'Discord ответил ошибкой '+r.status).catch(()=>q('dcg-m').textContent='Не удалось связаться с Discord');};}
 q('dc-t').onclick=()=>{const v=q('dc-u').value.trim();if(!ok(v)){q('dc-m').textContent='Это не похоже на адрес вебхука Discord';return;}q('dc-m').textContent='Отправляю…';fetch(v,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'Рубеж веков',content:'⚔ Книга героев подключена к этому каналу.'})}).then(r=>q('dc-m').textContent=r.ok?'Пришло? Если да — нажми «Сохранить» ✓':'Discord ответил ошибкой '+r.status).catch(()=>q('dc-m').textContent='Не удалось связаться с Discord');};}
function macroCfg(){return JSON.parse(JSON.stringify({kind:RL.kind,sel:RL.sel,weapon:RL.weapon,diff:RL.diff,mods:RL.mods,custom:RL.custom,preset:RL.preset||[],adv:RL.adv,action:RL.action,combat:RL.combat,customN:RL.customN,customT:RL.customT,tsize:RL.tsize,opp:RL.opp}));}
function runMacro(c,i){const m=(c.macros||[])[i];if(!m)return;openRoll(c,Object.assign({},m.cfg,{macro:m.n}));if(rollTargetBase()==null){toast('Макрос устарел: нет навыка или оружия');return;}doRoll();}
function macrosDlg(c){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';const M=c.macros||[];
 box.innerHTML='<div class="parch rolld"><button class="rm" id="mc-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">Макросы</h2><p class="mut">Макрос — сохранённый бросок со всеми настройками: нажал — и сразу бросок (и карточка в Discord). <b>Галочка «на панели»</b> — макрос виден кнопкой над листом рядом с «Действия»; сними — спрячется, но не удалится.</p><div class="rowx" style="gap:8px;margin:6px 0 10px"><button class="btn" id="mc-new">＋ Новый макрос</button>'+(M.length?'<button class="btn g s" id="mc-all">включить все</button><button class="btn g s" id="mc-none">выключить все</button>':'')+'</div>'+(M.length?M.map((m,i)=>'<div class="rmod"><label style="display:flex;align-items:center;gap:4px;white-space:nowrap;font-size:13px" title="Показывать кнопкой над листом"><input type="checkbox" data-mon="'+i+'"'+(m.on===false?'':' checked')+'> на панели</label><button class="btn s" data-mr="'+i+'">🎲</button><span class="rml"><b>'+E(m.n)+'</b> <span class="mut">'+E(macroDesc(c,m.cfg))+'</span></span><button class="rm" data-mn="'+i+'" title="Переименовать">✎</button><button class="rm" data-mu="'+i+'" title="Выше">↑</button><button class="rm" data-md="'+i+'" title="Удалить">✕</button></div>').join(''):'<p><i>Пока пусто.</i></p>')+'</div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('mc-x').onclick=()=>box.remove();
 box.querySelectorAll('[data-mr]').forEach(e=>e.onclick=()=>runMacro(c,+e.dataset.mr));
 const upd=()=>{save();if(!c.beast)renderSheet();macrosDlg(c);};
 box.querySelectorAll('[data-mon]').forEach(e=>e.onchange=()=>{const m=c.macros[+e.dataset.mon];if(e.checked)delete m.on;else m.on=false;upd();});
 box.querySelectorAll('[data-mn]').forEach(e=>e.onclick=()=>{const m=c.macros[+e.dataset.mn];const n=prompt('Название макроса:',m.n);if(!n)return;m.n=n;upd();});
 if(q('mc-all'))q('mc-all').onclick=()=>{c.macros.forEach(m=>delete m.on);upd();};if(q('mc-none'))q('mc-none').onclick=()=>{c.macros.forEach(m=>m.on=false);upd();};
 q('mc-new').onclick=()=>{box.remove();openRoll(c,{kind:'skill'});toast('Настрой бросок, брось и нажми «☆ В макросы» — он сразу появится на панели');};
 box.querySelectorAll('[data-md]').forEach(e=>e.onclick=()=>{if(!confirm('Удалить макрос?'))return;c.macros.splice(+e.dataset.md,1);save();if(!c.beast)renderSheet();macrosDlg(c);});
 box.querySelectorAll('[data-mu]').forEach(e=>e.onclick=()=>{const i=+e.dataset.mu;if(!i)return;const a=c.macros;[a[i-1],a[i]]=[a[i],a[i-1]];save();macrosDlg(c);});}
function macroDesc(c,g){const r=R();const what=g.kind==='char'?r.chars[g.sel]?.[1]:g.kind==='skill'?g.sel:g.kind==='attack'?((c.weapons||[])[g.weapon]||{}).name:g.customN;const d=r.difficulty.find(x=>x[1]===g.diff);return [what,d?d[0]:'',(g.custom||[]).length+(g.preset||[]).length?'модиф.: '+((g.custom||[]).length+(g.preset||[]).length):''].filter(Boolean).join(' · ');}

/* ---------- Таланты в бросках: «Проверки» (+1 УУ за уровень при успехе), переворот, единицы кубика, урон ---------- */
// цель: 'Навык' или 'Навык (спец' (префикс) или 'ch:N' (характеристика); второе поле — условие (null = всегда)
const TSL={
'Абсолютный слух':[['Артистизм','пение'],['Язык','тональные языки: эльтарин, катайский, магический']],
'Альтер эго':[['Артистизм','актёрство — поддерживая альтер эго']],
'Аура величия':[['Лидерство',null]],
'Батман':[['Рукопашный бой','при батмане']],
'Безупречная дикция':[['Язык (магич','при сотворении заклинаний']],
'Благородная кровь':[['Обаяние','проверка, где учитывается статус'],['Лидерство','проверка, где учитывается статус'],['Запугивание','проверка, где учитывается статус'],['Сплетничество','проверка, где учитывается статус']],
'Боевая ярость':[['Рукопашный бой','в ярости']],
'Бродячий кот':[['Скрытность (город',null]],
'Бугай':[['ch:2','при поднятии тяжестей']],
'Бывалый путешественник':[['Знание','о выбранной местности']],
'Быстрые руки':[['Рукопашный бой','кулачное — коснуться противника'],['Ловкость рук',null]],
'Быстрый выстрел':[['Стрельба','быстрый выстрел']],
'Воодушевление':[['Лидерство','во время сражения']],
'Второе зрение':[['Интуиция','обнаружить или распознать Ветра магии'],['Наблюдательность','обнаружить или распознать Ветра магии']],
'Выездка':[['Верховая езда','лошади, в сражении']],
'Грозный вид':[['Запугивание',null]],
'Грязные приёмы':[['Рукопашный бой','кулачное']],
'Гуттаперчевость':[['Сценическое искусство','когда гибкость полезна'],['ch:5','когда гибкость полезна']],
'Двойная атака':[['Рукопашный бой','двойная атака'],['Стрельба','двойная атака']],
'Жалобный вид':[['Обаяние','попрошайничество']],
'Железная воля':[['Хладнокровие','против Запугивания']],
'Заядлый кутила':[['Кутёж',null],['Обаяние','на вечеринке'],['Сплетничество','на вечеринке']],
'Знаток рек':[['Знание','о реках']],
'Игрок в кости':[['Азартные игры','игра в кости'],['Ловкость рук','игра в кости']],
'Искусник':[['Искусство',null]],
'Каменный суп':[['Стойкость','против голода']],
'Картёжник':[['Азартные игры','игра в карты'],['Ловкость рук','игра в карты']],
'Кладезь знаний':[['Знание','выбранная область']],
'Книжный червь':[['Книжные изыскания',null]],
'Командир':[['Лидерство','во время сражения']],
'Коммерсант':[['Торговля',null]],
'Кошачья лёгкость':[['Атлетика','при падении']],
'Лихой наездник':[['Уклонение','верхом'],['Верховая езда','лошади']],
'Ловчий':[['Наблюдательность','поиск ловушек'],['Обращение с ловушками',null]],
'Магическое чутьё':[['Интуиция','распознать мага']],
'Мастер на все руки':[['Ремесло','починка']],
'Мастер перевоплощения':[['Артистизм','выдать себя за другого']],
'Мастер своего дела':[['Ремесло','продолжительная проверка']],
'Морской волк':[['Хождение под парусом','мореходное судно']],
'Ненависть':[['ch:8','против выбранной группы']],
'Нумизмат':[['Оценка','монеты']],
'Обострённое восприятие':[['Наблюдательность','выбранное чувство']],
'Общительность':[['Сплетничество','с путешественниками']],
'Отважное сердце':[['Хладнокровие','выйти из паники']],
'Отвлекающий манёвр':[['Атлетика','отвлекающий манёвр']],
'Отличный пловец':[['Плавание',null]],
'Охотничье чутьё':[['Выслеживание','выслеживание и поимка дичи'],['Выживание','выслеживание и поимка дичи']],
'Ошеломляющий удар':[['Рукопашный бой','ошеломляющий удар']],
'Полевая перевязка':[['Лечение','во время сражения']],
'Полиглот':[['Язык',null]],
'Походный рецепт':[['Ремесло (аптек',null]],
'Привлекательность':[['Обаяние','тот, кому персонаж нравится']],
'Простолюдин':[['Скрытность','на виду у знати']],
'Разоружение':[['Рукопашный бой','разоружение']],
'Разрыв дистанции':[['Уклонение','разрыв дистанции']],
'Распознание артефакта':[['Интуиция','распознать артефакт']],
'Расхититель':[['ch:7','расхищение']],
'Речной волк':[['Хождение под парусом','речное судно']],
'Рипост':[['Рукопашный бой','в защите']],
'Рокировка':[['Рукопашный бой','в защите']],
'Рулевой':[['Гребля','опасные воды'],['Хождение под парусом','опасные воды']],
'Рыбак':[['Выживание','рыбалка']],
'Ритор':[['Обаяние','публичное выступление']],
'Сильные ноги':[['Атлетика','прыжки']],
'Сильная спина':[['Гребля',null],['Плавание',null],['ch:2','встречная проверка Силы'],['Атлетика','встречная проверка Силы']],
'Свирепый натиск':[['Рукопашный бой','дополнительная атака']],
'Скиталец':[['Скрытность (дик',null]],
'Скорочтение':[['Книжные изыскания',null],['Язык','если важна скорость чтения']],
'Снайпер':[['Стрельба','дальняя или предельная дистанция']],
'Спорщик':[['Обаяние','спор, дебаты']],
'Сродство с животными':[['Усмирение животных',null]],
'Стальная челюсть':[['Стойкость','против ошеломления']],
'Страстное рвение':[['Обаяние','говорит о том, что им движет']],
'Стреляный боец':[['Хладнокровие','пороховая паника']],
'Строевая подготовка':[['Рукопашный бой','рядом с союзником со Строевой подготовкой']],
'Сумеречное зрение':[['Наблюдательность','слабое освещение']],
'Тесный контакт':[['Уклонение','в тесноте']],
'Тоннельная крыса':[['Скрытность (подзем',null]],
'Трёп':[['Обаяние','трёп']],
'Умелец':[['Ремесло','выбранное ремесло']],
'Упреждающий удар':[['ch:4','упреждающий удар']],
'Упрямство':[['Стойкость','тяготы: долгая езда, непогода, ритуалы']],
'Услужливость':[['Обаяние','с теми, кто выше статусом'],['Сплетничество','с теми, кто выше статусом'],['Подкуп','с теми, кто выше статусом'],['Торговля','с теми, кто выше статусом']],
'Устойчивость':[['Стойкость','против выбранной угрозы']],
'Фармацевт':[['Ремесло (аптек',null]],
'Финт':[['Рукопашный бой','фехтовальное, финт']],
'Флагеллант':[['Хладнокровие','против Губительных Сил'],['Стойкость','против Губительных Сил']],
'Хирург':[['Лечение','вне сражения']],
'Ходок':[['Атлетика','выбранный ландшафт']],
'Цепкость':[['Лазание',null]],
'Бдительность':[['Наблюдательность','в ближнем бою']],
'Бегун':[['Атлетика','во время бега']],
'Бесстрашие':[['Хладнокровие','против выбранного врага']],
'Взлом с проникновением':[['Рукопашный бой','сломать неподвижный предмет']],
'Взяткодатель':[['Подкуп',null]],
'Видения свыше':[['Интуиция','в святом месте']],
'Витийство':[['Обаяние','когда лжёт']],
'Интриган':[['ch:7','применяя талант']],
'Имитатор':[['Артистизм','когда важен акцент']],
'Мореплаватель':[['Стойкость','против морской болезни']],
'Полный контакт':[['Рукопашный бой','накоротке']],
'Поспешное бегство':[['Атлетика','во время бегства']],
'Счетовод':[['Оценка',null],['Азартные игры',null]],
'Тень':[['Наблюдательность','слежка'],['Скрытность','слежка']],
'Щитоносец':[['Рукопашный бой','обороняется щитом']],
'Этикет':[['Обаяние','внутри выбранной группы'],['Сплетничество','внутри выбранной группы']],
'Чувство направления':[['Ориентирование',null]],
'Чутьё на неприятности':[['Интуиция','заметить тех, кто готовит беду']],
'Шестое чувство':[['Интуиция','применяя талант']],
'Щелчок кнутом':[['Вождение','при беге или бегстве'],['Верховая езда','при беге или бегстве']],
'Эфирный унисон':[['Концентрация',null]],
'Чтение по губам':[['Наблюдательность','чтение по губам']],
'Яростный натиск':[['Рукопашный бой','атака с разгона']],
'Порок':[['ch:8','устоять перед пороком']],
'Ледяное сердце':[['Стойкость','против холода']],
'Благословение Лилеат':[['Концентрация (кха',null]],
'Боевые искусства':[['Рукопашный бой','безоружная атака']],
'Танец меча':[['Рукопашный бой (двуруч',null]],
'Око бури':[['Молитвословие','медитация']],'Разум превыше тела':[['Молитвословие','медитация']],'Святилище разума':[['Молитвословие','медитация']],'Медитация Кадаи':[['Молитвословие','медитация']]};
// перевернуть проваленную проверку, если это даст успех
const TFLIP={'Бродячий кот':['Скрытность (город',null],'Заядлый кутила':['Кутёж',null],'Книжный червь':['Книжные изыскания',null],'Общительность':['Сплетничество',null],'Скорочтение':['Книжные изыскания',null],'Фармацевт':['Ремесло (аптек',null],'Полевая перевязка':['Лечение','при перевязке бинтами'],'Рулевой':['Гребля|Хождение под парусом','в опасных водах']};
// при успехе можно взять число на кубике единиц как УУ
const TUNIT={'Спорщик':['Обаяние','спор, дебаты'],'Игрок в кости':['Азартные игры|Ловкость рук','игра в кости'],'Картёжник':['Азартные игры|Ловкость рук','игра в карты'],'Привлекательность':['Обаяние','тот, кому персонаж нравится'],'Услужливость':['Обаяние|Сплетничество|Подкуп|Торговля','с теми, кто выше статусом']};
function tTarget(t,sname,chi){if(t.startsWith('ch:'))return chi!=null&&+t.slice(3)===chi;if(!sname)return false;const n=lc(sname);return t.split('|').some(x=>{const k=lc(x);return /\(/.test(k)?n.startsWith(k):(n===k||n.startsWith(k+' ('));});}
function rollTarget(){const c=RL.c;if(RL.kind==='skill'&&RL.sel)return {s:String(RL.sel),ch:null};if(RL.kind==='char'&&RL.sel!=null)return {s:null,ch:+RL.sel};if(RL.kind==='attack'&&c.weapons&&c.weapons[RL.weapon])return {s:weaponSkill(c.weapons[RL.weapon]),ch:null};if(mgMode&&mgMode()&&RL.spell)return {s:RL.chan?'Концентрация':'Язык (магический)',ch:null};return null;}
function talMods(out){const c=RL.c,tg=rollTarget();if(!tg||c.beast)return;
 if(RL.spell&&RL.spell.sch==='Техники танца меча'&&c.swd&&c.swd.trad==='loec'&&typeof swdBlades==='function'&&swdBlades(c)>=2)out.push({k:'t:swd2',label:'⚔ Пара Клинков Лоэка: +1 УУ при успехе',v:0,tsl:1,on:true,lock:true,tal:true});
 if(c.medit&&c.medit.t==='Святилище разума'&&talLvl(c,'Святилище разума')>=2&&tTarget('Книжные изыскания',tg.s,tg.ch))out.push({k:'t:med',label:'🧘 Святилище разума (медитация): +1 УУ при успехе',v:0,tsl:1,on:true,lock:true,tal:true});
 for(const t in c.talents||{}){const lv=c.talents[t]||0;if(lv<=0)continue;const L=TSL[base(t)];if(!L)continue;const sp=(t.match(/\((.*)\)/)||[])[1];
  L.forEach(([tt,cond],j)=>{if(!tTarget(tt,tg.s,tg.ch))return;const k='t:'+t+':'+j;out.push({k,label:'🎓 '+t+(lv>1?' ×'+lv:'')+(cond?' — '+cond+(sp?' ('+sp+')':''):'')+': +'+lv+' УУ при успехе',v:0,tsl:lv,on:RL.mods[k]!=null?RL.mods[k]!==false:!cond,tal:true});});}
 if(RL.kind==='attack'){const w=(c.weapons||[])[RL.weapon];if(!w)return;const rng=isRanged(w),fist=/кулачн/.test(lc(weaponSkill(w)||''))||/кулак|безоруж/.test(lc(w.name||''));
  const add=(name,lbl,dmg,cond)=>{const lv=talLvl(c,name);if(!lv)return;const k='d:'+name;out.push({k,label:'⚔ '+name+(lv>1?' ×'+lv:'')+': '+lbl,v:0,dmg:typeof dmg==='function'?dmg(lv):lv,on:RL.mods[k]!=null?RL.mods[k]!==false:!cond,tal:true});};
  if(!rng&&c.frenzy)out.push({k:'d:frz',label:'🔥 Ярость: +1 к Бонусу Силы',v:0,dmg:1,on:true,lock:true,tal:true});
  if(!rng){add('Могучий удар','+'+talLvl(c,'Могучий удар')+' к урону');add('Яростный натиск','+'+talLvl(c,'Яростный натиск')+' к урону — атака с разгона',null,1);add('Целеустремлённость','+'+talLvl(c,'Целеустремлённость')+' к Бонусу Силы (урону) — атака с разгона',null,1);if(fist)add('Грязные приёмы','+'+talLvl(c,'Грязные приёмы')+' к урону кулачного (не в честном поединке)',null,1);add('Взлом с проникновением','+'+talLvl(c,'Взлом с проникновением')+' к урону по неподвижному предмету',null,1);}
  else add('Точный выстрел','+'+talLvl(c,'Точный выстрел')+' к урону');
  const ma=talLvl(c,'Боевые искусства');if(fist&&ma){const chosen=Object.keys(RL.mods).filter(k=>k.startsWith('ma:')&&RL.mods[k]).length;['Бронебойное','Быстрое','Грозное','Защитное','Оттесняющее','Точное','Ошеломляющее'].forEach(qq=>{const k='ma:'+qq,on=!!RL.mods[k];if(on||chosen<ma)out.push({k,label:'🥋 Боевые искусства: «'+qq+'» до следующего хода'+(on?'':' (можно выбрать ещё '+(ma-chosen)+')'),v:0,maq:qq,on,tal:true});});}
  if(fist&&talLvl(c,'Быстрые руки')){const k='m:br',lv=talLvl(c,'Быстрые руки');out.push({k,label:'🎓 Быстрые руки: коснуться противника кулачным',v:10*lv,on:!!RL.mods[k],tal:true});}}}
function talFlipOpts(res){const c=RL.c,tg=rollTarget();if(!tg||res.ok||res.opp)return [];const out=[];for(const t in TFLIP){if(!talLvl(c,t))continue;const [tt,cond]=TFLIP[t];if(!tTarget(tt,tg.s,tg.ch))continue;out.push({t,cond});}return out;}
function talUnitOpts(res){const c=RL.c,tg=rollTarget();if(!tg||!res.ok)return [];const u=res.d%10,out=[];for(const t in TUNIT){if(!talLvl(c,t))continue;const [tt,cond]=TUNIT[t];if(!tTarget(tt,tg.s,tg.ch))continue;if(u>res.sl)out.push({t,cond,u});}return out;}
function talNotes(c,res){const n=[];
 if(RL.pray&&res.ok&&talLvl(c,'Праведный гнев')&&RL.pray.t==='m')n.push('🎓 Праведный гнев: +'+talLvl(c,'Праведный гнев')+' к урону, который наносит это чудо.');
 if(RL.spell&&res.ok&&talLvl(c,'Высшая магия'))n.push('✧ Высшая магия: +'+talLvl(c,'Высшая магия')+' к УУ на избыток магии (заклинание любой из восьми школ, без доступа к нужному Ветру).');
 if(RL.medit&&res.ok){const r1=1+Math.floor(Math.random()*10);let hrs=r1,parts=[r1];for(let i=0;i<Math.max(0,res.sl);i++){const x=1+Math.floor(Math.random()*10);hrs+=x;parts.push(x);}n.push('🧘 '+RL.medit+': медитация держится '+hrs+' ч ('+parts.join(' + ')+').');c.medit={t:RL.medit,h:hrs,at:Date.now()};}
 if(RL.spell&&talLvl(c,'Боевой маг')){const cn=parseInt(RL.spell.cn);if(cn<=5)n.push('🎓 Боевой маг: заклинание с ПС '+cn+' можно сотворить свободным действием (но тогда больше ни одного в этот ход).');}
 if(!res.attack||!res.ok)return n;const w=(c.weapons||[])[RL.weapon];const rng=w&&isRanged(w);
 const vs=talLvl(c,'Верный выстрел');if(vs&&rng)n.push('🎓 Верный выстрел: цель не учитывает '+vs+' пункт(а) КБ.');
 const vp=talLvl(c,'Выверенное попадание');if(vp)n.push('🎓 Выверенное попадание: можешь сдвинуть число зоны попадания на любую величину до ±'+(10*vp)+'.');
 if(rng&&talLvl(c,'Меткий выстрел'))n.push('🎓 Меткий выстрел: можешь не переворачивать число и выбрать зону попадания сам.');
 if(res.crit&&talLvl(c,'Безжалостный удар'))n.push('🎓 Безжалостный удар: +'+talLvl(c,'Безжалостный удар')+' к урону, который цель получает вместе с травмой.');
 if(!rng&&talLvl(c,'Убийца чудовищ'))n.push('🎓 Убийца чудовищ: если Бонус Выносливости цели выше твоего Бонуса Силы, считай урон с ним; по цели на 2+ размера крупнее урон удачного попадания умножается.');
 return n;}

function isFist(w){return !!w&&(/кулачн/.test(lc(weaponSkill(w)||''))||/кулак|безоруж|кастет/.test(lc(w.name||'')));}
