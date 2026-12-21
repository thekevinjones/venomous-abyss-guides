/* The player around the scene: the clock (the narration audio is the clock when it can play), the step list whose rows fill
   like timer bars, the scrub bar, and the gates. */
'use strict';
(()=>{
const G=GUIDE, au=$('narr'), stage=$('stage');
const fmt=s=>{ s=Math.max(0,Math.floor(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
let T=0, playing=false, started=false, rate=1, last=0, ended=false;

/* ----- build the static parts ----- */
['hface','gface','eface'].forEach(id=>{ if($(id)) $(id).innerHTML=ICON('boss'); });
$('chaps').innerHTML=G.steps.map((s,i)=>`<li data-i="${i}" style="--c:${s.c}"><button class="cb" type="button" data-i="${i}"><span class="n">${i+1}</span><span class="ic">${ICON(s.icon)}</span><span><b>${s.t}</b><small>${s.short}</small></span><span class="ts num">${fmt(TIM[i].t0)}</span></button><div class="pg"><i></i></div><ul>${s.li.map(l=>`<li>${l}</li>`).join('')}</ul></li>`).join('');
$('segs').innerHTML=TIM.map(s=>`<span style="flex:${(s.t1-s.t0).toFixed(2)}"><i></i></span>`).join('');
if($('txb')) $('txb').innerHTML=TIM.map((s,i)=>`<h3>${i+1}. ${G.steps[i].t}</h3><p>${s.se.map(x=>x[2]).join(' ')}</p>`).join('');
$('suml').innerHTML=G.steps.slice(1,-1).map(s=>`<li><span class="ic">${ICON(s.icon)}</span><div><b>${s.t}</b><span>${s.li.slice(0,3).join('. ').replace(/<span class="my">[^<]*<\/span>/g,'')}</span></div></li>`).join('');
$('scrub').setAttribute('aria-valuemax',Math.round(DUR));
const rows=[...$('chaps').children], segs=[...$('segs').children];
/* the roster: pick yourself and your token is marked through the whole walkthrough */
const cnt=r=>G.roster.filter(p=>p.role===r).length, ME_KEY=G.key||'guide-me';
if($('lk')) $('lk').textContent=`${G.roster.length} players: ${cnt('tank')} tanks, ${cnt('healer')} healers, ${cnt('melee')+cnt('ranged')} damage`;
if($('key')) $('key').innerHTML=['tank','healer','melee','ranged'].map(r=>`<li><i class="gl">${TOKSVG[r]}</i>${r[0].toUpperCase()+r.slice(1)}</li>`).join('')+'<li class="kc">Colour: class</li>'+(G.keyExtra!==undefined?G.keyExtra:'<li><i class="sq" style="--c:#e9e2cf"></i>Skeleton</li>');
$('ros').innerHTML=G.roster.map(p=>`<button class="rb" type="button" data-id="${p.id}" aria-pressed="false" title="${p.cls}, ${p.role}"><i style="--c:${p.col};color:${INK(p.col)}">${TOKSVG[p.role]}</i><span></span><small>${(p.tags||[]).join(' · ')}</small></button>`).join('');
[...$('ros').children].forEach((b,i)=>b.children[1].textContent=G.roster[i].name);
const setMe=id=>{ EN.me=EN.me===id?null:id; [...$('ros').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===EN.me));
  for(const k in TOK) TOK[k].el.classList.toggle('me',k===EN.me); const p=G.roster.find(q=>q.id===EN.me);
  $('rosme').hidden=!!p; drawJobs();
  try{ p?localStorage.setItem(ME_KEY,p.name):localStorage.removeItem(ME_KEY); }catch(e){} };
/* the jobs overlay on the stage: who you are, what you do now or next, and the whole list when it is open */
const jobsEl=$('jobs'), h=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
let jobsOpen=true, jobsSi=-1; try{ const v=localStorage.getItem('guide-jobs-open'); jobsOpen=v?v!=='0':innerWidth>900; }catch(e){}   // closed by default on a phone, where it would cover the fight
function drawJobs(){ if(!jobsEl) return; const p=G.roster.find(q=>q.id===EN.me); jobsEl.textContent=''; jobsEl.className='jobs'+(p?(jobsOpen?' open':''):' none');
  if(p){ const b=h('button','jh'); b.type='button'; b.setAttribute('aria-expanded',jobsOpen); b.setAttribute('aria-controls','jl'); b.title=jobsOpen?'Hide your jobs':'Show your jobs';
    const tk=h('i'); tk.style.cssText=`--c:${p.col};color:${INK(p.col)}`; tk.innerHTML=TOKSVG[p.role]; const nm=h('span'); nm.append(h('b','',p.name),h('small','',[p.cls].concat(p.tags||[]).join(' · ')));
    const ch=h('span','chev'); ch.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.append(tk,nm,ch); const jn=h('div','jn'); jn.id='jn'; const ol=h('ol','jl'); ol.id='jl';
    (p.jobs||[]).forEach(([text,step])=>{ const i=G.steps.findIndex(s=>s.id===step), li=h('li'), jb=h('button','jb'), ic=h('span','ic'); li.dataset.i=i; jb.type='button'; jb.dataset.i=i; if(i>=0){ ic.innerHTML=ICON(G.steps[i].icon); li.style.setProperty('--c',G.steps[i].c); } jb.append(ic,h('span','',text)); li.append(jb); ol.append(li); });
    if(!(p.jobs||[]).length) ol.append(h('li','jz','Highlighted through the whole walkthrough.'));
    jobsEl.append(b,jn,ol); }
  const f=h('label','jf'), sel=h('select'); f.append(h('span','',p?'Someone else':'Your jobs')); sel.id='jsel'; sel.append(new Option(p?'Nobody':'Pick your name',''));
  G.roster.forEach(q=>sel.append(new Option(q.name,q.id,false,!!p&&q.id===p.id))); f.append(sel); jobsEl.append(f); jobsSi=-1; placeJobs(); }
function jobsNow(si){ if(!jobsEl||si===jobsSi) return; jobsSi=si; const ol=$('jl'), jn=$('jn'); if(!ol||!jn) return; const now=[]; let next=null;
  [...ol.children].forEach(li=>{ if(li.dataset.i===undefined) return; const i=+li.dataset.i, t=li.textContent; li.classList.toggle('now',i===si); li.classList.toggle('done',i>=0&&i<si); if(i===si) now.push(t); else if(i>si&&!next) next=t; });
  jn.textContent=''; jobsEl.classList.toggle('hot',now.length>0);
  if(now.length){ jn.append(h('em','','Now')); now.forEach(t=>jn.append(h('span','',t))); }
  else if(ol.querySelector('.jz')) jn.hidden=true;
  else jn.append(h('em','',next?'Next':'Done'),h('span','',next||'Nothing left for you in this fight.')); }
function placeJobs(){ const m=$('meters'); if(jobsEl&&m) jobsEl.style.top=(m.offsetTop+m.offsetHeight+10)+'px'; }
if(jobsEl){ jobsEl.addEventListener('click',e=>{ const jb=e.target.closest('.jb'); if(jb){ if(+jb.dataset.i>=0) goStep(+jb.dataset.i); return; }
    if(e.target.closest('.jh')){ jobsOpen=!jobsOpen; try{ localStorage.setItem('guide-jobs-open',jobsOpen?'1':'0'); }catch(x){} drawJobs(); } });
  jobsEl.addEventListener('change',e=>{ if(e.target.id!=='jsel') return; const v=e.target.value; if(!v){ if(EN.me) setMe(EN.me); } else if(v!==EN.me) setMe(v); });
  window.addEventListener('resize',placeJobs); }
$('ros').addEventListener('click',e=>{ const b=e.target.closest('.rb'); if(b) setMe(b.dataset.id); });

G.choreo(); initEngine(G);
try{ const p=G.roster.find(q=>q.name===localStorage.getItem(ME_KEY)); if(p) setMe(p.id); }catch(e){}
drawJobs();

/* ----- clock ----- */
let dead=false, off=0, blobUrl=null, pendingBlob=null;
const NSRC=au.getAttribute('src')||'narration.mp3';
const audioOk=()=>!dead&&au.readyState>=2&&!au.error;
/* Load the narration into memory so seeking never depends on the host answering range requests; if a blob source is not allowed, keep the file. */
const useBlob=()=>{ if(!pendingBlob||playing) return; blobUrl=pendingBlob; pendingBlob=null; au.src=blobUrl; au.load(); };
try{ if(G.audio!==false) fetch(au.getAttribute('src')||'narration.mp3').then(r=>r.ok?r.blob():null).then(b=>{ if(b){ pendingBlob=URL.createObjectURL(b); useBlob(); } }).catch(()=>{}); }catch(e){}
au.addEventListener('error',()=>{ if(blobUrl&&au.src===blobUrl){ blobUrl=null; au.src=NSRC; au.load(); } });
function play(){ if(ended){ seek(0); } started=true; ended=false; playing=true; last=performance.now(); $('gate').hidden=true; $('endg').hidden=true; $('sumg').hidden=true;
  if(audioOk()||au.readyState>0){ try{ au.currentTime=T; au.playbackRate=rate; const p=au.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} } else { try{ au.load(); au.play().catch(()=>{}); }catch(e){} }
  ui(); }
function pause(){ playing=false; try{ au.pause(); }catch(e){} useBlob(); ui(); }
function seek(t){ T=clamp(t,0,DUR); ended=false; $('endg').hidden=true; try{ if(au.readyState>0) au.currentTime=T; }catch(e){} hashFor(stepAt(T)); }
function tick(now){ requestAnimationFrame(tick);
  if(playing){ const dt=Math.min(.1,(now-last)/1000); last=now;
    if(audioOk()&&!au.paused&&Math.abs(au.currentTime-T)<1.5){ T=au.currentTime; off=0; } else { T+=dt*rate; if(audioOk()&&!au.paused&&!au.seeking) { try{ au.currentTime=T; }catch(e){} if(++off>90){ dead=true; try{ au.pause(); }catch(e){} } } }
    if(T>=DUR){ T=DUR; playing=false; ended=true; try{ au.pause(); }catch(e){} $('endg').hidden=false; ui(); } }
  if(!EN.w) return;
  renderAt(T); bars(); }
function bars(){ const si=stepAt(T); jobsNow(si);
  rows.forEach((r,i)=>{ const on=i===si; if(r._on!==on){ r._on=on; r.classList.toggle('on',on); r.firstChild[on?'setAttribute':'removeAttribute']('aria-current','step'); if(on&&started) r.scrollIntoView({block:'nearest'}); if(on&&started) hashFor(i); }
    r.classList.toggle('done',i<si); if(on) r.children[1].firstChild.style.width=clamp((T-TIM[i].t0)/(TIM[i].t1-TIM[i].t0))*100+'%'; });
  segs.forEach((s,i)=>{ s.firstChild.style.width=clamp((T-TIM[i].t0)/(TIM[i].t1-TIM[i].t0))*100+'%'; });
  const w=$('scrub').clientWidth, gaps=(TIM.length-1)*2, x=xOf(T,w,gaps); $('knob').style.left=x+'px';
  $('tm').innerHTML=`<b>${fmt(T)}</b> / ${fmt(DUR)}`; $('scrub').setAttribute('aria-valuenow',Math.round(T)); $('scrub').setAttribute('aria-valuetext',`${fmt(T)}, step ${si+1}: ${G.steps[si].t}`); }
// the scrub bar has a 2px gap between steps, so time and pixels are converted step by step
const xOf=(t,w,gaps)=>{ const i=stepAt(t); return (TIM[i].t0/DUR)*(w-gaps)+i*2+((t-TIM[i].t0)/DUR)*(w-gaps); };
const tOf=(x,w,gaps)=>{ for(let i=TIM.length-1;i>=0;i--){ const x0=(TIM[i].t0/DUR)*(w-gaps)+i*2; if(x>=x0||i===0) return clamp(TIM[i].t0+(x-x0)/(w-gaps)*DUR,TIM[i].t0,TIM[i].t1-.01); } return 0; };
function ui(){ $('ppi').setAttribute('d',playing?'M6 4.5h3v11H6zM11 4.5h3v11h-3z':'M7 4.5v11l9-5.500z'); $('pp').setAttribute('aria-label',playing?'Pause':'Play'); }
function hashFor(i){ const h='#step-'+G.steps[i].id; if(location.hash!==h){ try{ history.replaceState(null,'',h); }catch(e){} } }
const goStep=i=>{ i=clamp(i,0,TIM.length-1); seek(TIM[i].t0+.01); if(!started||!playing) play(); };

/* ----- controls ----- */
$('go').onclick=play; $('again').onclick=()=>{ seek(0); play(); }; $('swatch').onclick=play;
$('pp').onclick=()=>playing?pause():play();
$('prev').onclick=()=>{ const i=stepAt(T); goStep(T-TIM[i].t0>2.5?i:i-1); }; $('next').onclick=()=>goStep(stepAt(T)+1);
$('chaps').addEventListener('click',e=>{ const b=e.target.closest('.cb'); if(b) goStep(+b.dataset.i); });
const sum=()=>{ pause(); $('gate').hidden=true; $('endg').hidden=true; $('sumg').hidden=false; }; $('gsum').onclick=sum; $('esum').onclick=sum;
$('cc').onclick=e=>{ const on=e.currentTarget.getAttribute('aria-pressed')!=='true'; e.currentTarget.setAttribute('aria-pressed',on); $('cap').classList.toggle('off',!on); };
const RATES=[1,1.25,1.5,.75]; $('spd').onclick=()=>{ rate=RATES[(RATES.indexOf(rate)+1)%RATES.length]; au.playbackRate=rate; $('spdt').textContent=rate+'×'; $('spd').setAttribute('aria-label','Speed '+rate+'×'); $('spd').setAttribute('aria-pressed',rate!==1); };
$('qual').onclick=()=>{ EN.lite=!EN.lite; $('qualt').textContent=EN.lite?'Lite':'HD'; $('qual').setAttribute('aria-pressed',EN.lite); $('qual').setAttribute('aria-label','Lite mode '+(EN.lite?'on':'off')); EN.fit(); };
$('mute').onclick=()=>{ au.muted=!au.muted; $('mute').setAttribute('aria-pressed',au.muted); $('mw1').style.display=$('mw2').style.display=au.muted?'none':''; };
$('vol').oninput=e=>{ au.volume=+e.target.value; if(au.muted&&au.volume>0) $('mute').onclick(); };
// scrub
const sc=$('scrub'); let dragging=false;
const at=e=>{ const r=sc.getBoundingClientRect(); return tOf(clamp(e.clientX-r.left,0,r.width),r.width,(TIM.length-1)*2); };
sc.addEventListener('pointerdown',e=>{ dragging=true; sc.setPointerCapture(e.pointerId); seek(at(e)); if(!started){ started=true; $('gate').hidden=true; } });
sc.addEventListener('pointermove',e=>{ const t=at(e), r=sc.getBoundingClientRect(); $('tip').textContent=fmt(t)+'  '+G.steps[stepAt(t)].t; $('tip').style.left=clamp(e.clientX-r.left,60,r.width-60)+'px'; if(dragging) seek(t); });
sc.addEventListener('pointerup',()=>{ dragging=false; }); sc.addEventListener('pointercancel',()=>{ dragging=false; });
sc.addEventListener('keydown',e=>{ if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ seek(T+(e.key==='ArrowRight'?5:-5)); e.preventDefault(); e.stopPropagation(); } });
document.addEventListener('keydown',e=>{ if(e.target.closest('input,textarea,select,[contenteditable],summary,.txb')) return; if(e.metaKey||e.ctrlKey||e.altKey) return;
  if(e.key===' '&&!e.target.closest('button,a')){ e.preventDefault(); playing?pause():play(); }
  else if(e.key==='ArrowRight'){ e.preventDefault(); $('next').onclick(); } else if(e.key==='ArrowLeft'){ e.preventDefault(); $('prev').onclick(); } });
// drag the room to look around; wheel or pinch is left to the page
let dr=null; stage.addEventListener('pointerdown',e=>{ if(e.target.closest('button,.gate,.jobs')) return; dr={x:e.clientX,y:e.clientY,yaw:EN.user.yaw,pitch:EN.user.pitch,moved:false}; });
window.addEventListener('pointermove',e=>{ if(!dr) return; const dx=e.clientX-dr.x, dy=e.clientY-dr.y; if(!dr.moved&&Math.hypot(dx,dy)<6) return; if(!dr.moved&&Math.abs(dy)>Math.abs(dx)*1.5&&e.pointerType==='touch'){ dr=null; return; }
  dr.moved=true; stage.classList.add('drag'); EN.user.yaw=dr.yaw-dx*.28; EN.user.pitch=clamp(dr.pitch+dy*.18,-30,30); $('camreset').hidden=false; });
window.addEventListener('pointerup',()=>{ dr=null; stage.classList.remove('drag'); });
$('camreset').onclick=()=>{ EN.user.yaw=0; EN.user.pitch=0; $('camreset').hidden=true; };
au.addEventListener('error',()=>{ /* no audio: the clock runs on its own and the captions carry the script */ });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&playing) pause(); });

/* ----- start ----- */
const fromHash=()=>{ const m=/^#step-(.+)$/.exec(location.hash||''); if(!m) return; const i=G.steps.findIndex(s=>s.id===m[1]); if(i>0&&Math.abs(TIM[i].t0-T)>.5&&stepAt(T)!==i){ T=TIM[i].t0+.01; try{ if(au.readyState>0) au.currentTime=T; }catch(e){} } };
fromHash(); window.addEventListener('hashchange',fromHash);
if(G.audio===false) document.querySelector('.vol').hidden=true;
ui(); requestAnimationFrame(()=>{ stage.classList.add('ready'); requestAnimationFrame(tick); });
window.__guide={seek,play,pause,get t(){return T;}};
})();
