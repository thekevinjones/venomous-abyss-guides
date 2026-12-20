/* =====================================================================
   Walkthrough engine. Everything on screen is a pure function of the
   narration time t, so scrubbing, step jumps and speed changes all work
   the same way: nothing is simulated, every frame is evaluated from the
   tracks and events the guide file declares.

   The guide file (guide.js) calls the small vocabulary below:
     track / mv / show / face     where an actor or token is, and when
     names                        whose name is spelled out, and when
     cam / shake                  the camera
     lab / flt / hit / badge      lettering and flashes on the scene
     draw(fn)                     ground diagrams, redrawn every frame
     ring / patch / arrow / beam / wave   what a draw fn may call
     channel / rw / card / titleCard / recapSlate   the interface layer
   Positions are yards on the floor, [east, south], the well at [0, 0].
   ===================================================================== */
'use strict';

/* ---------- small maths ---------- */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const eio=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;      // ease in and out
const eout=u=>1-Math.pow(1-u,3);                      // ease out
const sm=u=>{u=clamp(u);return u*u*(3-2*u);};
const pol=(deg,r)=>[r*Math.cos(deg*Math.PI/180), r*Math.sin(deg*Math.PI/180)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const toward=(a,b,d)=>{const L=dist(a,b)||1;return [a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L];};
// 0 outside [t0,t1], fading in over fi and out over fo
const env=(t,t0,t1,fi=.3,fo=.3)=>t<t0||t>t1?0:Math.min(clamp((t-t0)/fi),clamp((t1-t)/fo));

/* ---------- narration timings ---------- */
const TIMX={}; TIM.forEach((s,i)=>{ s.i=i; s.t1=i<TIM.length-1?TIM[i+1].t0:DUR; TIMX[s.id]=s; });
const S=id=>TIMX[id].t0;                      // when a step starts
const E=id=>TIMX[id].t1;                      // when it ends
const P=(id,i)=>TIMX[id].se[i][0];            // when sentence i of a step starts
const PE=(id,i)=>TIMX[id].se[i][1];           // and ends
// about when a word is spoken: its place in its sentence, by letters
const WD=(id,word,nth=0)=>{ let n=0; for(const [a,b,s] of TIMX[id].se){ const k=s.toLowerCase().indexOf(word.toLowerCase());
    if(k>=0){ if(n++===nth) return a+(b-a)*k/s.length; } } throw new Error('word not in step: '+id+' / '+word); };
const stepAt=t=>{ let k=0; for(let i=0;i<TIM.length;i++) if(t>=TIM[i].t0-1e-6) k=i; return k; };
// captions: each sentence cut into pieces short enough for two lines
const CAPS=[]; TIM.forEach(st=>st.se.forEach(([a,b,s])=>{
  const words=s.split(' '), parts=[]; let cur='';
  words.forEach(w=>{ const nx=cur?cur+' '+w:w; if(nx.length>72&&cur){ parts.push(cur); cur=w; } else { cur=nx; if(/[,:.]$/.test(w)&&cur.length>44){ parts.push(cur); cur=''; } } });
  if(cur) parts.push(cur);
  for(let i=parts.length-1;i>0;i--) if(parts[i].length<14){ parts[i-1]+=' '+parts[i]; parts.splice(i,1); }
  let pos=0; parts.forEach(p=>{ const u0=pos/s.length; pos+=p.length+1; const u1=Math.min(1,pos/s.length); CAPS.push([a+(b-a)*u0, a+(b-a)*u1+(u1>=1?.25:0), p]); }); }));
const capAt=t=>{ for(const c of CAPS) if(t>=c[0]-.05&&t<c[1]) return c[2]; return ''; };

/* ---------- icons: drawn here, one square glyph per ability ---------- */
const ICONS={
  boss:['#173b33','#7fe0b4','<path d="M10 23c0-7 4-13 6-13s6 6 6 13" fill="none" stroke="C" stroke-width="2.4"/><path d="M12 12l-3-6 5 3M20 12l3-6-5 3" fill="C"/><circle cx="13.6" cy="15" r="1.3" fill="#fff"/><circle cx="18.4" cy="15" r="1.3" fill="#fff"/><path d="M13 20l1.2 4M19 20l-1.2 4" stroke="#f1ead2" stroke-width="1.8"/><path d="M5 26c4-3 7 2 11-1s7 2 11-1" fill="none" stroke="C" stroke-width="2"/>'],
  pos:['#1c2b3d','#66b3ff','<path d="M16 5l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V8z" fill="none" stroke="C" stroke-width="2.4"/><path d="M16 10v12M11 15h10" stroke="C" stroke-width="2"/>'],
  strikes:['#3a1818','#ff8a7a','<path d="M9 6l5 20M15 5l4 21M21 6l3 19" stroke="C" stroke-width="2.6" stroke-linecap="round"/>'],
  barrage:['#1d2440','#9db8ff','<circle cx="7" cy="16" r="3" fill="C"/><circle cx="14" cy="16" r="2.6" fill="C" opacity=".8"/><circle cx="20" cy="16" r="2.2" fill="C" opacity=".6"/><circle cx="25.5" cy="16" r="1.8" fill="C" opacity=".45"/><path d="M4 9h24M4 23h24" stroke="C" stroke-width="1.2" stroke-dasharray="2 3" opacity=".7"/>'],
  amani:['#2d2a20','#e9e2cf','<path d="M9 14c0-5 3-8 7-8s7 3 7 8c0 3-1 5-3 6v4h-8v-4c-2-1-3-3-3-6z" fill="C"/><circle cx="13" cy="14" r="2.2" fill="#2d2a20"/><circle cx="19" cy="14" r="2.2" fill="#2d2a20"/><path d="M14.5 24v-3M17.5 24v-3" stroke="#2d2a20" stroke-width="1.4"/>'],
  rend:['#2a1c3d','#c58cff','<path d="M16 6a10 10 0 1 0 10 10" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/><path d="M16 11a5 5 0 1 0 5 5" fill="none" stroke="C" stroke-width="2.2" stroke-linecap="round"/><path d="M22 5l5 1-3 4z" fill="C"/>'],
  ignition:['#3b2413','#ffb366','<path d="M16 4c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-4 3-7 1 2 2 3 3 3 1-3 0-6 1-9z" fill="C"/><ellipse cx="16" cy="26" rx="10" ry="2.4" fill="none" stroke="C" stroke-width="1.6"/>'],
  depths:['#10303a','#6fd6e8','<path d="M4 10c4-3 6 3 10 0s6 3 10 0 4 1 4 1" fill="none" stroke="C" stroke-width="2"/><path d="M12 27v-8l-2-4M16 27V15M20 27v-8l2-4M16 15l-1-3M16 15l1-3" stroke="C" stroke-width="2" stroke-linecap="round" fill="none"/>'],
  inter:['#3a3113','#ffd75e','<circle cx="16" cy="16" r="4" fill="C"/><circle cx="6" cy="9" r="2.6" fill="none" stroke="C" stroke-width="2"/><circle cx="26" cy="9" r="2.6" fill="none" stroke="C" stroke-width="2"/><path d="M8 11l5 3M24 11l-5 3" stroke="C" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M9 27c2-4 4-2 7-5 3 3 5 1 7 5" fill="none" stroke="C" stroke-width="2"/>'],
  p2:['#3a1313','#ff6b5e','<path d="M16 16m-2 0a2 2 0 1 0 4 0a4 4 0 1 0-8 0a6 6 0 1 0 12 0a8 8 0 1 0-16 0a10 10 0 1 0 20 0" fill="none" stroke="C" stroke-width="2" stroke-linecap="round"/>'],
  recap:['#173b33','#7fe0b4','<path d="M8 10l2 2 4-4M8 17l2 2 4-4M8 24l2 2 4-4" fill="none" stroke="C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 11h8M17 18h8M17 25h8" stroke="C" stroke-width="2.2" stroke-linecap="round"/>'],
  pyre:['#3b2413','#ff9a4d','<circle cx="16" cy="16" r="10" fill="none" stroke="C" stroke-width="2.2"/><path d="M16 9c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 1 2 1 2 1-2 0-4 1-6z" fill="C"/>'],
  curse:['#10303a','#6fd6e8','<path d="M8 8c10 0 16 4 16 8s-6 8-16 8" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round"/><path d="M8 13c6 0 9 1 9 3s-3 3-9 3" fill="none" stroke="C" stroke-width="2" stroke-linecap="round"/>'],
  invoke:['#3a1313','#ff6b5e','<path d="M16 5v9M16 18v0" stroke="C" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="22" r="1.8" fill="C"/><path d="M6 27l10-22 10 22z" fill="none" stroke="C" stroke-width="2" stroke-linejoin="round"/>']
};
const ICON=n=>{ const [bg,c,body]=ICONS[n]||ICONS.boss; return `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" fill="${bg}"/>${body.replace(/"C"/g,'"'+c+'"')}</svg>`; };
// the glyph colour that reads on a class colour: dark on light, white on dark
const INK=c=>{ const n=parseInt(c.slice(1),16), l=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255; return l>.5?'#10151a':'#fff'; };
const TOKSVG={
  tank:'<svg viewBox="0 0 16 16"><path d="M8 2l5 1.6v3.6c0 3.2-2.2 5.4-5 6.8-2.8-1.4-5-3.6-5-6.8V3.6z" fill="currentColor"/></svg>',
  healer:'<svg viewBox="0 0 16 16"><path d="M6.4 2.5h3.2v3.9h3.9v3.2H9.600v3.9H6.4V9.6H2.5V6.4h3.900z" fill="currentColor"/></svg>',
  melee:'<svg viewBox="0 0 16 16"><path d="M12.8 2.2l1 1-6.300 6.9 1.300 1.300-1 1-1.600-1.600-2.300 2.300-1-1 2.300-2.300L3.600 8.200l1-1 1.300 1.300z" fill="currentColor"/></svg>',
  ranged:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.4" fill="currentColor"/></svg>'
};

/* ---------- what the guide declares ---------- */
const TR={}, VIS={}, FACE={}, ACT={}, TOK={};
const CAMK=[], LABS=[], FLTS=[], HITS=[], DRAWS=[], SHAKES=[], CHANS=[], RWS=[], CARDON=[], BADGES=[], PROJ=[], NAMEON=[];
let TITLE=null, SLATE=null, METERS=[], FRAME=null;

function track(id,p){ TR[id]={p0:p.slice(),segs:[]}; }
// walk id from wherever it is at t0 to `to` by t1, through any turning points in `via`
function mv(id,t0,t1,to,via=[],o={}){ const from=posOf(id,t0), pts=[from].concat(via,[to]), L=[0];
  for(let i=1;i<pts.length;i++) L.push(L[i-1]+dist(pts[i-1],pts[i]));
  TR[id].segs.push({t0,t1:Math.max(t1,t0+.01),pts,L,lin:!!o.lin}); TR[id].segs.sort((a,b)=>a.t0-b.t0); }
function posOf(id,t){ if(Array.isArray(id)) return id; const tr=TR[id]; if(!tr) throw new Error('no track: '+id); let s=null;
  for(const g of tr.segs){ if(g.t0<=t) s=g; else break; }
  if(!s) return tr.p0;
  const u0=clamp((t-s.t0)/(s.t1-s.t0)), u=(s.lin?u0:eio(u0))*s.L[s.L.length-1];
  for(let i=1;i<s.pts.length;i++) if(u<=s.L[i]||i===s.pts.length-1){ const k=s.L[i]-s.L[i-1]; const v=k?clamp((u-s.L[i-1])/k):1; return [lerp(s.pts[i-1][0],s.pts[i][0],v),lerp(s.pts[i-1][1],s.pts[i][1],v)]; }
  return s.pts[s.pts.length-1]; }
function show(id,t,a){ (VIS[id]=VIS[id]||[]).push([t,a]); VIS[id].sort((x,y)=>x[0]-y[0]); }
function alphaOf(id,t){ const v=VIS[id]; if(!v) return 1; let k=-1; for(let i=0;i<v.length;i++) if(v[i][0]<=t) k=i; if(k<0) return v[0][0]<=0?v[0][1]:1;
  const prev=k>0?v[k-1][1]:(v[0][0]<=0?v[0][1]:1); return lerp(prev,v[k][1],sm((t-v[k][0])/.35)); }
function face(id,t,target){ (FACE[id]=FACE[id]||[]).push([t,target]); FACE[id].sort((x,y)=>x[0]-y[0]); }
const angTo=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function yawOf(id,t){ const f=FACE[id], here=posOf(id,t);
  const head=tt=>{ const a=posOf(id,tt-.12), b=posOf(id,tt+.12); return dist(a,b)>.05?angTo(a,b):null; };
  if(f){ let k=-1; for(let i=0;i<f.length;i++) if(f[i][0]<=t) k=i;
    if(k>=0){ const at=i=>{ const g=f[i][1]; return typeof g==='number'?g*Math.PI/180:angTo(here,posOf(g,t)); };
      const a1=at(k); if(k===0) return a1; const a0=at(k-1); let d=a1-a0; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; return a0+d*sm((t-f[k][0])/.45); } }
  const h=head(t); if(h!==null) return h;
  const tr=TR[id]; let s=null; for(const g of tr.segs){ if(g.t0<=t) s=g; else break; }
  if(s){ const n=s.pts.length; return angTo(s.pts[n-2],s.pts[n-1]); } return Math.PI/2; }
// camera: by t+dur, look at [cx,cz] from `dist` yards away, turned `yaw` degrees and tilted `pitch` degrees down
function cam(t,dur,yaw,dist_,pitch,cx,cz){ CAMK.push({t,dur:Math.max(dur,.01),v:[yaw,dist_,pitch,cx,cz]}); CAMK.sort((a,b)=>a.t-b.t); }
function camAt(t){ let k=0; for(let i=0;i<CAMK.length;i++) if(CAMK[i].t<=t) k=i; const c=CAMK[k]; if(k===0) return c.v;
  const p=CAMK[k-1].v, u=eio(clamp((t-c.t)/c.dur)); return c.v.map((x,i)=>lerp(p[i],x,u)); }
function shake(t,amp,dur){ SHAKES.push([t,amp,dur]); }
function lab(t0,t1,text,anchor,dx=0,dy=0,col='#fff'){ LABS.push({t0,t1,text,anchor,dx,dy,col}); }
function flt(t,id,text,kind='r'){ FLTS.push({t,id,text,kind}); }
function hit(t,id,col,str=1){ HITS.push({t,id,col,str}); }
function badge(id,t0,t1,fn){ BADGES.push({id,t0,t1,fn}); }
function draw(fn){ DRAWS.push(fn); }
// names are shown on close shots anyway; this spells out these players' names from t0 to t1 however wide the shot
function names(ids,t0,t1){ NAMEON.push({ids,t0,t1}); }
function channel(t0,t1,name,icon,o={}){ CHANS.push(Object.assign({t0,t1,name,icon},o)); }
function rw(stepId,t){ RWS.push({id:stepId,t}); }
function card(id,t0,t1){ CARDON.push({id,t0,t1}); }
function proj(t0,t1,from,to,o={}){ PROJ.push(Object.assign({t0,t1,from,to},o)); }
function titleCard(o){ TITLE=o; }
function recapSlate(o){ SLATE=o; }
function metersOn(t0,t1){ METERS.push([t0,t1]); }

/* ---------- the scene ---------- */
const EN={};        // engine state
function initEngine(G){
  EN.G=G; const stage=document.getElementById('stage'), cv=document.getElementById('gl'), ov=document.getElementById('ov');
  const R=EN.R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
  R.setClearColor(0x0c0d0e,1);
  const scene=EN.scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x0c0d0e,150,330);
  const camera=EN.cam=new THREE.PerspectiveCamera(34,1,1,600);
  scene.add(new THREE.HemisphereLight(0xcfe6dd,0x1b1a16,.95));
  const sun=new THREE.DirectionalLight(0xfff1d6,.75); sun.position.set(-40,90,60); scene.add(sun);
  G.buildRoom(scene);
  // actors: 3D models that move on tracks
  G.actors.forEach(a=>{ const g=G.models[a.model](); g.traverse(o=>{ if(o.material){ o.material=o.material.clone(); o.material.transparent=true; o.userData.op=o.material.opacity; } });
    scene.add(g); ACT[a.id]={g,def:a}; });
  // tokens
  Object.entries(G.raid).forEach(([id,role],i)=>{ const d=document.createElement('div'); d.className='tok '+role+(i%2?' up':''); d.innerHTML=TOKSVG[role]+'<b hidden></b><em></em>'; d.lastChild.textContent=(G.names||{})[id]||''; const cc=(G.cols||{})[id]; if(cc){ d.style.setProperty('--c',cc); d.style.color=INK(cc); } ov.appendChild(d); TOK[id]={el:d,bd:d.children[1],nm:d.lastChild,role,up:i%2}; });
  LABS.forEach(l=>{ const d=document.createElement('div'); d.className='lab'; d.style.color=l.col; d.innerHTML='<span></span>'; d.firstChild.textContent=l.text; d.style.opacity=0; ov.appendChild(d); l.el=d; });
  EN.fpool=[]; for(let i=0;i<14;i++){ const d=document.createElement('div'); d.className='flt'; d.innerHTML='<span></span>'; d.style.opacity=0; ov.appendChild(d); EN.fpool.push(d); }
  // ground diagrams: a pool of flat quads, each drawn by one small shader
  const geo=new THREE.PlaneGeometry(1,1); geo.rotateX(-Math.PI/2);
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    extensions:{derivatives:true},
    uniforms:{uMode:{value:0},uC:{value:new THREE.Color()},uA:{value:1},uR:{value:.8},uW:{value:.05},uDash:{value:0},uPh:{value:0},uFill:{value:0},uGlow:{value:0},
      uL:{value:1},uWy:{value:1},uHead:{value:0},uProg:{value:1}},
    vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`precision highp float; varying vec2 vUv; uniform float uMode,uA,uR,uW,uDash,uPh,uFill,uGlow,uL,uWy,uHead,uProg; uniform vec3 uC;
      void main(){ float a=0.;
        if(uMode<.5){ vec2 p=(vUv-.5)*2.; float d=length(p); float e=fwidth(d)*1.3+1e-4;
          float band=1.-smoothstep(uW*.5,uW*.5+e,abs(d-uR));
          if(uDash>.5){ float s=fract(atan(p.y,p.x)/6.2831853*uDash+uPh); band*=smoothstep(0.,.04,s)*(1.-smoothstep(.5,.54,s)); }
          float fill=uFill*(1.-smoothstep(uR-e,uR,d));
          float glow=uGlow*exp(-pow(abs(d-uR)/(uW*2.5+1e-4),2.))*.45;
          a=max(band,fill)+glow;
        } else { float x=vUv.x*uL, y=abs(vUv.y-.5)*uWy, tip=uL*uProg; float e=fwidth(y)*1.3+1e-4, ex=fwidth(x)*1.3+1e-4;
          float sh=(1.-smoothstep(uW*.5,uW*.5+e,y))*(1.-smoothstep(tip-uHead-ex,tip-uHead,x));
          if(uDash>.001){ float s=fract(x/(uDash*2.)-uPh); sh*=step(s,.55); }
          float hd=0.; if(uHead>.001){ float hw=uHead*.62*clamp((tip-x)/uHead,0.,1.); hd=(1.-smoothstep(hw,hw+e,y))*step(tip-uHead,x)*(1.-smoothstep(tip-ex,tip,x)); }
          a=max(sh,hd)*step(0.,tip-.001);
        }
        gl_FragColor=vec4(uC,a*uA); if(gl_FragColor.a<.004) discard; }`});
  EN.dpool=[]; for(let i=0;i<150;i++){ const m=new THREE.Mesh(geo,mat.clone()); m.visible=false; m.renderOrder=5+i; scene.add(m); EN.dpool.push(m); }
  // projectiles: small glowing spheres
  EN.ppool=[]; const sg=new THREE.SphereGeometry(1,12,10); for(let i=0;i<10;i++){ const m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({transparent:true})); m.visible=false; scene.add(m); EN.ppool.push(m); }
  // cards
  const cw=document.getElementById('cards'); Object.entries(G.cards||{}).forEach(([id,c])=>{ const d=document.createElement('div'); d.className='card'+(c.cls?' '+c.cls:''); d.hidden=true;
    if(c.type==='meter'){ d.innerHTML=`<h3><span>${c.title}</span><b class="num"></b></h3><div class="pb"><i style="background:${c.color||'var(--acc)'}"></i>${(c.marks||[]).map(m=>`<u style="left:${m[0]/c.max*100}%"></u>`).join('')}</div><div class="mk">${(c.marks||[]).map(m=>`<span style="left:${m[0]/c.max*100}%">${m[1]}</span>`).join('')}</div>`; }
    else { d.innerHTML=`<h3><span>${c.title}</span></h3><ul>${c.rows.map(r=>`<li><span>${r[0]}</span><b>${r[1]}</b></li>`).join('')}</ul>`; }
    cw.appendChild(d); c.el=d; });
  if(TITLE){ document.getElementById('ti0').textContent=TITLE.kicker; document.getElementById('ti1').textContent=TITLE.name; document.getElementById('tchips').innerHTML=TITLE.chips.map(c=>`<span>${c[0]}</span>`).join(''); }
  if(SLATE){ document.getElementById('slt').textContent=SLATE.title; document.getElementById('sli').innerHTML=SLATE.items.map(i=>`<li><span class="ic">${ICON(i[0])}</span><span>${i[1]}</span></li>`).join(''); }
  EN.user={yaw:0,pitch:0,zoom:1}; EN.lite=false; EN.di=0; EN.v3=new THREE.Vector3();
  const fit=()=>{ const w=stage.clientWidth,h=stage.clientHeight; if(!w||!h) return; EN.w=w; EN.h=h; R.setPixelRatio(EN.lite?1:Math.min(2,window.devicePixelRatio||1)); R.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); };
  EN.fit=fit; new ResizeObserver(fit).observe(stage); fit();
}

/* ---------- diagram calls (valid only inside a draw fn) ---------- */
const _col=new THREE.Color();
function _quad(){ const m=EN.dpool[EN.di]; if(!m) return null; m.visible=true; m.position.y=.07+EN.di*.004; EN.di++; return m; }
function ring(p,r,col,a=1,o={}){ if(a<=.003||r<=0) return; const m=_quad(); if(!m) return; const w=o.w||.3, pad=o.glow?w*6:w, Rr=r+pad, u=m.material.uniforms;
  m.position.x=p[0]; m.position.z=p[1]; m.rotation.y=0; m.scale.set(2*Rr,1,2*Rr);
  u.uMode.value=0; u.uC.value.set(col); u.uA.value=a; u.uR.value=r/Rr; u.uW.value=w/Rr; u.uFill.value=o.fill||0; u.uGlow.value=o.glow||0;
  u.uDash.value=o.dash?Math.max(4,Math.round(2*Math.PI*r/(o.dash*2))):0; u.uPh.value=(o.sp||0)*EN.t*.25; }
function patch(p,r,col,a=1,fill=.5){ ring(p,r,col,a,{w:.16,fill}); }
function wave(p,r,w,col,a=1,glow=0){ ring(p,r,col,a,{w,glow}); }
function arrow(a,b,col,al=1,o={}){ if(al<=.003) return; const L=dist(a,b); if(L<.2) return; const m=_quad(); if(!m) return; const u=m.material.uniforms;
  const w=o.w||.4, head=o.head===undefined?1.6:o.head, Wy=Math.max(w,head*1.3)*1.15;
  m.position.x=(a[0]+b[0])/2; m.position.z=(a[1]+b[1])/2; m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]); m.scale.set(L,1,Wy);
  u.uMode.value=1; u.uC.value.set(col); u.uA.value=al; u.uL.value=L; u.uWy.value=Wy; u.uW.value=w; u.uHead.value=Math.min(head,L*.8); u.uProg.value=o.prog===undefined?1:clamp(o.prog,.02,1);
  u.uDash.value=o.dash||0; u.uPh.value=EN.t*(o.sp===undefined?.6:o.sp); }
function beam(a,b,w,col,al=1,o={}){ arrow(a,b,col,al,Object.assign({w,head:0},o)); }

/* ---------- one frame ---------- */
function project(x,y,z){ const v=EN.v3.set(x,y,z); const d=v.distanceTo(EN.cam.position); v.project(EN.cam); return [(v.x*.5+.5)*EN.w,(-v.y*.5+.5)*EN.h,v.z<1,d]; }
function renderAt(t){
  const G=EN.G; EN.t=t;
  // camera
  let [yaw,dst,pitch,cx,cz]=camAt(t); yaw+=EN.user.yaw; pitch=clamp(pitch+EN.user.pitch,12,86); dst*=EN.user.zoom;
  const narrow=EN.w/EN.h<1.05?1+clamp(1.05-EN.w/EN.h)*.9:1; dst*=narrow;           // tall screens step back so the same floor fits
  let sx=0,sz=0; SHAKES.forEach(([st,amp,d])=>{ const u=t-st; if(u>=0&&u<d){ const k=(1-u/d)*amp; sx+=Math.sin(u*47)*k; sz+=Math.cos(u*39)*k; } });
  const yr=yaw*Math.PI/180, pr=pitch*Math.PI/180;
  EN.cam.position.set(cx+sx+dst*Math.cos(pr)*Math.sin(yr), dst*Math.sin(pr), cz+sz+dst*Math.cos(pr)*Math.cos(yr));
  EN.cam.lookAt(cx+sx,0,cz+sz); EN.cam.updateMatrixWorld();
  const pxPerYd=d=>EN.h/2/Math.tan(EN.cam.fov*Math.PI/360)/d;
  // actors
  for(const id in ACT){ const a=ACT[id], al=alphaOf(id,t), p=posOf(id,t); a.g.visible=al>.01; if(!a.g.visible) continue;
    a.g.position.set(p[0],0,p[1]); a.g.rotation.y=-yawOf(id,t)+Math.PI/2;
    a.g.traverse(o=>{ if(o.userData.op!==undefined){ o.material.opacity=o.userData.op*al; o.material.depthWrite=o.userData.op*al>.9; } });
    if(a.g.userData.anim) a.g.userData.anim(t,a.g); }
  if(G.frame) G.frame(t);
  // tokens
  const nb=[];
  for(const id in TOK){ const k=TOK[id], al=alphaOf(id,t), p=posOf(id,t), s=project(p[0],.2,p[1]);
    if(al<.01||!s[2]){ k.el.style.opacity=0; continue; }
    const sc=clamp(pxPerYd(s[3])*2.3/22,.62,1.7); let glow='';
    for(const h of HITS){ if(h.id!==id) continue; const u=t-h.t; if(u>=0&&u<.55){ const q=(1-u/.55)*h.str; glow=`0 0 0 ${(2+4*q).toFixed(1)}px ${h.col},0 0 ${(10*q).toFixed(0)}px ${h.col}`; } }
    k.el.style.opacity=al; k.el.style.transform=`translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) scale(${sc.toFixed(3)})`; k.el.style.boxShadow=glow||'';
    const me=EN.me===id, called=me||NAMEON.some(n=>t>=n.t0&&t<n.t1&&n.ids.includes(id));
    const no=called?1:clamp((pxPerYd(s[3])-9)/2.5), f=clamp(sc,.9,1.15); k.nm.style.opacity=no;
    if(no>.05) nb.push({k,sc,f,pri:me?2:called?1:0,x:s[0],y:s[1]+(k.up?-1:1)*(11*sc+9),w:k.nm.textContent.length*6.6*f+6});
    k.el.style.zIndex=Math.round(s[1])+(me?2000:called?1000:0); k.bd.hidden=true; }
  // names: nudge any that would sit on top of another further from its token
  nb.sort((a,b)=>b.pri-a.pri||a.y-b.y); const put=[];
  nb.forEach(n=>{ let dy=0; for(let i=0;i<5;i++){ if(!put.some(q=>Math.abs(q.x-n.x)<(q.w+n.w)/2&&Math.abs(q.y-(n.y+dy))<12*n.f)) break; dy+=(n.k.up?-12:12)*n.f; }
    put.push({x:n.x,y:n.y+dy,w:n.w}); n.k.nm.style.transform=`translate(-50%,${(dy/n.sc).toFixed(1)}px) scale(${(n.f/n.sc).toFixed(3)})`; });
  BADGES.forEach(b=>{ if(t>=b.t0&&t<b.t1&&TOK[b.id]){ const v=b.fn(t); if(v){ TOK[b.id].bd.hidden=false; TOK[b.id].bd.textContent=v; } } });
  // ground diagrams
  EN.di=0; DRAWS.forEach(f=>f(t)); for(let i=EN.di;i<EN.dpool.length;i++) EN.dpool[i].visible=false;
  // projectiles
  let pi=0; PROJ.forEach(q=>{ if(t<q.t0||t>q.t1) return; const m=EN.ppool[pi++]; if(!m) return; const u=(t-q.t0)/(q.t1-q.t0), a=posOf(q.from,q.t0), b=posOf(q.to,q.t1);
    m.visible=true; m.position.set(lerp(a[0],b[0],u),(q.y||2.2)+Math.sin(u*Math.PI)*(q.arc||0),lerp(a[1],b[1],u)); m.scale.setScalar(q.r||1); m.material.color.set(q.col||'#fff'); m.material.opacity=.9; });
  for(let i=pi;i<EN.ppool.length;i++) EN.ppool[i].visible=false;
  EN.R.render(EN.scene,EN.cam);
  // lettering
  LABS.forEach(l=>{ const a=env(t,l.t0,l.t1,.25,.25); if(a<=0){ if(l.on){ l.el.style.opacity=0; l.on=false; } return; } l.on=true;
    const anc=l.anchor, isAct=typeof anc==='string'&&ACT[anc], p=posOf(anc,t), y=isAct?(ACT[anc].def.h||5)+1.2:.2, s=project(p[0],y,p[1]);
    l.el.style.opacity=s[2]?a:0; l.el.style.transform=`translate(${clamp(s[0]+l.dx,70,EN.w-70).toFixed(1)}px,${clamp(s[1]+l.dy,60,EN.h-70).toFixed(1)}px)`; });
  let fi=0; FLTS.forEach(f=>{ const u=t-f.t; if(u<0||u>1.3) return; const d=EN.fpool[fi++]; if(!d) return; const isAct=typeof f.id==='string'&&ACT[f.id], p=posOf(f.id,t), s=project(p[0],isAct?(ACT[f.id].def.h||5):1.5,p[1]);
    d.className='flt '+f.kind; d.firstChild.textContent=f.text; d.style.opacity=s[2]?clamp(u/.12)*clamp((1.3-u)/.4):0; d.style.transform=`translate(${s[0].toFixed(1)}px,${(s[1]-14-u*30).toFixed(1)}px)`; });
  for(let i=fi;i<EN.fpool.length;i++) EN.fpool[i].style.opacity=0;
  hud(t);
}
const $=id=>document.getElementById(id);
function hud(t){
  const G=EN.G, si=stepAt(t), st=G.steps[si];
  if(EN.si!==si){ EN.si=si; $('sci').innerHTML=ICON(st.icon); $('scn').textContent=`Step ${si+1} of ${G.steps.length}`; $('sct').textContent=st.t; $('scs').textContent=st.sub; }
  const ta=TITLE?env(t,TITLE.t0,TITLE.t1,.5,.5):0; $('title').style.opacity=ta; $('stepchip').style.opacity=1-ta;
  if(TITLE) TITLE.chips.forEach((c,i)=>{ $('tchips').children[i].style.opacity=t>=c[1]?1:0; });
  // meters
  let mo=0; METERS.forEach(([a,b])=>{ mo=Math.max(mo,env(t,a,b,.4,.4)); }); $('meters').style.opacity=mo;
  if(mo>0){ const hp=G.health(t), en=G.energy(t); $('hpb').style.width=hp+'%'; $('hpv').textContent=Math.max(0,Math.round(hp))+'%'; $('enb').style.width=en+'%'; $('env').textContent=Math.round(en); $('enb').parentNode.classList.toggle('hot',en>=75); }
  // cast bar
  let ch=null; CHANS.forEach(c=>{ if(t>=c.t0-.15&&t<=c.t1+.5) ch=c; });
  if(ch){ const stop=ch.stop!==undefined&&t>=ch.stop, end=ch.stop!==undefined?ch.stop:ch.t1, u=clamp((Math.min(t,end)-ch.t0)/(ch.t1-ch.t0));
    $('chan').style.opacity=env(t,ch.t0-.15,end+.5,.15,.3); if(EN.ch!==ch){ EN.ch=ch; $('chani').innerHTML=ICON(ch.icon); }
    $('chanl').textContent=stop?(ch.stopText||'Interrupted'):ch.name; $('chant').textContent=(stop||!ch.secs)?'':(Math.max(0,ch.secs*(1-u))).toFixed(1)+' s';
    $('chanb').style.width=(u*100)+'%'; $('chanb').style.background=stop?'#8f9491':(ch.col||'var(--acc)'); }
  else $('chan').style.opacity=0;
  // raid warning: the step's name, once, as it starts
  let ra=0; RWS.forEach(r=>{ const u=t-r.t; if(u>=0&&u<1.9){ const s=G.steps[TIMX[r.id].i]; ra=clamp(u/.12)*clamp((1.9-u)/.5); const e=$('rw'); if(EN.rw!==r){ EN.rw=r; e.textContent=s.t; e.style.color=s.c||'#fff'; } e.style.transform=`scale(${(1.08-.08*eout(clamp(u/.25))).toFixed(3)})`; } });
  $('rw').style.opacity=ra;
  // cards
  for(const id in G.cards){ const c=G.cards[id]; let a=0; CARDON.forEach(k=>{ if(k.id===id) a=Math.max(a,env(t,k.t0,k.t1,.3,.3)); });
    c.el.hidden=a<=0; if(a<=0) continue; c.el.style.opacity=a;
    if(c.type==='meter'){ const v=c.value(t); c.el.querySelector('i').style.width=clamp(v/c.max)*100+'%'; c.el.querySelector('b').textContent=c.label(t,v); if(c.hot) c.el.querySelector('i').style.background=v>=c.hot?'var(--danger)':(c.color||'var(--acc)'); }
    else c.rows.forEach((r,i)=>{ c.el.querySelectorAll('li')[i].style.opacity=t>=r[2]?1:.18; }); }
  // recap slate
  if(SLATE){ const a=env(t,SLATE.t0,DUR+5,.5,.1); $('slate').style.opacity=a; if(a>0) SLATE.items.forEach((it,i)=>$('sli').children[i].classList.toggle('on',t>=it[2])); }
  // captions
  const c=capAt(t); if(EN.capText!==c){ EN.capText=c; $('capt').innerHTML=c?'<i></i>':''; if(c) $('capt').firstChild.textContent=c; }
}
