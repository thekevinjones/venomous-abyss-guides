/* =====================================================================
   Boss file: Ula'tek, Mythic (The Venomous Abyss).
   An octagonal platform over venom with eight world markers on the rim,
   and a ledge across the venom to the west and to the east.

   Every assignment (who carries, who soaks, which side, which group) is
   from the raid's own boss note and raidplan. How each mechanic works is
   from Method's Mythic guide, Icy Veins and the journal.

   Positions are yards, [east, south], the middle of the platform at
   [0, 0]. The room and the distances are a diagram.
   ===================================================================== */
'use strict';
Object.assign(ICONS,{
  boss:['#12382a','#9fe870','<path d="M9 27c0-6 3-8 7-8s7-2 7-7-3-7-7-7-7 3-7 7" fill="none" stroke="C" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="10.500" r="1.3" fill="#fff"/><path d="M16 14l-1.500 4M18 14l1 4" stroke="#f1ead2" stroke-width="1.5"/>'],
  room:['#1c2b3d','#66b3ff','<path d="M11 5h10l6 6v10l-6 6H11l-6-6V11z" fill="none" stroke="C" stroke-width="2.2"/><circle cx="16" cy="16" r="2.4" fill="C"/>'],
  eggs:['#24331a','#bfe89a','<ellipse cx="16" cy="17" rx="7" ry="9" fill="C"/><path d="M11 14l3 2 2-3 2 3 3-2" fill="none" stroke="#24331a" stroke-width="1.600"/>'],
  pickup:['#24331a','#bfe89a','<path d="M4 4l24 24M28 4L4 28" stroke="C" stroke-width="1.6" opacity=".6"/><ellipse cx="16" cy="8" rx="2.4" ry="3" fill="C"/><ellipse cx="16" cy="24" rx="2.4" ry="3" fill="C"/><ellipse cx="7" cy="16" rx="2.4" ry="3" fill="C"/><ellipse cx="25" cy="16" rx="2.4" ry="3" fill="C"/>'],
  fester:['#2c3a14','#c8f06a','<circle cx="16" cy="16" r="10" fill="none" stroke="C" stroke-width="2.2" stroke-dasharray="3 2.500"/><circle cx="16" cy="16" r="3.4" fill="C"/>'],
  soaks:['#10303a','#8fe9ff','<circle cx="10" cy="19" r="6" fill="none" stroke="C" stroke-width="2.2"/><circle cx="22" cy="19" r="6" fill="none" stroke="C" stroke-width="2.2"/><path d="M10 4v8M22 4v8" stroke="C" stroke-width="2.6" stroke-linecap="round"/>'],
  waves:['#143325','#6fe8a8','<path d="M4 11c4-4 6 4 10 0s6 4 10 0 4 1 4 1M4 18c4-4 6 4 10 0s6 4 10 0 4 1 4 1M4 25c4-4 6 4 10 0s6 4 10 0 4 1 4 1" fill="none" stroke="C" stroke-width="2"/>'],
  set2:['#3a1818','#ff8a7a','<path d="M16 26s-9-5.500-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.500-9 12-9 12z" fill="C"/>'],
  sides:['#1c2b3d','#9fd0ff','<path d="M14 16H4M4 16l4-4M4 16l4 4M18 16h10M28 16l-4-4M28 16l-4 4" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'],
  ledge:['#2a1c3d','#c58cff','<path d="M6 9l6 4 4-7 4 7 6-4-3 14H9z" fill="none" stroke="C" stroke-width="2.2" stroke-linejoin="round"/>'],
  bigeggs:['#3a3113','#ffe07a','<ellipse cx="16" cy="16" rx="8" ry="10.500" fill="C"/><ellipse cx="13" cy="12" rx="2" ry="3" fill="#fff" opacity=".6"/>'],
  back:['#3a3113','#ffd75e','<path d="M5 22c4-14 18-14 22 0" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 4.500"/><path d="M27 22l-5-1 3-4z" fill="C"/>'],
  inter:['#2b2140','#d9b8ff','<circle cx="8" cy="9" r="3.4" fill="#ffe14d"/><circle cx="24" cy="23" r="3.4" fill="#c77dff"/><circle cx="8" cy="23" r="3.4" fill="#4da3ff"/><path d="M13 9h10M13 23h6" stroke="C" stroke-width="2" stroke-linecap="round"/>'],
  p3:['#3a1313','#ff6b5e','<path d="M16 3v26M3 16h26" stroke="#3a1313" stroke-width="4"/><path d="M5 5h9v9H5zM18 5h9v9h-9zM5 18h9v9H5zM18 18h9v9h-9z" fill="none" stroke="C" stroke-width="2"/>']
});
const BUILD=PLAN=>{
const T=s=>`<span class="t">${s}</span>`;
/* ---------------- the raid ---------------- */
const CLASSES={dk:['Death Knight','#C41E3A'], dh:['Demon Hunter','#A330C9'], druid:['Druid','#FF7C0A'], evoker:['Evoker','#33937F'], hunter:['Hunter','#AAD372'],
  mage:['Mage','#3FC7EB'], monk:['Monk','#00FF98'], paladin:['Paladin','#F48CBA'], priest:['Priest','#FFFFFF'], rogue:['Rogue','#FFF468'],
  shaman:['Shaman','#0070DD'], warlock:['Warlock','#8788EE'], warrior:['Warrior','#C69B6D'], unknown:['Class not known','#9aa3a0']};
// One row per player the guide knows: [name, role, class]. Who is in the fight, and every assignment below, comes from the
// note: ulatek/plan.js is generated from ulatek/note.txt by tools/note/parse.js. A new raider needs a row here.
const KNOWN=[
  ['Kenkèn','tank','dk'], ['Shieldchuker','tank','paladin'],
  ['Boomshkalaka','healer','druid'], ['Drizzsmurfin','healer','shaman'], ['Feyarah','healer','shaman'], ['Temporalton','healer','evoker'],
  ['Churdles','melee','monk'], ['Disarmonia','melee','paladin'], ['Lilwoyer','melee','warrior'], ['Lucali','melee','dk'],
  ['Anty','ranged','mage'], ['Ashe','ranged','hunter'], ['Badowlands','ranged','priest'], ['Darkovia','ranged','druid'], ['Fancypantsz','ranged','priest'], ['Kagenawa','ranged','evoker'],
  ['Lilpapslave','ranged','shaman'], ['Shadowfears','ranged','warlock'], ['Softtcore','ranged','warlock'], ['Tarajas','ranged','druid'], ['Vandar','ranged','hunter']
];
if(!PLAN) throw new Error('ulatek/plan.js is missing: run tools/note/parse.js');
// A name the guide has no row for is drawn as a grey ranged player until a row is added above.
const STRANGERS=PLAN.roster.filter(n=>!KNOWN.some(r=>r[0]===n));
const ROSTER=KNOWN.filter(r=>PLAN.roster.includes(r[0])).concat(STRANGERS.map(n=>[n,'ranged','unknown']));
/* ---------------- the note's assignments (from plan.js) ---------------- */
const PICK=['Melee','Left','Right','Far'].map(q=>[q,PLAN.pick[q].centre,PLAN.pick[q].edge]);   // quadrant, centre, edge
const PICKB=PLAN.pickBackup;
const S1E=PLAN.soaks[1].eggs, S1F=PLAN.soaks[1].filler;        // Right Soak #1
const S2E=PLAN.soaks[2].eggs, S2F=PLAN.soaks[2].filler;        // Left Soak #2
const LEFT=PLAN.sides.L.players, RIGHT=PLAN.sides.R.players;   // "Go square", "Go moon"
const SIDEOF=n=>LEFT.includes(n)?'L':'R';
const TANKS=ROSTER.filter(r=>r[1]==='tank').map(r=>r[0]), TAILFIRST='Kenkèn',   // who blocks the first ghost beam and takes the tail first (the note does not say; from the tanks themselves)
  TK2=TANKS.includes(TAILFIRST)?TAILFIRST:TANKS[1], TK1=TANKS.find(n=>n!==TK2);   // TK1 starts in front of her, TK2 on the tail
const TANK={L:LEFT.find(n=>TANKS.includes(n)), R:RIGHT.find(n=>TANKS.includes(n))};
if(TANKS.length!==2||!TANK.L||!TANK.R) throw new Error('the guide needs two tanks, one on each side');
// One warlock on each side places a Demonic Gateway: the raid gates out to the ledges at 2:54 and back at 4:41.
const lock=L=>L.find(n=>ROSTER.find(r=>r[0]===n)[2]==='warlock')||null;
const GATE={L:lock(LEFT),R:lock(RIGHT)}, GPL=[-31,11], GLL=[-62,7];   // west gateway: platform end, ledge end; the east one is its mirror
const SMALL={L:PLAN.small.L, R:PLAN.small.R};
// shown taking the two small eggs in the second section (the note does not say who): the side's tank if listed, then the end of the list
const two=s=>{ const a=SMALL[s], t=a.includes(TANK[s])?[TANK[s]]:[]; return t.concat(a.filter(n=>!t.includes(n)).slice(t.length-2)); };
const SMALL2={L:two('L'), R:two('R')};
const BIG=PLAN.big;
// mark, kick and mark, then the lines behind. The two adds whose first kicker is on the left ledge come first.
const KICK=Object.entries(PLAN.kicks).map(([m,k])=>[m,k.lead].concat(k.then)).sort((a,b)=>(SIDEOF(a[1])==='L'?0:1)-(SIDEOF(b[1])==='L'?0:1));
if(KICK.filter(k=>SIDEOF(k[1])==='L').length!==2) throw new Error('the guide draws two marked Doomscales on each ledge: two "Kick and mark" players must be on each side');
const GROUPS={Y:PLAN.groups.star, P:PLAN.groups.diamond, B:PLAN.groups.square};
if(!GROUPS.Y||!GROUPS.P||!GROUPS.B) throw new Error('intermission groups must be at star, diamond and square');
const GNAME={Y:'Yellow',P:'Purple',B:'Blue'}, GMARK={Y:'star',P:'diamond',B:'square'}, GCOL={Y:'#ffe14d',P:'#c77dff',B:'#4da3ff'};
const PATTERNS=[
  [['star','Y'],['diamond','P'],['square','B'],['skull','Y'],['triangle','P'],['circle','Y'],['cross','B'],['moon','P']],
  [['triangle','P'],['circle','Y'],['cross','B'],['moon','P'],['star','Y'],['diamond','P'],['square','B'],['skull','Y']],
  [['cross','Y'],['diamond','P'],['triangle','B'],['circle','Y'],['skull','P'],['square','B'],['star','Y'],['moon','P']]];
const BITES=PLAN.bites.map((b,i)=>({at:b.at,plat:['north','west','east'][i],main:b.main,bk:b.backup}));

const ROLEN={tank:0,healer:0,melee:0,ranged:0}, IDOF={}, NAMES={}, COLS={};
ROSTER.forEach(([name,role,cls])=>{ if(!(role in ROLEN)) throw new Error('unknown role: '+role); if(!CLASSES[cls]) throw new Error('unknown class: '+cls); const n=ROLEN[role]++; const id=role==='tank'?(n?'ot':'mt'):role[0]+(n+1); IDOF[name]=id; NAMES[id]=name; COLS[id]=CLASSES[cls][1]; });
const I=n=>{ if(!IDOF[n]) throw new Error('not in the roster: '+n); return IDOF[n]; };
const IDS=a=>a.map(I);
const ALLN=ROSTER.map(r=>r[0]), ALL=IDS(ALLN);
[PICKB,S1E,S1F,S2E,S2F,LEFT,RIGHT,SMALL.L,SMALL.R].concat(Object.values(GROUPS),BITES.map(b=>b.main.concat(b.bk)),KICK.map(k=>k.slice(1)),PICK.map(k=>k.slice(1))).forEach(IDS);   // every name in the note is in the roster
const CARR=PICK.flatMap(q=>[q[1],q[2]]);

/* ---------------- the room ---------------- */
const A=36, RC=A/Math.cos(Math.PI/8);
const MK={star:[-11,-26],circle:[11,-26],skull:[26,-11],moon:[26,11],diamond:[11,26],triangle:[-11,26],square:[-26,11],cross:[-26,-11]};
const MKC={star:'#ffe14d',circle:'#ff9a3d',skull:'#f2f2f2',moon:'#9fd0ff',diamond:'#c77dff',triangle:'#5fe06a',square:'#4da3ff',cross:'#ff5b4d'};
const CAPW=s=>s[0].toUpperCase()+s.slice(1);
const IN=m=>toward(MK[m],[0,0],3.5);                       // where a soak at a marker is centred
const BN=[0,-43], TLP=[14,-41], TB=[0,-33], TT=[11,-32];   // her head and her tail on the north rim; the tank spot at each
// Her tail does not stay beside her. When each Wretch hatches a ghost of the tail rises somewhere on the rim and fires a beam
// at the add, which the tank on the tail blocks; then the tail itself comes up beside the soaks, because it is what slams them. Which
// side is more or less random in the fight: the spots here are matched to the soaks this guide shows.
const GH1=[0,44], BM1=[12,27], TE=[45,0], TTE=[35,1], GH2=[-44,0], BM2=[-27,12], TSO=[0,45], TTS=[2,35];
const BE=[43,0];                                           // where she surfaces for the second damage window
// Where each player stands at the pull, by role, in roster order.
const SLOT={melee:[[-6,-28],[-2,-26],[4,-27],[7,-25],[-9,-25],[10,-27]], healer:[[-10,-8],[9,-9],[-7,8],[8,9],[0,-4],[0,12]],
  ranged:[[-1,18],[20,-2],[-17,-14],[2,4],[-15,0],[-22,7],[15,14],[-13,15],[13,2],[21,8],[-8,22],[8,22],[18,-12],[-20,-6]]};
const BASE={[TK1]:TB,[TK2]:TT}; { const c={melee:0,healer:0,ranged:0}; ROSTER.forEach(([n,r])=>{ if(r!=='tank') BASE[n]=SLOT[r][c[r]++%SLOT[r].length]; }); }
// Egg and Fester Burst spots by quadrant: [centre carrier, edge carrier]. The spread is the raidplan's, round the add.
const EGGQ={Melee:[[-2,-14],[-9,-31]],Left:[[-13,3],[-31,2]],Right:[[13,-3],[31,-2]],Far:[[2,13],[-2,31]]}, FOFQ={Melee:[[-3,-6],[3,-6]],Left:[[-7.5,0],[-3,6]],Right:[[3,6],[7.5,0]],Far:[[2.8,0],[-2.8,0]]};
const EGGP={}, FOFF={}; PICK.forEach(([q,c,e])=>{ EGGP[c]=EGGQ[q][0]; EGGP[e]=EGGQ[q][1]; FOFF[c]=FOFQ[q][0]; FOFF[e]=FOFQ[q][1]; });
// Everyone without an egg stands inside the bubble: Left Soak #2 players north of the add, the rest south.
const NOEGG=ALLN.filter(n=>!CARR.includes(n)), FILLN=NOEGG.filter(n=>S2E.includes(n)||S2F.includes(n)), FILLS=NOEGG.filter(n=>!FILLN.includes(n));
const IN1=n=>S1E.includes(n)||S1F.includes(n);                // their egg pops in soak #1
const UNSOAKED=ALLN.filter(n=>![S1E,S1F,S2E,S2F].some(l=>l.includes(n)));   // on no soak row in the note
const FSOUTH=[[0,3.6],[-5.4,3],[5.4,3],[0,8.6],[-6.6,6],[6.6,6]], FNORTH=[[0,-3.6],[-5.4,-3],[5.4,-3],[0,-8.6],[-6.6,-6],[6.6,-6]];
// Wretches always hatch in the exact middle of the platform. We pull each one to that set's first tentacle slam, so its one
// Fester Burst is cast there, and kill it before it can cast again.
const WOMB=[0,0], SOAKLAB=[21,0];
const SK1=IN('moon'), SK2=IN('skull'), SK3=IN('triangle'), SK4=IN('diamond');
const FB1=SK1, FB3=SK3;
const DZ=[17,25];                                          // where the egg rules are demonstrated
// the west ledge; the east one is its mirror
// Diagram distances. Enter from the pool, then turn through the first gate.
const CA=[-79,0], WARD=[-76,-32], BFAR=[-68,-46], BCLOSE=[-69,34];
const N1=Array.from({length:6},(_,i)=>[-68.25-3.1*i,-25-4*(i%2)]), S2=[[-71,22],[-80,24]];
const MIR={L:p=>p, R:p=>[-p[0],p[1]]};
const PCS={N:[0,-31],W:[-31,0],S:[0,31],E:[31,0]}, BSS={N:[0,-51],W:[-51,0],S:[0,51],E:[51,0]}, PDIR={N:[0,-1],W:[-1,0],S:[0,1],E:[1,0]}, PANG={N:270,W:180,S:90,E:0};
const SHIFT=7;

/* ---------------- models: low, flat-shaded shapes, facing +Z ---------------- */
const M=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:8},o));
const mesh=(g,m,x=0,y=0,z=0)=>{ const k=new THREE.Mesh(g,m); k.position.set(x,y,z); return k; };
const blob=(col,em,r,h)=>()=>{ const g=new THREE.Group(), m=M(col,{emissive:em,emissiveIntensity:.5}), s=mesh(new THREE.SphereGeometry(r,9,7),m,0,h,0); s.scale.set(1,1.32,1); g.add(s);
  g.userData.anim=(t,grp)=>{ grp.scale.setScalar(1+.04*Math.sin(t*3+grp.position.x)); }; return g; };
const crawler=(col,dk)=>()=>{ const g=new THREE.Group(), b=M(col), d=M(dk);
  const body=mesh(new THREE.SphereGeometry(1.9,8,6),b,0,1.7,0); body.scale.set(1,.8,1.25); g.add(body); g.add(mesh(new THREE.SphereGeometry(1.1,7,6),b,0,2.4,1.9));
  for(let i=0;i<5;i++){ const s=mesh(new THREE.ConeGeometry(.35,1.5,5),d,(i-2)*.7,3.2,-.4+Math.abs(i-2)*-.3); g.add(s); }
  [-1,1].forEach(s=>g.add(mesh(new THREE.SphereGeometry(.2,5,4),new THREE.MeshBasicMaterial({color:0xfff3a0}),s*.45,2.7,2.85)));
  g.userData.anim=(t,grp)=>{ grp.position.y=.12*Math.sin(t*4+grp.position.z); }; return g; };
const models={
  // five heads on five necks, the middle one largest and crested; each wears a Santa hat
  serpent(){ const g=new THREE.Group(), sk=M(0x9cc63c), dk=M(0x1f4f52), dk2=M(0x2c6a66), bel=M(0xd6e36a), bone=M(0xf1ead2), red=M(0xd4202a), wht=M(0xf7f7f2), fea=M(0x3a2f7a), glow=new THREE.MeshBasicMaterial({color:0xf5e64a});
    for(let i=0;i<4;i++) g.add(mesh(new THREE.CylinderGeometry(3.6-i*.25,4.2-i*.25,2.6,8),i%2?sk:bel,0,-2+i*2.3,-1.5));
    const heads=[];
    const head=(sc,crest)=>{ const h=new THREE.Group();
      const hood=mesh(new THREE.SphereGeometry(2.7,8,6),dk,0,.2,-.9); hood.scale.set(1.5,1.35,.3); h.add(hood);
      h.add(mesh(new THREE.BoxGeometry(3.2,2,3.4),dk2,0,.5,.4));
      const up=mesh(new THREE.BoxGeometry(3,.8,3.8),dk,0,1.25,2.5); up.rotation.x=-.32; h.add(up);
      const lo=mesh(new THREE.BoxGeometry(2.7,.6,3.4),dk,0,-1.45,2.1); lo.rotation.x=.42; h.add(lo);
      const gl=mesh(new THREE.SphereGeometry(1.15,8,6),glow,0,-.1,2.2); gl.scale.set(1,1.15,.9); h.add(gl);
      [-1,1].forEach(q=>{ const fg=mesh(new THREE.ConeGeometry(.22,1.3,5),bone,q*1,.75,4); fg.rotation.x=Math.PI; h.add(fg); h.add(mesh(new THREE.ConeGeometry(.18,.9,5),bone,q*.9,-1.3,3.5)); h.add(mesh(new THREE.SphereGeometry(.3,6,5),glow,q*1.35,1.35,1.9)); });
      if(crest) for(let i=-4;i<=4;i++){ const c=mesh(new THREE.ConeGeometry(.5,5.2,4),fea,i*1,2.6-Math.abs(i)*.25,-1.5); c.rotation.z=-i*.2; c.rotation.x=-.25; h.add(c); }
      const hat=new THREE.Group(); const brim=mesh(new THREE.TorusGeometry(1.45,.5,6,12),wht,0,0,0); brim.rotation.x=Math.PI/2; hat.add(brim);
      const cone=mesh(new THREE.ConeGeometry(1.4,3.2,8),red,.35,1.7,0); cone.rotation.z=-.3; hat.add(cone); hat.add(mesh(new THREE.SphereGeometry(.55,7,6),wht,.95,3.2,0));
      hat.position.set(0,1.9,.6); hat.rotation.z=.12; h.add(hat); h.scale.setScalar(sc); return h; };
    [[-11.5,10.5,2,.8],[-5.6,14,2.6,.9],[0,18,2.4,1.2],[5.6,14,2.6,.9],[11.5,10.5,2,.8]].forEach(([x,y,z,sc],k)=>{
      const p0=[0,4.5,-1.5], p1=[x*.35,y+2.5,-4.5], n=9;
      for(let i=1;i<n;i++){ const u=i/n, v=1-u, px=v*v*p0[0]+2*u*v*p1[0]+u*u*x, py=v*v*p0[1]+2*u*v*p1[1]+u*u*y, pz=v*v*p0[2]+2*u*v*p1[2]+u*u*(z-1.2); g.add(mesh(new THREE.SphereGeometry((2.5-u*1)*(.75+sc*.25),7,5),i%2?sk:dk2,px,py,pz)); }
      const h=head(sc,k===2); h.position.set(x,y,z); h.rotation.y=x*.03; h.userData.k=k; g.add(h); heads.push(h); });
    g.userData.anim=(t,grp)=>{ grp.rotation.z=.03*Math.sin(t*1.3); grp.position.y=.4*Math.sin(t*1.1); heads.forEach(h=>{ h.rotation.x=.1*Math.sin(t*1.7+h.userData.k*1.3); h.rotation.z=.08*Math.sin(t*1.2+h.userData.k*2.1); }); }; return g; },
  tail(){ const g=new THREE.Group(), sk=M(0x2f7a5c), dk=M(0x1b4a3a), gold=M(0xd9b45a,{shininess:40});
    for(let i=0;i<6;i++) g.add(mesh(new THREE.CylinderGeometry(1.5-i*.2,1.75-i*.2,2,7),i%2?sk:dk,Math.sin(i*.8)*1.1,-1+i*1.8,1+i*.5));
    for(let i=0;i<3;i++) g.add(mesh(new THREE.SphereGeometry(.7-i*.12,6,5),gold,Math.sin(4.8)*1.1,10.2+i*.9,4+i*.3));
    g.userData.anim=(t,grp)=>{ grp.rotation.z=.12*Math.sin(t*2.6); }; return g; },
  egg:blob(0xbfe89a,0x4a7a2a,.95,1.15), bigegg:blob(0xffe07a,0xb07a10,1.9,2.3),
  wretch:crawler(0x8fae3c,0x3d4a1c), shriek:crawler(0xb48cff,0x3a2a5c),
  warden(){ const g=new THREE.Group(), sk=M(0x7a4fb0), dk=M(0x3a2a5c), gold=M(0xd9b45a,{shininess:40});
    const c=mesh(new THREE.TorusGeometry(1.7,.7,6,12),dk,0,.7,0); c.rotation.x=Math.PI/2; g.add(c);
    g.add(mesh(new THREE.CylinderGeometry(.9,1.3,3.6,7),sk,0,3,0)); const hd=mesh(new THREE.SphereGeometry(1.7,7,6),dk,0,5.6,-.3); hd.scale.set(1.2,1.1,.4); g.add(hd);
    g.add(mesh(new THREE.BoxGeometry(1.2,1.2,1.3),sk,0,5.6,.4)); g.add(mesh(new THREE.CylinderGeometry(.14,.14,6.4,5),gold,1.7,3.2,.4)); g.add(mesh(new THREE.SphereGeometry(.45,6,5),new THREE.MeshBasicMaterial({color:0xd9b8ff}),1.7,6.6,.4));
    g.userData.anim=(t,grp)=>{ grp.position.y=.1*Math.sin(t*2+grp.position.x); }; return g; },
  doom(){ const g=new THREE.Group(), sk=M(0x2c6e7a), dk=M(0x173c44), bone=M(0xf1ead2);
    g.add(mesh(new THREE.BoxGeometry(3,2.4,4.6),sk,0,2.2,0)); g.add(mesh(new THREE.BoxGeometry(2.2,1.9,2.4),dk,0,3.2,3)); const tl=mesh(new THREE.ConeGeometry(.9,3.6,6),dk,0,1.8,-3.8); tl.rotation.x=-Math.PI/2; g.add(tl);
    [-1,1].forEach(s=>{ g.add(mesh(new THREE.BoxGeometry(.8,1.6,.8),dk,s*1.5,.8,1.4)); g.add(mesh(new THREE.BoxGeometry(.8,1.6,.8),dk,s*1.5,.8,-1.4)); const h=mesh(new THREE.ConeGeometry(.3,1.4,5),bone,s*.8,4.6,3); g.add(h); });
    g.userData.anim=(t,grp)=>{ grp.position.y=.1*Math.sin(t*3+grp.position.z); }; return g; }
};

const ROOM={pieces:{}};
function buildLedges(scene){
  const ledges=new THREE.Group();
  scene.add(ledges);
  const paints={floor:M(0x414e50),wall:M(0x39433b),trim:M(0x707449),inlay:M(0x336065),
    stairs:M(0x596353),iron:M(0x263232),venom:new THREE.MeshBasicMaterial({color:0xb4ed47})};
  for(const side of [-1,1]){
    function part(kind,geo,x,y,z){
      const o=mesh(geo,paints[kind],side*x,y,z);
      o.userData.finish=kind;
      ledges.add(o);
      return o;
    }
    const box=(kind,x,z,w,d,h,base=0)=>part(kind,new THREE.BoxGeometry(w,h,d),x,base+h/2,z);
    const slab=(x,z,w,d)=>box('floor',x,z,w,d,7,-7);
    const border=(x,z,w,d,h)=>{
      box('wall',x,z,w,d,h);
      box('trim',x,z,w+.28,d+.28,.27,h);
    };
    // A broad stair landing with a cauldron on its axis, opposite a lit recess.
    slab(76,0,34,30);
    box('inlay',75,0,32,2.6,.025);
    for(let i=0;i<7;i++) box('stairs',58.25-i*1.5,0,1.5,14,6.96-i*.38,-7);
    border(93,0,2,30,5.6);
    box('iron',91.7,0,.7,10,6.1);
    for(let i=-3;i<=3;i++){
      const flame=part('venom',new THREE.OctahedronGeometry(1),91,2.2,i*1.18);
      flame.scale.set(.65,.95,1.6+.8*Math.cos(i*3));
      flame.rotation.x=i*.13;
    }
    for(const end of [-1,1]){
      border(59.6,end*11.3,1.2,7.4,1.6);
      border(54,end*7.7,10,1.4,1.1);
      border(91,end*6.4,3,2.7,7.2);
      // Recessed runs have a low pool-side parapet and a wider end bay.
      slab(76,end*26,22,22);
      slab(73,end*45,24,16);
      border(88,end*26,2,22,5);
      border(86,end*45,2,16,4);
      border(64.5,end*26,1,22,1.2);
      border(60.5,end*45,1,16,1.2);
      border(62.5,end*37,4,1,1.2);
      border(73,end*53,26,1.4,2.2);
      for(const z of [19,32,40,50]) box('inlay',75,end*z,19,.6,.025);
      // Cut away the middle of each lintel so overhead shots retain sight of carriers.
      for(const x of [65.5,86.5]){
        const inward=x<76?1:-1;
        border(x,end*15,4.4,4,7.5);
        box('venom',x+inward*2.24,end*15,.2,1.1,4.7,.7);
        box('trim',x+inward*2.5,end*15,4.5,2,1.2,6.8).rotation.z=side*inward*.62;
      }
      for(const x of [62,83]) border(x,end*42,2,3,4);
    }
    const x=-CA[0];
    part('iron',new THREE.CylinderGeometry(3,2.25,2.6,12),x,1.3,0);
    const liquid=part('venom',new THREE.CircleGeometry(2.65,32),x,2.76,0);
    liquid.geometry.rotateX(-Math.PI/2);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      box('trim',x+2.86*Math.cos(a),2.86*Math.sin(a),.66,.66,2.75);
    }
  }
  return ledges;
}
function buildRoom(scene){
  scene.fog.near=330; scene.fog.far=700;
  const R=40, cv=document.createElement('canvas'); cv.width=cv.height=2048; const c=cv.getContext('2d'), W=cv.width, k=W/(2*R), X=x=>(x+R)*k;
  let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  c.fillStyle='#39423f'; c.fillRect(0,0,W,W);
  for(let gx=-40;gx<40;gx+=4) for(let gy=-40;gy<40;gy+=4){ const v=rnd(); c.fillStyle=`rgb(${74+v*20|0},${86+v*20|0},${80+v*18|0})`; c.fillRect(X(gx)+2,X(gy)+2,4*k-4,4*k-4); }
  const oct=a=>{ c.beginPath(); for(let i=0;i<8;i++){ const p=pol(22.5+45*i,a/Math.cos(Math.PI/8)); i?c.lineTo(X(p[0]),X(p[1])):c.moveTo(X(p[0]),X(p[1])); } c.closePath(); };
  c.strokeStyle='rgba(18,26,24,.85)'; c.lineWidth=.6*k; oct(35.4); c.stroke(); c.lineWidth=.3*k; oct(32); c.stroke(); oct(17); c.stroke();
  [[0,-25,30,12],[0,25,30,12],[-25,0,12,30],[25,0,12,30]].forEach(([x,y,w,h])=>{ c.fillStyle='#3b4964'; c.fillRect(X(x-w/2),X(y-h/2),w*k,h*k);
    c.strokeStyle='#8b6f4f'; c.lineWidth=.4*k; c.strokeRect(X(x-w/2),X(y-h/2),w*k,h*k); c.strokeStyle='rgba(20,26,40,.6)'; c.lineWidth=.2*k; c.strokeRect(X(x-w/2+1.4),X(y-h/2+1.4),(w-2.8)*k,(h-2.8)*k); });
  for(let i=0;i<1600;i++){ const x=rnd()*80-40, y=rnd()*80-40, s=.4+rnd()*1.6; c.fillStyle=rnd()<.5?`rgba(90,150,90,${.04+rnd()*.1})`:`rgba(8,12,10,${.05+rnd()*.12})`; c.beginPath(); c.arc(X(x),X(y),s*k*.5,0,7); c.fill(); }
  // the serpent emblem in the middle
  c.fillStyle='#2b3432'; c.beginPath(); c.arc(X(0),X(0),9.5*k,0,7); c.fill(); c.strokeStyle='#8b6f4f'; c.lineWidth=.4*k; c.stroke();
  c.fillStyle='#4f8f6f'; c.beginPath(); [[0,7],[-4.5,1],[-6,-4],[-2.5,-6.5],[0,-4.5],[2.5,-6.5],[6,-4],[4.5,1]].forEach((p,i)=>i?c.lineTo(X(p[0]),X(p[1])):c.moveTo(X(p[0]),X(p[1]))); c.closePath(); c.fill();
  c.fillStyle='#c8ff6a'; [[-2.4,-1],[2.4,-1]].forEach(p=>{ c.beginPath(); c.ellipse(X(p[0]),X(p[1]),1.1*k,.55*k,p[0]<0?.5:-.5,0,7); c.fill(); });
  // the eight world markers
  function markers(c){
  const sym={ star(x,y,s){ c.beginPath(); for(let i=0;i<10;i++){ const r=i%2?s*.45:s, a=-Math.PI/2+i*Math.PI/5; c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a)); } c.closePath(); c.fill(); },
    circle(x,y,s){ c.beginPath(); c.arc(x,y,s*.8,0,7); c.fill(); }, diamond(x,y,s){ c.beginPath(); c.moveTo(x,y-s); c.lineTo(x+s*.7,y); c.lineTo(x,y+s); c.lineTo(x-s*.7,y); c.closePath(); c.fill(); },
    triangle(x,y,s){ c.beginPath(); c.moveTo(x-s*.9,y-s*.7); c.lineTo(x+s*.9,y-s*.7); c.lineTo(x,y+s*.9); c.closePath(); c.fill(); }, square(x,y,s){ c.fillRect(x-s*.75,y-s*.75,s*1.5,s*1.5); },
    cross(x,y,s){ c.lineWidth=s*.42; c.lineCap='round'; c.beginPath(); c.moveTo(x-s*.7,y-s*.7); c.lineTo(x+s*.7,y+s*.7); c.moveTo(x+s*.7,y-s*.7); c.lineTo(x-s*.7,y+s*.7); c.stroke(); },
    moon(x,y,s){ c.beginPath(); c.arc(x,y,s*.9,.6,Math.PI*2-.6); c.arc(x+s*.42,y,s*.62,Math.PI*2-1,1,true); c.closePath(); c.fill(); },
    skull(x,y,s){ c.beginPath(); c.arc(x,y-s*.15,s*.75,0,7); c.fill(); c.fillRect(x-s*.42,y+s*.3,s*.84,s*.5); c.fillStyle='#161a19'; c.beginPath(); c.arc(x-s*.3,y-s*.15,s*.2,0,7); c.arc(x+s*.3,y-s*.15,s*.2,0,7); c.fill(); } };
  Object.entries(MK).forEach(([n,p])=>{ const x=X(p[0]), y=X(p[1]); c.fillStyle='rgba(14,18,17,.82)'; c.beginPath(); c.arc(x,y,2.7*k,0,7); c.fill(); c.strokeStyle=MKC[n]; c.lineWidth=.22*k; c.stroke(); c.fillStyle=c.strokeStyle=MKC[n]; sym[n](x,y,1.7*k); });
  }
  markers(c);
  const tex=new THREE.CanvasTexture(cv); tex.anisotropy=8;
  const top=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}), body=M(0x252b29);
  Object.entries(PANG).forEach(([key,a])=>{ const sh=new THREE.Shape(), pts=[[0,0],pol(a-45,A),pol(a-22.5,RC),pol(a+22.5,RC),pol(a+45,A)]; pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
    const tg=new THREE.ShapeGeometry(sh), pos=tg.attributes.position, uv=tg.attributes.uv; for(let i=0;i<pos.count;i++) uv.setXY(i,(pos.getX(i)+R)/(2*R),1-(pos.getY(i)+R)/(2*R)); tg.rotateX(Math.PI/2);
    const bg=new THREE.ExtrudeGeometry(sh,{depth:7,bevelEnabled:false}); bg.rotateX(Math.PI/2);
    const g=new THREE.Group(), tm=new THREE.Mesh(tg,top); tm.position.y=.03; g.add(tm); g.add(new THREE.Mesh(bg,body)); scene.add(g); ROOM.pieces[key]=g; });
  // the venom
  const vc=document.createElement('canvas'); vc.width=vc.height=1024; const v=vc.getContext('2d'); v.fillStyle='#1d5a1f'; v.fillRect(0,0,1024,1024);
  for(let i=0;i<900;i++){ const x=rnd()*1024, y=rnd()*1024, s=10+rnd()*60; const g=v.createRadialGradient(x,y,0,x,y,s); const l=rnd(); g.addColorStop(0,`rgba(${90+l*90|0},${190+l*60|0},${40+l*40|0},${.10+rnd()*.16})`); g.addColorStop(1,'rgba(40,120,30,0)'); v.fillStyle=g; v.fillRect(x-s,y-s,2*s,2*s); }
  const vt=new THREE.CanvasTexture(vc); vt.wrapS=vt.wrapT=THREE.RepeatWrapping; vt.repeat.set(5,5);
  const vg=new THREE.CircleGeometry(520,64); vg.rotateX(-Math.PI/2); ROOM.venom=new THREE.Mesh(vg,new THREE.MeshBasicMaterial({map:vt})); ROOM.venom.position.y=-2.6; scene.add(ROOM.venom); ROOM.vt=vt;
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(170,170,90,48,1,true),new THREE.MeshBasicMaterial({color:0x10160f,side:THREE.BackSide})); wall.position.y=30; scene.add(wall);
  const gl=new THREE.PointLight(0x8dff7a,.55,260); gl.position.set(0,14,0); scene.add(gl);
  const ledges=buildLedges(scene);
  if(window.Abyss) Abyss.install({models,top,body,ledges,wall,room:ROOM,markers,extent:A/R,
    radius:A,angles:PANG,marks:MK,colors:MKC});
}

/* ---------------- steps ---------------- */
const J=a=>a.join(', ');
const steps=[
 {id:'intro', t:"Ula'tek", sub:'The Venomous Abyss, Mythic', icon:'boss', short:'Three stages, and eggs', c:'#9fe870',
  li:[`Three stages and an intermission`, `Stage one: two egg sets, two soaks each, then a damage window`, `Stage two: two side ledges`, `Intermission: eight soaks in a fixed order`, `Stage three: four platforms, destroyed in turn`]},
 {id:'room', t:'The room', sub:'Eight markers, her and her tail', icon:'room', short:'Octagon, eight markers, her and her tail', c:'#66b3ff',
  li:[`An octagon over venom, ledges to the west and east`, `North: <b>star, circle</b>. East: <b>skull, moon</b>. South: <b>diamond, triangle</b>. West: <b>square, cross</b>`, `<span class="my">Tanks</span>One in front of her, one on her tail, always`, `Her tail moves: it comes up beside each pair of soaks`]},
 {id:'eggs', t:'Egg rules', sub:'What an egg does to you', icon:'eggs', short:'Three yards apart; pop them in a soak', c:'#bfe89a',
  li:[`Break the hardened shell, then walk over the egg to carry it`, `Carrying: heavy damage every second`, `Two carriers within ${T('3 yards')}: Vipers`, `Venom or a wave on a carrier: a Viper`, `Popped in a tentacle soak: a weak Rawling`, `After it pops: triple egg damage for ${T('20 s')}`]},
 {id:'pickup', t:'Pick up egg', sub:'0:30 and 1:50', icon:'pickup', short:'Eight carriers, four quadrants', c:'#bfe89a',
  li:PICK.map(q=>`<span class="my">${q[0]}</span>${q[1]} (centre), ${q[2]} (edge)`).concat([`<span class="my">Backup</span>${J(PICKB)}`, `Only one egg in your quadrant: the centre carrier finds a spare`])},
 {id:'fester', t:'Fester Burst', sub:'0:37 and 1:48: spread around the add', icon:'fester', short:'In the bubble; carriers spread', c:'#c8f06a',
  li:[`The Wretch's bubble: ${T('10 yards')}. Outside it: a heavy hit and a ${T('12 s')} poison`, `<span class="my">Carriers</span>Spread around the add, in your fixed spot: ${J(CARR)}`, `<span class="my">Tail tank</span>A ghost of her tail fires a beam at the Wretch: step in front. ${T('0:15')} ${TK2}, ${T('1:24')} ${TK1}`, `We pull each Wretch to that set's first tentacle soak`, `One bubble per Wretch: we kill it before it casts again`]},
 {id:'soaks', t:'Tentacle soaks', sub:'0:40 and 0:43', icon:'soaks', short:'Carriers spread in, fillers get in', c:'#8fe9ff',
  li:[`<span class="my">Tail tank</span>Her tail comes up beside the soaks: go with it and soak`, `Two slams, ${T('3 s')} apart; more players inside, less damage`, `<span class="my">Right Soak #1, eggs</span>${J(S1E)}`, `<span class="my">Right Soak #1, fillers</span>${J(S1F)}`, `<span class="my">Left Soak #2, eggs</span>${J(S2E)}`, `<span class="my">Left Soak #2, fillers</span>${J(S2F)}`, `First set: moon then skull, or cross then square`]},
 {id:'waves', t:'Caustic Waves', sub:'And the tanks', icon:'waves', short:'Opposite the pulled wing; melee at 1:07', c:'#6fe8a8',
  li:[`She pulls one wing back: a row of crescent waves crosses from that side`, `Go to the far side and stand in the gaps between them`, `The next row comes from the opposite wing`, `Her tail casts at the same time: single waves, three on Mythic`, `A hit stacks a poison; a wave through a carrier is a Viper`, `The Wretch is dead before ${T('1:07')}: no second bubble`, `<span class="my">Tanks</span>Mother's Wrath at ${T('0:27')} and ${T('1:37')}: the other tank taunts after each, at ${T('1:01')} and ${T('1:46')}`]},
 {id:'set2', t:'Second egg set', sub:'1:45 to the first damage window', icon:'set2', short:'Triangle 2:14, diamond 2:17, then 66%', c:'#ff8a7a',
  li:[`${T('1:48')}: Fester Burst at triangle, same spread`, `${T('1:50')}: ranged carriers pick up`, `<span class="my">Right Soak #1</span>Triangle, ${T('2:14')}`, `<span class="my">Left Soak #2</span>Diamond, ${T('2:17')}`, `Wretch dead, no second bubble; dodge waves at ${T('2:26')}`, `Rage of the Shackled: ${T('66%')} or lower`]},
 {id:'sides', t:'Sides', sub:'2:54: split left and right', icon:'sides', short:'Left: square. Right: moon', c:'#9fd0ff',
  li:[`A warlock gateway on each side takes you across`+(GATE.L&&GATE.R?`: ${GATE.L} left, ${GATE.R} right`:''), `<span class="my">Left, go square</span>${J(LEFT)}`, `<span class="my">Right, go moon</span>${J(RIGHT)}`, `${T('2:55')}: "Cookie", your healthstone`]},
 {id:'ledge', t:'The ledges', sub:'Warden, Grasping Fangs, small eggs', icon:'ledge', short:'Defensives 3:25; small eggs 3:42', c:'#c58cff',
  li:[`Interrupt the Warden's Malice; first three shells by ${T('3:12')}`, `${T('3:25')}: "Defensives into Stack". One break, then five together at ${T('3:33')}`, `<span class="my">Left small eggs, 3:42</span>${J(SMALL.L)}`, `<span class="my">Right small eggs, 3:42</span>${J(SMALL.R)}`, `In lanes, three yards apart; into the cauldron together`, `Kill the Rawlings within ${T('25 s')}. ${T('3:49')}: "Potion"`]},
 {id:'bigeggs', t:'Big eggs and kicks', sub:'4:20 pickup, 4:32 cauldron', icon:'bigeggs', short:'Big eggs last; kick your mark', c:'#ffe07a',
  li:[`<span class="my">Left</span>Far egg: ${BIG.L.far}. Close egg: ${BIG.L.close}`, `<span class="my">Right</span>Far egg: ${BIG.R.far}. Close egg: ${BIG.R.close}`].concat(KICK.map(k=>`<span class="my">${CAPW(k[0])}</span>${k[1]} (kick and mark), then ${k[2]}, ${k[3]}`))},
 {id:'back', t:'Back to the platform', sub:'4:41: the second damage window', icon:'back', short:'Gate back; 44% or lower', c:'#ffd75e',
  li:[`${T('4:41')}: take the gateway back after the first kick`, `Doomscales parked beside her; keep kicking`, `Target: ${T('44%')} or lower`]},
 {id:'inter', t:'Intermission', sub:'5:37: three soak groups', icon:'inter', short:'Yellow star, purple diamond, blue square', c:'#d9b8ff',
  li:Object.keys(GROUPS).map(g=>`<span class="my">${GNAME[g]}, at ${GMARK[g]}</span>${J(GROUPS[g])}`).concat([`Eight slams, an egg into each; three patterns, called by macro`, `Then the platform shatters into four`])},
 {id:'p3', t:"Serpent's Bite", sub:'Stage three: four platforms', icon:'p3', short:'Stack, leech, arrows away', c:'#ff6b5e',
  li:[`North, west, south, east: stack on her platform`].concat(BITES.map((b,i)=>`<span class="my">Soak ${i+1}, ${b.at}, ${b.plat}</span>${J(b.main)}. Backup: ${J(b.bk)}`),[`Leech within ${T('15 s')}`, `Volatile Purge: never point your arrow through the raid`])},
 {id:'recap', t:'Fight summary', sub:'Summary', icon:'recap', short:'The whole fight in eight lines', c:'#9fe870',
  li:[`Eight carriers, never within three yards of each other`, `Inside every bubble; carriers spread around the add`, `Two soaks per egg set`, `Left: square. Right: moon`, `Defensives for the break; small eggs 3:42, big eggs 4:20`, `Kick your mark; back at 4:41`, `Yellow star, purple diamond, blue square`, `Stack, leech, arrows away`]}
];

/* ---------------- meters and cards ---------------- */
const kf=K=>t=>{ if(t<=K[0][0]) return K[0][1]; for(let i=1;i<K.length;i++) if(t<=K[i][0]) return lerp(K[i-1][1],K[i][1],(t-K[i-1][0])/(K[i][0]-K[i-1][0])); return K[K.length-1][1]; };
const health=kf([[0,100],[S('eggs'),99],[P('set2',7),82],[E('set2')-.5,66],[S('back'),66],[P('back',2),62],[E('back')-.5,44],[S('p3'),42],[P('p3',10),12],[E('p3')-1.6,0]]);
const mk=m=>`<i style="color:${MKC[m]}">${CAPW(m)}</i>`, gc=(g,s)=>`<i style="color:${GCOL[g]}">${s}</i>`;
const cards={
  phases:{type:'list', title:'The fight', rows:[['Stage one','0:00 to 2:54',P('intro',1)],['Stage two: the ledges','2:54 to 4:41',P('intro',2)],['Intermission','5:37',P('intro',3)],['Stage three','to about 10:00',P('intro',4)]]},
  pick:{type:'list', cls:'stack', title:'Pick up egg: 0:30 and 1:50', rows:PICK.map((q,i)=>[q[0],`${q[1]} (centre), ${q[2]} (edge)`,i<2?P('pickup',3)+(i?2:0):P('pickup',4)+(i>2?2:0)]).concat([['Backup',J(PICKB),P('pickup',6)]])},
  soak1:{type:'list', cls:'stack', title:'Right Soak #1', rows:[['Eggs: "Spread in"',J(S1E),P('soaks',2)],['Filler: "Get in"',J(S1F),P('soaks',3)]]},
  soak2:{type:'list', cls:'stack', title:'Left Soak #2', rows:[['Eggs: "Spread in"',J(S2E),P('soaks',4)],['Filler: "Get in"',J(S2F),P('soaks',5)]]},
  sides:{type:'list', cls:'stack', title:'Sides: 2:54', rows:[[`Left: go ${mk('square')}`,J(LEFT),P('sides',1)],[`Right: go ${mk('moon')}`,J(RIGHT),P('sides',2)]]},
  small:{type:'list', cls:'stack', title:'Small eggs: 3:42', rows:[['Left side',J(SMALL.L),P('ledge',6)],['Right side',J(SMALL.R),P('ledge',7)]]},
  big:{type:'list', title:'Big eggs: 4:20, cauldron 4:32', rows:[['Left far',BIG.L.far,P('bigeggs',2)],['Left close',BIG.L.close,P('bigeggs',2)+3],['Right far',BIG.R.far,P('bigeggs',3)],['Right close',BIG.R.close,P('bigeggs',3)+1.5]]},
  kicks:{type:'list', cls:'stack', title:'Anguished Cry: kick and mark, then backups', rows:KICK.map((q,i)=>[mk(q[0]),`${q[1]}, then ${q[2]}, ${q[3]}`,i<2?P('bigeggs',6)+(i?3.4:0):P('bigeggs',7)+(i>2?2.6:0)])},
  groups:{type:'list', cls:'stack', title:'Intermission: preposition at 5:37', rows:Object.keys(GROUPS).map((g,i)=>[gc(g,`${GNAME[g]}: `)+mk(GMARK[g]),J(GROUPS[g]),P('inter',2+i)])},
  patterns:{type:'list', cls:'stack', title:'Slam order', rows:PATTERNS.map((p,i)=>['Pattern '+(i+1),p.map(([m,g])=>gc(g,CAPW(m))).join(', '),i?P('inter',7):P('inter',5)])},
  bites:{type:'list', cls:'stack', title:"Serpent's Bite: who leeches", rows:BITES.map((b,i)=>[`Soak ${i+1}: ${b.at}, ${b.plat} platform`,`${J(b.main)}. Backup: ${J(b.bk)}`,P('p3',[4,7,9][i])])}
};

/* ---------------- the choreography ---------------- */
let SHAT=1e9; const SINK={};
function choreo(){
  const go=(n,t0,t1,p,via)=>mv(I(n),t0,t1,p,via||[]);
  const allHit=(t,col,str=.6,L=ALL)=>L.forEach((x,j)=>hit(t+j*.008,x,col,str));
  const bursts=[], carries=[], slams=[], cw=[], bubbles=[], rawl=[];
  ROOM.cues={slams,bubbles,wings:[]};
  const burst=(t,p,col,r=6)=>bursts.push([t,p,col,r]);
  const carry=(n,t0,t1,big)=>carries.push([I(n),t0,t1,big]);
  const slam=(t0,t1,p,col='#8fe9ff')=>{ slams.push([t0,t1,p,col]); shake(t1,.35,.5); burst(t1,p,col,11); allHit(t1+.05,col,.4); };
  const bubble=(t0,t1,who)=>{ bubbles.push([t0,t1,who]); channel(t0,t1,'Fester Burst','fester',{col:'#c8f06a',secs:0}); burst(t1,posOf(who,t1),'#c8f06a',13); allHit(t1+.05,'#c8f06a',.5); };
  const cwave=(t0,t1,a0,b0,a1,b1,small)=>cw.push([t0,t1,a0,b0,a1,b1,small]);
  const EG=Array.from({length:15},(_,i)=>'g'+(i+1));
  const egg=(k,p,t)=>{ mv(EG[k],t-.3,t-.29,p); show(EG[k],t,1); };
  const cluster=(c,k,n,r=1.35)=>add(c,pol(k*137.5,r*Math.sqrt(k+.6)));
  // a ghost of the tail fires at the Wretch and the tank on the tail steps in front; later the tail comes up beside the soaks
  const beams=[];
  const ghostBeam=(t0,t1,gh,bm,tank,at)=>{ const B0=t0+1.5, B1=Math.max(B0+1.6,t1);
    mv('tailg',t0,t0+.01,gh); face('tailg',t0,[0,0]); show('tailg',t0+.4,.5); go(tank,t0+.3,B0,bm); beams.push([B0,B1,gh,tank]);
    for(let i=0;i<4;i++) hit(B0+.2+i*(B1-B0-.2)/4,I(tank),'#c9a6ff',.9); show('tailg',B1,0);
    lab(t0+.5,B0-.1,'A ghost of her tail fires at the Wretch','tailg',0,-4,'#d9c2ff'); lab(B0,B1,at+'  '+tank+' blocks the beam',I(tank),0,34,'#d9c2ff'); names(IDS([tank]),t0,B1+.5); return B1; };
  const tailUp=(t0,t1,tailAt,spot,tank,then)=>{ show('tail',t0+.2,0); burst(t0+.2,posOf('tail',t0),'#9fe870',8); mv('tail',t0+.6,t0+.61,tailAt); face('tail',t0+.6,[0,0]);
    show('tail',t1,1); burst(t1,tailAt,'#9fe870',9); shake(t1,.25,.4); lab(t1+.1,then,'Her tail comes up beside the soaks: '+tank+' goes with it',spot,0,-34,'#dff7c9'); names(IDS([tank]),t0,then); };
  draw(t=>beams.forEach(([a,b,gh,tank])=>{ const v=env(t,a,b,.25,.2); if(v<=0) return; const p=posOf(I(tank),t);
    beam(gh,p,6,'#b48cff',v*.45); beam(gh,p,1.6,'#efe2ff',v*.9); ring(p,3+.4*Math.sin(t*10),'#d9c2ff',v,{w:.45,glow:1,fill:.15}); }));

  track('boss',BN); face('boss',0,[0,0]); track('tail',TLP); face('tail',0,[0,6]);
  ALLN.forEach(n=>{ track(I(n),BASE[n]); show(I(n),0,0); });
  track('tailg',GH1); show('tailg',0,0); face('tailg',0,[0,0]);
  EG.concat(['bLf','bLc','bRf','bRc','wre','wdL','wdR','d1','d2','d3','d4','sh1','sh2']).forEach(x=>{ track(x,[0,0]); show(x,0,0); });
  const SL1=P('soaks',4)-.35, SL2=P('soaks',6)+.5;

  /* ---------------- 1. Ula'tek ---------------- */
  const i0=P('intro',0);
  titleCard({t0:.3, t1:P('intro',1)-.4, kicker:'The Venomous Abyss, Mythic', name:"Ula'tek", chips:[['Three stages and an intermission',i0+1.2],['Nearly all of it: <b>eggs</b>',i0+3]]});
  cam(0,0,0,74,24,0,-24); cam(.4,P('intro',1)-.8,12,128,48,0,-4);
  cam(P('intro',2)-.4,2.4,0,246,56,0,4); cam(P('intro',3)-.4,2.4,0,132,64,0,0); cam(P('intro',5)-.4,2.6,-12,128,50,0,-2);
  card('phases',P('intro',1)-.2,E('intro')-.3);
  lab(P('intro',1)+.3,P('intro',2)-.2,'Stage one: the main platform',[0,0],0,-10,'#dff7c9');
  lab(P('intro',2)+.3,P('intro',3)-.2,'Left ledge',[-75,2],0,-10,'#9fd0ff'); lab(P('intro',2)+.3,P('intro',3)-.2,'Right ledge',[75,2],0,-10,'#9fd0ff');
  lab(P('intro',3)+.3,P('intro',4)-.2,'Eight soaks, one at each marker',[0,0],0,-10,'#d9b8ff');
  ['N','W','S','E'].forEach((q,i)=>lab(P('intro',4)+.4+i*.5,P('intro',5)-.2,String(i+1),toward(PCS[q],[0,0],9),0,0,'#ffb3a8'));
  draw(t=>{ const a=env(t,P('intro',1),P('intro',2)-.2,.4,.4); if(a>0) ring([0,0],RC,'#9fe870',a*.8,{w:.6,glow:.6});
    const l=env(t,P('intro',2),P('intro',3)-.2,.4,.4); if(l>0){ patch([-75,2],20,'#9fd0ff',l*.6,.12); patch([75,2],20,'#9fd0ff',l*.6,.12); arrow([-30,11],[-56,0],'#9fd0ff',l,{w:.8,head:3}); arrow([30,11],[56,0],'#9fd0ff',l,{w:.8,head:3}); }
    const m=env(t,P('intro',3),P('intro',4)-.2,.4,.4); if(m>0) Object.keys(MK).forEach((n,i)=>ring(IN(n),7,MKC[n],m*(.6+.3*Math.sin(t*4+i)),{w:.4,dash:1.2,sp:.5}));
    const q=env(t,P('intro',4),P('intro',5)-.2,.4,.4); if(q>0){ beam(pol(225,A),pol(45,A),.6,'#ff6b5e',q*.8); beam(pol(135,A),pol(315,A),.6,'#ff6b5e',q*.8); } });

  /* ---------------- 2. The room ---------------- */
  const r0=S('room'); ALL.forEach(x=>show(x,r0+.4,1)); metersOn(r0+.6,S('recap')-.3);
  cam(r0-.3,2.4,0,132,66,0,0); cam(P('room',2)-.3,2.2,0,86,40,4,-24); cam(P('room',4)-.3,2.2,0,128,62,0,-2);
  [['star','circle'],['skull','moon'],['diamond','triangle'],['square','cross']].forEach((pr,i)=>pr.forEach(m=>lab(P('room',1)+i*(PE('room',1)-P('room',1))/4.4,P('room',2)-.2,CAPW(m),toward(MK[m],[0,0],-1),0,i===2?26:-26,MKC[m])));
  lab(P('room',2)+.3,P('room',4)-.2,"Ula'tek",'boss',0,-8,'#dff7c9'); lab(P('room',2)+1.6,P('room',4)-.2,'Her tail','tail',40,-4,'#dff7c9');
  names(IDS(TANKS),P('room',3),E('room')); lab(P('room',3)+.3,P('room',4)-.2,'One tank in front of her, one on her tail',[5,-32],0,40,'#b9d8ff');
  lab(P('room',4)+.3,E('room')-.3,'Everyone else: loosely spread',[0,4],0,-80,'#dcc8ff');
  draw(t=>{ const a=env(t,P('room',0)+.3,P('room',2)-.2,.4,.4); if(a>0) Object.keys(MK).forEach(n=>ring(MK[n],3.4,MKC[n],a,{w:.35,glow:.8}));
    const b=env(t,P('room',3),P('room',4)-.2,.3,.3); if(b>0) ['mt','ot'].forEach(x=>ring(posOf(x,t),2,'#66b3ff',b,{w:.4,glow:1}));
    const m=env(t,P('room',4),E('room')-.2,.3,.3); if(m>0) patch([0,4],22,'#b9a3ff',m*.5,.1); });

  /* ---------------- 3. Egg rules ---------------- */
  const e0=P('eggs',0), BRK=PE('eggs',0)-.6; rw('eggs',S('eggs')+.15);
  CARR.forEach((n,k)=>egg(k,EGGP[n],e0+.2+k*.09));
  cam(P('eggs',1)-.4,2.2,0,62,54,DZ[0],DZ[1]-1);
  CARR.forEach(n=>burst(BRK,EGGP[n],'#e9f2e2',3.4));
  lab(e0+.5,BRK,'Eight eggs, each in a hardened shell',[0,0],0,-20,'#e9f2e2'); lab(BRK+.1,P('eggs',1)-.3,'Shells broken',[0,0],0,-20,'#bfe89a');
  const e2=P('eggs',2), V2=e2+3, e3=P('eggs',3), V3=e3+2.6, e4=P('eggs',4), V4=e4+4.2, e5=P('eggs',5);
  burst(V2,DZ,'#ff4d4d',7); flt(V2+.05,DZ,'Vipers','r'); burst(V3,DZ,'#ff4d4d',7); flt(V3+.05,DZ,'Viper','r'); burst(V4,DZ,'#8fe9ff',10); flt(V4+.1,add(DZ,[2,1]),'Rawling','g'); shake(V4,.3,.4);
  lab(P('eggs',1)+.3,e2-.2,'Carrying: heavy damage every second',DZ,0,-46,'#bfe89a');
  lab(e2+.3,e3-.2,'Two carriers within 3 yards: Vipers',DZ,0,-56,'#ff9a90');
  lab(e3+.3,e4-.2,'A wave through a carrier: a Viper',DZ,0,-56,'#ff9a90');
  lab(e4+.3,e5-.2,'Popped in a tentacle soak: a weak Rawling',DZ,0,-96,'#8fe3a8');
  lab(e5+.3,E('eggs')-.3,'After it pops: triple egg damage for 20 s',DZ,0,-46,'#ffe1a6');
  const ghost=(p,a,col='#9fe870')=>{ ring(p,1.5,col,a,{w:.3,fill:.25}); ring(p,.55,'#fff',a,{w:.2,fill:.8}); };
  draw(t=>{ const s=env(t,e0+.3,BRK,.3,.1); if(s>0) CARR.forEach(n=>ring(EGGP[n],2.1,'#e9f2e2',s,{w:.35,glow:.6,fill:.12}));
    const a1=env(t,P('eggs',1),e2-.2,.3,.3); if(a1>0){ ghost(DZ,a1); ring(DZ,2.4+.5*Math.sin(t*7),'#ff655a',a1*.7,{w:.25}); }
    const a2=env(t,e2,V2,.3,.05); if(a2>0){ const d=lerp(7,1.3,eio(clamp((t-e2-.6)/2.2))); ghost(add(DZ,[-d,0]),a2); ghost(add(DZ,[d,0]),a2); if(d<3) ring(DZ,3.2,'#ff4d4d',a2,{w:.4,glow:1}); }
    const a3=env(t,e3,V3+.4,.3,.3); if(a3>0){ const u=clamp((t-e3-.4)/4.4), x=DZ[0]-13+26*u; if(t<V3) ghost(DZ,a3); beam([x,DZ[1]-9],[x,DZ[1]+9],3,'#4fd66a',a3*.55); beam([x+1.6,DZ[1]-9],[x+1.6,DZ[1]+9],.4,'#c8ffb0',a3); }
    const a4=env(t,e4,V4,.3,.05); if(a4>0){ const k=clamp((t-e4-.5)/(V4-e4-.5)); ring(DZ,8.5,'#8fe9ff',a4,{w:.4,dash:1.1,sp:.5,fill:.08}); ring(DZ,8.5*k,'#8fe9ff',a4*.5,{w:.1,fill:.22}); ghost(add(DZ,[2,1]),a4); [[-3,2],[-1,-4],[4,-3],[-4,-2]].forEach(o=>ring(add(DZ,o),.9,'#cfd6d2',a4*.8,{w:.2,fill:.5})); }
    const a5=env(t,e5,E('eggs')-.3,.3,.3); if(a5>0){ ring(DZ,1.5,'#ffb366',a5,{w:.3,fill:.2}); ring(DZ,2.6+.5*Math.sin(t*6),'#ff655a',a5*.8,{w:.3,dash:.7,sp:1}); } });

  /* ---------------- 4. Pick up egg ---------------- */
  const pk=S('pickup'), GO=P('pickup',0)+.9; rw('pickup',pk+.15);
  cam(pk-.3,2.2,0,132,68,0,0);
  CARR.forEach((n,k)=>{ go(n,GO+k*.08,GO+1.7+k*.08,EGGP[n]); show(EG[k],GO+1.6+k*.08,0); carry(n,GO+1.7+k*.08,IN1(n)?SL1:SL2); });
  names(IDS(CARR),P('pickup',0),E('soaks')); card('pick',P('pickup',2)-.2,E('pickup')-.2);
  lab(P('pickup',0)+.3,P('pickup',1)-.2,'0:30  "pick up egg"',[0,0],0,-10,'#bfe89a');
  [['MELEE',[0,-21]],['LEFT',[-22,-8]],['RIGHT',[22,-8]],['FAR',[0,22]]].forEach(([s,p])=>lab(P('pickup',1)+.3,P('pickup',5)-.2,s,p,0,0,'#ffffff'));
  PICK.forEach(q=>{ lab(P('pickup',2)+.2,P('pickup',3)-.2,'centre',I(q[1]),0,24,'#ffe1a6'); lab(P('pickup',2)+.2,P('pickup',3)-.2,'edge',I(q[2]),0,24,'#ffe1a6'); });
  lab(P('pickup',5)+.3,P('pickup',6)-.2,'One egg in your quadrant: the centre carrier finds a spare',[0,0],0,-10,'#ffe1a6');
  names(IDS(PICKB),P('pickup',6),E('pickup')); lab(P('pickup',6)+.3,E('pickup')-.3,'Backups',I(PICKB[Math.min(2,PICKB.length-1)]),0,30,'#ffcf9a');
  draw(t=>{ const q=env(t,P('pickup',1),E('pickup')-.2,.4,.4); if(q>0){ beam(pol(225,A),pol(45,A),.35,'#ffffff',q*.7); beam(pol(135,A),pol(315,A),.35,'#ffffff',q*.7); }
    const b=env(t,P('pickup',6),E('pickup')-.2,.3,.3); if(b>0) PICKB.forEach(n=>ring(posOf(I(n),t),2,'#ffb366',b,{w:.34,dash:.6,sp:.8})); });

  /* ---------------- 5. Fester Burst ---------------- */
  const f0=P('fester',0), f1=P('fester',1), f2=P('fester',2), FBT=PE('fester',3)+.1; rw('fester',S('fester')+.15);
  cam(S('fester')-.3,2.2,0,112,62,4,8); cam(f2-.3,2.2,0,64,58,FB1[0],FB1[1]);
  mv('wre',f0,f0+.01,WOMB); show('wre',f0+1.4,1); mv('wre',f0+2,PE('fester',0),FB1); face('wre',f0,90);
  lab(f0+.2,f0+1.8,'Toxic Womb',WOMB,0,-40,'#c8f06a'); lab(f0+2,f1-.2,'Blightscale Wretch: pulled to the first soak','wre',0,-6,'#c8f06a');
  CARR.forEach((n,k)=>go(n,f1+.5+k*.06,f2+1.4+k*.06,add(FB1,FOFF[n])));
  FILLS.forEach((n,k)=>go(n,f2+.2+k*.05,f2+2.4+k*.05,add(FB1,FSOUTH[k%6])));
  FILLN.forEach((n,k)=>go(n,f2+.2+k*.05,f2+2.4+k*.05,add(FB1,FNORTH[k%6])));
  ghostBeam(f0+1.6,f1+1.2,GH1,BM1,TK2,'0:15');
  bubble(f1+.6,FBT,'wre');
  lab(f1+.4,f2-.2,'0:37  Fester Burst: 10 yards','wre',0,-6,'#c8f06a'); lab(f2+.3,P('fester',3)-.2,'Everyone inside the bubble',FB1,0,-150,'#dff7c9');
  lab(P('fester',3)+.3,FBT,'"Spread around add": more than 3 yards apart',FB1,0,-150,'#bfe89a');
  lab(P('fester',4)+.3,E('fester')-.3,'One bubble per Wretch: it dies before the next',FB1,0,-150,'#ffe1a6');
  draw(t=>{ const w=env(t,f0+.1,f0+1.7,.2,.3); if(w>0) ring(WOMB,7,'#c8f06a',w,{w:.35,dash:1,sp:.6,fill:.1}); });

  /* ---------------- 6. Tentacle soaks ---------------- */
  const so=S('soaks'); rw('soaks',so+.15);
  cam(so-.3,2,0,92,60,14,0); cam(P('soaks',2)-.5,2,0,78,60,17,0); cam(P('soaks',8)-.3,2.2,0,132,68,0,0);
  card('soak1',P('soaks',2)-.2,P('soaks',7)-.2); card('soak2',P('soaks',4)-.2,P('soaks',7)-.2);
  S1E.forEach((n,k)=>go(n,P('soaks',2)+.3+k*.06,P('soaks',2)+1.9+k*.06,add(SK1,pol(90+k*72,5.2))));
  S1F.forEach((n,k)=>go(n,P('soaks',3)+.3+k*.06,P('soaks',3)+1.9+k*.06,k<4?add(SK1,pol(126+k*72,7.3)):SK1));
  S2E.forEach((n,k)=>go(n,P('soaks',4)+.3+k*.06,P('soaks',4)+1.9+k*.06,add(SK2,pol(90+k*120,4.6))));
  S2F.forEach((n,k)=>go(n,P('soaks',5)+.3+k*.06,P('soaks',5)+1.9+k*.06,add(SK2,pol(30+k*60,7.3))));
  tailUp(P('soaks',0),P('soaks',0)+2,TE,TTE,TK2,P('soaks',2)-.2); go(TK2,P('soaks',0)+.6,P('soaks',0)+2.6,TTE);
  slam(P('soaks',0)+1.4,SL1,SK1); slam(P('soaks',0)+1.9,SL2,SK2);
  S1E.forEach((n,k)=>{ burst(SL1+.1,add(SK1,pol(90+k*72,5.2)),'#bfe89a',2.6); if(k%2===0) flt(SL1+.15+k*.05,I(n),'Rawling','g'); });
  S2E.forEach((n,k)=>{ burst(SL2+.1,add(SK2,pol(90+k*120,4.6)),'#bfe89a',2.6); if(k%2===0) flt(SL2+.15+k*.05,I(n),'Rawling','g'); });
  names(IDS(S1F),P('soaks',3),SL1+.6); names(IDS(S2F),P('soaks',5),SL2+.6);
  lab(P('soaks',0)+1.6,SL1,'Right Soak #1  0:40',SK1,0,96,'#8fe9ff'); lab(P('soaks',0)+2.1,SL2,'Left Soak #2  0:43',SK2,0,-96,'#8fe9ff');
  lab(P('soaks',1)+.3,P('soaks',2)-.2,'More players inside: less damage to the raid',SOAKLAB,-150,0,'#dff7c9');
  lab(P('soaks',6)+.9,P('soaks',7)-.2,'Eggs popped: Rawlings',SOAKLAB,0,0,'#8fe3a8');
  lab(P('soaks',7)+.3,P('soaks',8)-.2,'Soaked #1: does not count for #2',SK1,0,96,'#ff9a90');
  [['moon','#1'],['skull','#2'],['cross','or #1'],['square','or #2']].forEach(([m,s],i)=>lab(P('soaks',8)+.5+(i>1?2.2:0),E('soaks')-.3,s+' at '+m,IN(m),0,i%2?-64:64,MKC[m]));
  draw(t=>{ const g=env(t,P('soaks',7),P('soaks',8)-.2,.3,.3); if(g>0) S1E.concat(S1F).forEach(n=>ring(posOf(I(n),t),1.9,'#ff655a',g,{w:.3,dash:.6,sp:.8}));
    const al=env(t,P('soaks',8)+.3,E('soaks')-.2,.3,.3); if(al>0){ ['moon','skull'].forEach(m=>ring(IN(m),8.5,MKC[m],al,{w:.4,dash:1.1,sp:.5,fill:.07})); const a2=env(t,P('soaks',8)+2.5,E('soaks')-.2,.3,.3); ['cross','square'].forEach(m=>ring(IN(m),8.5,MKC[m],a2,{w:.4,dash:1.1,sp:.5,fill:.07})); } });

  /* ---------------- 7. Caustic Waves ---------------- */
  const w0=S('waves'), wa=P('waves',0), wb=P('waves',1), wc=P('waves',2), wd=P('waves',3), FB2=PE('waves',2)-.2; rw('waves',w0+.15);
  ALLN.forEach((n,k)=>go(n,w0+.2+k*.03,w0+2.4+k*.03,n===TK2?TTE:BASE[n])); show('wre',w0+1.2,0); burst(w0+1.2,FB1,'#c8f06a',5); lab(w0+.3,w0+2.6,'The Wretch dies here',FB1,0,-10,'#dff7c9');
  // each cast is a row of five crescents with gaps between them: the raid goes to the far side and stands in the gaps as the row passes
  const GAPS=[-13.2,-2.4,8.4,19.2], gapY=n=>{ const y=BASE[n][1]*.9; return GAPS.reduce((b,g)=>Math.abs(g-y)<Math.abs(b-y)?g:b)+(ALLN.indexOf(n)%3-1)*.7; };
  const back=ALLN.filter(n=>BASE[n][1]>-22), east=n=>[6+(BASE[n][0]+36)/72*22,gapY(n)], west=n=>[-6-(36-BASE[n][0])/72*22,gapY(n)];
  // she pulls one wing back and the wave rolls down that side of the platform; the next comes from the other wing; on Mythic the tail adds three
  const WV1=wa+3, WV2=wb+2.6, TW=wb+7;
  // Frame the lifted feathers and the opposite escape lanes at the same time.
  cam(w0-.85,1.35,0,189,61,0,-12);
  cam(wc-.5,1.9,0,87,54,2,-24);
  cam(wd-.3,1.8,0,117,51,6,-18);
  ROOM.cues.wings.push([wa+.6,WV1,-1],[wb+.2,WV2,1]);
  cwave(WV1,WV1+4.2,[-33,-24],[-33,30],[33,-24],[33,30]); back.forEach((n,k)=>go(n,wa+1.2+k*.03,wa+2.7+k*.03,east(n)));
  cwave(WV2,WV2+4.2,[33,-24],[33,30],[-33,-24],[-33,30]); back.forEach((n,k)=>go(n,wb+.5+k*.03,wb+2.1+k*.03,west(n)));
  [[-7.8,180],[3,180],[13.8,180]].forEach(([y,a],i)=>{ const c=[40,y], e=add(c,pol(a,76)), n=pol(a+90,4); cwave(TW+i*1.1,TW+i*1.1+3,add(c,n),add(c,[-n[0],-n[1]]),add(e,n),add(e,[-n[0],-n[1]]),1); });
  lab(wa+.8,WV1+.6,'Left wing pulled back: a row of waves crosses from the left',[-19,-30],0,-30,'#ff9a90'); lab(wa+1.8,WV1+3.6,'Far side, in the gaps',[19,-2.4],0,-40,'#8fe3a8');
  lab(wb+.3,WV2+.6,'Right wing next: cross back',[19,-30],0,-30,'#ff9a90'); lab(wb+1,WV2+3.6,'Far side, in the gaps',[-19,-2.4],0,-40,'#8fe3a8');
  lab(TW-.4,TW+4.8,'Her tail casts too: single waves (three on Mythic)',[24,-16],0,0,'#ffe1a6');
  draw(t=>{ [[wa+.6,WV1+.2,-1],[wb+.2,WV2+.2,1]].forEach(([a,b,sx])=>{ const v=env(t,a,b,.3,.3); if(v<=0) return; ring([sx*13,-41],5+.6*Math.sin(t*9),'#ff655a',v,{w:.5,glow:1}); beam([sx*33,-24],[sx*33,30],1.2,'#ff4d4d',v*(.5+.3*Math.sin(t*8))); [-13.2,8.4].forEach(y=>arrow([sx*30,y],[sx*12,y],'#ff9a90',v*.9,{w:.7,head:2.6})); });
    [[wa+1.4,WV1+4,1],[wb+.8,WV2+4,-1]].forEach(([a,b,sx])=>{ const v=env(t,a,b,.3,.3); if(v>0) GAPS.forEach(y=>beam([sx*4,y],[sx*30,y],3.2,'#8fe3a8',v*.13)); });
    const tv=env(t,TW-.5,TW+.6,.3,.3); if(tv>0) ring(TE,4+.5*Math.sin(t*9),'#ffe1a6',tv,{w:.45,glow:1}); });
  ALLN.filter(n=>!TANKS.includes(n)).forEach((n,k)=>go(n,wd+.2+k*.03,wd+2.2+k*.03,BASE[n]));
  const MW=wd+.9, SWP=wd+4.4; go(TK1,MW,MW+.5,[0,-21]); go(TK1,MW+.9,MW+1.9,TB); for(let i=0;i<7;i++) hit(MW+.2+i*.4,I(TK1),'#ff8a7a',.9);
  badge(I(TK1),MW+.3,SWP+2.6,t=>String(Math.min(8,1+Math.floor((t-MW-.3)/.4))));
  go(TK1,SWP,SWP+2.6,TTE,[[22,-22]]); go(TK2,SWP,SWP+2.6,TB,[[16,-16]]);
  lab(wc+.3,FB2,'Wretch already dead: no second bubble at 1:07',[0,0],0,-10,'#dff7c9');
  lab(MW,SWP-.2,"Mother's Wrath (0:27, 1:37): Stone Venom stacks",I(TK1),0,40,'#ffb3a8'); lab(SWP,P('waves',4)-.2,'1:01  '+TK2+' taunts her: the tanks trade places',[18,-18],0,0,'#ffe1a6');
  lab(P('waves',4)+.3,E('waves')-.3,'A new Wretch hatches with the second eggs',WOMB,0,-10,'#dff7c9');
  names(IDS(TANKS),wd,E('waves'));

  /* ---------------- 8. The second egg set ---------------- */
  const s20=P('set2',0), s21=P('set2',1), s22=P('set2',2), s23=P('set2',3), s24=P('set2',4), s25=P('set2',5), s26=P('set2',6), s27=P('set2',7), FB3T=PE('set2',1)+.2, SL3=s25+3, SL4=s25+4.3, FB4T=s26+2.8; rw('set2',S('set2')+.15);
  cam(S('set2')-.3,2,0,132,68,0,0); cam(s21-.3,2.2,0,70,58,FB3[0],FB3[1]); cam(s22+.1,2,0,132,68,0,0); cam(s24-.3,2.2,0,84,58,0,18); cam(s27-.3,2.4,0,104,48,0,-12);
  // Eggs can be visible during the wave sequence, well before the pickup call.
  CARR.forEach((n,k)=>egg(k,EGGP[n],wd+.6+k*.08)); mv('wre',s20,s20+.01,WOMB); show('wre',s20+1,1); mv('wre',s20+1.6,s21,FB3);
  const C2=n=>IN1(n)?SL3:SL4;
  PICK[0].slice(1).forEach((n,k)=>{ go(n,s20+1.2,s20+2.4,EGGP[n]); show(EG[CARR.indexOf(n)],s20+2.3,0); carry(n,s20+2.4,C2(n)); });
  CARR.forEach((n,k)=>go(n,s20+2.9+k*.05,s21+1.3+k*.05,add(FB3,FOFF[n])));
  const GB2=ghostBeam(s20+1.2,s21-.6,GH2,BM2,TK1,'1:24'), fill2=(n,p)=>n===TK1?go(n,GB2+.1,Math.max(GB2+1.2,s21+1.6),p):go(n,s20+2.9,s21+1.4,p);
  FILLS.forEach((n,k)=>fill2(n,add(FB3,FSOUTH[k%6])));
  FILLN.forEach((n,k)=>fill2(n,add(FB3,FNORTH[k%6])));
  bubble(s21+.3,FB3T,'wre');
  CARR.filter(n=>!PICK[0].includes(n)).forEach((n,k)=>{ go(n,s22+.4+k*.06,s22+2.6+k*.06,EGGP[n]); show(EG[CARR.indexOf(n)],s22+2.5+k*.06,0); carry(n,s22+2.6+k*.06,C2(n)); });
  ROOM.cues.wings.push([s23+.2,s23+2.6,-1]);
  cam(s23-.65,1.05,0,189,61,0,-12);
  cwave(s23+2.6,s23+5.4,[-36,-36],[-36,-20],[36,-36],[36,-20],2);
  S1E.forEach((n,k)=>go(n,s23+.4+k*.06,s24+1+k*.06,add(SK3,pol(90+k*72,5.2))));
  S2E.forEach((n,k)=>go(n,s23+.6+k*.06,s24+1.4+k*.06,add(SK4,pol(90+k*120,4.6))));
  S1F.forEach((n,k)=>go(n,s23+.5+k*.06,s24+1.4+k*.06,k<4?add(SK3,pol(126+k*72,7.3)):SK3));
  tailUp(s23,s24,TSO,TTS,TK2,s25-.2); if(!S1F.includes(TK2)&&!S2F.includes(TK2)) go(TK2,s23+.5,s24+1.4,TTS);
  lab(s21+.3,s22-.2,'1:46  '+TK1+' taunts her back',[0,-30],0,0,'#ffe1a6');
  S2F.forEach((n,k)=>go(n,s23+.5+k*.06,s24+1.6+k*.06,add(SK4,pol(30+k*60,7.3))));
  UNSOAKED.forEach((n,k)=>go(n,s23+.5,s24+1.4,[k*3,20]));
  slam(s24+.3,SL3,SK3); slam(s24+.8,SL4,SK4);
  S1E.forEach((n,k)=>burst(SL3+.1,add(SK3,pol(90+k*72,5.2)),'#bfe89a',2.6)); S2E.forEach((n,k)=>burst(SL4+.1,add(SK4,pol(90+k*120,4.6)),'#bfe89a',2.6));
  show('wre',s26+.8,0); burst(s26+.8,FB3,'#c8f06a',5);
  cwave(FB4T+.5,FB4T+2.9,[1,-10],[36,-10],[1,40],[36,40],3); ALLN.forEach((n,k)=>{ const p=posOf(I(n),FB4T+.3); go(n,FB4T+.3+k*.02,FB4T+1.5+k*.02,[-Math.abs(p[0])-2.5,p[1]]); });
  ALLN.forEach((n,k)=>go(n,s27+.2+k*.03,s27+2.6+k*.03,n===TK2?TTS:n===TK1?TB:BASE[n]));
  names(IDS(CARR),s20,SL4+.5);
  lab(s20+.4,s21-.2,'Eggs already down • Ranged wait for Fester',[0,0],0,-10,'#bfe89a'); lab(s20+1.2,s21-.2,'Pulled to the first soak, at triangle','wre',0,-6,'#c8f06a');
  lab(s21+.3,FB3T,'1:48  "Spread around add"','wre',0,-6,'#c8f06a');
  lab(s22+.3,s23-.2,'1:50  ranged carriers "pick up egg"',[0,0],0,-10,'#bfe89a');
  lab(s23+.3,s24-.2,'Through the waves, to the south',[0,-19],0,0,'#9ff0c0');
  lab(s24+.5,SL3,'Right Soak #1  2:14',SK3,-40,96,'#8fe9ff'); lab(s24+1,SL4,'Left Soak #2  2:17',SK4,40,96,'#8fe9ff');
  lab(s26+.4,FB4T,'The Wretch dies: no second bubble',FB3,0,-10,'#dff7c9'); lab(FB4T+.4,s27-.2,'2:26  "dodge waves"',[14,10],0,0,'#9ff0c0');
  lab(s27+1.4,E('set2')-.3,'Rage of the Shackled: her heart takes double damage, 20 s','boss',0,-8,'#ffcf9a');
  draw(t=>{ const h=env(t,s27+1.2,E('set2')-.2,.4,.4); if(h>0) ring(BN,7+1.2*Math.sin(t*6),'#ffb366',h,{w:.6,glow:1,fill:.12}); });

  /* ---------------- 9. Sides ---------------- */
  const sd=S('sides'), sd1=P('sides',1), sd2=P('sides',2), sd3=P('sides',3); rw('sides',sd+.15);
  cam(sd-.3,2.4,0,132,66,0,0); cam(sd3-.3,2.6,0,274,62,0,0);
  show('boss',P('sides',0)+1,0); show('tail',P('sides',0)+1,0); burst(P('sides',0)+1,[0,-38],'#9fe870',12);
  card('sides',sd1-.2,E('sides')-.2);
  const ARR=(s,k)=>MIR[s]([-69-(k%5)*3.45,-8-Math.floor(k/5)*3.3]);
  // through a gateway: walk to one end, appear at the other, walk on. Returns when the player steps out.
  const gateTrip=(n,k,s,t,back)=>{ const a=MIR[s](back?GLL:GPL), b=MIR[s](back?GPL:GLL), t1=t+1.3+k*.12; go(n,t+k*.04,t1,a); mv(I(n),t1,t1+.25,b,[],{lin:1}); return t1+.25; };
  const gates=(t0,t1)=>draw(t=>{ const a=env(t,t0,t1,.4,.4); if(a<=0) return; ['L','R'].forEach(s=>{ const p=MIR[s](GPL), q=MIR[s](GLL);
    beam(p,q,.3,'#b48cff',a*.7,{dash:1.2,sp:2.4}); [p,q].forEach(c=>{ ring(c,2.7,'#b48cff',a,{w:.4,glow:1,fill:.22}); ring(c,1.5+.4*Math.sin(t*5),'#7dff9a',a*.8,{w:.2}); }); }); });
  LEFT.forEach((n,k)=>{ go(n,sd1+.4+k*.05,sd1+2.6+k*.05,cluster([-21,10],k)); { const o=gateTrip(n,k,'L',sd3+.5); go(n,o,o+1.6,ARR('L',k)); } });
  RIGHT.forEach((n,k)=>{ go(n,sd2+.4+k*.05,sd2+2.6+k*.05,cluster([21,10],k)); { const o=gateTrip(n,k,'R',sd3+.5); go(n,o,o+1.6,ARR('R',k)); } });
  names(IDS(LEFT),sd1,sd2); names(IDS(RIGHT),sd2,sd3);
  lab(P('sides',0)+.3,sd1-.2,'2:54  she dives','boss',0,-8,'#dff7c9');
  lab(sd1+.3,sd3-.2,'Left: "Go square"',MK.square,-30,60,MKC.square); lab(sd2+.3,sd3-.2,'Right: "Go moon"',MK.moon,30,60,MKC.moon);
  lab(sd3+.6,E('sides')-.3,'Left ledge',[-75,2],0,-60,'#9fd0ff'); lab(sd3+.6,E('sides')-.3,'Right ledge',[75,2],0,-60,'#9fd0ff');
  lab(P('sides',4)+.2,E('sides')-.3,'2:55  "Cookie": healthstone',[0,0],0,-10,'#8fe3a8'); allHit(P('sides',4)+.8,'#8fe3a8',.9);
  draw(t=>{ const a=env(t,sd1,sd3+.6,.3,.4); if(a>0) ring(MK.square,5,MKC.square,a,{w:.45,glow:1}); const b=env(t,sd2,sd3+.6,.3,.4); if(b>0) ring(MK.moon,5,MKC.moon,b,{w:.45,glow:1});
  });
  gates(sd3-.6,E('sides')-.3); names(IDS([GATE.L,GATE.R].filter(Boolean)),sd3-.6,sd3+1.6);
  ['L','R'].forEach(s=>lab(sd3-.3,sd3+3,'Gateway'+(GATE[s]?': '+GATE[s]:''),MIR[s](GPL),0,44,'#d9b8ff'));

  /* ---------------- 10. The ledges ---------------- */
  const l0=P('ledge',0), l1=P('ledge',1), l2=P('ledge',2), l3=P('ledge',3), l4=P('ledge',4), l5=P('ledge',5), l6=P('ledge',6), l7=P('ledge',7), l8=P('ledge',8), l9=P('ledge',9);
  const BK1=l4+3.4, BK2=PE('ledge',4)-.5, DEP=l8+4.4, SHL=l2+2.2; rw('ledge',S('ledge')+.15);
  cam(S('ledge')-.3,2.4,0,172,64,-76,0); cam(l7-.3,2.2,0,172,64,76,0); cam(l8-.3,2.2,0,158,64,-76,0);
  const SIDE={L:LEFT,R:RIGHT}, WD={L:'wdL',R:'wdR'}, EOFF={L:0,R:7}, SEC2=(s,k)=>MIR[s]([-69-(k%5)*3.45,27+Math.floor(k/5)*3.6]);
  const TETH={};
  ['L','R'].forEach(s=>{ const X=MIR[s], G=SIDE[s], sm_=SMALL[s], n1=sm_.filter(n=>!SMALL2[s].includes(n)), wd=WD[s], lp=s==='L'?l6:l7;
    mv(wd,sd,sd+.01,X([-66,0])); show(wd,sd+.4,1); mv(wd,l0,l0+3.2,X(WARD),[X([-73,-9]),X([-76,-16])]); face(wd,sd,s==='L'?0:180);
    n1.forEach((n,k)=>egg(EOFF[s]+k,X(N1[k]),sd+.4)); SMALL2[s].forEach((n,k)=>egg(EOFF[s]+n1.length+k,X(S2[k]),sd+.4));
    [['b'+s+'f',BFAR],['b'+s+'c',BCLOSE]].forEach(([b,p])=>{ mv(b,sd,sd+.01,X(p)); show(b,sd+.4,1); });
    G.forEach((n,k)=>{
      const lane=-69-k%5*3.45;
      go(n,l0+.35+k*.05,l0+3.8+k*.05,X([lane,-19-Math.floor(k/5)*3]),[X([lane,-15])]);
    });
    go(TANK[s],l0+3.9,l0+5.1,X(add(WARD,[3.4,1.5])));
    for(let k=0;k<3;k++) burst(SHL,X(N1[k]),'#e9f2e2',3.2);
    G.forEach((n,k)=>go(n,SHL+.3+k*.04,SHL+1.6+k*.04,X(add(WARD,pol(18+k*36,3.3)))));
    TETH[s]=G.filter(n=>n!==TANK[s]).slice(0,6);
    show(wd,l5+.6,0); burst(l5+.6,X(WARD),'#c58cff',6);
    // small eggs: everyone on the list walks to an egg, then to the cauldron, three yards apart
    n1.forEach((n,k)=>{ go(n,lp+.3+k*.06,lp+1.9+k*.06,X(N1[k])); show(EG[EOFF[s]+k],lp+1.8+k*.06,0); carry(n,lp+1.9+k*.06,DEP); });
    SMALL2[s].forEach((n,k)=>{ go(n,lp+.3+k*.06,lp+2.6+k*.06,X(S2[k]),[X([-70-k*3,-15]),X([-70-k*3,15])]); show(EG[EOFF[s]+n1.length+k],lp+2.5+k*.06,0); carry(n,lp+2.6+k*.06,DEP); });
    // Fan around the bowl from the two approaches, preserving each lane.
    sm_.forEach((n,k)=>{
      const j=n1.indexOf(n), south=SMALL2[s].indexOf(n);
      const angle=j<0?55+south*55:-j*180/(n1.length-1);
      const lane=j<0?[-71-south*9,12]:[N1[j][0],-12];
      go(n,l8+.5,l8+2.1,X(lane));
      go(n,l8+2.1,l8+2.65,X(j<0?lane:[-69.75-3.65*j,-10]));
      go(n,l8+2.65,l8+3.95,X(add(CA,pol(angle,7.5))));
    });
    burst(DEP,X(CA),'#9fe870',7); for(let k=0;k<5;k++) rawl.push([DEP,l9+3.6-k*.5,X(add(CA,pol(140+k*22,4+k%2*1.6)))]);
    G.forEach((n,k)=>{
      const lane=-69-k%5*3.45;
      const carrier=sm_.includes(n);
      const via=carrier?[X([n1.indexOf(n)>=Math.ceil(n1.length/2)?-86:-71,6]),X([lane,11]),X([lane,16])]:[X([-70,-15]),X([-70,8]),X([lane,16])];
      go(n,(carrier?DEP+.5:l8+.7)+k*.05,(carrier?DEP+2.6:l8+3.6)+k*.05,SEC2(s,k),via);
    });
  });
  channel(l1+.6,l1+3.2,'Malice','ledge',{col:'#c58cff',secs:0,stop:l1+2.3,stopText:'Interrupted'}); flt(l1+2.3,'wdL','Interrupted','g');
  allHit(l4+1.6,'#ffe1a6',1); allHit(BK1+.1,'#9fe870',.6); allHit(BK2+.1,'#9fe870',1.2); shake(BK2,.35,.5); flt(BK1+.1,'wdL','Blight Vein','r'); flt(BK2+.1,'wdL','Blight Vein ×5','r');
  flt(l9+3.2,I(ROSTER.find(r=>r[1]==='melee')[0]),'Potion','g'); allHit(l9+3.2,'#8fe3a8',.7);
  card('small',l6-.2,l9-.2); names(IDS(SMALL.L),l6,l8+1); names(IDS(SMALL.R),l7,l8+1);
  lab(l0+.3,l1-.2,'Doomscale Warden','wdL',0,-6,'#d9b8ff'); lab(l0+1.2,l1-.2,'Cauldron',CA,0,-36,'#9fe870');
  lab(l0+2,l1-.2,'1 • Warden corridor',[-76,-40],0,0,'#ffffff'); lab(l0+2.6,l1-.2,'2 • Close egg corridor',[-76,40],0,0,'#ffffff');
  lab(l1+.3,l2-.2,'Alive: the eggs are protected. Interrupt Malice','wdL',0,-6,'#d9b8ff');
  lab(l2+.3,SHL+.2,'First three shells: by 3:12',[-76,-25],0,-50,'#e9f2e2'); lab(SHL+.4,l3-.2,'Stack on the Warden','wdL',0,-6,'#ffe1a6');
  lab(l3+.4,l4-.2,'Grasping Fangs: six tethers','wdL',0,-6,'#ff9a90');
  lab(l4+.3,BK1,'3:25  "Defensives into Stack"','wdL',0,-6,'#ffe1a6'); lab(BK1+.2,BK2,'One break: Blight Vein on the whole raid','wdL',0,-6,'#ff9a90'); lab(BK2+.2,l5-.1,'3:33  the other five, together','wdL',0,-6,'#ff9a90');
  lab(l5+.8,l6-.2,'3:42  "Pick up Egg"',[-76,-8],0,-50,'#bfe89a'); lab(l7+.3,l8-.2,'The right ledge: the same, mirrored',[76,-8],0,-56,'#bfe89a');
  lab(l8+.5,DEP,'In lanes, 3 yards apart',[-74,2],-40,-40,'#bfe89a'); lab(DEP+.1,l9-.2,'Into the cauldron together',CA,0,-40,'#9fe870');
  lab(l9+.3,l9+3,'Rawlings: dead within 25 s',CA,0,-40,'#ff9a90'); lab(l9+3.2,E('ledge')-.3,'3:49  "Potion"',CA,0,-40,'#8fe3a8');
  draw(t=>{ const sh=env(t,sd+.5,SHL,.4,.1); if(sh>0) ['L','R'].forEach(s=>{ for(let k=0;k<3;k++) ring(MIR[s](N1[k]),2.1,'#e9f2e2',sh,{w:.35,glow:.6,fill:.12}); });
    ['L','R'].forEach(s=>TETH[s].forEach((n,k)=>{ const a=env(t,l3+.4,k?BK2:BK1,.3,.1); if(a>0) beam(MIR[s](WARD),posOf(I(n),t),.35,'#ff4d4d',a,{dash:.7,sp:1.4}); }));
    [BK1,BK2].forEach((b,i)=>{ const u=t-b; if(u>=0&&u<1.2) ['L','R'].forEach(s=>wave(MIR[s](WARD),eout(u/1.2)*(i?40:26),1.6,'#9fe870',(1-sm(u/1.2))*.8,.3)); });
    const ln=env(t,l8+.3,DEP,.3,.2); if(ln>0) [[-70,-20],[-76,-20],[-82,-20]].forEach((p,i)=>arrow(p,add(CA,[6-i*5.8,-6]),'#bfe89a',ln*.6,{w:.3,dash:1,head:1.4}));
    rawl.forEach(([a,b,p])=>{ const r=env(t,a,b,.2,.2); if(r>0){ ring(p,1.1,'#ff9a3d',r,{w:.25,fill:.6}); } }); });

  /* ---------------- 11. Big eggs and kicks ---------------- */
  const b0=P('bigeggs',0), b1=P('bigeggs',1), b2=P('bigeggs',2), b3=P('bigeggs',3), b4=P('bigeggs',4), b5=P('bigeggs',5), b6=P('bigeggs',6), b7=P('bigeggs',7), b8=P('bigeggs',8), DEPB=b4+3.4; rw('bigeggs',S('bigeggs')+.15);
  cam(S('bigeggs')-.3,2.2,0,176,65,-76,0); cam(b3-.3,2.2,0,176,65,76,0); cam(b4-.3,2.2,0,110,58,-73,0); cam(b7-.3,2.2,0,110,58,73,0); cam(b8-.3,2.4,0,274,62,0,0);
  const DP={d1:[-73,-5],d2:[-73,5],d3:[73,-5],d4:[73,5]}, DM={d1:KICK[0][0],d2:KICK[1][0],d3:KICK[2][0],d4:KICK[3][0]}, KP={d1:[-69,-5],d2:[-69,5],d3:[69,-5],d4:[69,5]};
  ['L','R'].forEach(s=>{ const X=MIR[s], t0=s==='L'?b2:b3, pe=s==='L'?PE('bigeggs',2):PE('bigeggs',3), fr=BIG[s].far, cl=BIG[s].close;
    go(fr,t0+.4,pe-.6,X(add(BFAR,[-1.6,1.4])),[X([-72,15]),X([-72,-15]),X([-72,-37])]); go(cl,pe-2.2,pe-.6,X(add(BCLOSE,[2.4,-1.4])));
    show('b'+s+'f',pe-.4,0); show('b'+s+'c',pe-.4,0); carry(fr,pe-.4,DEPB,1); carry(cl,pe-.4,DEPB,1);
    go(fr,b4+.3,b4+3.2,X(add(CA,[1,-4.5])),[X([-73,-36]),X([-76,-15])]); go(cl,b4+1.2,b4+3.2,X(add(CA,[1,4.5])),[X([-76,15])]); burst(DEPB,X(CA),'#ffe07a',8);
    SIDE[s].forEach((n,k)=>{
      if(n===fr||n===cl)return;
      const dest=n===TANK[s]?[-71,0]:[-67-(k%4)*2,6+Math.floor(k/4)*2];
      go(n,b4+.4+k*.04,DEPB+.15,X(dest),[X([-70-k%4*1.4,15])]);
    });
    go(fr,DEPB+.5,DEPB+2,X([-68,-4])); go(cl,DEPB+.5,DEPB+2,X([-68,4])); });
  Object.keys(DP).forEach(d=>{ mv(d,DEPB-.2,DEPB-.19,DP[d]); show(d,DEPB+.2,1); face(d,DEPB,d<'d3'?180:0); lab(b5+.3,S('inter')-.2,CAPW(DM[d]),d,0,-4,MKC[DM[d]]); });
  KICK.forEach(q=>{ const d=Object.keys(DM).find(x=>DM[x]===q[0]); go(q[1],b5+.6,b5+1.8,KP[d]); });
  channel(b5+1,b5+3.6,'Anguished Cry','bigeggs',{col:'#6fd6e8',secs:0,stop:b5+2.8,stopText:'Interrupted'}); ['d1','d2','d3','d4'].forEach(d=>flt(b5+2.8,d,'Interrupted','g'));
  card('big',b1-.2,b4+3); card('kicks',b5+.6,S('inter')-.3);
  names(IDS([BIG.L.far,BIG.L.close]),b2,DEPB+.5); names(IDS([BIG.R.far,BIG.R.close]),b3,DEPB+.5); names(IDS(KICK.map(q=>q[1])),b5,b8);
  lab(b0+.3,b2-.2,'Far egg','bLf',0,-4,'#ffe07a'); lab(b0+.3,b2-.2,'Close egg','bLc',0,-4,'#ffe07a');
  lab(b0+2.6,b1-.2,'Big eggs last: picking one up starts the small eggs hatching',[-76,2],0,-60,'#ffe1a6');
  lab(b1+.3,b2-.2,'Pick up 4:20, cauldron 4:32',CA,0,-40,'#ffe07a');
  lab(b2+.3,PE('bigeggs',2),'About 4:10: back to the first section',I(BIG.L.far),0,-34,'#ffe1a6');
  lab(b3+.3,b4-.2,'The right ledge: the same, mirrored',[76,2],0,-60,'#ffe1a6');
  lab(DEPB+.3,b5-.2,'Weakened Doomscales','d1',0,-4,'#9fe7f3'); lab(b4+.4,DEPB,'Both in together',CA,0,-40,'#ffe07a');
  lab(b8+.3,E('bigeggs')-.3,'Casts 15 s apart: three each',[0,0],0,-10,'#9fe7f3');
  draw(t=>{ const g=env(t,b0,PE('bigeggs',3)-.4,.3,.3); if(g>0) ['L','R'].forEach(s=>[BFAR,BCLOSE].forEach(p=>ring(MIR[s](p),3.2,'#ffe07a',g*(.6+.3*Math.sin(t*4)),{w:.35,glow:1})));
    const r=env(t,b2+.2,PE('bigeggs',2)-.6,.3,.3); if(r>0) arrow([-72,25],[-72,-40],'#ffe1a6',r*.8,{w:.4,dash:1.2,head:1.8});
    const k=env(t,b5+.8,b8,.3,.3); if(k>0) KICK.forEach(q=>{ const d=Object.keys(DM).find(x=>DM[x]===q[0]), p=posOf(I(q[1]),t); ring(p,1.9,MKC[q[0]],k,{w:.36,glow:1}); beam(p,DP[d],.25,MKC[q[0]],k*.8,{dash:.6,sp:1.6}); }); });

  /* ---------------- 12. Back to the platform ---------------- */
  const k0=P('back',0), k2=P('back',1), k3=P('back',2); rw('back',S('back')+.15);
  cam(k2-.3,2.6,0,128,60,6,0);
  mv('boss',k0,k0+.01,BE); face('boss',k0,[0,0]); show('boss',k0+1.4,1); burst(k0+1.4,[38,0],'#9fe870',12);
  const AMP={[TK1]:[30,9],[TK2]:[30,-9]}; ROSTER.filter(r=>r[1]==='melee').forEach(([n],k)=>AMP[n]=[[33,-3.2],[33,3.2],[29.5,-1.6],[29.5,2],[27,-5],[27,5]][k%6]);
  ALLN.filter(n=>!AMP[n]).forEach((n,k)=>AMP[n]=add(BE,pol(180-47+94*k/13,k%2?21:27)));
  RIGHT.forEach((n,k)=>{ const o=gateTrip(n,k,'R',k0+.8,1); go(n,o,o+1.6,AMP[n]); });
  // the left tank goes through last, and the two Doomscales on that side follow
  LEFT.filter(n=>n!==TANK.L).forEach((n,k)=>{ const o=gateTrip(n,k,'L',k0+1.5,1); go(n,o,o+1.6,AMP[n]); });
  { const o=gateTrip(TANK.L,9,'L',k0+1.7,1); go(TANK.L,o,o+1.8,AMP[TANK.L]); }
  mv('d3',k0+1,k0+4.8,[34,13],[[57,0],[38,11]]); mv('d4',k0+1.2,k0+5,[37,8],[[57,0],[38,11]]);
  mv('d1',k0+2.4,k2+3.2,[34,-13],[[-57,0],[-38,11],[0,-6]]); mv('d2',k0+2.6,k2+3.4,[37,-8],[[-57,0],[-38,11],[0,-2]]);
  ['d1','d2','d3','d4'].forEach(d=>face(d,k2+3.4,[0,0]));
  channel(k2+3.6,k2+5.6,'Anguished Cry','bigeggs',{col:'#6fd6e8',secs:0,stop:k2+5,stopText:'Interrupted'});
  allHit(k3+1.2,'#ffd75e',1.1); flt(k3+1.3,[24,0],'Bloodlust','y');
  lab(k0+.3,k2-.2,'4:41  gateway back',[0,0],0,-10,'#ffd75e');
  lab(k2+2.8,k3-.2,'Doomscales: two each side of her; keep kicking','boss',0,-8,'#9fe7f3');
  lab(k3+.3,E('back')-.3,'Second damage window: 44% or lower','boss',0,-8,'#ffcf9a');
  gates(k0-.2,k2);
  draw(t=>{
    const k=env(t,k2+3.2,k3,.3,.3); if(k>0) KICK.forEach(q=>{ const d=Object.keys(DM).find(x=>DM[x]===q[0]); q.slice(1).forEach((n,i)=>{ const p=posOf(I(n),t); beam(p,posOf(d,t),i?.14:.28,MKC[q[0]],k*(i?.5:.9),{dash:.6,sp:1.6}); }); });
    const h=env(t,k3,E('back')-.2,.4,.4); if(h>0) ring(BE,7+1.2*Math.sin(t*6),'#ffb366',h,{w:.6,glow:1,fill:.12}); });

  /* ---------------- 13. The intermission ---------------- */
  const n0=P('inter',0), n1=P('inter',1), n5=P('inter',5), n8=P('inter',8), T0=n5+2, T8=PE('inter',6)-.8, SEQ=PATTERNS[0]; rw('inter',S('inter')+.15);
  SHAT=n8+2.8;
  cam(S('inter')-.3,2.4,0,132,70,0,0); cam(SHAT-.4,2,0,160,66,0,0);
  ['d1','d2','d3','d4'].forEach(d=>show(d,S('inter')+.2,0));
  SEQ.forEach(([m],k)=>egg(k,toward(MK[m],[0,0],11),n0+.4+k*.1));
  const GOF=(g,j,c)=>j===0?c:add(c,pol(j*60+20,3.1)), tk=k=>T0+k*(T8-T0)/7, lastOf={};
  Object.keys(GROUPS).forEach(g=>GROUPS[g].forEach((n,j)=>go(n,n1+.3+j*.05,n1+2.6+j*.05,GOF(g,j,IN(GMARK[g])))));
  SEQ.forEach(([m,g],k)=>{ const t=tk(k), G=GROUPS[g], c=IN(m), from=lastOf[g]===undefined?null:lastOf[g], car=G[(k+1)%G.length];
    if(from!==null) G.forEach((n,j)=>go(n,from+.5+j*.03,t-1+j*.03,GOF(g,j,c)));
    show(EG[k],t-1.3,0); carry(car,t-1.3,t); slam(Math.max(n5+.6,t-2.6),t,c,GCOL[g]); burst(t+.1,c,'#bfe89a',2.6); lastOf[g]=t;
    lab(n5+.5+k*.12,t+.4,String(k+1),MK[m],0,-28,GCOL[g]); });
  card('groups',n1-.2,n5-.2); card('patterns',n5-.1,n8-.2);
  Object.keys(GROUPS).forEach((g,i)=>names(IDS(GROUPS[g]),P('inter',2+i),P('inter',3+i)));
  lab(n1+.3,P('inter',2)-.2,'5:37  "Preposition at" your marker',[0,0],0,-10,'#d9b8ff');
  lab(n8+.3,SHAT,'Stack north: the platform is about to shatter',[0,-24],0,50,'#ffb3a8');
  const NST=(k)=>add([0,-24],pol(k*137.5,1.25*Math.sqrt(k+.5)));
  ALLN.forEach((n,k)=>{ go(n,n8+.3+k*.03,n8+2+k*.03,NST(k)); mv(I(n),SHAT,SHAT+.9,add(NST(k),[0,-SHIFT]),[],{lin:1}); });
  shake(SHAT,.7,1); allHit(SHAT+.1,'#ff6b5e',.9); show('boss',n8+.4,0); mv('boss',n8+1.4,n8+1.41,BSS.N); face('boss',n8+1.4,PCS.N); show('boss',SHAT+.5,1);
  draw(t=>{ const a=env(t,n1,SHAT-.6,.4,.4); if(a>0) Object.keys(GROUPS).forEach(g=>GROUPS[g].forEach(n=>ring(posOf(I(n),t),1.8,GCOL[g],a*.9,{w:.34,glow:.6}))); });

  /* ---------------- 14. Stage three ---------------- */
  const p0=P('p3',0), p2=P('p3',2), p3=P('p3',3), p4=P('p3',4), p5=P('p3',5), p6=P('p3',6), p7=P('p3',7), p8=P('p3',8), p9=P('p3',9), p10=P('p3',10), DEAD=E('p3')-1.6; rw('p3',S('p3')+.15);
  const venoms=[], purges=[], STK=(q,k)=>add(PCS[q],pol(k*137.5,1.25*Math.sqrt(k+.5)));
  cam(S('p3')-.3,2.4,0,168,68,0,0); cam(p2-.3,2.2,0,78,56,0,-33); cam(p7-.5,2.2,0,78,56,-33,0); cam(p8-.5,2.2,0,96,58,0,30); cam(p9-.5,2.2,0,78,56,33,0); cam(p10-.3,2.6,-14,104,48,30,0);
  ['N','W','S','E'].forEach((q,i)=>lab(p0+.4+i*.6,p2-.3,String(i+1),PCS[q],0,i?0:-70,'#ffb3a8'));
  lab(P('p3',1)+.3,p2-.2,'Stack in the middle; move on before Circling Prey','boss',0,-8,'#ff9a90');
  card('bites',p4-.2,p10-.2);
  const moveTo=(q,from,t)=>{ ALLN.forEach((n,k)=>go(n,t+k*.03,t+1.7+k*.03,STK(q,k))); show('boss',t-.1,0); mv('boss',t+.5,t+.51,BSS[q]); face('boss',t+.5,PCS[q]); show('boss',t+1.1,1); SINK[from]=t+1.3; burst(t+1.3,PCS[from],'#ff6b5e',22); shake(t+1.3,.6,.8); };
  // one Serpent's Bite: two are bitten and stack on the leech spot; the group stands in both venoms; then the leechers' arrows fire away from the raid
  const bite=(q,i,t0,tIn,tDone,tFire,bitten,spot,angs)=>{ const b=BITES[i];
    bitten.forEach((n,j)=>{ hit(t0,I(n),'#ff4d4d',1.4); flt(t0+.05+j*.1,I(n),'Bitten','r'); go(n,t0+.3,Math.min(tIn-.2,t0+1.9),add(spot,[j?1.2:-1.2,0])); venoms.push([I(n),t0,tDone]); go(n,tDone+.3,tDone+1.3,STK(q,ALLN.indexOf(n))); });
    b.main.forEach((n,j)=>{ go(n,tIn+j*.05,tIn+1.3+j*.05,add(spot,pol(45+j*360/b.main.length,2.7))); hit(tDone,I(n),'#8fe3a8',1);
      if(angs){ const out=add(PCS[q],pol(angs[j%angs.length],10.5)); go(n,tDone+.3,tDone+1.3,out); purges.push([out,angs[j%angs.length],tDone+.9,tFire]); go(n,tFire+.5,tFire+1.5,STK(q,ALLN.indexOf(n))); } });
    b.bk.forEach((n,j)=>{ go(n,tIn+.2,tIn+1.4,toward(add(spot,[j?2:-2,0]),PCS[q],5.5)); go(n,tDone+.3,tDone+1.3,STK(q,ALLN.indexOf(n))); });
    names(IDS(b.main.concat(b.bk,bitten)),t0,angs?tFire+.6:tDone+1.5);
    lab(t0+.3,tIn,"Serpent's Bite: stack on the leech spot",spot,0,-50,'#ff9a90'); lab(tIn+.2,tDone,`Soak ${i+1}, ${b.at}: stand in both venoms`,spot,0,-50,'#8fe3a8'); lab(tIn+.6,tDone,'Backups',I(b.bk[0]),0,34,'#ffcf9a');
    draw(t=>{ const a=env(t,tIn+.2,tDone,.3,.2); if(a>0){ b.main.forEach(n=>ring(posOf(I(n),t),1.8,'#8fe3a8',a,{w:.34,glow:1})); b.bk.forEach(n=>ring(posOf(I(n),t),1.8,'#ffb366',a,{w:.3,dash:.6,sp:.8})); } }); };
  // who is shown bitten: two players who are neither tanks nor on that soak's rows
  const bitten=i=>{ const b=BITES[i], o=ALLN.filter(n=>!TANKS.includes(n)&&!b.main.includes(n)&&!b.bk.includes(n)); return [o[(i*5+3)%o.length],o[(i*5+9)%o.length]]; };
  const LS1=[-12,-38], LS2=[-38,-11], LS3=[40,-6], LE1=p6+.4, PG1=p6+5.4;
  bite('N',0,p2+.9,p4+.4,LE1,PG1,bitten(0),LS1,[200,238,302,340]);
  channel(p3+.2,LE1,'Leech the venom','p3',{col:'#8fe3a8',secs:15});
  lab(p3+.4,p4-.2,'15 s, or the bitten turn to stone: a wipe',LS1,0,-76,'#ff9a90');
  lab(p5+.3,p6-.2,'A leecher bitten: a backup takes the spot',I(BITES[0].bk[0]),0,58,'#ffcf9a');
  lab(p6+.9,PG1+.6,'Volatile Purge: arrows away from the raid',PCS.N,0,70,'#ffe1a6');
  moveTo('W','N',p7-1.9);
  bite('W',1,p7+.4,p7+1.2,p7+3.4,p7+5.3,bitten(1),LS2,[150,180,212]);
  moveTo('S','W',p8-.4);
  [['sh1',[-24,6],[-6,40]],['sh2',[-8,-14],[6,40]]].forEach(([x,a,b],i)=>{ mv(x,p8,p8+.01,a); show(x,p8+1.6,1); mv(x,p8+2,p8+4.4+i*.3,b); show(x,PE('p3',8)-.3,0); burst(PE('p3',8)-.3,b,'#b48cff',5); });
  channel(p8+3.4,p8+5.6,'Vicious Echoes','p3',{col:'#b48cff',secs:0,stop:p8+4.8,stopText:'Interrupted'});
  lab(p8+1.8,p8+4.4,'Shriekers: taunt them to her','sh1',0,-4,'#d9b8ff'); lab(p8+4.5,PE('p3',8),'Interrupt Vicious Echoes; no bite here',PCS.S,0,70,'#d9b8ff');
  moveTo('E','S',p9-.4);
  bite('E',2,p9+1.7,p9+2.6,p9+6,null,bitten(2),LS3,null);
  lab(p10+.3,DEAD,'Last damage window: dead before this platform goes','boss',0,-8,'#ffcf9a');
  show('boss',DEAD,0); burst(DEAD,BSS.E,'#9fe870',14); lab(DEAD+.1,E('p3'),"That's the kill",PCS.E,0,-60,'#8fe3a8');
  draw(t=>{ const o=env(t,p0+.3,p2-.3,.4,.4); if(o>0) [['N','W'],['W','S'],['S','E']].forEach(([a,b])=>arrow(toward(PCS[a],PCS[b],8),toward(PCS[b],PCS[a],8),'#ffb3a8',o,{w:.6,head:2.6,dash:1.6}));
    venoms.forEach(([x,a,b])=>{ const v=env(t,a,b,.2,.3); if(v>0) ring(posOf(x,t),4,'#ff4d4d',v,{w:.4,glow:.8,fill:.16}); });
    purges.forEach(([p,ang,a,b])=>{ const v=env(t,a,b+.9,.3,.2); if(v<=0) return; const tip=add(p,pol(ang,9)); if(t<b) arrow(add(p,pol(ang,1.6)),tip,'#ffe1a6',v,{w:.5,head:2.2}); else { const u=clamp((t-b)/.9); beam(add(p,pol(ang,2+u*16)),add(p,pol(ang,7+u*16)),2.4,'#4fd66a',v*.8); } });
    const f=env(t,p10,DEAD,.4,.4); if(f>0) ring(BSS.E,7+1.2*Math.sin(t*6),'#ffb366',f,{w:.6,glow:1,fill:.12}); });

  /* ---------------- things that last across steps ---------------- */
  draw(t=>{
    carries.forEach(([x,a,b,big])=>{ if(t>=a&&t<b){ const p=posOf(x,t); ring(p,big?2.2:1.5,big?'#ffe07a':'#9fe870',1,{w:.3,fill:.28,glow:big?.8:0}); } });
    slams.forEach(([a,b,p,col])=>{ const v=env(t,a,b,.3,.05); if(v>0){ const k=clamp((t-Math.max(a,b-3))/Math.min(3,b-a)); ring(p,8.5,col,v,{w:.4,dash:1.1,sp:.5,fill:.07}); ring(p,8.5*k,col,v*.5,{w:.1,fill:.2}); } });
    bubbles.forEach(([a,b,who])=>{ const v=env(t,a,b,.3,.05); if(v>0) ring(posOf(who,t),10,ROOM.detailed?'#8fdfff':'#c8f06a',v,{w:.45,glow:.8,fill:.08}); });
    cw.forEach(([a,b,a0,b0,a1,b1,n])=>{ const v=env(t,a-.9,b,.3,.25); if(v<=0) return; n=n||5; const u=clamp((t-a)/(b-a)), p=[lerp(a0[0],a1[0],u),lerp(a0[1],a1[1],u)], q=[lerp(b0[0],b1[0],u),lerp(b0[1],b1[1],u)];
      const L=dist(p,q), r=[(q[0]-p[0])/L,(q[1]-p[1])/L], m=dist(a0,a1), d=[(a1[0]-a0[0])/m,(a1[1]-a0[1])/m], R=Math.min(3.9,L/n*.36);
      for(let i=0;i<n;i++){ const c=toward(p,q,L*(i+.5)/n); let prev=null;
        for(let k=-2;k<=2;k++){ const th=k*.62, pt=[c[0]+r[0]*R*Math.sin(th)+d[0]*R*(Math.cos(th)-1)*1.5, c[1]+r[1]*R*Math.sin(th)+d[1]*R*(Math.cos(th)-1)*1.5]; if(prev){ beam(prev,pt,3-Math.abs(k-.5)*.6,'#7be03a',v*.85); beam(prev,pt,.5,'#eaffb0',v); } prev=pt; }
        if(u>0) beam([c[0]-d[0]*1.2,c[1]-d[1]*1.2],[c[0]-d[0]*5.5,c[1]-d[1]*5.5],R*1.3,'#4fd66a',v*.16); } });
    bursts.forEach(([b,p,col,r])=>{ const u=t-b; if(u>=0&&u<.7){ wave(p,eout(u/.7)*r,.5,col,(1-u/.7)*.95,.6); if(u<.3) patch(p,r*.7,col,(1-u/.3)*.45,.5); } });
  });
  recapSlate({t0:S('recap'), title:"Mythic Ula'tek: the fight", items:[
    ['eggs','Eight carriers, never within three yards of each other',P('recap',0)],['fester','Inside every bubble; carriers spread around the add',P('recap',1)],
    ['soaks','Two soaks per egg set: carriers spread in, fillers get in',P('recap',2)],['sides','Left goes square, right goes moon',P('recap',3)],
    ['ledge','Defensives for the break; small eggs 3:42, big eggs 4:20, cauldron 4:32',P('recap',4)],['bigeggs','Kick your marked Doomscale; gate back at 4:41',P('recap',5)],
    ['inter','Yellow at star, purple at diamond, blue at square',P('recap',6)],['p3','Stack, leech the bite, arrows away from the raid',P('recap',7)]]});
  cam(S('recap')-.3,3,0,170,60,0,0); cam(S('recap')+3,40,26,170,60,0,0);
}

// per frame: the venom drifts; after the intermission the four pieces move apart, and each one sinks when she destroys it
function frame(t){
  if(ROOM.animate) ROOM.animate(t,sm((t-SHAT)/1.1));
  ROOM.vt.offset.set(t*.004,t*.0025);
  const u=sm((t-SHAT)/1.1);
  for(const q in ROOM.pieces){ const g=ROOM.pieces[q], d=PDIR[q], s=SINK[q]===undefined?0:sm((t-SINK[q])/1.8); g.position.set(d[0]*SHIFT*u,-11*s,d[1]*SHIFT*u); g.visible=s<1; }
}

const actors=[{id:'boss',model:'serpent',h:24},{id:'tail',model:'tail',h:12},{id:'tailg',model:'tail',h:12},{id:'wre',model:'wretch',h:4.6},{id:'wdL',model:'warden',h:7.4},{id:'wdR',model:'warden',h:7.4}].concat(
  Array.from({length:15},(_,i)=>({id:'g'+(i+1),model:'egg',h:2.6})), ['bLf','bLc','bRf','bRc'].map(id=>({id,model:'bigegg',h:5})),
  ['d1','d2','d3','d4'].map(id=>({id,model:'doom',h:5.4})), ['sh1','sh2'].map(id=>({id,model:'shriek',h:4.6})));
const raid=Object.fromEntries(ROSTER.map(([n,role])=>[I(n),role]));
const roster=ROSTER.map(([name,role,cls])=>{ const side=LEFT.includes(name)?'L':'R', g=Object.keys(GROUPS).find(k=>GROUPS[k].includes(name)), q=PICK.find(x=>x[1]===name||x[2]===name), jobs=[];
  if(q) jobs.push([`0:30 and 1:50: pick up egg, ${q[0].toLowerCase()} quadrant, ${q[1]===name?'centre':'edge'}`,'pickup'],['0:37 and 1:48: spread around the add, in your fixed spot','fester']);
  else if(PICKB.includes(name)) jobs.push(['Backup egg carrier, if a carrier is dead or late','pickup']);
  if(!q) jobs.push(['Fester Burst, 0:37 and 1:48: inside the bubble','fester']);
  if(S1E.includes(name)) jobs.push(['0:40 and 2:14: Right Soak #1, spread in with your egg','soaks']); else if(S1F.includes(name)) jobs.push(['0:40 and 2:14: Right Soak #1, get in as filler','soaks']);
  else if(S2E.includes(name)) jobs.push(['0:43 and 2:17: Left Soak #2, spread in with your egg','soaks']); else if(S2F.includes(name)) jobs.push(['0:43 and 2:17: Left Soak #2, get in as filler','soaks']);
  else jobs.push(['Tentacle soaks: not on either list in the note','soaks']);
  if(name===TK2) jobs.push(['0:15: block the ghost beam on the first Wretch, then tank the tail beside the soaks','fester'],['1:01: taunt her; you are in front until 1:46, then back on the tail','waves']);
  if(name===TK1) jobs.push(['From the pull: in front of her. Mother\'s Wrath at 0:27','room'],['1:01: go to the tail when she is taunted off you','waves'],['1:24: block the ghost beam on the second Wretch. 1:46: taunt her back','set2']);
  jobs.push([side==='L'?'2:54: left side, go square':'2:54: right side, go moon','sides']);
  if(name===GATE.L||name===GATE.R) jobs.push(['Place the gateway to your ledge at 2:54, and back at 4:41','sides']);
  if(SMALL[side].includes(name)) jobs.push([`3:42: pick up a small egg, ${side==='L'?'left':'right'} side`,'ledge']);
  ['far','close'].forEach(w=>{ if(BIG[side][w]===name) jobs.push([`4:20: ${side==='L'?'left':'right'} ${w} big egg; cauldron at 4:32`,'bigeggs']); });
  KICK.forEach(k=>{ const i=k.indexOf(name); if(i>0) jobs.push([`Anguished Cry on ${k[0]}: ${i===1?'kick and mark the add':'backup kick'}`,'bigeggs']); });
  jobs.push([`5:37: ${GNAME[g]} group, preposition at ${GMARK[g]}`,'inter']);
  BITES.forEach((b,i)=>{ if(b.main.includes(name)) jobs.push([`${b.at}: Serpent's Bite soak ${i+1}, leech (${b.plat} platform)`,'p3']); else if(b.bk.includes(name)) jobs.push([`${b.at}: Serpent's Bite soak ${i+1}, backup leech`,'p3']); });
  return {id:I(name),name,role,cls:CLASSES[cls][0],col:CLASSES[cls][1],tags:[side==='L'?'Left':'Right',GNAME[g]].concat(q?['Egg']:[]),jobs}; });
return {steps,cards,models,actors,raid,names:NAMES,cols:COLS,roster,key:'ulatek-me',strangers:STRANGERS,keyExtra:'<li><i class="sq" style="--c:#bfe89a"></i>Egg</li>',buildRoom,choreo,frame,health,energy:()=>0};
};
/* Which note the guide is built from, first that reads cleanly: a preview pasted in this browser (localStorage, key
   ulatek-note, only this browser sees it); the shared note saved for everyone (shared.js); plan.js, the note in the site. */
const NOTE={key:'ulatek-note',source:'site',text:null,error:null,warnings:[]};
const GUIDE=(()=>{ let prev=null; try{ prev=localStorage.getItem(NOTE.key); }catch(e){}
  const tries=[['preview',prev],['shared',typeof SHARED==='undefined'?null:SHARED.note]];
  for(const [source,t] of tries){ if(!t||typeof parseNote!=='function') continue;
    try{ const r=parseNote(t,PLAN.aliases); if(!r.plan) throw new Error('it is missing: '+r.errors.join('; ')); const g=BUILD(r.plan); NOTE.source=source; NOTE.text=t; NOTE.warnings=r.warnings; return g; }
    catch(e){ NOTE.error=(source==='preview'?'Your preview could not be used: ':'The saved note could not be used: ')+e.message; } }
  return BUILD(PLAN); })();
