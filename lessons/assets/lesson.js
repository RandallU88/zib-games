(function(){
const D=JSON.parse(document.getElementById('lesson-data').textContent);
const kid=D.kid.toLowerCase(),base='urwin.lessons.'+kid+'.'+D.lesson_id+'.',AD=D.art_dir,UI=AD+'../ui/';
const today=new Date().toLocaleDateString('en-CA');
const ld=(k,d)=>{try{const v=localStorage.getItem(base+k);return v?JSON.parse(v):d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(base+k,JSON.stringify(v));return true}catch(e){alert('Could not save. The iPad may be out of storage.');return false}};
function loadAnswers(){let a=ld('answers',{});if(a&&typeof a==='object'&&Object.keys(a).length)return a;const sent=ld('sent',{});if(sent&&typeof sent==='object'&&Object.keys(sent).length){sv('answers',sent);return sent}return a&&typeof a==='object'?a:{}}const A=loadAnswers();let onProg=null;
const setA=(id,v)=>{if(v===''||v==null)delete A[id];else A[id]=v;sv('answers',A);flash(id);prog()};
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const icon=(n,c)=>{const i=el('img',c||'ico');i.src=UI+'lucide-'+n+'.svg';i.alt='';i.setAttribute('aria-hidden','true');return i};
function pic(name,alt,cls){const p=el('picture',cls);const s=el('source');s.type='image/webp';s.srcset=AD+name+'.webp';const i=el('img');i.src=AD+name+'.png';i.alt=alt||((D.alts&&D.alts[name])||'');i.loading='lazy';i.decoding='async';p.append(s,i);return p}
function svg(name,alt,cls){const i=el('img',cls);i.src=AD+name;i.alt=alt||'';i.decoding='async';return i}
function flash(id){const s=document.querySelector('[data-saved="'+id+'"]');if(s){s.classList.add('show');clearTimeout(s._t);s._t=setTimeout(()=>s.classList.remove('show'),1200)}}
const themeClass=D.theme_class||('theme-'+D.theme_word.toLowerCase().replace(/[^a-z0-9]+/g,'-'));
document.body.classList.add('lessonpage','kid-'+kid,themeClass,D.lesson_id);
document.body.dataset.theme=D.theme_word;
const app=document.getElementById('app');const E11=(D.engine|0)>=11;if(E11)document.body.classList.add('e11');const E12=(D.engine|0)>=12;if(E12)document.body.classList.add('e12');
// hero
const hero=el('div','hero');const ht=el('div','ht');
ht.append(el('div','kick','Lesson '+parseInt(D.lesson_id.split('-')[1])+' \u00b7 Theme word: '+D.theme_word),el('h1',null,D.title),el('div','meta','Grade '+D.grade+' \u00b7 '+D.subjects.join(', ')+' \u00b7 '+D.est_minutes+(E11&&/min/i.test(D.est_minutes)?'':' min')));
hero.append(ht);hero.style.setProperty('--hero-img','url("'+AD+kid+'-hero.webp")');if(E11){const ha=D.alts&&(D.alts[kid+'-hero']||D.alts[kid+'-hero-phone']);if(ha){hero.setAttribute('role','img');hero.setAttribute('aria-label',ha)}}app.append(hero);
const pg=el('div','progress');const pgt=el('span');const pgb=el('div','bar');const pgi=el('i');pgb.append(pgi);pg.append(pgt,pgb);app.append(pg);
// chores (per kid, per lesson, per day)
const ckey='chores.'+today;const ch=ld(ckey,{});
const cs=el('section','chores');const h=el('div','chead');const h2=el('h2',null,'Morning Chores');const cnt=el('span','count');h.append(h2,cnt);
const cbar=el('div','bar');const cbi=el('i');cbar.append(cbi);const stamp=pic('../ui/badge-chores','','stamp');stamp.querySelector('img').alt='Chores badge';
cs.append(h,cbar);
const cl=el('div','chlist');D.chores.forEach(c=>{const b=el('button','chore');b.type='button';b.setAttribute('role','checkbox');b.dataset.chore=c.id;
 const bx=el('img','bx');bx.alt='';b.append(bx,el('span','lb',c.label));
 const up=()=>{const on=!!ch[c.id];b.classList.toggle('on',on);b.setAttribute('aria-checked',on);bx.src=UI+'checkbox-'+(on?'checked':'unchecked')+'.svg'};up();
 b.onclick=()=>{ch[c.id]=!ch[c.id];if(!ch[c.id])delete ch[c.id];sv(ckey,ch);up();cc(true);if(navigator.vibrate)navigator.vibrate(10)};cl.append(b)});
const cc=anim=>{const n=Object.keys(ch).length;cnt.textContent=n+' of '+D.chores.length+' done';cbi.style.width=(100*n/D.chores.length)+'%';
 const all=n===D.chores.length;stamp.classList.toggle('show',all);if(all&&anim){stamp.classList.remove('pop');void stamp.offsetWidth;stamp.classList.add('pop')}};
const rs=el('button','linkbtn');rs.type='button';rs.append(icon('undo-2'),document.createTextNode(' Reset chores'));
rs.onclick=()=>{if(!confirm('Uncheck all chores?'))return;for(const k in ch)delete ch[k];sv(ckey,ch);cl.querySelectorAll('.chore').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-checked','false');b.querySelector('.bx').src=UI+'checkbox-unchecked.svg'});cc()};
cs.append(cl,rs,stamp);app.append(cs);cc();
// teacher box
const tb=D.teacher_box,dt=el('details','teacher');dt.append(el('summary',null,'For Parents: plan for today'));
const add=(l,t)=>{const p=el('p');p.append(el('b',null,l+' '),document.createTextNode(t));dt.append(p)};
add('Who:',tb.who);add('Materials:',tb.materials.join('; '));const ol=el('ol');tb.steps.forEach(s=>ol.append(el('li',null,s)));dt.append(el('b',null,'Steps:'),ol);
add('What done looks like:',tb.done_looks_like);add('Standard check:',tb.standard_check);add('Advanced stretch:',tb.advanced_stretch);if(D.parent_notes&&D.parent_notes.length)add('Notes:',D.parent_notes.join(' '));if(D.sessions&&D.sessions.length){dt.append(el('b',null,'Sessions:'));const so=el('ol','tsess');D.sessions.forEach(x=>{const li=el('li');li.append(el('b',null,x.name+(x.minutes?' ('+x.minutes+' min)':'')+': '),document.createTextNode([x.goal,x.where].filter(Boolean).join(' · ')));if(x.steps&&x.steps.length){const u=el('ul');x.steps.forEach(t=>u.append(el('li',null,t)));li.append(u)}so.append(li)});dt.append(so)}const tl=(l,a)=>{if(a&&a.length){dt.append(el('b',null,l));const u=el('ul','tlist');a.forEach(t=>u.append(el('li',null,t)));dt.append(u)}};tl('Shopping list:',D.shopping_list);tl('Cut list (Dad cuts every piece):',D.cut_list);if(D.parent_guide){const gp=el('p','pguide');const ga=el('a',null,D.parent_guide_label||'Open the one-page parent guide (PDF)');ga.href=AD+D.parent_guide;ga.target='_blank';ga.rel='noopener';gp.append(ga);dt.append(gp)}app.append(dt);
// sections
D.sections.forEach(s=>{const p=el('section','paper sec');p.id=s.id;const t=s.tag||'';
 p.append(el('span','tag'+(/ADV/.test(t)?' adv':/OPTIONAL/.test(t)?' optional':''),t),el('h2',null,s.title));if(E11)e11head(p,s);
 if(s.banner&&!s.panels)p.append(pic(s.banner,s.banner_alt||'','banner'));
 if(s.encouragement)p.append(el('p','enc',s.encouragement));
 if(s.hint)p.append(el('p','hint','Strategy hint: '+s.hint));
 if(s.verse)p.append(verseCard(s));if(s.more_scripture)p.append(moreCard(s.more_scripture));
 if(s.pages)p.append(story(s));if(E11)e11after(p,s);
 if(s.layout==='thermo'){const row=el('div','thermos');const qs=s.questions.filter(q=>q.figure&&q.figure.kind==='thermo');
  qs.forEach(q=>row.append(question(q,s)));p.append(row);s.questions.filter(q=>!qs.includes(q)).forEach(q=>p.append(question(q,s)))}
 else s.questions.forEach(q=>p.append(question(q,s)));if(E11&&s.scratch)p.append(question(s.scratch,s));
 if(s.checklist&&s.checklist.length)p.append(checklist(s));app.append(p)});
// faith card (lesson-05+): verse, reference, a 'Hear it' button, a labeled helper line, and short labeled lines
function verseCard(s){const v=s.verse;const c=el('figure','verse');c.append(el('blockquote','vtext',v.text),el('figcaption','vref',v.ref+(v.version?' ('+v.version+')':'')));
 if('speechSynthesis' in window&&window.SpeechSynthesisUtterance){const b=el('button','linkbtn hear','Hear it');b.type='button';b.onclick=()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(v.speak||(v.text+' '+v.ref));u.rate=.85;speechSynthesis.speak(u)}catch(e){}};c.append(b)}
 if(s.helper)c.append(el('p','vhelp',s.helper));
 (s.card_lines||[]).forEach(l=>{const q=el('p','vline');q.append(el('b',null,l.label+' '),document.createTextNode(l.text));c.append(q)});return c}
function moreCard(m){const c=el('figure','verse more');if(m.label)c.append(el('p','vlabel',m.label));c.append(el('blockquote','vtext',m.text),el('figcaption','vref',m.ref+(m.version?' ('+m.version+')':'')));if(m.helper)c.append(el('p','vhelp',m.helper));return c}
function checklist(s){const k='check.'+s.id,st=ld(k,{});const w=el('div','gchk');w.append(el('h3','p',s.checklist_title||'Check when done'));const l=el('div','chlist');s.checklist.forEach(c=>{const b=el('button','chore');b.type='button';b.setAttribute('role','checkbox');const bx=el('img','bx');bx.alt='';b.append(bx,el('span','lb',c.label));const up=()=>{const on=!!st[c.id];b.classList.toggle('on',on);b.setAttribute('aria-checked',on);bx.src=UI+'checkbox-'+(on?'checked':'unchecked')+'.svg'};up();b.onclick=()=>{st[c.id]=!st[c.id];if(!st[c.id])delete st[c.id];sv(k,st);up()};l.append(b)});w.append(l);return w}
function story(s){const w=el('div','reader');const art=el('div','panel');const st=el('div','story');const pager=el('div','pager');
 const pv=el('button','linkbtn');pv.append(icon('chevron-left'),document.createTextNode(' Back'));const nx=el('button','btn'),dots=el('div','dots');
 pv.type=nx.type='button';let i=Math.min(ld('story.'+s.id,0),s.pages.length-1);const word=kid==='savannah'?'Chapter':'Part';
 s.pages.forEach(()=>dots.append(el('i')));
 const r=()=>{art.textContent='';if(s.panels&&s.panels[i])art.append(pic(s.panels[i],(s.panel_alts&&s.panel_alts[i])||'Story picture '+(i+1)));
  st.textContent='';st.append(el('div','pn',word+' '+(i+1)+' of '+s.pages.length),(E11&&s.tappable_text)?ttext(s,i):el('p',null,s.pages[i]));
  [...dots.children].forEach((d,j)=>d.classList.toggle('on',j===i));pv.style.visibility=i==0?'hidden':'visible';
  nx.textContent=i==s.pages.length-1?'Done reading':'Next';nx.append(icon(i==s.pages.length-1?'check':'chevron-right','ico w'));sv('story.'+s.id,i);if(E11){hush();if(w._onpage)w._onpage(i)}};
 pv.onclick=()=>{if(i>0){i--;r()}};nx.onclick=()=>{if(i<s.pages.length-1){i++;r();w.scrollIntoView({block:'nearest'})}else{sv('storyDone.'+s.id,true);nx.textContent='Read!';nx.append(icon('check','ico w'))}};
 pager.append(pv,dots,nx);w.append(art,st,pager);r();return w}
/*e11 lesson-11+ interactions (only used when lesson-data has engine>=11 or a new question type)*/
function hasSP(){return ('speechSynthesis' in window)&&!!window.SpeechSynthesisUtterance}
function say(t,o){if(!hasSP()||!t)return null;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.85;if(o&&o.onb)u.onboundary=o.onb;if(o&&o.end){u.onend=o.end;u.onerror=o.end}speechSynthesis.speak(u);return u}catch(e){return null}}
function hush(){if(hasSP())try{speechSynthesis.cancel()}catch(e){}}
function e11fn(q){const T={drag_coins:dcoins,drag_array:darray,drag_to_slots:dslots,globe_spin:dglobe}[q.type];if(T)return T;if(!E11)return null;
 if(q.type==='tap_to_sort'&&/drag/.test(q.ui||''))return dsort;
 if(q.type==='multiple_choice'&&(q.ui==='picture_options'||(q.options||[]).some(o=>o&&typeof o==='object')))return pmc;
 if(q.type==='multiple_choice'&&q.tf)return x=>{const g=mc(x);g.classList.add('tf');return g};
 if(q.type==='pencil_draw'&&q.background)return x=>pad(x,{canvas_bg:x.background});
 return null}
/* drag with pointer events; a plain tap (no movement) calls o.tap; keyboard/click also calls o.tap */
/* touch/pen taps are handled on pointerup (a click does not always follow a touch on a re-rendered card); the click that may follow is swallowed */
const SW={t:0,x:0,y:0};document.addEventListener('click',e=>{if(e.detail&&Date.now()-SW.t<600&&Math.hypot(e.clientX-SW.x,e.clientY-SW.y)<24){SW.t=0;e.stopPropagation();e.preventDefault()}},true);
function drg(node,pay,o){node.classList.add('dg');node.querySelectorAll('img').forEach(i=>{i.draggable=false});node.addEventListener('dragstart',e=>e.preventDefault());
 node.addEventListener('pointerdown',e=>{if(e.button>0||!e.isPrimary)return;const id=e.pointerId,sx=e.clientX,sy=e.clientY;let gh=null,over=null,moved=false,px=sx,py=sy,raf=0,dx=0,dy=0;
  const hit=()=>{const t=document.elementFromPoint(px,py);const d=t&&t.closest('[data-drop]');const ok=d&&o.root.contains(d)?d:null;if(ok!==over){if(over)over.classList.remove('over');over=ok;if(over)over.classList.add('over')}};
  const tick=()=>{if(!moved)return;const H=innerHeight,E=70;if(py<E)scrollBy(0,-Math.ceil((E-py)/5));else if(py>H-E)scrollBy(0,Math.ceil((py-H+E)/5));hit();raf=requestAnimationFrame(tick)};
  const mv=ev=>{if(ev.pointerId!==id)return;px=ev.clientX;py=ev.clientY;if(!moved){if(Math.hypot(px-sx,py-sy)<8)return;moved=true;const r=node.getBoundingClientRect();dx=sx-r.left;dy=sy-r.top;gh=node.cloneNode(true);gh.classList.add('ghost');gh.classList.remove('sel');gh.style.width=r.width+'px';gh.style.height=r.height+'px';document.body.append(gh);node.classList.add('dragging');o.root.classList.add('dragon');raf=requestAnimationFrame(tick)}
   gh.style.transform='translate('+(px-dx)+'px,'+(py-dy)+'px)';if(ev.cancelable)ev.preventDefault()};
  const up=ev=>{if(ev.pointerId!==id)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);cancelAnimationFrame(raf);
   if(!moved){if(ev.type==='pointerup'&&e.pointerType!=='mouse'){SW.t=Date.now();SW.x=ev.clientX;SW.y=ev.clientY;o.tap(pay,node)}return}moved=false;if(ev.type==='pointerup'){px=ev.clientX;py=ev.clientY;hit()}gh.remove();node.classList.remove('dragging');o.root.classList.remove('dragon');node._nc=Date.now();
   const t=over;if(over)over.classList.remove('over');if(t&&ev.type==='pointerup'){o.drop(pay,t);if(navigator.vibrate)navigator.vibrate(10)}};
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)});
 node.addEventListener('click',e=>{e.stopPropagation();if(node._nc&&Date.now()-node._nc<500){e.preventDefault();return}o.tap(pay,node)})}
function dropTaps(root,fn){root.addEventListener('click',e=>{const t=e.target.closest('[data-drop]');if(!t||!root.contains(t)||e.target.closest('.dg'))return;fn(t)});
 root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-drop][role=button]')){e.preventDefault();e.target.click()}})}
function tgt(d,lab){d.setAttribute('role','button');d.tabIndex=0;if(lab)d.setAttribute('aria-label',lab);return d}
/* tap_to_sort with real drag (picture cards allowed); saves {caption: bucket} like the old tap sort */
function dsort(q){const w=el('div','sort dsort');const items=q.items.map(it=>typeof it==='string'?{id:it,caption:it}:it);const cap=it=>it.caption||it.label||it.id;
 let m={};const old=A[q.id]&&typeof A[q.id]==='object'?A[q.id]:{};items.forEach(it=>{if(old[cap(it)])m[cap(it)]=old[cap(it)]});let sel=null;
 const pool=el('div','pool');pool.dataset.drop='__pool';const bs=el('div','buckets');const bk={};
 w.append(el('p','small how','Drag each card into a box. Or tap a card, then tap a box. Tap a card in a box to send it back.'),pool,bs);
 q.buckets.forEach(b=>{const d=tgt(el('div','bucket'),b);d.dataset.drop=b;d.dataset.bucket=b;d.append(el('h4',null,b));const inn=el('div','in');d.append(inn);bk[b]=inn;bs.append(d)});
 const put=(k,b)=>{if(b==='__pool')delete m[k];else m[k]=b;sel=null;setA(q.id,Object.keys(m).length?Object.assign({},m):'');r()};
 dropTaps(w,t=>{if(sel!=null)put(sel,t.dataset.drop)});
 function r(){pool.textContent='';Object.values(bk).forEach(x=>x.textContent='');w.classList.toggle('picking',sel!=null);
  bs.querySelectorAll('.bucket').forEach(d=>{d.classList.toggle('ready',sel!=null);d.classList.toggle('empty',!items.some(it=>m[cap(it)]===d.dataset.bucket))});
  items.forEach(it=>{const k=cap(it);const c=el('button','chip dcard'+(it.image?' pcard':''));c.type='button';c.dataset.item=it.id;if(it.image)c.append(pic(it.image,''));c.append(el('span','cap',k));
   if(sel===k)c.classList.add('sel');
   drg(c,k,{root:w,drop:(x,t)=>put(x,t.dataset.drop),tap:x=>{if(m[x]&&sel!=null&&sel!==x)put(sel,m[x]);else if(m[x])put(x,'__pool');else{sel=sel===x?null:x;r()}}});
   if(m[k]&&bk[m[k]]){c.classList.add('placed');c.setAttribute('aria-label',k+', in '+m[k]+'. Tap to send back.');bk[m[k]].append(c)}else pool.append(c)});
  if(!pool.children.length)pool.append(el('span','small done','All sorted!'))}
 r();return w}
/* coins into the gift jar; saves the jar counts; no running total */
function dcoins(q){const w=el('div','dcoins');const C={};q.coins.forEach(c=>C[c.id]=c);const old=A[q.id]&&typeof A[q.id]==='object'?A[q.id]:{};let m={};q.coins.forEach(c=>m[c.id]=Math.min(old[c.id]|0,c.tray_count));let sel=null;
 const tray=el('div','ctray');tray.dataset.drop='__tray';const jar=tgt(el('div','cjar'),'Gift jar');jar.dataset.drop='__jar';
 const jin=el('div','jin');jar.append(pic(q.target.image,'Gift jar','jimg'),jin);
 w.append(el('p','small how','Drag a coin into the jar. Or tap a coin, then tap the jar. Tap a coin in the jar to take it out.'),tray,jar);
 const keep=()=>{const o={};let n=0;q.coins.forEach(c=>{o[c.id]=m[c.id]|0;n+=o[c.id]});setA(q.id,n?o:'')};
 const add=id=>{if(m[id]<C[id].tray_count)m[id]++;sel=null;keep();r()};const take=id=>{if(m[id]>0)m[id]--;sel=null;keep();r()};
 dropTaps(w,t=>{if(sel!=null&&t.dataset.drop==='__jar')add(sel)});
 const coin=(c,inJar)=>{const b=el('button','coin2');b.type='button';b.dataset.coin=c.id;b.setAttribute('aria-label',c.label+(inJar?' in the jar. Tap to take it out.':''));b.append(pic(c.image,''));return b};
 function r(){tray.textContent='';jin.textContent='';jar.classList.toggle('ready',sel!=null);
  q.coins.forEach(c=>{const g=el('div','cgroup');g.dataset.coin=c.id;const row=el('div','crow');const left=c.tray_count-m[c.id];
   for(let k=0;k<left;k++){const b=coin(c,false);if(sel===c.id&&k===0)b.classList.add('sel');drg(b,c.id,{root:w,drop:(id,t)=>{if(t.dataset.drop==='__jar')add(id)},tap:id=>{sel=sel===id?null:id;r()}});row.append(b)}
   if(!left)row.append(el('span','small none','All in the jar'));
   g.append(row,el('div','clab',c.label),el('div','cval',c.value_label||''));tray.append(g);
   for(let k=0;k<m[c.id];k++){const b=coin(c,true);drg(b,c.id,{root:w,drop:(id,t)=>{if(t.dataset.drop==='__tray')take(id)},tap:id=>{if(sel!=null)add(sel);else take(id)}});jin.append(b)}})}
 r();return w}
/* array: drag copies of the present into a rows x cols grid; saves the filled cells ["row-col",...] */
function darray(q){const w=el('div','darr');let f=new Set(Array.isArray(A[q.id])?A[q.id]:[]);let sel=false;
 const src=tgt(el('div','asrc'),'Present pile');src.dataset.drop='__src';const grid=el('div','agrid');grid.style.setProperty('--cols',q.cols);
 w.append(el('p','small how','Drag a present into a box. Or tap the present, then tap a box. Tap a present in a box to take it out.'),src,grid);
 const keep=()=>{const a=[...f].sort();setA(q.id,a.length?a:'');r()};
 dropTaps(w,t=>{const k=t.dataset.drop;if(sel&&k!=='__src'){f.add(k);sel=false;keep()}});
 const present=()=>{const b=el('button','apresent');b.type='button';b.append(pic(q.item_image,''));return b};
 function r(){src.textContent='';grid.textContent='';w.classList.toggle('picking',sel);
  const s=present();s.setAttribute('aria-label','Present. Drag or tap it, then tap a box.');if(sel)s.classList.add('sel');
  drg(s,null,{root:w,drop:(_,t)=>{const k=t.dataset.drop;if(k!=='__src'){f.add(k);sel=false;keep()}},tap:()=>{sel=!sel;r()}});src.append(s,el('span','small','Drag me'));
  for(let i=1;i<=q.rows;i++)for(let j=1;j<=q.cols;j++){const k=i+'-'+j;const d=tgt(el('div','acell'),'Row '+i+', box '+j);d.dataset.drop=k;
   if(f.has(k)){d.classList.add('full');const b=present();b.setAttribute('aria-label','Present in row '+i+', box '+j+'. Tap to take it out.');
    drg(b,k,{root:w,drop:(from,t)=>{const to=t.dataset.drop;f.delete(from);if(to!=='__src')f.add(to);keep()},tap:from=>{if(sel){sel=false;r();return}f.delete(from);keep()}});d.append(b)}
   grid.append(d)}}
 r();return w}
/* chips onto slots over an image (positions from the Canvas coords file); saves {slot: chip label} */
function dslots(q){const w=el('div','dslots'+(q.ordered?' ordered':''));const chips=q.chips.map(c=>typeof c==='string'?{id:c,label:c}:c);
 const slots=typeof q.slots==='number'?Array.from({length:q.slots},(_,i)=>String(i+1)):q.slots.slice();const hide=q.ordered||slots.some(x=>chips.some(c=>c.label===x));
 const old=A[q.id]&&typeof A[q.id]==='object'?A[q.id]:{};let m={};slots.forEach(s=>{if(chips.some(c=>c.label===old[s]))m[s]=old[s]});let sel=null;const pos=q.slot_pos||{};
 const stage=el('div','sstage');if(q.image)stage.append(pic(q.image,q.image_alt||'','simg'));const list=el('div','slist');const pool=el('div','pool spool');pool.dataset.drop='__pool';
 const D_={};const key=i=>hide?'s'+i:slots[i];const nameOf=k=>hide&&/^s\d+$/.test(k)?slots[+k.slice(1)]:k;
 slots.forEach((sn,i)=>{const lab=hide?(q.ordered?'Place '+(i+1)+' on the timeline':'Drop spot'):sn;const d=tgt(el('div','slot'),lab);d.dataset.drop=key(i);d.dataset.slot=key(i);
  if(!hide)d.append(el('span','slab',sn));const inn=el('div','sin');d.append(inn);D_[sn]=inn;const p=pos[sn];
  if(p){d.classList.add('abs');d.style.left=p.x+'%';d.style.top=p.y+'%';if(p.w)d.style.width=p.w+'%';if(p.h)d.style.height=p.h+'%';stage.append(d)}else list.append(d)});
 const legend=el('ol','slegend');
 w.append(el('p','small how','Drag each label to its spot. Or tap a label, then tap a spot. Tap a placed label to send it back.'),stage,list,pool);if(q.ordered)w.append(legend);
 const put=(lab,sn)=>{sn=sn==='__pool'?sn:nameOf(sn);for(const k in m)if(m[k]===lab)delete m[k];if(sn!=='__pool')m[sn]=lab;sel=null;setA(q.id,Object.keys(m).length?Object.assign({},m):'');r()};
 dropTaps(w,t=>{if(sel!=null)put(sel,t.dataset.drop)});
 function chip(c){const b=el('button','chip schip'+(c.image?' pcard':''));b.type='button';b.dataset.chip=c.id;if(c.image)b.append(pic(c.image,''));b.append(el('span','cap',c.label));
  drg(b,c.label,{root:w,drop:(x,t)=>put(x,t.dataset.drop),tap:x=>{const at=slots.find(k=>m[k]===x);if(at&&sel!=null&&sel!==x)put(sel,at);else if(at)put(x,'__pool');else{sel=sel===x?null:x;r()}}});return b}
 function r(){pool.textContent='';Object.values(D_).forEach(x=>x.textContent='');legend.textContent='';w.classList.toggle('picking',sel!=null);
  w.querySelectorAll('.slot').forEach(d=>{d.classList.toggle('ready',sel!=null);d.classList.toggle('full',!!m[nameOf(d.dataset.slot)])});
  chips.forEach(c=>{const b=chip(c);if(sel===c.label)b.classList.add('sel');const at=slots.find(s=>m[s]===c.label);if(at){b.classList.add('placed');b.setAttribute('aria-label',c.label+'. Tap to send back.');D_[at].append(b)}else pool.append(b)});
  if(q.ordered)slots.forEach(s=>legend.append(el('li',null,m[s]||'(empty)')));
  if(!pool.children.length)pool.append(el('span','small done','All placed!'))}
 r();return w}
/* globe: Earth from above the North Pole spins west to east (counterclockwise); night half and pins drawn by code */
function dglobe(q){const w=el('div','dglobe');const g=q.globe||{};const pm=g.pm_angle!=null?g.pm_angle:-90,edge=g.edge_lat!=null?g.edge_lat:-60,disc=g.disc_frac||.92;
 const row=el('div','grow');const sun=el('div','gsun');sun.setAttribute('aria-hidden','true');sun.append(el('i'),el('span',null,'Sun'));
 const st=el('div','gstage');const rot=el('div','grot');rot.append(pic(q.image||'S5-earth','Earth seen from above the North Pole','gearth'));
 (q.pins||[]).forEach(p=>{const a=(pm+p.lon)*Math.PI/180,rr=disc/2*(90-p.lat)/(90-edge);const pn=el('div','gpin');pn.dataset.pin=p.label;pn.style.left=(50+100*rr*Math.cos(a))+'%';pn.style.top=(50-100*rr*Math.sin(a))+'%';pn.append(el('i'),el('span','glab',p.label));rot.append(pn)});
 const night=el('div','gnight');night.style.inset=(50-disc*50)+'%';night.append(el('span',null,'Night'));st.append(rot,night);row.append(sun,st);
 let ang=0,spin=false,last=0;const set=()=>rot.style.setProperty('--r',(-ang)+'deg');set();
 const ctl=el('div','gctl');const sb=el('button','btn gspin');sb.type='button';const lab=()=>{sb.textContent=spin?'Stop':'Spin the Earth'};lab();
 const step=t=>{if(!spin)return;if(last)ang=(ang+(t-last)*.045)%360;last=t;set();requestAnimationFrame(step)};
 sb.onclick=()=>{spin=!spin;last=0;lab();if(spin)requestAnimationFrame(step)};
 const rs=el('button','linkbtn','Back to start');rs.type='button';rs.onclick=()=>{spin=false;lab();ang=0;set()};ctl.append(sb,rs);
 const ask=el('p','gask','Which place goes into the night first? Tap one.');
 w.append(row,ctl,ask,mc({id:q.id,options:q.answer_options||[]}));return w}
/* picture options */
function pmc(q){const g=el('div','opts popts');g.setAttribute('role','radiogroup');q.options.forEach(o=>{const lab=typeof o==='string'?o:o.label;const b=el('button','opt popt');b.type='button';b.setAttribute('role','radio');
 if(o&&o.image)b.append(pic(o.image,''));b.append(el('span','plab',lab));const up=()=>{b.classList.toggle('on',A[q.id]===lab);b.setAttribute('aria-checked',A[q.id]===lab)};b._up=up;up();
 b.onclick=()=>{setA(q.id,A[q.id]===lab?'':lab);g.querySelectorAll('.opt').forEach(x=>x._up())};g.append(b)});return g}
/* tappable text: read_aloud (every word speaks) or define (glossary cards) */
function ttext(s,i){const tt=s.tappable_text,txt=s.pages[i],w=el('div','tt '+(tt.mode||'read_aloud'));const para=el('p','ttp');const words=[];
 const vq=s.verse_quote;let qa=-1,qb=-1;if(vq&&(vq.inline_in_page|0)-1===i){qa=txt.indexOf(vq.text);if(qa>=0)qb=qa+vq.text.length}
 const G=tt.glossary||{},terms=Object.keys(G).sort((a,b)=>b.length-a.length);const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const card=el('div','gcard');card.hidden=true;card.setAttribute('role','dialog');
 const showDef=(term,btn)=>{const key=terms.find(k=>k.toLowerCase()===term.toLowerCase())||term;card.textContent='';const x=el('button','gx','\u00d7');x.type='button';x.setAttribute('aria-label','Close');x.onclick=()=>{card.hidden=true};
  card.append(x,el('b','gterm',key),el('p','gdef',G[key]));if(hasSP()){const h=el('button','linkbtn ghear','Hear it');h.type='button';h.onclick=()=>say(key+'. '+G[key]);card.append(h)}
  card.hidden=false;const wr=w.getBoundingClientRect(),br=btn.getBoundingClientRect();card.style.top=(br.bottom-wr.top+6)+'px';card.style.left=Math.max(0,Math.min(br.left-wr.left,wr.width-Math.min(340,wr.width)))+'px'};
 const addText=(host,t,off)=>{if(tt.mode==='define'){if(!terms.length){host.append(t);return}const rx=new RegExp('(^|[^A-Za-z])('+terms.map(esc).join('|')+')(?![A-Za-z])','gi');let k=0,mm;
   while((mm=rx.exec(t))){const st=mm.index+mm[1].length;if(st>k)host.append(t.slice(k,st));const b=el('button','gl',mm[2]);b.type='button';b.setAttribute('aria-label',mm[2]+': show meaning');b.onclick=e=>{e.stopPropagation();showDef(b.dataset.term,b)};b.dataset.term=mm[2];host.append(b);k=st+mm[2].length;rx.lastIndex=k}
   if(k<t.length)host.append(t.slice(k))}
  else{let c=off;t.split(/(\s+)/).forEach(tok=>{if(!tok)return;if(/^\s+$/.test(tok)){host.append(tok);c+=tok.length;return}const b=el('button','tw',tok);b.type='button';b.dataset.a=c;b.dataset.b=c+tok.length;
   b.onclick=()=>{const sp=tok.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,'');w.querySelectorAll('.tw.hl').forEach(x=>x.classList.remove('hl'));b.classList.add('hl');say(sp||tok,{end:()=>b.classList.remove('hl')})};words.push(b);host.append(b);c+=tok.length})}};
 if(qa>=0){addText(para,txt.slice(0,qa),0);const qs=el('span','vq');addText(qs,txt.slice(qa,qb),qa);para.append(qs);para.append(el('span','vqref',' ('+vq.ref+(vq.version?', '+vq.version:'')+')'));addText(para,txt.slice(qb),qb)}else addText(para,txt,0);
 if(tt.mode!=='define'||tt.read_aloud_button){const rb=el('button','linkbtn readme','Read it to me');rb.type='button';let on=false;
  const done=()=>{on=false;rb.textContent='Read it to me';words.forEach(x=>x.classList.remove('hl'))};
  rb.onclick=()=>{if(on){hush();done();return}on=true;rb.textContent='Stop reading';say(txt,{end:done,onb:e=>{const ci=e.charIndex;words.forEach(x=>x.classList.toggle('hl',ci>=+x.dataset.a&&ci<+x.dataset.b))}})};
  if(hasSP())w.append(rb)}
 w.append(para,card);w.addEventListener('click',e=>{if(!card.hidden&&!card.contains(e.target)&&!e.target.closest('.gl'))card.hidden=true});
 if(tt.mode==='define')w.append(el('p','small how','Tap an underlined word to see what it means.'));else w.append(el('p','small how','Tap any word to hear it.'));
 return w}
/* section extras: badges, deferred verse, pick-one advanced cards */
function e11head(p,s){const tg=p.querySelector('.tag');if(!tg)return;const t=s.tag||'';
 if(E12&&s.fun)p.classList.add('fun');
 if(/STANDARD CHECK/.test(t)){tg.classList.add('sc');tg.prepend(icon('award','ico w'))}
 if(/ADV/.test(t)){const b=pic('../ui/badge-advanced','Advanced badge','advbadge');tg.after(b)}}
function e11after(p,s){
 if(s.verse&&s.verse.show_after_page){const vc=p.querySelector('figure.verse:not(.more)');if(vc){vc.classList.add('later');const rd=p.querySelector('.reader');const n=s.verse.show_after_page-1;const sh=i=>{vc.hidden=!(i>=n||ld('storyDone.'+s.id,false))};sh(ld('story.'+s.id,0));if(rd)rd._onpage=sh;p.append(vc)}}
 if(s.pick_one&&s.options){const key='pick.'+s.id;let open=ld(key,null);const wrap=el('div','pick');const cs=[];
  s.options.forEach((o,k)=>{const c=el('div','pickcard');c.id='pick-'+o.id;const h=el('button','pickhead');h.type='button';h.setAttribute('aria-expanded','false');
   const go=el('span','pickgo','Open');h.append(el('span','picknum',String.fromCharCode(65+k)),el('span','picklab',o.label),go);const body=el('div','pickbody');body.hidden=true;let built=false;
   const set=on=>{c.classList.toggle('open',on);c.classList.toggle('closed',!!open&&!on);h.setAttribute('aria-expanded',on);body.hidden=!on;go.textContent=on?'Close':'Open';if(on&&!built){built=true;pickBody(o,body,s)}};
   h.onclick=()=>{open=open===o.id?null:o.id;sv(key,open);cs.forEach(x=>x.set(x.id===open));if(open)c.scrollIntoView({block:'nearest'})};c.append(h,body);wrap.append(c);cs.push({id:o.id,set})});
  cs.forEach(x=>x.set(x.id===open));p.append(el('p','small how',(E12&&s.options.length===1)?'Tap Open if you want a little more. You do not have to.':'Pick ONE card and open it. You do not have to do the others.'),wrap)}}
/*e12 lesson-12+ (D.engine>=12 only): a section checklist turns green with an All done line when every box is checked*/
function e12checks(){document.querySelectorAll('.gchk').forEach(g=>{const bs=[...g.querySelectorAll('.chore')];if(!bs.length)return;const msg=el('p','chdone','All done. Great job!');msg.setAttribute('aria-live','polite');g.append(msg);
 const upd=()=>{const all=bs.every(b=>b.classList.contains('on'));g.classList.toggle('alldone',all);msg.hidden=!all};bs.forEach(b=>b.addEventListener('click',()=>setTimeout(upd,0)));upd()})}
function pickBody(o,b,s){const t=o.second_text;
 if(t){b.append(el('h3','st',t.title));if(t.image&&t.image!==s.banner)b.append(pic(t.image,t.image_alt||'','banner'));b.append(story({id:o.id+'-text',pages:t.pages,tappable_text:t.tappable_text}))}
 (o.passages||[]).forEach(ps=>{const f=el('figure','passage');f.append(el('h3','st',ps.title));if(ps.image)f.append(pic(ps.image,ps.image_alt||'','banner'));
  const mr=/(\d+):(\d+)-(\d+)/.exec(ps.verse_ref||'');if(mr){const ol=el('ol','verses');ol.start=+mr[2];ps.lines.forEach((l,k)=>{const li=el('li');li.append(el('sup','vn',String(+mr[2]+k)),document.createTextNode(' '+l));ol.append(li)});f.append(ol)}
  else{const d=el('div','poem');ps.lines.forEach(l=>d.append(el('p',null,l)));f.append(d)}if(ps.credit)f.append(el('p','small',ps.credit));b.append(f)});
 (o.questions||[]).forEach(q=>b.append(question(q,s)))}
function homeFab(){const h=document.querySelector('[data-hs-home]');if(!h)return null;const a=el('a','hs-fab');a.href=h.getAttribute('href');a.setAttribute('aria-label','Urwin Homeschool home');const sv_=h.querySelector('svg');if(sv_)a.append(sv_.cloneNode(true));a.append(el('span',null,'Home'));return a}
if(E11){document.addEventListener('gesturestart',e=>{if(e.target.closest&&e.target.closest('button,.dg,[data-drop],.gstage,.pad'))e.preventDefault()},{passive:false});
 document.addEventListener('dblclick',e=>{if(e.target.closest&&e.target.closest('button,.dg,[data-drop]'))e.preventDefault()},{passive:false})}
function question(q,s){const w=el('div','q');w.dataset.qid=q.id;w.dataset.type=q.type;w.id='q-'+q.id;const p=el('h3','p');p.append(document.createTextNode(q.prompt));
 const sd=el('span','saved','Saved');sd.dataset.saved=q.id;p.append(sd);w.append(p);
 if(q.figure){const f=el('div','fig '+q.figure.kind);f.append(svg(q.figure.src,q.figure.alt));w.append(f)}
 if(q.coins&&q.type!=='drag_coins'){const f=el('div','coins');f.setAttribute('role','img');f.setAttribute('aria-label','Coins to count');const cdir=q.coin_dir||D.coin_dir||AD,cpre=q.coin_prefix!=null?q.coin_prefix:(D.coin_prefix!=null?D.coin_prefix:'L4-coin-');
 q.coins.forEach(c=>{const i=el('img','coin '+c);i.src=cdir+cpre+c+'.svg';i.alt=c+' coin';i.decoding='async';f.append(i)});w.append(f)}
 const fn=e11fn(q)||{multiple_choice:mc,short_typed:typed,number_typed:num,tap_to_sort:sort,pencil_draw:pad,pencil_write:pad}[q.type];
 if(!fn){w.append(el('p','small','Unsupported question type: '+q.type));return w}
 if(q.alt_type==='pencil_write'&&q.type==='short_typed')w.append(both(q,s));else w.append(fn(q,s));return w}
function mc(q){const g=el('div','opts');g.setAttribute('role','radiogroup');q.options.forEach(o=>{const b=el('button','opt');b.type='button';b.setAttribute('role','radio');b.append(el('span','ring'),el('span',null,o));
 const up=()=>{b.classList.toggle('on',A[q.id]===o);b.setAttribute('aria-checked',A[q.id]===o)};b._up=up;up();b.onclick=()=>{setA(q.id,A[q.id]===o?'':o);g.querySelectorAll('.opt').forEach(x=>x._up())};g.append(b)});return g}
function save(id,part){let cur=A[id];if(typeof cur==='string')cur={text:cur};cur=Object.assign({},cur||{},part);for(const k in cur)if(!cur[k])delete cur[k];setA(id,Object.keys(cur).length?cur:'')}
function typed(q,s,long){const wrap=el('div','tw');const t=el('textarea',long?'long':'');t.value=typeof A[q.id]==='string'?A[q.id]:(A[q.id]&&A[q.id].text)||'';t.placeholder='Type your answer here';t.setAttribute('autocapitalize','sentences');
 const wc=el('div','wc');const count=()=>{const v=t.value.trim();const w=v?v.split(/\s+/).length:0;const se=(v.match(/[.!?]+(\s|$)/g)||[]).length;wc.textContent=w+' words \u00b7 '+se+' sentences'};
 let tm;t.oninput=()=>{count();clearTimeout(tm);tm=setTimeout(()=>save(q.id,{text:t.value}),400)};t.onblur=()=>save(q.id,{text:t.value});count();wrap.append(t);if(long)wrap.append(wc);return wrap}
function num(q){const i=el('input','num');i.type='text';i.inputMode='numeric';i.pattern='[0-9]*';i.autocomplete='off';i.value=A[q.id]||'';i.setAttribute('aria-label','Your answer');
 i.oninput=()=>{i.value=i.value.replace(/[^0-9]/g,'').slice(0,6);setA(q.id,i.value)};return i}
function sort(q){const w=el('div','sort');let m=Object.assign({},A[q.id]||{});let sel=null;const pool=el('div','pool');const bs=el('div','buckets');const bk={};const ia=q.item_art||{},ba=q.bucket_art||{};
 w.append(el('div','small','Tap a card, then tap a box. Tap a card in a box to send it back.'),pool,bs);
 q.buckets.forEach(b=>{const d=el('div','bucket');d.setAttribute('role','button');d.dataset.bucket=b;if(ba[b])d.append(pic(ba[b],'','bart'));d.append(el('h4',null,b));const inn=el('div','in');d.append(inn);bk[b]=inn;
  d.onclick=e=>{if(sel==null||e.target.closest('.chip'))return;m[sel]=b;sel=null;commit()};bs.append(d)});
 function commit(){setA(q.id,Object.keys(m).length?m:'');r()}
 function card(it){const c=el('button','chip');c.type='button';c.dataset.item=it;
  if(ia.pumpkin){c.classList.add('pumpkin');c.append(svg(ia.pumpkin,''),el('span','pn',it))}else if(ia[it]){c.classList.add('icon');c.append(pic(ia[it],''),el('span','lab',it))}else c.textContent=it;return c}
 function r(){pool.textContent='';Object.values(bk).forEach(x=>x.textContent='');bs.querySelectorAll('.bucket').forEach(d=>{d.classList.toggle('ready',sel!=null);d.classList.toggle('empty',!q.items.some(it=>m[it]===d.dataset.bucket))});
  q.items.forEach(it=>{const c=card(it);if(sel===it)c.classList.add('sel');
   if(m[it]&&bk[m[it]]){c.classList.add('placed');c.onclick=e=>{e.stopPropagation();delete m[it];commit()};bk[m[it]].append(c)}
   else{c.onclick=()=>{sel=sel===it?null:it;r()};pool.append(c)}});
  if(!pool.children.length)pool.append(el('span','small done','All sorted!'))}
 r();return w}
function pad(q,s){const w=el('div','padwrap');const write=q.type==='pencil_write'||q.alt_type==='pencil_write';const pd=el('div','pad');const cv=el('canvas');pd.append(cv);
 if(s&&s.guide){const m=el('div','guide model');m.style.backgroundImage='url("'+AD+s.guide+'")';m.append(el('span','mtext',q.model_text||''));m.setAttribute('aria-label','Model sentence');w.append(m);
  pd.classList.add('guide');pd.style.backgroundImage='url("'+AD+s.guide+'")'}
 else if(write){pd.classList.add('ruled')}
 else if(s&&s.canvas_bg){pd.style.backgroundImage='url("'+AD+s.canvas_bg+'.webp")';pd.classList.add('drawbg')}
 if(!s||!s.guide)pd.style.height=write?'240px':'min(56vh,460px)';
 w.append(pd);
 const ctx=cv.getContext('2d');let erase=false,drawing=false,last=null,pen=false,dpr=Math.min(2,window.devicePixelRatio||1);const hist=[];
 const cur=()=>{const a=A[q.id];return a&&typeof a==='object'?a.drawing:null};
 function fit(){const r=pd.getBoundingClientRect();if(!r.width)return;const keep=cur();cv.width=r.width*dpr;cv.height=r.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap=ctx.lineJoin='round';
  if(keep){const im=new Image();im.onload=()=>ctx.drawImage(im,0,0,r.width,r.height);im.src=keep}}
 const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='pen')pen=true;if(pen&&e.pointerType==='touch')return;hist.push(cv.toDataURL());if(hist.length>20)hist.shift();drawing=true;cv.setPointerCapture(e.pointerId);last=pt(e);e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(!drawing||(pen&&e.pointerType==='touch'))return;const p=pt(e);const pr=e.pointerType==='pen'&&e.pressure?(0.4+e.pressure):1;
  ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--ink')||'#2A211A';ctx.lineWidth=(erase?24:3)*pr;ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p;e.preventDefault()});
 const end=()=>{if(!drawing)return;drawing=false;save(q.id,{drawing:cv.toDataURL('image/png')})};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 const tools=el('div','tools');const mk=(n,lab,fn)=>{const b=el('button','tool');b.type='button';b.setAttribute('aria-label',lab);b.title=lab;b.append(icon(n));b.onclick=fn;tools.append(b);return b};
 const pb=mk('pencil','Pencil',()=>{erase=false;pb.classList.add('on');eb.classList.remove('on')});const eb=mk('eraser','Eraser',()=>{erase=true;eb.classList.add('on');pb.classList.remove('on')});pb.classList.add('on');
 mk('undo-2','Undo',()=>{const d=hist.pop();if(d==null)return;const r=pd.getBoundingClientRect();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();
  const im=new Image();im.onload=()=>{ctx.globalCompositeOperation='source-over';ctx.drawImage(im,0,0,r.width,r.height);save(q.id,{drawing:cv.toDataURL('image/png')})};im.src=d});
 const clr=el('button','linkbtn','Clear page');clr.type='button';clr.onclick=()=>{if(!confirm('Erase the whole page?'))return;hist.push(cv.toDataURL());ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore();save(q.id,{drawing:''})};
 if(write){tools.classList.add('row');w.insertBefore(tools,pd)}else pd.append(tools);const below=el('div','below');below.append(clr,el('span','small','Saves by itself as you draw.'));w.append(below);
 requestAnimationFrame(fit);let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(fit,200)});return w}
function both(q,s){const w=el('div','both'+(s.notebook?' notebook':''));if(s.notebook)w.style.setProperty('--nb','url("'+AD+s.notebook+'.webp")');
 const mode=el('div','seg');mode.setAttribute('role','tablist');const tb=el('button',null,'Type'),pb=el('button',null,'Write');tb.type=pb.type='button';
 const t=typed(q,s,true);const pdw=pad(Object.assign({},q,{type:'pencil_write'}),{});pdw.style.display='none';mode.append(tb,pb);w.append(mode,t,pdw);
 const set=m=>{tb.classList.toggle('on',m=='t');pb.classList.toggle('on',m=='p');tb.setAttribute('aria-selected',m=='t');pb.setAttribute('aria-selected',m=='p');t.style.display=m=='t'?'':'none';pdw.style.display=m=='p'?'':'none';if(m=='p')window.dispatchEvent(new Event('resize'));sv('mode.'+q.id,m)};
 tb.onclick=()=>set('t');pb.onclick=()=>set('p');set(ld('mode.'+q.id,'t'));return w}
function prog(){const ids=[];D.sections.forEach(s=>{if(!/OPTIONAL/.test(s.tag||''))s.questions.forEach(q=>ids.push(q.id))});const n=ids.filter(i=>A[i]!=null).length;
 pgt.textContent=n+' of '+ids.length+' questions answered (optional parts not counted)';pgi.style.width=(100*n/ids.length)+'%';if(onProg)onProg()}
prog();
// turn in (submit to Dad)
const SUB=window.HSSubmit;
const reqIds=()=>{const ids=[];D.sections.forEach(s=>{if(!/OPTIONAL/.test(s.tag||''))s.questions.forEach(q=>ids.push(q.id))});return ids};
const when=t=>{try{return new Date(t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})+' ET'}catch(e){return t}};
const lnum=parseInt(D.lesson_id.split('-')[1]);
const sb=el('section','paper submitbox');sb.id='turn-in';
sb.append(el('span','tag','FINISHED?'),el('h2',null,'Turn in Lesson '+lnum));
const sbl=el('p','sblede');sb.append(sbl);
const send=el('button','btn sendbtn');send.type='button';send.id='send-btn';send.append(icon('list-checks','ico w'),document.createTextNode(' Done? Send to Dad'));
const cf=el('div','sbconfirm');cf.hidden=true;cf.setAttribute('role','alertdialog');cf.setAttribute('aria-label','Confirm send');
const cft=el('p','cft');const yes=el('button','btn yes');yes.type='button';yes.id='send-yes';yes.append(icon('check','ico w'),document.createTextNode(' Yes, send it'));
const no=el('button','linkbtn','Not yet');no.type='button';const cfr=el('div','cfrow');cfr.append(yes,no);cf.append(cft,cfr);
const st=el('div','sbstate');st.hidden=true;st.setAttribute('aria-live','polite');
const badge=el('span','subbadge');
const stt=el('p','sbtime'),sts=el('p','sbsync');const again=el('button','linkbtn','Send again with my latest answers');again.type='button';
const now=el('button','btn sendbtn sendnow');now.type='button';now.id='send-now';now.textContent='Send to Dad now';now.hidden=true;
st.append(badge,stt,sts,now,again);sb.append(send,cf,st);if(E11&&D.done_art)sb.append(pic(D.done_art,'','donepic'));
const setBadge=(cls,txt,ok)=>{badge.className='subbadge'+(cls?' '+cls:'');badge.textContent='';if(ok)badge.append(icon('check','ico w'));badge.append(document.createTextNode((ok?' ':'')+txt))};
function sbUpdate(s){const n=reqIds().filter(i=>A[i]!=null).length,tot=reqIds().length;
 sbl.textContent=n+' of '+tot+' questions answered. When you are done, send your work to Dad. He will see your answers.';
 if(!s){st.hidden=true;send.hidden=!cf.hidden?true:false;sb.classList.remove('done');return}
 send.hidden=true;cf.hidden=true;st.hidden=false;sb.classList.toggle('done',!!s.synced);sb.classList.toggle('notsent',!s.synced);
 if(s.synced){setBadge('','Submitted',true);stt.textContent='Sent '+when(s.at);const has=reqIds().some(i=>A[i]!=null)||Object.keys(A).length;sts.textContent=has?'Dad has it. Your answers stay on this page so you can look them over.':'Dad has it. This device does not have the answers. Open Parents, then Progress and Answers, to review them (including drawings that need review).';now.hidden=true;again.hidden=false}
 else if(s.failed){setBadge('bad','Not sent');stt.textContent='Tried '+when(s.at);sts.textContent='This did not reach Dad yet. Tap Try again. If it still does not work, tell Dad.';now.hidden=false;now.textContent='Try again';again.hidden=true}
 else{setBadge('wait','Not sent yet');stt.textContent='Saved '+when(s.at);sts.textContent=navigator.onLine===false?'Saved on this iPad, but there is no Wi-Fi. It goes to Dad when Wi-Fi is back and this page is open.':'Sending to Dad. Keep this page open until it says Submitted.';now.hidden=false;now.textContent='Send to Dad now';again.hidden=true}
 sts.className='sbsync'+(s.synced?' ok':s.failed?' bad':' wait')}
send.onclick=()=>{const left=reqIds().length-reqIds().filter(i=>A[i]!=null).length;
 cft.textContent=left?('You still have '+left+' question'+(left>1?'s':'')+' with no answer. Send Lesson '+lnum+' to Dad anyway?'):('Send Lesson '+lnum+' to Dad now? You can still fix answers and send again later.');
 send.hidden=true;cf.hidden=false;yes.focus()};
no.onclick=()=>{cf.hidden=true;send.hidden=false};
yes.onclick=()=>{if(!SUB){alert('Sending is not available right now.');return}yes.disabled=true;const s=SUB.submit(kid,D.lesson_id,JSON.parse(JSON.stringify(A)));yes.disabled=false;
 if(!s){alert('Could not save. The device may be out of storage.');return}sbUpdate(s);if(navigator.vibrate)navigator.vibrate(15)};
now.onclick=()=>{const cur=SUB&&SUB.local(kid,D.lesson_id);if(cur&&cur.failed){const s2=SUB.submit(kid,D.lesson_id,JSON.parse(JSON.stringify(A)));if(s2)sbUpdate(s2)}else if(SUB)SUB.flush()};
again.onclick=()=>{cf.hidden=false;st.hidden=true;cft.textContent='Send your latest answers for Lesson '+lnum+' to Dad?'};
app.append(sb);
onProg=()=>sbUpdate(SUB&&SUB.local(kid,D.lesson_id));
sbUpdate(SUB&&SUB.local(kid,D.lesson_id));
if(SUB){window.addEventListener('hs-sync',()=>sbUpdate(SUB.local(kid,D.lesson_id)));SUB.status(kid,[D.lesson_id]).then(m=>sbUpdate(m[D.lesson_id]||null))}
const ft=el('div','foot');const ra=el('button','linkbtn','Start this lesson over');ra.type='button';ra.onclick=()=>{if(!confirm('Erase all answers and drawings for this lesson?'))return;
 Object.keys(localStorage).filter(k=>k.startsWith(base)&&!k.startsWith(base+'chores')).forEach(k=>localStorage.removeItem(k));location.reload()};ft.append(ra);app.append(ft);if(E11){const hf=homeFab();if(hf)document.body.append(hf)}if(E12)e12checks();
})();
