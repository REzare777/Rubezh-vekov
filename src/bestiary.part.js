/* ===================== БЕСТИАРИЙ ===================== */
const BCH=['Ск','ББ','ДБ','С','В','И','Пр','Л','Инт','СВ','Х','Зд'];
function bCustom(){try{return JSON.parse(localStorage.getItem('rv_bcust')||'[]');}catch(e){return[];}}
function bCustomSave(L){try{localStorage.setItem('rv_bcust',JSON.stringify(L));}catch(e){toast('Не удалось сохранить: память браузера заполнена');}}
function bArt(){try{return JSON.parse(localStorage.getItem('rv_bart')||'{}');}catch(e){return{};}}
function bArtSave(A){try{localStorage.setItem('rv_bart',JSON.stringify(A));return true;}catch(e){toast('Не хватило памяти браузера для картинки');return false;}}
function bAll(){return bCustom().concat(R().bestiary||[]);}
function bGet(id){return bAll().find(b=>b.id===id);}
const bBase=t=>lc(String(t).replace(/\s*\+\s*\d+.*$/,'').replace(/\s*\(.*$/,'').trim());
function bTraitInfo(t){const T=R().btraits||{},k=bBase(t);if(T[k])return T[k];let best='';for(const x in T)if(k.startsWith(x)&&x.length>best.length)best=x;return best?T[best]:'';}
function bSize(b){const s=(b.tr||[]).map(lc).find(t=>t.startsWith('размер'))||'';return /большой|огромный|чудовищный/.test(s)?'L':/маленький|крошечный|небольшой/.test(s)?'S':'A';}
function bArmour(b){let a=0;(b.tr||[]).forEach(t=>{const m=lc(t).match(/^броня\s*\((\d+)\)/)||lc(t).match(/^броня.*?(\d+)\s*$/);if(m)a=Math.max(a,+m[1]);});return a;}
/* оружие из черт: «оружие +7», «рога +10», «оружие (дубина +9, кастет +9)», «стрельба +8 (50)» */
function bWeapons(b){const W=[];(b.tr||[]).forEach(t=>{const s=String(t),l=lc(s);
  const inner=s.match(/^оружие\s*\((.*)\)\s*$/i);
  if(inner){inner[1].split(/,\s*/).forEach(p=>{const m=p.match(/^(.*?)\s*\+\s*(\d+)/);if(m){const rg=/лук|арбалет|праща|пистол|ружь|мушкет/.test(lc(m[1]));W.push({name:m[1].trim(),dmg:'+'+m[2],group:rg?(/лук/.test(lc(m[1]))?'луки':'метательное'):'основное',ranged:rg});}});return;}
  const m=s.match(/^(.*?)\s*\+\s*(\d+)\s*(?:\(([^)]*)\))?/);if(!m||/^(магическ|ярость|броня)/.test(l))return;
  const nm=m[1].trim(),rg=/^(стрельба|смертоносное дыхание|атака языком|плевок|отрыжка)/.test(lc(nm));
  W.push({name:nm[0].toUpperCase()+nm.slice(1)+(m[3]?' ('+m[3]+')':''),dmg:'+'+m[2],group:rg?'метательное':'основное',ranged:rg,reach:rg?(m[3]||'').replace(/\D.*$/,''):''});});
 return W;}
/* герой-заменитель: бросок существа идёт через обычное окно броска */
function bProxy(b,foe){const ch={};CK.forEach((k,i)=>{const v=b.ch[i+1];ch[k]={init:v==null?0:v,adv:0};});
 const skills={};for(const s in b.sk||{}){const ci=CK.indexOf(skillChar(s));skills[s]=(b.sk[s]||0)-(ci>=0&&b.ch[ci+1]!=null?b.ch[ci+1]:0);}
 const st={advantage:0,cond:{},wounds:null,aim:false};const src=foe||st;
 const p={beast:true,bid:b.id,id:foe?foe.id:'b_'+b.id,name:foe?foe.name:b.n,ch,skills,talents:{},weapons:bWeapons(b),size:bSize(b),race:'',fate:0,rolls:[],foe:foe||null};
 ['advantage','wounds','aim'].forEach(k=>Object.defineProperty(p,k,{get:()=>src[k],set:v=>{src[k]=v;},enumerable:true}));
 if(!src.cond)src.cond={};Object.defineProperty(p,'cond',{get:()=>src.cond,set:v=>{src.cond=v;},enumerable:true});
 return p;}
function bRoll(b,foe){const p=bProxy(b,foe);openRoll(p,{kind:p.weapons.length?'attack':'char',weapon:p.weapons.length?0:null,sel:p.weapons.length?null:0,combat:!!p.weapons.length});}
function bAfter(c){if(c.foe)encSave();}
function bBack(){if(H.view==='gm')renderGM();else if(H.view==='best')renderBest();}
/* картинка: уменьшаем до 320px, jpeg */
function bPickArt(id,done){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,320/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);const A=bArt();A[id]=cv.toDataURL('image/jpeg',.82);if(bArtSave(A))done();};img.src=r.result;};r.readAsDataURL(f);};i.click();}
function dataBlob(u){const [h,d]=u.split(',');const bin=atob(d),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/:(.*?);/)||[])[1]||'image/jpeg'});}

function bStatTable(b){return '<table class="bst"><tr>'+BCH.map(x=>'<th>'+x+'</th>').join('')+'</tr><tr>'+b.ch.map(v=>'<td>'+(v==null?'–':v)+'</td>').join('')+'</tr></table>';}
function bChips(L,cls){return (L||[]).map(t=>{const d=bTraitInfo(t);return '<span class="bchip'+(cls?' '+cls:'')+'"'+(d?' title="'+E(d)+'"':'')+'>'+E(t)+(d?' <i>ⓘ</i>':'')+'</span>';}).join(' ');}
function renderBest(){H.view='best';const r=R(),all=bAll(),A=bArt(),Bq=H.bq||'',Bg=H.bg||'';
 const groups=[...new Set(all.map(b=>b.g))];
 const L=all.filter(b=>(!Bg||b.g===Bg)&&(!Bq||lc(b.n+' '+b.g+' '+(b.tr||[]).join(' ')).includes(lc(Bq))));
 if(!H.bsel||!all.find(b=>b.id===H.bsel))H.bsel=(L[0]||{}).id;const b=bGet(H.bsel);
 let h=bar('<button class="btn g s" id="bs-back">← К списку</button> <button class="btn g s" id="bs-gm">🛡 Экран мастера</button> <button class="btn g s" id="bs-new">+ Своё существо</button>');
 h+='<div class="bwrap"><div class="parch blist"><input id="bs-q" placeholder="Найти: имя, группа, черта…" value="'+E(Bq)+'"><select id="bs-g"><option value="">Все группы ('+all.length+')</option>'+groups.map(g=>'<option'+(g===Bg?' selected':'')+'>'+E(g)+'</option>').join('')+'</select><div class="bitems">';
 let lg=null;L.forEach(x=>{if(x.g!==lg){lg=x.g;h+='<div class="bgrp">'+E(x.g)+'</div>';}h+='<a href="#" class="bit'+(x.id===H.bsel?' on':'')+'" data-bs="'+E(x.id)+'">'+(A[x.id]?'<img src="'+A[x.id]+'">':'')+'<span>'+E(x.n)+(x.custom?' <small class="mut">· своё</small>':'')+'</span><small>Зд '+(x.ch[11]??'–')+'</small></a>';});
 if(!L.length)h+='<p class="mut">Ничего не нашлось.</p>';
 h+='</div></div><div class="parch bcard">';
 if(b){const W=bWeapons(b),ap=bArmour(b);
  h+='<div class="bhead">'+(A[b.id]?'<img class="bart" src="'+A[b.id]+'">':'<div class="bart none" title="Своя картинка уйдёт в Discord вместе с броском">нет арта</div>')+'<div style="flex:1"><h2 style="margin:0">'+E(b.n)+'</h2><div class="mut">'+E(b.g)+(b.st?' · '+E(b.st):'')+' · '+E(b.custom?'своё существо':b.src)+'</div>'+
   '<div class="rowx" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="btn" id="bs-roll">🎲 Бросок</button><input id="bs-k" type="number" class="num" value="1" min="1" max="20" style="width:56px" title="Сколько"><button class="btn g" id="bs-fight">⚔ В бой</button>'+
   '<button class="btn g s" id="bs-art">🖼 '+(A[b.id]?'Сменить арт':'Арт')+'</button>'+(A[b.id]?'<button class="btn g s" id="bs-artx">Убрать арт</button>':'')+'<button class="btn g s" id="bs-copy">✎ '+(b.custom?'Изменить':'Копия для правки')+'</button>'+(b.custom?'<button class="btn g s" id="bs-del">Удалить</button>':'')+'</div></div></div>';
  h+=bStatTable(b);
  h+='<div class="bsum mut">Бонус силы '+B(b.ch[3]||0)+' · Бонус выносливости '+B(b.ch[4]||0)+' · Броня '+ap+' · Размер: '+SIZE_N[bSize(b)]+'</div>';
  if(W.length)h+='<h3><span>Атаки</span></h3><div class="rowx" style="flex-wrap:wrap;gap:6px">'+W.map((w,i)=>'<span class="opt" data-bw="'+i+'">🎲 '+E(w.name)+' <b>урон '+E(w.dmg.replace('+',''))+'</b></span>').join('')+'</div>';
  h+='<h3><span>Черты</span></h3><div>'+bChips(b.tr)+'</div>';
  if((b.opt||[]).length)h+='<h3><span>Дополнительные черты</span></h3><div class="mut" style="font-size:13px;margin-bottom:4px">Мастер может дать их отдельному существу.</div><div>'+bChips(b.opt,'o')+'</div>';
  if(b.sk&&Object.keys(b.sk).length)h+='<h3><span>Навыки</span></h3><div class="rowx" style="flex-wrap:wrap;gap:6px">'+Object.keys(b.sk).map(s=>'<span class="opt" data-bk="'+E(s)+'">'+E(s)+' <b>'+b.sk[s]+'</b></span>').join('')+'</div>';
  if((b.tal||[]).length)h+='<h3><span>Таланты</span></h3><p>'+E(b.tal.join(', '))+'</p>';
  if(b.eq)h+='<h3><span>Имущество</span></h3><p>'+E(b.eq)+'</p>';
  if(b.note)h+='<div class="note">'+E(b.note)+'</div>';
  h+='<p class="mut" style="font-size:12.5px;margin-top:12px">Наведи на черту — покажется её описание. При броске игроки в Discord видят имя существа и твой арт. Арт и свои существа хранятся только на этом устройстве.</p>';}
 else h+='<p class="mut">Выбери существо слева.</p>';
 h+='</div></div>';q('hz').innerHTML=h;bindBest();}
function bindBest(){const b=bGet(H.bsel),Z=q('hz');
 q('bs-back').onclick=()=>renderList();q('bs-gm').onclick=()=>renderGM();q('bs-new').onclick=()=>bEdit(null);
 q('bs-q').oninput=e=>{H.bq=e.target.value;renderBest();const i=q('bs-q');i.focus();i.setSelectionRange(i.value.length,i.value.length);};
 q('bs-g').onchange=e=>{H.bg=e.target.value;renderBest();};
 Z.querySelectorAll('[data-bs]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.bsel=a.dataset.bs;renderBest();});
 if(!b)return;
 q('bs-roll').onclick=()=>bRoll(b);
 Z.querySelectorAll('[data-bw]').forEach(e=>e.onclick=()=>{const p=bProxy(b);openRoll(p,{kind:'attack',weapon:+e.dataset.bw,combat:true});});
 Z.querySelectorAll('[data-bk]').forEach(e=>e.onclick=()=>openRoll(bProxy(b),{kind:'skill',sel:e.dataset.bk}));
 q('bs-fight').onclick=()=>{const k=Math.max(1,Math.min(20,+q('bs-k').value||1));bToFight(b,k);toast((k>1?k+' × ':'')+b.n+' — на экране мастера');};
 q('bs-art').onclick=()=>bPickArt(b.id,renderBest);
 if(q('bs-artx'))q('bs-artx').onclick=()=>{const A=bArt();delete A[b.id];bArtSave(A);renderBest();};
 q('bs-copy').onclick=()=>bEdit(b);
 if(q('bs-del'))q('bs-del').onclick=()=>{if(!confirm('Удалить «'+b.n+'»?'))return;bCustomSave(bCustom().filter(x=>x.id!==b.id));H.bsel=null;renderBest();};}
function bToFight(b,k){H.enc=H.enc||encLoad();const e=H.enc,base=b.n.split(' — ')[0].split(',')[0];const same=e.foes.filter(f=>f.bid===b.id).length;
 for(let i=1;i<=k;i++){const n=k>1||same?base+' '+(same+i):base;e.foes.push({id:'f'+Date.now().toString(36)+i,bid:b.id,name:n,I:b.ch[5]??'',Ag:b.ch[6]??'',wm:b.ch[11]??'',wounds:b.ch[11]??null,advantage:0,cond:{},note:'Броня '+bArmour(b)+(bWeapons(b).length?' · '+bWeapons(b).map(w=>w.name+' '+w.dmg.replace('+','')).join(', '):'')});}
 encSave();}
function bEdit(src){const own=src&&src.custom,o=src?JSON.parse(JSON.stringify(src)):{n:'',g:'Свои существа',ch:[4,30,30,30,30,30,30,30,30,30,30,12],tr:[],opt:[],note:''};
 let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const sk=Object.keys(o.sk||{}).map(s=>s+' '+o.sk[s]).join('; ');
 box.innerHTML='<div class="parch rolld"><button class="rm" id="be-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">'+(own?'Изменить существо':'Своё существо')+'</h2>'+(src&&!own?'<p class="mut">Это копия «'+E(src.n)+'»: книжная запись не меняется.</p>':'')+
  '<div class="grid g2"><div><label>Название</label><input id="be-n" value="'+E(own||!src?o.n:o.n+' (своё)')+'"></div><div><label>Группа</label><input id="be-g" value="'+E(own?o.g:'Свои существа')+'"></div></div>'+
  '<label>Характеристики</label><div class="bedit">'+BCH.map((x,i)=>'<div><small>'+x+'</small><input class="num" data-bc="'+i+'" value="'+(o.ch[i]==null?'–':o.ch[i])+'"></div>').join('')+'</div>'+
  '<label>Черты (через запятую; атаки — «оружие +8», «рога +9», «стрельба +7 (50)»)</label><textarea id="be-t" rows="2">'+E((o.tr||[]).join(', '))+'</textarea>'+
  '<label>Дополнительные черты</label><textarea id="be-o" rows="2">'+E((o.opt||[]).join(', '))+'</textarea>'+
  '<label>Навыки (итоговые значения: «Уклонение 40; Запугивание 55»)</label><textarea id="be-s" rows="2">'+E(sk)+'</textarea>'+
  '<label>Заметка</label><textarea id="be-no" rows="2">'+E(o.note||'')+'</textarea>'+
  '<div class="rowx" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="be-ok">Сохранить</button></div></div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('be-x').onclick=()=>box.remove();
 q('be-ok').onclick=()=>{const n=q('be-n').value.trim();if(!n){toast('Назови существо');return;}
  const ch=[...box.querySelectorAll('[data-bc]')].map(i=>{const v=parseInt(i.value);return isNaN(v)?null:v;});
  const split=s=>s.split(/,\s*(?![^()]*\))/).map(x=>x.trim()).filter(Boolean);const skO={};q('be-s').value.split(/[;\n]/).forEach(p=>{const m=p.trim().match(/^(.*?)\s+(\d+)$/);if(m)skO[m[1]]=+m[2];});
  const nb={id:own?o.id:'c'+Date.now().toString(36),custom:true,n,g:q('be-g').value.trim()||'Свои существа',src:'своё',ch,tr:split(q('be-t').value),opt:split(q('be-o').value),sk:skO,tal:o.tal||[],eq:o.eq||'',st:o.st||'',note:q('be-no').value.trim()};
  const L=bCustom().filter(x=>x.id!==nb.id);L.unshift(nb);bCustomSave(L);
  if(src&&!own){const A=bArt();if(A[src.id]&&!A[nb.id]){A[nb.id]=A[src.id];bArtSave(A);}}
  box.remove();H.bsel=nb.id;renderBest();};}
