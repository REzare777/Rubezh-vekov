/* ---------- действия и броски ---------- */
const ZONES_HIT=[[1,9,'Голова'],[10,24,'Левая рука'],[25,44,'Правая рука'],[45,79,'Торс'],[80,89,'Левая нога'],[90,100,'Правая нога']];
const RL={};
const tens=v=>Math.floor(Math.max(0,v)/10);
function hitZone(d){const n=d%100,rev=(n%10)*10+Math.floor(n/10)||100;return {v:rev,z:ZONES_HIT.find(x=>rev>=x[0]&&rev<=x[1])[2]};}
function outcomeLabel(sl){for(const [m,l] of R().outcomes)if(sl>=m)return l;return '';}
function skillKey(c,name){const b=lc(base(name)),sp=(name.match(/\((.*)\)/)||[])[1];const ks=Object.keys(c.skills||{});
 return ks.find(k=>lc(k)===lc(name))||(sp?ks.find(k=>lc(base(k))===b&&lc(k).includes(lc(sp))):null)||(!sp?ks.find(k=>lc(base(k))===b):null)||null;}
function skillVal(c,name){const k=skillKey(c,name),ci=CK.indexOf(skillChar(name));const trained=k!=null;
 if(!trained&&!isBasic(name))return {v:null,ci,trained:false,key:null};return {v:chVal(c,ci)+(trained?c.skills[k]||0:0),ci,trained,key:k||name};}
function weaponSkill(w){const g=lc(w.group||'');if(w.ranged||/луки|арбалет|пращ|метат|пороход|инженер|взрыв|ловч/.test(g))return 'Стрельба ('+lc(w.group||'')+')';return 'Рукопашный бой ('+lc(w.group||'основное')+')';}
function weaponDamage(c,w){const s=String(w.dmg||'').replace(/\s/g,'');const SB=B(chVal(c,2));let m=s.match(/^\+?РС\+?(-?\d+)?$/i);if(/РС/i.test(s)){const n=parseInt((s.match(/[+-]\d+$/)||['0'])[0]);return SB+n;}m=s.match(/^\+?(\d+)$/);return m?+m[1]:null;}
function talentSL(c,skillName){const out=[];for(const t in c.talents||{}){const ti=talInfo(t);if(!ti||!ti.tests)continue;const tt=lc(ti.tests),b=lc(base(skillName));if(b&&tt.includes(b.split(' ')[0]))out.push({t,n:c.talents[t]||1});}return out;}

function openRoll(c,opts){Object.assign(RL,{c,kind:'skill',sel:null,diff:0,mods:{},custom:[],adv:true,weapon:null,action:null,res:null,label:''},opts||{});drawRoll();}
function rollTargetBase(){const c=RL.c;if(RL.kind==='char')return chVal(c,RL.sel);if(RL.kind==='skill'){const s=skillVal(c,RL.sel);return s.v;}if(RL.kind==='attack'){const w=(c.weapons||[])[RL.weapon];if(!w)return null;const s=skillVal(c,weaponSkill(w));return s.v!=null?s.v:chVal(c,s.ci);}return +RL.customT||0;}
function rollModsList(){const c=RL.c,r=R(),out=[];
 out.push({k:'diff',label:'Сложность: '+r.difficulty.find(d=>d[1]===RL.diff)[0],v:RL.diff,on:true,lock:true});
 if((c.advantage||0)>0&&(RL.kind==='attack'||RL.combat))out.push({k:'adv',label:'Преимущество ×'+c.advantage,v:10*c.advantage,on:RL.adv});
 if(RL.kind==='attack'&&c.aim&&(c.weapons||[])[RL.weapon]&&isRanged(c.weapons[RL.weapon]))out.push({k:'aim',label:'Прицелился заранее',v:20,on:RL.mods.aim!==false,once:true});
 r.combatMods.forEach((m,i)=>{if(RL.mods['c'+i])out.push({k:'c'+i,label:m[1],v:m[0],on:true});});
 RL.custom.forEach((m,i)=>out.push({k:'u'+i,label:m.l||'Свой модификатор',v:m.v,on:m.on!==false,custom:i}));
 return out;}
const isRanged=w=>!!w&&(w.ranged||/^(\d|РС\s*[×x]|РС$)/.test(String(w.reach||'').trim()));
function drawRoll(){const c=RL.c,r=R();let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}
 box.className='rollwrap';
 if(RL.res){box.innerHTML='<div class="parch rolld">'+rollResultHtml()+'</div>';bindResult();return;}
 const tabs=[['char','Характеристика'],['skill','Навык'],['attack','Атака оружием'],['custom','Свой бросок']];
 let h='<div class="parch rolld"><button class="rm" id="rl-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">'+(RL.action?E(RL.action):'Бросок')+'</h2>';
 h+='<div class="rtabs">'+tabs.map(t=>'<span class="opt'+(RL.kind===t[0]?' on':'')+'" data-rk="'+t[0]+'">'+t[1]+'</span>').join('')+'</div>';
 if(RL.kind==='char')h+='<div class="rpick">'+CK.map((k,i)=>'<span class="opt'+(RL.sel===i?' on':'')+'" data-rs="'+i+'">'+r.chars[i][1]+' <b>'+chVal(c,i)+'</b></span>').join('')+'</div>';
 if(RL.kind==='skill'){const rows=[...new Set([...r.basic.filter(b=>!r.groups.includes(b)||b==='Рукопашный бой').map(b=>b==='Рукопашный бой'?'Рукопашный бой (основное)':b),...Object.keys(c.skills||{})])].sort((a,b)=>a.localeCompare(b,'ru'));
  h+='<input id="rl-q" placeholder="Найти навык…" value="'+E(RL.q||'')+'" style="margin:4px 0 6px"><div class="rpick" style="max-height:170px;overflow:auto">'+rows.filter(s=>!RL.q||lc(s).includes(lc(RL.q))).map(s=>{const v=skillVal(c,s);return '<span class="opt'+(RL.sel===s?' on':'')+(v.v==null?' dis':'')+'" data-rs="'+E(s)+'" title="'+(v.v==null?'Навык не изучен — проверка невозможна':'')+'">'+E(s)+' <b>'+(v.v==null?'—':v.v)+'</b></span>';}).join('')+'</div>';}
 if(RL.kind==='attack'){h+=(c.weapons||[]).length?'<div class="rpick">'+c.weapons.map((w,i)=>{const sv=skillVal(c,weaponSkill(w));return '<span class="opt'+(RL.weapon===i?' on':'')+'" data-rw="'+i+'">'+E(w.name||'Оружие')+' <b>'+(sv.v!=null?sv.v:chVal(c,sv.ci))+'</b><span class="mut"> · урон '+(weaponDamage(c,w)??E(w.dmg))+'</span></span>';}).join('')+'</div>':'<p class="mut">В листе нет оружия — добавь его в разделе «Оружие».</p>';
  const w=(c.weapons||[])[RL.weapon];if(w){const sv=skillVal(c,weaponSkill(w));h+='<p class="mut" style="margin:4px 0">Проверка: <b>'+E(weaponSkill(w))+'</b>'+(sv.trained?'':' — навык не изучен, бросок по '+r.chars[sv.ci][1].toLowerCase()+'у')+'. Защитник отвечает встречной проверкой (рукопашный бой, уклонение).</p>';}}
 if(RL.kind==='custom')h+='<div class="grid g2"><div><label>Что проверяем</label><input id="rl-cn" value="'+E(RL.customN||'')+'"></div><div><label>Порог</label><input id="rl-ct" type="number" class="num" value="'+E(RL.customT||'')+'"></div></div>';
 h+='<h3><span>Сложность</span></h3><div class="rpick">'+r.difficulty.map(d=>'<span class="opt'+(RL.diff===d[1]?' on':'')+'" data-rd="'+d[1]+'">'+d[0]+' '+(d[1]>0?'+':'')+d[1]+'</span>').join('')+'</div>';
 h+='<h3><span>Модификаторы</span></h3><div id="rl-mods">'+rollModsList().map(m=>'<div class="rmod'+(m.on?'':' off')+'">'+(m.lock?'<span class="rmk">●</span>':'<input type="checkbox" data-rm="'+m.k+'"'+(m.on?' checked':'')+'>')+'<span class="rml">'+E(m.label)+'</span><b class="rmv">'+(m.v>0?'+':'')+m.v+'</b>'+(m.custom!=null?'<button class="rm" data-rmd="'+m.custom+'">✕</button>':'')+'</div>').join('')+'</div>';
 h+='<div class="rowx" style="margin-top:6px;flex-wrap:wrap"><input id="rl-ml" placeholder="Свой модификатор (за что)" style="flex:1;min-width:160px"><button class="plus" data-mv="-10">−</button><b id="rl-mvv" style="min-width:34px;text-align:center">'+(RL.mv>0?'+':'')+(RL.mv||0)+'</b><button class="plus" data-mv="10">+</button><button class="btn g s" id="rl-madd">Добавить</button></div>';
 const combat=RL.kind==='attack'||RL.combat;
 const nC=r.combatMods.filter((m,i)=>RL.mods['c'+i]).length;
 h+='<details class="cmods"'+(RL.cOpen?' open':'')+'><summary class="mut" style="cursor:pointer;margin-top:10px">Боевые модификаторы из книги'+(nC?' (выбрано: '+nC+')':'')+' ▸</summary><div style="columns:2;column-gap:18px;margin-top:6px">'+r.combatMods.map((m,i)=>'<label class="cml"><input type="checkbox" data-cm="'+i+'"'+(RL.mods['c'+i]?' checked':'')+'> <b>'+(m[0]>0?'+':'')+m[0]+'</b> '+E(m[1])+'</label>').join('')+'</div></details>';
 const base0=rollTargetBase(),sum=rollModsList().filter(m=>m.on).reduce((a,m)=>a+m.v,0);
 h+='<div class="rfoot"><div>'+(base0==null?'<span class="mut">Выбери, что проверяешь</span>':'Порог: <b class="chv" style="font-size:26px">'+Math.max(0,base0+sum)+'</b> <span class="mut">= '+base0+(sum?(sum>0?' + ':' − ')+Math.abs(sum):'')+'</span>')+'</div><button class="btn" id="rl-go"'+(base0==null?' disabled':'')+'>🎲 Бросить!</button></div></div>';
 box.innerHTML=h;bindRoll();}
function bindRoll(){const box=q('rollbox'),c=RL.c;
 q('rl-x').onclick=()=>box.remove();box.onclick=e=>{if(e.target===box)box.remove();};
 box.querySelectorAll('[data-rk]').forEach(e=>e.onclick=()=>{RL.kind=e.dataset.rk;RL.sel=null;if(RL.kind==='attack'&&RL.weapon==null&&(c.weapons||[]).length)RL.weapon=0;drawRoll();});
 box.querySelectorAll('[data-rs]').forEach(e=>e.onclick=()=>{RL.sel=RL.kind==='char'?+e.dataset.rs:e.dataset.rs;drawRoll();});
 box.querySelectorAll('[data-rw]').forEach(e=>e.onclick=()=>{RL.weapon=+e.dataset.rw;drawRoll();});
 box.querySelectorAll('[data-rd]').forEach(e=>e.onclick=()=>{RL.diff=+e.dataset.rd;drawRoll();});
 box.querySelectorAll('[data-rm]').forEach(e=>e.onchange=()=>{const k=e.dataset.rm;if(k==='adv')RL.adv=e.checked;else if(k==='aim')RL.mods.aim=e.checked;else if(k[0]==='c')RL.mods[k]=e.checked;else if(k[0]==='u')RL.custom[+k.slice(1)].on=e.checked;drawRoll();});
 box.querySelectorAll('[data-rmd]').forEach(e=>e.onclick=()=>{RL.custom.splice(+e.dataset.rmd,1);drawRoll();});
 box.querySelectorAll('[data-cm]').forEach(e=>e.onchange=()=>{RL.mods['c'+e.dataset.cm]=e.checked;drawRoll();});
 box.querySelectorAll('[data-mv]').forEach(e=>e.onclick=()=>{RL.mv=(RL.mv||0)+(+e.dataset.mv);RL.ml=q('rl-ml').value;drawRoll();q('rl-ml').value=RL.ml||'';});
 q('rl-madd').onclick=()=>{const l=q('rl-ml').value.trim();if(!RL.mv){toast('Выстави значение кнопками − / +');return;}RL.custom.push({l,v:RL.mv,on:true});RL.mv=0;RL.ml='';drawRoll();};
 if(q('rl-q'))q('rl-q').oninput=e=>{RL.q=e.target.value;drawRoll();const i=q('rl-q');i.focus();i.setSelectionRange(i.value.length,i.value.length);};
 if(q('rl-cn'))q('rl-cn').oninput=e=>RL.customN=e.target.value;
 if(q('rl-ct'))q('rl-ct').oninput=e=>{RL.customT=e.target.value;};if(q('rl-ct'))q('rl-ct').onchange=()=>drawRoll();
 box.querySelectorAll('.cmods').forEach(e=>e.ontoggle=()=>RL.cOpen=e.open);
 q('rl-go').onclick=doRoll;}
function doRoll(){const c=RL.c,r=R();const base0=rollTargetBase();if(base0==null)return;
 const mods=rollModsList().filter(m=>m.on),sum=mods.reduce((a,m)=>a+m.v,0),T=Math.max(0,base0+sum);
 const d=d100();let ok=d<=T;if(d<=5)ok=true;if(d>=96)ok=false;let sl=tens(T)-tens(d===100?100:d);
 if(ok&&sl<0)sl=0;if(!ok&&sl>0)sl=0;
 const dbl=d%11===0||d===100;const attack=RL.kind==='attack',w=attack?c.weapons[RL.weapon]:null;
 const res={d,T,base:base0,sum,mods:mods.map(m=>[m.label,m.v]),ok,sl,dbl,attack};
 let what=RL.kind==='char'?r.chars[RL.sel][1]:RL.kind==='skill'?RL.sel:attack?(w.name+' · '+weaponSkill(w)):(RL.customN||'Свой бросок');
 res.what=(RL.action?RL.action+': ':'')+what;
 const sname=RL.kind==='skill'?RL.sel:attack?weaponSkill(w):null;res.tal=sname&&ok?talentSL(c,sname):[];
 if(attack){if(ok){res.hit=hitZone(d);const dm=weaponDamage(c,w);res.dmg=dm!=null?dm+sl:null;res.crit=dbl;}else{res.fumble=dbl;res.boom=dbl&&d%2===0&&/пороход|инженер|взрыв/.test(lc(w.group||''));}
  if(mods.some(m=>m.label==='Прицелился заранее'))c.aim=false;}
 res.out=attack?(ok?(res.crit?'Удачное попадание!':'Попадание'):(res.fumble?'Неудачный промах!':'Промах')):outcomeLabel(sl);
 RL.res=res;(c.rolls=c.rolls||[]).unshift({t:Date.now(),w:res.what,d,T,sl,ok,o:res.out+(res.hit?' · '+res.hit.z:'')+(res.dmg!=null&&ok?' · урон '+res.dmg:'')});c.rolls=c.rolls.slice(0,40);save();
 drawRoll();}
function rollResultHtml(){const x=RL.res;const slT=(x.sl>0?'+':'')+x.sl;
 let h='<button class="rm" id="rl-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><div class="mut" style="text-align:center">'+E(x.what)+'</div>';
 h+='<div class="rbig '+(x.ok?'ok':'fail')+' roll">'+String(x.d===100?'00':x.d).padStart(2,'0')+'</div>';
 h+='<div style="text-align:center" class="mut">порог '+x.T+' = '+x.base+(x.sum?(x.sum>0?' + ':' − ')+Math.abs(x.sum):'')+'</div>';
 h+='<div class="rverd '+(x.ok?'ok':'fail')+'">'+E(x.out)+'</div><div style="text-align:center;font-family:Kurale,serif;font-size:20px">Уровень успеха: <b>'+slT+'</b>'+(x.tal&&x.tal.length?' <span class="mut" title="'+E(x.tal.map(t=>t.t).join(', '))+'">(+ таланты: до +'+x.tal.reduce((a,t)=>a+t.n,0)+')</span>':'')+'</div>';
 if(x.d<=5&&x.ok&&x.T<x.d)h+='<p class="mut" style="text-align:center">01–05 — всегда успех.</p>';if(x.d>=96&&!x.ok)h+='<p class="mut" style="text-align:center">96–00 — всегда провал.</p>';
 if(x.attack&&x.ok){h+='<div class="note" style="text-align:center">Зона попадания: <b>'+x.hit.z+'</b> <span class="mut">(перевёрнуто '+String(x.d%100).padStart(2,'0')+' → '+String(x.hit.v===100?'00':x.hit.v).padStart(2,'0')+')</span>'+(x.dmg!=null?'<br>Урон: <b>'+x.dmg+'</b> <span class="mut">= урон оружия + УУ; цель вычтет РВ и КБ</span>':'')+'</div>';
  if(x.crit)h+='<div class="note warnn" style="text-align:center"><b>Удачное попадание:</b> противник получает травму. <button class="btn s" id="rl-crit">🎲 Травма: '+x.hit.z+'</button><div id="rl-critr"></div></div>';
  h+='<p class="mut" style="text-align:center">Победа во встречной проверке даёт +1 преимущество. <button class="btn g s" id="rl-adv">+1 преимущество</button></p>';}
 if(x.attack&&!x.ok&&x.fumble)h+='<div class="note warnn" style="text-align:center"><b>Неудачный промах:</b> <button class="btn s" id="rl-fum">🎲 Таблица несчастий</button><div id="rl-fumr"></div>'+(x.boom?'<div style="margin-top:6px"><b>Взрывная осечка!</b> Оружие взрывается в руках: обычный урон по основной руке, УУ — по единицам кубика; оружие уничтожено.</div>':'')+'</div>';
 h+='<div class="rowx" style="justify-content:center;margin-top:14px"><button class="btn g" id="rl-again">Ещё раз</button><button class="btn" id="rl-done">Готово</button></div>';
 return h;}
function bindResult(){const box=q('rollbox'),c=RL.c,r=R();q('rl-x').onclick=q('rl-done').onclick=()=>{box.remove();renderSheet();};box.onclick=e=>{if(e.target===box){box.remove();renderSheet();}};
 q('rl-again').onclick=()=>{RL.res=null;drawRoll();};
 if(q('rl-crit'))q('rl-crit').onclick=()=>{const z=RL.res.hit.z,v=d100(),T=r.injuries[z.includes('рук')?'Руки':z.includes('ног')?'Ноги':z],x=T.find(t=>v>=t[0]&&v<=t[1]);q('rl-critr').innerHTML='<p><b>'+v+': '+E(x[2])+'</b> (урон '+x[3]+') — '+E(x[4])+'</p>';q('rl-crit').disabled=true;};
 if(q('rl-fum'))q('rl-fum').onclick=()=>{const v=d100(),x=r.fumbles.find(t=>v>=t[0]&&v<=t[1]);q('rl-fumr').innerHTML='<p><b>'+v+':</b> '+E(x[2])+'</p>';q('rl-fum').disabled=true;};
 if(q('rl-adv'))q('rl-adv').onclick=()=>{c.advantage=(c.advantage||0)+1;save();q('rl-adv').disabled=true;toast('Преимущество: '+c.advantage);};}

/* панель действий в листе */
const ACTS=[
 ['⚔','Атака в ближнем бою','Встречная проверка рукопашного боя против защиты цели (рукопашный бой или уклонение). Победитель получает +1 преимущество. Урон = урон оружия + УУ.',c=>{const i=(c.weapons||[]).findIndex(w=>!isRanged(w));openRoll(c,{kind:'attack',weapon:i<0?null:i,action:'Атака в ближнем бою',combat:true});}],
 ['➶','Стрельба','Проверка стрельбы. От выстрела нельзя защититься рукопашным боем (только большим щитом). Учитывай дистанцию и размер цели.',c=>{const i=(c.weapons||[]).findIndex(isRanged);openRoll(c,{kind:'attack',weapon:i<0?null:i,action:'Стрельба',combat:true});}],
 ['➹','Атака с разгона','Перемещение до противника и атака в том же ходу: +1 преимущество за натиск, затем обычная атака в ближнем бою.',c=>{c.advantage=(c.advantage||0)+1;save();const i=(c.weapons||[]).findIndex(w=>!isRanged(w));openRoll(c,{kind:'attack',weapon:i<0?null:i,action:'Атака с разгона',combat:true});}],
 ['◎','Прицелиться','Тратит действие: следующий выстрел получит +20 (заурядная сложность). Сохраняется до выстрела.',c=>{c.aim=true;save();renderSheet();toast('Прицелился: +20 к следующему выстрелу');}],
 ['⛨','Защита','Встречная проверка: рукопашный бой (парирование оружием или щитом) или уклонение. Сравни УУ с атакующим.',c=>openRoll(c,{kind:'skill',sel:'Рукопашный бой (основное)',action:'Защита',combat:true})],
 ['↷','Уклонение','Встречная проверка уклонения против атаки (в ближнем бою или от выстрела в ближней дистанции).',c=>openRoll(c,{kind:'skill',sel:'Уклонение',action:'Уклонение',combat:true})],
 ['❖','Инициатива','Проверка инициативы для очерёдности хода (если ведущий решает бросать).',c=>openRoll(c,{kind:'char',sel:4,action:'Инициатива'})],
 ['✠','Хладнокровие','Проверка хладнокровия: страх, ужас, запугивание, психика.',c=>openRoll(c,{kind:'skill',sel:'Хладнокровие',action:'Хладнокровие'})],
 ['⚀','Свой бросок','Любая проверка: характеристика, навык или порог вручную.',c=>openRoll(c,{kind:'custom'})]];
function actionsPanel(c,ed){let h='<h3><span>Действия и броски</span></h3><div class="acts">'+ACTS.map((a,i)=>'<button class="act" data-act="'+i+'" title="'+E(a[2])+'"><span>'+a[0]+'</span>'+E(a[1])+'</button>').join('')+'</div>';
 h+='<div class="rowx" style="margin-top:10px;flex-wrap:wrap;gap:16px"><div class="rowx"><span class="mut">Преимущество:</span><button class="plus edonly" data-advd="-1">−</button><b class="chv">'+(c.advantage||0)+'</b><button class="plus edonly" data-advd="1">+</button><span class="mut">(+10 за каждое к проверкам в бою)</span>'+((c.advantage||0)?'<button class="btn g s edonly" data-advd="0">сбросить</button>':'')+'</div>'+(c.aim?'<span class="opt on" id="s-aim" title="Нажми, чтобы отменить">◎ Прицелился: +20 к выстрелу ✕</span>':'')+'</div>';
 const L=(c.rolls||[]).slice(0,6);if(L.length)h+='<details class="rlog"'+(H.logOpen?' open':'')+'><summary class="mut" style="cursor:pointer;margin-top:10px">Последние броски ▸</summary><table class="ht" style="margin-top:4px">'+L.map(x=>'<tr><td class="mut" style="width:52px">'+new Date(x.t).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'</td><td>'+E(x.w)+'</td><td class="n"><b style="color:'+(x.ok?'#2f6b2f':'var(--rub)')+'">'+String(x.d===100?'00':x.d).padStart(2,'0')+'</b>/'+x.T+'</td><td>'+(x.sl>0?'+':'')+x.sl+' УУ · '+E(x.o)+'</td></tr>').join('')+'</table></details>';
 return h;}
function bindActions(c){const S=q('sheet');S.querySelectorAll('[data-act]').forEach(e=>e.onclick=()=>ACTS[+e.dataset.act][3](c));
 S.querySelectorAll('[data-advd]').forEach(e=>e.onclick=()=>{const d=+e.dataset.advd;c.advantage=d===0?0:Math.max(0,(c.advantage||0)+d);save();renderSheet();});
 if(q('s-aim'))q('s-aim').onclick=()=>{c.aim=false;save();renderSheet();};
 S.querySelectorAll('.rlog').forEach(e=>e.ontoggle=()=>H.logOpen=e.open);
 S.querySelectorAll('[data-rollch]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'char',sel:+e.dataset.rollch}));
 S.querySelectorAll('[data-rollsk]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'skill',sel:e.dataset.rollsk}));
 S.querySelectorAll('[data-rollw]').forEach(e=>e.onclick=()=>openRoll(c,{kind:'attack',weapon:+e.dataset.rollw,combat:true,action:isRanged(c.weapons[+e.dataset.rollw])?'Стрельба':'Атака в ближнем бою'}));}
