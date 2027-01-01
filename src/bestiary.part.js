/* ===================== БЕСТИАРИЙ ===================== */
const BCH=['Ск','ББ','ДБ','С','В','И','Пр','Л','Инт','СВ','Х','Зд'];
function bCustom(){try{return JSON.parse(localStorage.getItem('rv_bcust')||'[]');}catch(e){return[];}}
function bCustomSave(L){try{localStorage.setItem('rv_bcust',JSON.stringify(L));}catch(e){toast('Не удалось сохранить: память браузера заполнена');}}
function bArt(raw){let A={};try{A=JSON.parse(localStorage.getItem('rv_bart')||'{}');}catch(e){}if(!raw)(R().bestiary||[]).forEach(x=>{if(x.img&&!A[x.id])A[x.id]=x.img;});return A;}
function bArtSave(A){try{localStorage.setItem('rv_bart',JSON.stringify(A));return true;}catch(e){toast('Не хватило памяти браузера для картинки');return false;}}
function bFoes(){try{return isGM()&&typeof D!=='undefined'&&D&&Array.isArray(D.FOES)?D.FOES:[];}catch(e){return [];}}
function bAll(){const seen=new Set(),out=[];let qs=[];try{qs=bQStats();}catch(e){}for(const x of bCustom().concat(qs,bFoes(),R().bestiary||[])){if(!x||seen.has(x.id))continue;seen.add(x.id);out.push(x);}return out;}
const BSEP=' / ',bIn=(g,P)=>g===P||g.startsWith(P+BSEP),bLast=g=>g.split(BSEP).pop();
function bGet(id){return bAll().find(b=>b.id===id);}
const bBase=t=>lc(String(t).replace(/\s*\+\s*\d+.*$/,'').replace(/\s*\(.*$/,'').trim());
function bTraitInfo(t){const T=R().btraits||{},k=bBase(t);if(T[k])return T[k];let best='';for(const x in T)if(k.startsWith(x)&&x.length>best.length)best=x;if(!best)for(const x in T)if(x.length>3&&k.includes(x.slice(0,-1))&&x.length>best.length)best=x;return best?T[best]:'';}
/* существо в работе: книжное, вариант с добавленными чертами или свой экземпляр */
const bOf=o=>o&&(o.ov||(o.bid?bGet(o.bid):null));
const BSZ={'крохотный':0,'крошечный':0,'маленький':1,'небольшой':2,'средний':3,'большой':4,'огромный':5,'чудовищный':6};
function bSizeN(b){const s=(b.tr||[]).map(lc).find(t=>t.startsWith('размер'))||'';for(const k in BSZ)if(s.includes(k))return BSZ[k];return 3;}
function bWcalc(ch,sz){const S=B(ch[3]||0),T=B(ch[4]||0),W=B(ch[9]||0),base=S+2*T+W;return sz===0?1:sz===1?T:sz===2?2*T+W:sz===3?base:base*[2,4,8][sz-4];}
/* что черта меняет в характеристиках, когда её добавляют: индекс → прибавка (0 — скорость) */
const TRFX={'быстрый':{0:1,6:10},'верзила':{0:-1,6:-10,3:10,4:10},'острый ум':{8:20,5:10},'хитрость':{10:10,8:10,5:10}};
function bAddTraits(b,add){if(!add||!add.length)return b;const x=JSON.parse(JSON.stringify(b)),sz0=bSizeN(b),w0=bWcalc(b.ch,sz0);
 x.tr=(x.tr||[]).concat(add);x.opt=(x.opt||[]).filter(t=>!add.includes(t));
 add.forEach(t=>{const fx=TRFX[bBase(t)];if(fx)for(const i in fx)if(x.ch[i]!=null)x.ch[i]=+x.ch[i]+fx[i];});
 if(x.ch[11]!=null){let w=+x.ch[11]+bWcalc(x.ch,bSizeN(x))-w0;if(add.some(t=>bBase(t)==='здоровяк'))w+=B(x.ch[4]||0)*([1,1,1,1,2,4,8][bSizeN(x)]);x.ch[11]=Math.max(1,w);}
 return x;}
function bEff(b){const add=b&&H.bvar&&H.bvar[b.id];if(!add||!add.length)return b;const x=bAddTraits(b,add);x._var=add.slice();return x;}
function bTraitRows(L,kind,b){return (L||[]).map(t=>{const d=bTraitInfo(t)||'Описания нет.',first=d.split(/(?<=[.!?])\s/)[0],more=d.length>first.length;
  const btn=kind==='opt'?'<button class="btn s btadd" data-badd="'+E(t)+'" title="Добавить к основным чертам">＋</button>':kind==='add'?'<button class="btn g s btadd" data-brem="'+E(t)+'" title="Убрать">−</button>':'';
  return '<div class="btr'+(kind==='add'?' added':'')+'">'+btn+'<details'+(more?'':' class="short"')+'><summary><b>'+E(t)+'</b>'+(kind==='add'?' <span class="ntag">добавлено</span>':'')+'<span class="btf"> — '+E(first)+'</span></summary>'+(more?'<div class="btd">'+E(d).replace(/\n/g,'<br>')+'</div>':'')+'</details></div>';}).join('');}
function bSize(b){const s=(b.tr||[]).map(lc).find(t=>t.startsWith('размер'))||'';return /маленький|крошечный|крохотный|небольшой/.test(s)?'S':/большой|огромный|чудовищный/.test(s)?'L':'A';}
function bArmour(b){let a=0;(b.tr||[]).forEach(t=>{const m=lc(t).match(/^броня\s*\((\d+)\)/)||lc(t).match(/^броня.*?(\d+)\s*$/);if(m)a=Math.max(a,+m[1]);});return a;}
/* оружие из черт: «оружие +7», «рога +10», «оружие (дубина +9, кастет +9)», «стрельба +8 (50)» */
function bRGrp(n){n=lc(n);return /арбалет/.test(n)?'арбалеты':/лук/.test(n)?'луки':/пистол|ружь|мушкет|винтовк/.test(n)?'пороховое':/праща/.test(n)?'пращи':'метательное';}
function bWeapons(b){const W=[];(b.tr||[]).forEach(t=>{const s=String(t),l=lc(s);
  const inner=s.match(/^оружие\s*\((.*)\)\s*$/i);
  if(inner){inner[1].split(/,\s*(?![^()]*\))/).forEach(p=>{const m=p.match(/^(.*?)\s*\+\s*(\d+)(?:\s*\((\d+)\))?/);if(m){const rg=/лук|арбалет|праща|пистол|ружь|мушкет|винтовк/.test(lc(m[1]));W.push({name:m[1].trim(),dmg:'+'+m[2],group:rg?bRGrp(m[1]):'основное',ranged:rg,reach:rg?(m[3]||''):''});}});return;}
  const m=s.match(/^(.*?)\s*\+\s*(\d+)\s*(?:\(([^)]*)\))?/);if(!m||/^(магическ|ярость|броня)/.test(l))return;
  const nm=m[1].trim(),rg=/^(стрельба|смертоносное дыхание|атака языком|плевок|отрыжка|духовая трубка|короткий лук|длинный лук|лук|арбалет|праща|мушкет|пистол|ружь|метательн|дротик)/.test(lc(nm));
  W.push({name:nm[0].toUpperCase()+nm.slice(1)+(m[3]?' ('+m[3]+')':''),dmg:'+'+m[2],group:rg?bRGrp(nm):'основное',ranged:rg,reach:rg?(m[3]||'').replace(/\D.*$/,''):''});});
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
function bAfter(c){if(c.foe){if(npcLoad().includes(c.foe))npcSave();else encSave();}}
function bBack(){if(H.view==='gm')renderGM();else if(H.view==='best')renderBest();else if(H.view==='list')renderList();}
/* картинка: уменьшаем до 320px, jpeg */
function bPickArt(id,done){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,320/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);const A=bArt(1);A[id]=cv.toDataURL('image/jpeg',.82);if(bArtSave(A))done();};img.src=r.result;};r.readAsDataURL(f);};i.click();}
function dataBlob(u){const [h,d]=u.split(',');const bin=atob(d),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/:(.*?);/)||[])[1]||'image/jpeg'});}


/* здоровье — как в листе героя */
function hpBlock(w,m,key,extra){const pct=m?Math.max(0,Math.min(100,w/m*100)):0;
 return '<div class="hpblk"><h3><span>Здоровье</span></h3><div class="rowx" style="justify-content:center"><button class="plus" data-hp="'+key+':-1">−</button><span class="chv">'+w+' / '+m+'</span><button class="plus" data-hp="'+key+':1">+</button>'+(extra||'')+'</div><div class="wbar" style="margin-top:6px"><i style="width:'+pct+'%"></i></div>'+
 (w<=0?'<div class="mut" style="font-size:12.5px;margin-top:3px;color:var(--rub)">На нуле: сбит с ног; следующий урон — травма, а без сознания можно добить.</div>':'')+'</div>';}
function bHp(){try{return JSON.parse(localStorage.getItem('rv_bhp')||'{}');}catch(e){return{};}}
function bHpSave(o){try{localStorage.setItem('rv_bhp',JSON.stringify(o));}catch(e){}}
function bStatTable(b){return '<table class="bst"><tr>'+BCH.map((x,i)=>'<th'+(i===11?' class="hpc" title="Здоровье — сколько ран выдерживает"':'')+'>'+(i===11?'❤ Зд':x)+'</th>').join('')+'</tr><tr>'+b.ch.map((v,i)=>'<td'+(i===11?' class="hpc"':'')+'>'+(v==null?'–':v)+'</td>').join('')+'</tr></table>';}
function bChips(L,cls){return (L||[]).map(t=>{const d=bTraitInfo(t);return '<span class="bchip'+(cls?' '+cls:'')+'"'+(d?' title="'+E(d)+'"':'')+'>'+E(t)+(d?' <i>ⓘ</i>':'')+'</span>';}).join(' ');}
function bCardMini(x,A){return '<a href="#" class="parch bcardm" data-bs="'+E(x.id)+'">'+(A[x.id]?'<img src="'+A[x.id]+'">':'<div class="bph">'+E(x.n[0])+'</div>')+'<div class="bcn">'+E(x.n)+'</div><div class="mut bcs"><span class="hp">❤ '+(x.ch[11]??'–')+'</span> · ББ '+(x.ch[1]??'–')+' · В '+(x.ch[4]??'–')+(x.custom?' · своё':'')+(x.conv?' · <span title="конверсия из 2-й ред.">2→4</span>':'')+'</div></a>';}
function renderBest(){H.view='best';const all=bAll().filter(x=>!x.hid),A=bArt(),Bq=H.bq||'',Bg=H.bg||'';
 const b=H.bopen?bEff(bGet(H.bsel)):null;if(!b)H.bopen=false;
 let crumbs='<a href="#" data-bcat="">Каталоги</a>'+(Bg?Bg.split(BSEP).map((s,i,a)=>' › <a href="#" data-bcat="'+E(a.slice(0,i+1).join(BSEP))+'">'+E(s)+'</a>').join(''):'')+(b?' › '+E(b.n):'');
 let h='<div class="hbar"><h1>Бестиарий</h1><button class="btn g s" id="bs-gm">🛡 Экран мастера</button> <button class="btn g s" id="bs-new">+ Своё существо</button><span class="sp"></span><input id="bs-q" placeholder="🔍 Найти: имя, черта…" value="'+E(Bq)+'" style="width:240px"></div>';
 const backL=b?(H.bq?'← К результатам поиска':'← Назад к «'+E(bLast(Bg||b.g))+'»'):Bq?'✕ Сбросить поиск':Bg?(Bg.includes(BSEP)?'← Назад к «'+E(bLast(Bg.split(BSEP).slice(0,-1).join(BSEP)))+'»':'← Все каталоги'):'';
 h+='<div class="bcrumb">'+(backL?'<button class="btn bback" id="bs-up">'+backL+'</button>':'')+crumbs+'</div>';
 if(b)h+=bDetail(b,A);
 else if(Bq){const stem=w=>{w=w.replace(/ё/g,'е');let k=0;while(w.length>4&&k<2&&/[аеиоуыэюяйь]$/.test(w)){w=w.slice(0,-1);k++;}return w;};const Q=lc(Bq).split(/[\s,]+/).filter(Boolean).map(stem);
  const L=all.filter(x=>{const t=lc(x.n+' '+x.g+' '+(x.tr||[]).join(' ')+' '+(x.opt||[]).join(' ')+' '+(x.note||'')).replace(/ё/g,'е');return Q.every(w=>t.includes(w));}).map(x=>[x,Q.every(w=>lc(x.n).replace(/ё/g,'е').includes(w))?0:1]).sort((a,b)=>a[1]-b[1]).map(z=>z[0]);h+=L.length?'<div class="bgrid">'+L.map(x=>bCardMini(x,A)).join('')+'</div>':'<p class="mut" style="color:#cbb58a">Ничего не нашлось.</p>';}
 else{const pre=Bg?Bg+BSEP:'',G=[...new Set(all.filter(x=>!Bg||x.g.startsWith(pre)).map(x=>(pre+x.g.slice(pre.length).split(BSEP)[0])))].sort((a,b)=>(b.startsWith('Сюжетные')?1:0)-(a.startsWith('Сюжетные')?1:0)),L0=Bg?all.filter(x=>x.g===Bg):[];
  if(G.length)h+='<div class="bcats">'+G.map(g=>{const L=all.filter(x=>bIn(x.g,g)),arts=L.filter(x=>A[x.id]).slice(0,3),sub=all.some(x=>x.g.startsWith(g+BSEP));
  return '<a href="#" class="parch bcat" data-bcat="'+E(g)+'"><div class="bcimg">'+(arts.length?arts.map(x=>'<img src="'+A[x.id]+'">').join(''):'<span>'+(sub?'📁':'📜')+'</span>')+'</div><div class="bcn">'+E(bLast(g))+'</div><div class="mut bcs">'+L.length+' '+(L.length%10===1&&L.length%100!==11?'запись':L.length%10>=2&&L.length%10<=4&&(L.length%100<10||L.length%100>=20)?'записи':'записей')+'</div></a>';}).join('')+'</div>';
  if(L0.length)h+='<div class="bgrid">'+L0.map(x=>bCardMini(x,A)).join('')+'</div>';}
 q('hz').innerHTML=h;bindBest(b);}
function bDetail(b,A){const W=bWeapons(b),ap=bArmour(b);
 let h='<div class="parch bcard"><div class="bhead">'+(A[b.id]?'<img class="bart" src="'+A[b.id]+'">':'<div class="bart none" title="Своя картинка уйдёт в Discord вместе с броском">нет арта</div>')+'<div style="flex:1"><h2 style="margin:0">'+E(b.n)+'</h2><div class="mut">'+E(b.g)+(b.st?' · '+E(b.st):'')+' · '+E(b.custom?'своё существо':b.src)+'</div>'+
   '<div class="rowx" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="btn" id="bs-roll">🎲 Бросок</button><input id="bs-k" type="number" class="num" value="1" min="1" max="20" style="width:56px" title="Сколько"><button class="btn g" id="bs-fight" title="Временный противник прямо на экран мастера">⚔ В бой</button><select id="bs-to" style="width:auto"><option value="">➜ В Книгу героев…</option><option value="n">во вкладку «Враги и НПС»</option><option value="h">во вкладку «Герои»</option></select></div>'+
   '<div class="rowx" style="margin-top:6px;flex-wrap:wrap;gap:6px"><button class="btn g s" id="bs-art">🖼 '+(A[b.id]?'Сменить арт':'Арт')+'</button>'+(A[b.id]?'<button class="btn g s" id="bs-artx">Убрать арт</button>':'')+'<button class="btn g s" id="bs-copy">✎ '+(b.custom?'Изменить':'Копия для правки')+'</button>'+(b.custom?'<button class="btn g s" id="bs-del">Удалить</button>':'')+'</div></div></div>';
 h+=bStatTable(b);
 {const m=+b.ch[11]||0,HP=bHp(),w=HP[b.id]==null?m:HP[b.id];h+=hpBlock(w,m,'b',w!==m?' <button class="plus" data-hp="b:0" title="Снова полное здоровье">↺</button>':'');}
 h+='<div class="bsum mut">Бонус силы '+B(b.ch[3]||0)+' · Бонус выносливости '+B(b.ch[4]||0)+' · Броня '+ap+' · Размер: '+SIZE_N[bSize(b)]+'</div>';
 if(W.length)h+='<h3><span>Атаки</span></h3><div class="rowx" style="flex-wrap:wrap;gap:6px">'+W.map((w,i)=>'<span class="opt" data-bw="'+i+'">🎲 '+E(w.name)+' <b>урон '+E(w.dmg.replace('+',''))+'</b></span>').join('')+'</div>';
 {const add=b._var||[],main=(b.tr||[]).filter(t=>!add.includes(t));
 h+='<h3><span>Черты</span></h3><div class="mut" style="font-size:12.5px;margin-bottom:4px">Нажми на черту — откроется полное описание.</div><div class="btrs">'+bTraitRows(main,'main',b)+bTraitRows(add,'add',b)+'</div>';
 if(add.length)h+='<div class="note">Это <b>вариант</b>: к книжному существу добавлено '+add.length+' '+(add.length===1?'черта':'черты')+'. Характеристики и здоровье пересчитаны, где черта их меняет. Бросок, «В бой» и «В Книгу героев» берут этот вариант. <button class="btn g s" id="bs-vres">↺ Как в книге</button> <button class="btn s" id="bs-vsave">💾 Сохранить как своё существо</button></div>';
 if((b.opt||[]).length)h+='<h3><span>Дополнительные черты</span></h3><div class="mut" style="font-size:12.5px;margin-bottom:4px">Можно дать отдельному существу: нажми «＋», и черта встанет к основным.</div><div class="btrs">'+bTraitRows(b.opt,'opt',b)+'</div>';}
 if(b.sk&&Object.keys(b.sk).length)h+='<h3><span>Навыки</span></h3><div class="rowx" style="flex-wrap:wrap;gap:6px">'+Object.keys(b.sk).map(s=>'<span class="opt" data-bk="'+E(s)+'">'+E(s)+' <b>'+b.sk[s]+'</b></span>').join('')+'</div>';
 if((b.tal||[]).length)h+='<h3><span>Таланты</span></h3><p>'+E(b.tal.join(', '))+'</p>';
 if(b.eq)h+='<h3><span>Имущество</span></h3><p>'+E(b.eq)+'</p>';
 if(b.note)h+='<div class="note">'+E(b.note)+'</div>';
 if(b.conv)h+='<details class="note"><summary><b>⚙ Конверсия из 2-й редакции</b> — не книжный профиль 4-й ред. Как считали?</summary><div style="white-space:pre-line;margin-top:6px">'+E(R().obw_scheme||'')+'</div></details>';
 if(b.lore)h+='<details class="blore"><summary><b>📜 Описание</b> <span class="mut">— '+E(b.lore.src)+'</span></summary><p>'+E(b.lore.t)+'</p></details>';
 return h+'<p class="mut" style="font-size:12.5px;margin-top:12px">Нажми на черту — покажется её описание. При броске игроки в Discord видят имя существа и твой арт. Арт и свои существа хранятся только на этом устройстве.</p></div>';}
function bUp(){if(H.bopen){H.bopen=false;}else if(H.bq)H.bq='';else H.bg=(H.bg||'').includes(BSEP)?H.bg.split(BSEP).slice(0,-1).join(BSEP):'';renderBest();}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&H.view==='best'&&!q('rollbox')&&(H.bopen||H.bg||H.bq)&&document.activeElement.id!=='bs-q')bUp();});
function bindBest(b){const Z=q('hz');if(q('bs-sec'))q('bs-sec').onclick=()=>gmSecretForm('Бестиарий',()=>renderBest());
 q('bs-gm').onclick=()=>{railOn('r-her');renderGM();};q('bs-new').onclick=()=>bEdit(null);
 if(q('bs-up'))q('bs-up').onclick=()=>bUp();
 q('bs-q').oninput=e=>{H.bq=e.target.value;H.bopen=false;renderBest();const i=q('bs-q');i.focus();i.setSelectionRange(i.value.length,i.value.length);};
 Z.querySelectorAll('[data-bcat]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.bg=a.dataset.bcat;H.bq='';H.bopen=false;renderBest();});
 Z.querySelectorAll('[data-bs]').forEach(a=>a.onclick=ev=>{ev.preventDefault();H.bsel=a.dataset.bs;H.bopen=true;const x=bGet(H.bsel);if(x&&!H.bq)H.bg=x.g;renderBest();Z.scrollTop=0;});
 if(!b)return;
 q('bs-roll').onclick=()=>bRoll(b);
 {const base=bGet(H.bsel),key=base&&base.id;H.bvar=H.bvar||{};
  Z.querySelectorAll('[data-badd]').forEach(e=>e.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const L=H.bvar[key]=H.bvar[key]||[];if(!L.includes(e.dataset.badd))L.push(e.dataset.badd);renderBest();});
  Z.querySelectorAll('[data-brem]').forEach(e=>e.onclick=ev=>{ev.preventDefault();ev.stopPropagation();H.bvar[key]=(H.bvar[key]||[]).filter(t=>t!==e.dataset.brem);renderBest();});
  if(q('bs-vres'))q('bs-vres').onclick=()=>{delete H.bvar[key];renderBest();};
  if(q('bs-vsave'))q('bs-vsave').onclick=()=>bEdit(b);}
 Z.querySelectorAll('[data-hp^="b:"]').forEach(e=>e.onclick=()=>{const d=+e.dataset.hp.split(':')[1],m=+b.ch[11]||0,HP=bHp(),w=HP[b.id]==null?m:HP[b.id];const v=d===0?m:Math.max(0,Math.min(m,w+d));if(v===m)delete HP[b.id];else HP[b.id]=v;bHpSave(HP);renderBest();});
 Z.querySelectorAll('[data-bw]').forEach(e=>e.onclick=()=>{const p=bProxy(b);openRoll(p,{kind:'attack',weapon:+e.dataset.bw,combat:true});});
 Z.querySelectorAll('[data-bk]').forEach(e=>e.onclick=()=>openRoll(bProxy(b),{kind:'skill',sel:e.dataset.bk}));
 q('bs-fight').onclick=()=>{const k=Math.max(1,Math.min(20,+q('bs-k').value||1));bToFight(b,k);toast((k>1?k+' × ':'')+b.n+' — на экране мастера');};
 q('bs-to').onchange=e=>{const t=e.target.value;if(!t)return;const k=Math.max(1,Math.min(20,+q('bs-k').value||1));npcAdd(b,t,k);e.target.value='';toast((k>1?k+' × ':'')+b.n.split(' — ')[0]+' → Книга героев, вкладка «'+(t==='h'?'Герои':'Враги и НПС')+'»');};
 q('bs-art').onclick=()=>bPickArt(b.id,renderBest);
 if(q('bs-artx'))q('bs-artx').onclick=()=>{const A=bArt(1);delete A[b.id];bArtSave(A);renderBest();};
 q('bs-copy').onclick=()=>bEdit(b);
 if(q('bs-del'))q('bs-del').onclick=()=>{if(!confirm('Удалить «'+b.n+'»?'))return;bCustomSave(bCustom().filter(x=>x.id!==b.id));H.bopen=false;renderBest();};}
function bToFight(b,k){H.enc=H.enc||encLoad();const e=H.enc,base=b.n.split(' — ')[0].split(',')[0];const same=e.foes.filter(f=>f.bid===b.id).length;
 for(let i=1;i<=k;i++){const n=k>1||same?base+' '+(same+i):base;e.foes.push({id:'f'+Date.now().toString(36)+i,bid:b.id,ov:b._var?Object.assign(JSON.parse(JSON.stringify(b)),{_var:undefined}):undefined,name:n,I:b.ch[5]??'',Ag:b.ch[6]??'',wm:b.ch[11]??'',wounds:b.ch[11]??null,advantage:0,cond:{},note:'Броня '+bArmour(b)+(bWeapons(b).length?' · '+bWeapons(b).map(w=>w.name+' '+w.dmg.replace('+','')).join(', '):'')});}
 encSave();}
function bEdit(src,opt){opt=opt||{};const npc=opt.npc,own=src&&src.custom&&!npc,o=src?JSON.parse(JSON.stringify(src)):{n:'',g:'Свои существа',ch:[4,30,30,30,30,30,30,30,30,30,30,12],tr:[],opt:[],note:''};
 let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const sk=Object.keys(o.sk||{}).map(s=>s+' '+o.sk[s]).join('; ');
 box.innerHTML='<div class="parch rolld"><button class="rm" id="be-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">'+(opt.title?E(opt.title):npc?'Править «'+E(npc.name||o.n)+'»':own?'Изменить существо':'Своё существо')+'</h2>'+(opt.hint?'<p class="mut">'+E(opt.hint)+'</p>':npc?'<p class="mut">Это твой экземпляр в Книге героев: правки касаются только его, бестиарий не меняется.</p>':src&&!own?'<p class="mut">Это копия «'+E(src.n)+'»: книжная запись не меняется.</p>':'')+
  '<div class="grid g2"><div><label>Название</label><input id="be-n" value="'+E(npc||own||!src||opt.save?o.n:o.n+(o._var?' (вариант)':' (своё)'))+'"></div><div><label>Группа</label><input id="be-g" value="'+E(npc?o.g:own?o.g:'Свои существа')+'"></div></div>'+
  '<label>Характеристики</label><div class="bedit">'+BCH.map((x,i)=>'<div><small>'+x+'</small><input class="num" data-bc="'+i+'" value="'+(o.ch[i]==null?'–':o.ch[i])+'"></div>').join('')+'</div>'+
  '<label>Черты (через запятую; атаки — «оружие +8», «рога +9», «стрельба +7 (50)»)</label><textarea id="be-t" rows="2">'+E((o.tr||[]).join(', '))+'</textarea>'+
  '<div class="betr">'+((o.opt||[]).length?'<div class="mut" style="font-size:12.5px">Дополнительные черты — нажми, чтобы добавить к основным:</div>'+(o.opt||[]).map(t=>'<button class="btn g s" data-beadd="'+E(t)+'">＋ '+E(t)+'</button>').join(' '):'')+'<details style="margin-top:6px"><summary class="mut" style="cursor:pointer">📖 Справочник всех черт</summary><div class="beref">'+Object.keys(R().btraits||{}).sort().map(k=>'<div><button class="btn g s" data-beadd="'+E(k)+'">＋</button> <b>'+E(k)+'</b> — <span class="mut">'+E((R().btraits[k]||'').split(/\n/)[0])+'</span></div>').join('')+'</div></details></div>'+
  '<label>Дополнительные черты</label><textarea id="be-o" rows="2">'+E((o.opt||[]).join(', '))+'</textarea>'+
  '<label>Таланты (через запятую)</label><textarea id="be-tl" rows="1">'+E((o.tal||[]).join(', '))+'</textarea><label>Имущество</label><textarea id="be-eq" rows="1">'+E(o.eq||'')+'</textarea>'+
  '<label>Навыки (итоговые значения: «Уклонение 40; Запугивание 55»)</label><textarea id="be-s" rows="2">'+E(sk)+'</textarea>'+
  '<label>Заметка</label><textarea id="be-no" rows="2">'+E(o.note||'')+'</textarea>'+
  '<div class="rowx" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="be-ok">Сохранить</button></div></div>';
 box.onclick=e=>{if(e.target===box)box.remove();};q('be-x').onclick=()=>box.remove();
 box.querySelectorAll('[data-beadd]').forEach(bt=>bt.onclick=ev=>{ev.preventDefault();const t=bt.dataset.beadd,ta=q('be-t'),cur=ta.value.split(/,\s*(?![^()]*\))/).map(x=>x.trim()).filter(Boolean);
  if(cur.some(x=>lc(x)===lc(t))){toast('Эта черта уже есть');return;}
  const fx=TRFX[bBase(t)];if(fx)for(const i in fx){const inp=box.querySelector('[data-bc="'+i+'"]');const v=parseInt(inp.value);if(!isNaN(v))inp.value=v+fx[i];}
  cur.push(t);ta.value=cur.join(', ');const oo=q('be-o');oo.value=oo.value.split(/,\s*(?![^()]*\))/).map(x=>x.trim()).filter(x=>x&&lc(x)!==lc(t)).join(', ');
  toast('«'+t+'» добавлена'+(fx?' — характеристики поправлены':'')+(/^размер|здоровяк|закал/.test(lc(t))?'. Проверь здоровье: эта черта его меняет':''));});
 q('be-ok').onclick=()=>{const n=q('be-n').value.trim();if(!n){toast('Назови существо');return;}
  const ch=[...box.querySelectorAll('[data-bc]')].map(i=>{const v=parseInt(i.value);return isNaN(v)?null:v;});
  const split=s=>s.split(/,\s*(?![^()]*\))/).map(x=>x.trim()).filter(Boolean);const skO={};q('be-s').value.split(/[;\n]/).forEach(p=>{const m=p.trim().match(/^(.*?)\s+(\d+)$/);if(m)skO[m[1]]=+m[2];});
  const nb={id:npc?(src.id||npc.bid):own?o.id:'c'+Date.now().toString(36),custom:!npc,n,g:q('be-g').value.trim()||'Свои существа',src:npc?(src.src||'своё'):'своё',ch,tr:split(q('be-t').value),opt:split(q('be-o').value),sk:skO,tal:split(q('be-tl').value),eq:q('be-eq').value.trim(),st:o.st||'',note:q('be-no').value.trim()};
  if(opt.save){box.remove();opt.save(nb);return;}
  if(npc){const oldM=+npc.wm||0;npc.ov=nb;npc.wm=ch[11]??npc.wm;if(npc.wounds!=null&&+npc.wm)npc.wounds=npc.wounds>=oldM?+npc.wm:Math.min(npc.wounds,+npc.wm);npc.I=ch[5]??npc.I;npc.Ag=ch[6]??npc.Ag;npcSave();box.remove();toast('«'+(npc.name||n)+'» изменён');if(opt.after)opt.after();return;}
  const L=bCustom().filter(x=>x.id!==nb.id);L.unshift(nb);bCustomSave(L);
  if(src&&!own){const A=bArt(1),D=bArt();if(D[src.id]&&!A[nb.id]){A[nb.id]=D[src.id];bArtSave(A);}}
  box.remove();H.bsel=nb.id;H.bopen=true;H.bg=nb.g;H.bq='';renderBest();};}

/* ===================== ВРАГИ, НПС И СПУТНИКИ (экземпляры из бестиария) ===================== */
function npcLoad(){if(!H.npc){try{H.npc=JSON.parse(localStorage.getItem('rv_npc')||'[]');}catch(e){H.npc=[];}}return H.npc;}
function npcSave(){try{localStorage.setItem('rv_npc',JSON.stringify(npcLoad()));}catch(e){toast('Не удалось сохранить: память браузера заполнена');}}
function npcAdd(b,tab,k){const L=npcLoad(),base=b.n.split(' — ')[0].split(',')[0],same=L.filter(x=>x.bid===b.id).length;
 const ov=b._var?Object.assign(JSON.parse(JSON.stringify(b)),{_var:undefined}):null;
 for(let i=1;i<=k;i++)L.push({id:'n'+Date.now().toString(36)+i,bid:b.id,ov:ov?JSON.parse(JSON.stringify(ov)):undefined,tab,name:k>1||same?base+' '+(same+i):base,I:b.ch[5]??'',Ag:b.ch[6]??'',wm:b.ch[11]??'',wounds:b.ch[11]??null,advantage:0,cond:{},fight:false,note:''});
 npcSave();}
function npcCard(n){const b=bOf(n),A=bArt(),art=A[n.bid],w=n.wounds==null?+n.wm||0:n.wounds;
 return '<div class="parch ncard'+(n.fight?' fight':'')+(w<=0?' down':'')+'" data-nid="'+n.id+'">'+(art?'<img class="nart" src="'+art+'">':'<div class="nart none">'+E((n.name||'?')[0])+'</div>')+
  '<div class="nb"><input class="nnm" data-nf="'+n.id+':name" value="'+E(n.name)+'"><div class="mut" style="font-size:12.5px">'+E(b?b.g+' · '+b.n:'существо удалено из бестиария')+(n.ov?' · <b>изменён</b>':'')+'</div>'+
  hpBlock(w,+n.wm||0,'n'+n.id).replace(/data-hp="n([^:]+):/g,'data-nw="$1:')+'<div class="nrow"><button class="btn g s" data-ndm="'+n.id+'">💥 Урон</button>'+(n.fight?'<span class="ntag">⚔ в бою</span>':'')+'</div>'+
  '<input class="nnote" data-nf="'+n.id+':note" value="'+E(n.note||'')+'" placeholder="заметка: кто он, где встречен…">'+
  '<div class="nrow">'+(b?'<button class="btn s" data-nr="'+n.id+'" title="Бросок">🎲</button><button class="btn g s" data-ned="'+n.id+'" title="Править характеристики, черты, навыки">✎</button><button class="btn g s" data-nb="'+n.id+'" title="Открыть в бестиарии">📜</button>':'')+'<button class="btn g s" data-nfi="'+n.id+'">'+(n.fight?'Из боя':'⚔ В бой')+'</button><button class="btn g s" data-nt="'+n.id+'" title="Перенести в другую вкладку">⇄ '+(n.tab==='h'?'к врагам':'к героям')+'</button><button class="rm" data-nx="'+n.id+'" title="Удалить">✕</button></div></div></div>';}
/* карточка экземпляра: всё о существе в одном окне */
function npcOpen(n,after){const b=bOf(n);if(!b){toast('Существо удалено из бестиария');return;}
 const A=bArt(),art=A[n.bid],W=bWeapons(b),ap=bArmour(b),m=+n.wm||+b.ch[11]||0,w=n.wounds==null?m:n.wounds;
 let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 let h='<div class="parch rolld bcard" style="max-width:860px"><button class="rm" id="no-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button>'+
  '<div class="bhead">'+(art?'<img class="bart" src="'+art+'">':'<div class="bart none">'+E((n.name||'?')[0])+'</div>')+'<div style="flex:1"><h2 style="margin:0">'+E(n.name||b.n)+'</h2><div class="mut">'+E(b.g+' · '+b.n)+(n.ov?' · <b>изменён</b>':'')+(n.fight?' · <span class="ntag">⚔ в бою</span>':'')+'</div>'+
  '<div class="rowx" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="btn" id="no-roll">🎲 Бросок</button><button class="btn g" id="no-dmg">💥 Урон</button><button class="btn g" id="no-ed">✎ Править</button><button class="btn g" id="no-fi">'+(n.fight?'Из боя':'⚔ В бой')+'</button></div></div></div>';
 h+=bStatTable(Object.assign({},b,{ch:b.ch.map((v,i)=>i===11?(w+' / '+m):v)}));
 h+='<div class="bsum mut">Бонус силы '+B(b.ch[3]||0)+' · Бонус выносливости '+B(b.ch[4]||0)+' · Броня '+ap+' · Размер: '+SIZE_N[bSize(b)]+'</div>';
 if(W.length)h+='<h3><span>Атаки</span></h3><div class="rowx" style="flex-wrap:wrap;gap:6px">'+W.map((x,i)=>'<span class="opt" data-now="'+i+'">🎲 '+E(x.name)+' <b>урон '+E(x.dmg.replace('+',''))+'</b></span>').join('')+'</div>';
 h+='<h3><span>Черты</span></h3><div class="btrs">'+bTraitRows(b.tr,'main',b)+'</div>';
 if((b.opt||[]).length)h+='<h3><span>Дополнительные черты</span></h3><div class="mut" style="font-size:12.5px;margin-bottom:4px">Добавить их этому существу можно в «✎ Править».</div><div class="btrs">'+bTraitRows(b.opt,'',b)+'</div>';
 if(b.sk&&Object.keys(b.sk).length)h+='<h3><span>Навыки</span></h3><div class="rowx" style="flex-wrap:wrap;gap:6px">'+Object.keys(b.sk).map(s=>'<span class="opt" data-nok="'+E(s)+'">'+E(s)+' <b>'+b.sk[s]+'</b></span>').join('')+'</div>';
 if((b.tal||[]).length)h+='<h3><span>Таланты</span></h3><p>'+E(b.tal.join(', '))+'</p>';
 if(b.eq)h+='<h3><span>Имущество</span></h3><p>'+E(b.eq)+'</p>';
 if(n.note)h+='<div class="note"><b>Заметка:</b> '+E(n.note)+'</div>';
 if(b.note)h+='<div class="note">'+E(b.note)+'</div>';
 box.innerHTML=h+'</div>';
 const close=()=>box.remove(),re=()=>{after&&after();if(q('rollbox')===box)npcOpen(n,after);};
 box.onclick=e=>{if(e.target===box)close();};q('no-x').onclick=close;
 q('no-roll').onclick=()=>{close();bRoll(b,n);};
 q('no-dmg').onclick=()=>{close();hitDlg(n,'f',after);};
 q('no-ed').onclick=()=>{close();bEdit(b,{npc:n,after:()=>{after&&after();npcOpen(n,after);}});};
 q('no-fi').onclick=()=>{n.fight=!n.fight;npcSave();toast(n.fight?n.name+' — на экране мастера':n.name+' убран из боя');re();};
 box.querySelectorAll('[data-now]').forEach(e=>e.onclick=()=>{close();openRoll(bProxy(b,n),{kind:'attack',weapon:+e.dataset.now,combat:true});});
 box.querySelectorAll('[data-nok]').forEach(e=>e.onclick=()=>{close();openRoll(bProxy(b,n),{kind:'skill',sel:e.dataset.nok});});}
function npcBind(Z,after){const L=npcLoad(),f=id=>L.find(x=>x.id===id);
 Z.querySelectorAll('.ncard[data-nid]').forEach(c=>{c.style.cursor='pointer';c.title='Открыть карточку';c.onclick=e=>{if(e.target.closest('input,button,select,textarea,a,label'))return;const n=f(c.dataset.nid);if(n)npcOpen(n,after);};});
 Z.querySelectorAll('[data-nf]').forEach(i=>i.onchange=()=>{const [id,k]=i.dataset.nf.split(':'),n=f(id);if(n){n[k]=i.value;npcSave();}});
 Z.querySelectorAll('[data-nw]').forEach(b=>b.onclick=()=>{const [id,d]=b.dataset.nw.split(':'),n=f(id);if(!n)return;const wm=+n.wm||0,w=n.wounds==null?wm:n.wounds;n.wounds=Math.max(0,Math.min(wm||999,w+(+d)));npcSave();after();});
 Z.querySelectorAll('[data-ndm]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.ndm);if(n)hitDlg(n,'f',after);});
 Z.querySelectorAll('[data-nr]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.nr),bb=bOf(n);if(bb)bRoll(bb,n);});
 Z.querySelectorAll('[data-ned]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.ned),bb=bOf(n);if(bb)bEdit(bb,{npc:n,after});});
 Z.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.nb);H.bsel=n.bid;H.bopen=true;showBest();});
 Z.querySelectorAll('[data-nfi]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.nfi);n.fight=!n.fight;npcSave();toast(n.fight?n.name+' — на экране мастера':n.name+' убран из боя');after();});
 Z.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.nt);n.tab=n.tab==='h'?'n':'h';npcSave();toast(n.name+(n.tab==='h'?' — во вкладке «Герои»':' — во вкладке «Враги и НПС»'));after();});
 Z.querySelectorAll('[data-nx]').forEach(b=>b.onclick=()=>{const n=f(b.dataset.nx);if(!confirm('Удалить «'+n.name+'»?'))return;H.npc=L.filter(x=>x!==n);npcSave();after();});}

/* иконка слева: бестиарий под паролем мастера */
async function showBest(){await show(true,'best');if(!H.rulesOK)return;
 if(isGM()){await gmSecretTry();if(!QS.ok&&gmSecretOK())await qLoad();renderBest();return;}
 H.view='bestlock';q('hz').innerHTML='<div class="hbar"><h1>Бестиарий</h1></div><div class="parch" style="max-width:460px"><h2>Только для мастера</h2><p class="mut">Бестиарий открывается паролем мастера.</p><label>Пароль</label><input type="password" id="bl-pw" autocomplete="current-password"><p id="bl-err" class="mut" style="color:var(--rub)"></p><div class="rowx" style="justify-content:flex-end"><button class="btn" id="bl-ok">Открыть</button></div></div>';
 const go=async()=>{const v=q('bl-pw').value;if(!v)return;q('bl-err').textContent='Проверяю…';let ok=false;
  try{ok=await unlock(v,true);}catch(e){}if(H.sb){try{if(await joinCloud(v))ok=ok||H.role==='gm';}catch(e){}}
  if(ok&&isGM()){renderBest();}else q('bl-err').textContent='Неверный пароль';};
 q('bl-ok').onclick=go;q('bl-pw').onkeydown=e=>{if(e.key==='Enter')go();};q('bl-pw').focus();}

/* ===================== НАВИГАЦИЯ: «назад/вперёд» браузера и боковые кнопки мыши ===================== */
const NAV={busy:false,key:null,init:false};
function navCur(){if(!document.body.classList.contains('heroes'))return {pg:'map',map:S.map};
 const v=H.view;
 if(v==='list')return {pg:'list',ltab:H.ltab||'h'};
 if(v==='sheet'&&H.cur)return {pg:'sheet',id:H.cur.id,tab:H.tab||'sk'};
 if(v==='gm')return {pg:'gm'};
 if(v==='journal')return H.jid?{pg:'jedit',id:H.jid}:{pg:'journal'};
 if(v==='best'||v==='bestlock')return {pg:'best',bg:H.bg||'',bq:H.bq||'',bsel:H.bsel||null,bopen:!!H.bopen};
 if(v==='wiz')return {pg:'wiz'};
 if(v==='quest'||v==='questlock')return {pg:'quest',qid:H.qid||'',qt:H.qtab||'obzor',qs:H.qsec||''};
 if(v==='cal')return {pg:'cal',y:H.cy,m:H.cm,sel:H.csel};
 if(v==='shop')return {pg:'shop'};
 if(v==='chron')return {pg:'chron',t:H.chtab||'all'};
 if(v==='gmh'||v==='gmhlock')return {pg:'gmh',sec:H.gsec||''};
 if(v==='magic')return {pg:'magic',mtab:H.mtab||'s',mg:H.mg||'',mq:H.mq||'',msel:H.msel||null,mopen:!!H.mopen};
 return null;}
function navKey(s){return s.pg==='map'?'map:'+s.map:s.pg==='list'?'list:'+s.ltab:s.pg==='sheet'?'sheet:'+s.id:s.pg==='jedit'?'jedit:'+s.id:s.pg==='best'?'best:'+(s.bopen?'o:'+s.bsel:s.bq?'q':'g:'+s.bg):s.pg==='magic'?'magic:'+s.mtab+(s.mopen?'o:'+s.msel:s.mq?'q':'g:'+s.mg):s.pg==='gmh'?'gmh:'+s.sec:s.pg==='quest'?'quest:'+s.qid+':'+s.qt+':'+s.qs:s.pg;}
function navMark(){if(NAV.busy)return;const s=navCur();if(!s)return;const k=navKey(s);
 if(s.pg==='map'&&window.map&&map.getCenter){try{s.c=map.getCenter();s.z=map.getZoom();}catch(e){}}
 try{if(!NAV.init||k===NAV.key)history.replaceState({rv:s},'');else{const o=history.state&&history.state.rv;if(o&&o.pg==='map'&&window.map){o.c=map.getCenter();o.z=map.getZoom();history.replaceState({rv:o},'');}history.pushState({rv:s},'');}}catch(e){}
 NAV.init=true;NAV.key=k;}
async function navApply(s){NAV.busy=true;try{const box=q('rollbox');if(box)box.remove();
 if(s.pg==='map'){if(document.body.classList.contains('heroes'))show(false);if(s.map&&D.MAPS[s.map]&&S.map!==s.map){if(HIST.length&&HIST[HIST.length-1].m===s.map)HIST.pop();load(s.map,null,true);}
  if(s.c&&s.z!=null)try{map.setView(s.c,s.z,{animate:false});}catch(e){}return;}
 if(!document.body.classList.contains('heroes')||!H.rulesOK){await show(true,s.pg==='shop'?'shop':s.pg==='best'?'best':s.pg==='magic'?'magic':s.pg==='gmh'?'gmh':s.pg==='cal'?'cal':s.pg==='chron'?'chron':s.pg==='quest'?'quest':undefined);if(!H.rulesOK)return;}
 railOn(s.pg==='shop'?'r-shop':s.pg==='best'?'r-best':s.pg==='magic'?'r-mag':s.pg==='gmh'?'r-gmh':s.pg==='cal'?'r-cal':s.pg==='chron'?'r-chr':s.pg==='quest'?'r-qst':'r-her');
 if(s.pg==='list'){H.ltab=s.ltab;renderList();}
 else if(s.pg==='sheet'){H.cur=H.list.find(c=>c.id===s.id);H.adv=false;if(s.tab)H.tab=s.tab;if(H.cur)renderSheet();else renderList();}
 else if(s.pg==='gm')renderGM();
 else if(s.pg==='journal'){H.jid=null;renderJournal();}
 else if(s.pg==='jedit')jEdit(s.id);
 else if(s.pg==='best'){H.bg=s.bg;H.bq=s.bq;H.bsel=s.bsel;H.bopen=s.bopen;if(isGM())renderBest();else{NAV.busy=false;await showBest();}}
 else if(s.pg==='magic'){H.mtab=s.mtab||'s';H.mg=s.mg;H.mq=s.mq;H.msel=s.msel;H.mopen=s.mopen;renderMagic();}
 else if(s.pg==='gmh'){H.gsec=s.sec||'';if(isGM())renderGMH();else{NAV.busy=false;await showGMH();}}
 else if(s.pg==='chron'){H.chtab=s.t;await CalStore.load().catch(()=>{});renderChron();}
 else if(s.pg==='shop')renderShop();
 else if(s.pg==='cal'){H.cy=s.y;H.cm=s.m;H.csel=s.sel;await CalStore.load();renderCal();}
 else if(s.pg==='quest'){H.qid=s.qid;H.qtab=s.qt;H.qsec=s.qs;if(isGM()){if(!QS.ok)await qLoad();renderQuests();}else{NAV.busy=false;await showQuests();}}
 else if(s.pg==='wiz'){if(H.wiz)renderWiz();else renderList();}
 }finally{NAV.busy=false;const c=navCur();if(c){NAV.key=navKey(c);try{history.replaceState({rv:c},'');}catch(e){}}}}
window.addEventListener('popstate',e=>{const s=e.state&&e.state.rv;if(s)navApply(s);});
/* после каждого перехода — отметка в истории */
[['renderList'],['renderSheet'],['renderGM'],['renderJournal',()=>{H.jid=null;}],['jEdit',null,a=>{H.jid=a[0];}],['renderBest'],['renderWiz'],['renderMagic'],['renderGMH'],['renderShop'],['load']].forEach(([n,pre,preA])=>{
 const f=window[n]||(typeof eval(n)==='function'?eval(n):null);if(!f)return;
 const w=function(...a){if(pre)pre();if(preA)preA(a);const r=f.apply(this,a);navMark();return r;};
 try{eval(n+'=w');}catch(e){}});
{const _show=show;show=async function(on,which){const r=await _show(on,which);if(!on)navMark();return r;};}
navMark();

/* ===================== РЕЗЕРВНАЯ КОПИЯ ДАННЫХ МАСТЕРА ===================== */
const BAK_KEYS=[['rv_gmnotes','Заметки ведущего'],['rv_gmfav','Закладки ведущего'],['rv_heroes','Герои (если книга хранится на этом устройстве)'],['rv_npc','Враги, НПС и спутники'],['rv_bcust','Свои существа'],['rv_bart','Арты существ'],['rv_bhp','Раны в бестиарии'],['rv_enc','Текущий бой'],['rv_sess','Журнал сессий']];
function bakDlg(){let box=q('rollbox');if(!box){box=document.createElement('div');box.id='rollbox';document.body.appendChild(box);}box.className='rollwrap';
 const sz=k=>{try{return (localStorage.getItem(k)||'').length;}catch(e){return 0;}};let last=0;try{last=+localStorage.getItem('rv_bak_t')||0;}catch(e){}
 const days=last?Math.floor((Date.now()-last)/864e5):null;
 box.innerHTML='<div class="parch rolld" style="max-width:560px"><button class="rm" id="bk-x" style="position:absolute;right:14px;top:10px;font-size:20px">✕</button><h2 style="font-size:26px">💾 Резервная копия</h2>'+
 '<p>Всё ниже хранится только в этом браузере. Сохрани файл — и при очистке кэша, переустановке или переезде на другой компьютер его можно будет загрузить обратно. Удобно класть в Obsidian.</p>'+
 '<ul class="crules">'+BAK_KEYS.map(([k,n])=>'<li>'+n+(sz(k)?' <span class="mut">· '+(sz(k)>1e5?Math.round(sz(k)/1024)+' КБ':'есть')+'</span>':' <span class="mut">· пусто</span>')+'</li>').join('')+'</ul>'+
 '<p class="mut" style="font-size:13px">Адрес Discord-вебхука в копию не попадает — его вводят заново.</p>'+
 '<p class="mut">'+(last?'Последняя копия: '+new Date(last).toLocaleDateString('ru')+(days>=7?' — <b style="color:var(--rub)">давно, сохрани свежую</b>':''):'Копий ещё не было.')+'</p>'+
 '<div class="rowx" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn g" id="bk-in">📂 Загрузить из файла</button><button class="btn" id="bk-out">💾 Сохранить в файл</button></div><p id="bk-m" class="mut"></p></div>';
 const cl=()=>box.remove();q('bk-x').onclick=cl;box.onclick=e=>{if(e.target===box)cl();};
 q('bk-out').onclick=()=>{const data={};BAK_KEYS.forEach(([k])=>{try{const v=localStorage.getItem(k);if(v!=null)data[k]=v;}catch(e){}});
  const d=new Date(),f='Рубеж веков — копия '+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';
  const blob=new Blob([JSON.stringify({app:'rubezh-vekov',v:1,t:Date.now(),data})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
  try{localStorage.setItem('rv_bak_t',Date.now());}catch(e){}q('bk-m').textContent='Готово: «'+f+'» в загрузках.';};
 q('bk-in').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result);}catch(e){q('bk-m').textContent='Это не файл копии.';return;}
   if(!o||o.app!=='rubezh-vekov'||!o.data){q('bk-m').textContent='Это не файл копии «Рубежа веков».';return;}
   if(!confirm('Заменить данные на этом устройстве копией от '+new Date(o.t).toLocaleString('ru')+'? Текущие данные этого браузера будут перезаписаны.'))return;
   try{BAK_KEYS.forEach(([k])=>{if(k in o.data)localStorage.setItem(k,o.data[k]);else localStorage.removeItem(k);});}catch(e){q('bk-m').textContent='Не хватило памяти браузера: '+e.message;return;}
   toast('Копия загружена — перезагружаю');setTimeout(()=>location.reload(),700);};r.readAsText(f);};i.click();};}
