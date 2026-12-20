/* =====================================================================
   Boss file: Nek'zali the Soulcoiler, Mythic (The Venomous Abyss, boss 1).
   A round troll crypt: the Soulcoil Well in the middle, coffins along the
   east and west walls, the entrance to the south.

   Strategy shown (Method's): she is tanked at the entrance, facing west
   along the south wall, with the raid behind her to the east. The tank
   runs out west for Possession Barrage. Skeletons (Restless Amani) walk
   from the coffins to the well and must die first. Essence Rend puddles
   go on the south-east edge. Two well teams alternate on the Drowned Echo.
   In the intermission both Echoes of Jawae are tanked on the corpse pile
   so Hungering Pyre burns it.

   Positions are yards, [east, south], the well at [0, 0]. The room and the
   distances are a diagram. Health and energy values illustrate each step.
   ===================================================================== */
'use strict';
const GUIDE=(()=>{
const T=s=>`<span class="t">${s}</span>`;
const BP=[0,36];                    // where she is tanked
const FRONT=[-7,36.5], SIDE=[-3,43.5];   // the tank on her; the other tank, out of her front
/* ---------------- the raid: names, roles, classes and assignments ----------------
   One row per player: [name, role, class]. role is 'tank', 'healer', 'melee' or 'ranged' (exactly two tanks).
   Tanks and healers are as the raid lead gave them; classes are read from the raidplan's row colours; whether a
   damage dealer is melee or ranged is inferred from class and spec icon. Correct a row here and every token,
   position and label follows. The three assignment lists use the same names. */
const CLASSES={dk:['Death Knight','#C41E3A'], dh:['Demon Hunter','#A330C9'], druid:['Druid','#FF7C0A'], evoker:['Evoker','#33937F'], hunter:['Hunter','#AAD372'],
  mage:['Mage','#3FC7EB'], monk:['Monk','#00FF98'], paladin:['Paladin','#F48CBA'], priest:['Priest','#FFFFFF'], rogue:['Rogue','#FFF468'],
  shaman:['Shaman','#0070DD'], warlock:['Warlock','#8788EE'], warrior:['Warrior','#C69B6D']};
const ROSTER=[
  ['Kenkèn','tank','dk'], ['Shieldchuker','tank','paladin'],
  ['Rumpers','healer','paladin'], ['Boomshkalaka','healer','druid'], ['Feyarah','healer','shaman'], ['Drizzsmurfin','healer','shaman'],
  ['Renbunga','melee','rogue'], ['Disarmonia','melee','paladin'], ['Churdles','melee','monk'], ['Lilwoyer','melee','warrior'], ['Lucali','melee','dk'],
  ['Greezie','ranged','mage'], ['Ayayablast','ranged','mage'], ['Lilpapsmeår','ranged','shaman'], ['Kagenawa','ranged','evoker'], ['Badowlands','ranged','priest'],
  ['Softtcore','ranged','warlock'], ['Darkovia','ranged','druid'], ['Vandar','ranged','hunter'], ['Ashe','ranged','hunter']
];
const WELL1=['Renbunga','Disarmonia','Vandar','Greezie','Feyarah'];              // Realm Group 1: "Group 1 go in"
const WELL2=['Churdles','Lilwoyer','Ashe','Ayayablast','Rumpers'];               // Realm Group 2: "Group 2 go in"
const SOAKERS=['Kenkèn','Shieldchuker','Churdles','Disarmonia','Renbunga','Lilwoyer','Lucali','Rumpers','Boomshkalaka','Feyarah'];   // Hungering Pyre: in the circle. Everyone else stays out.
const ROLEN={tank:0,healer:0,melee:0,ranged:0}, IDOF={}, NAMES={}, COLS={};
ROSTER.forEach(([name,role,cls])=>{ if(!(role in ROLEN)) throw new Error('unknown role: '+role); if(!CLASSES[cls]) throw new Error('unknown class: '+cls); const n=ROLEN[role]++; const id=role==='tank'?(n?'ot':'mt'):role[0]+(n+1); IDOF[name]=id; NAMES[id]=name; COLS[id]=CLASSES[cls][1]; });
if(ROLEN.tank!==2) throw new Error('the roster needs exactly two tanks');
const ids=names=>names.map(n=>{ if(!IDOF[n]) throw new Error('not in the roster: '+n); return IDOF[n]; });
const seq=(c,n)=>Array.from({length:n},(_,i)=>c+(i+1));
const MEL=seq('m',ROLEN.melee), HEAL=seq('h',ROLEN.healer), RNG=seq('r',ROLEN.ranged);
const ALL=['mt','ot'].concat(MEL,HEAL,RNG);
const X=s=>{ const a={m:MEL,h:HEAL,r:RNG}[s[0]]; return a[(+s.slice(1)-1)%a.length]; };      // the player standing in a numbered spot
const HSPOT=[[14,30],[20,38],[15,44],[27,31],[24,44],[33,38]];
const RSPOT=[[11,36],[17,34],[22,28],[22,38],[29,33],[13,43],[32,27],[10,25],[26,24],[19,24],[35,33],[30,42]];
const BASE={mt:FRONT, ot:SIDE};
HEAL.forEach((id,i)=>BASE[id]=HSPOT[i%HSPOT.length]); RNG.forEach((id,i)=>BASE[id]=RSPOT[i%RSPOT.length]);
MEL.forEach((id,i)=>BASE[id]=add(BP,pol(MEL.length>1?-55+110*i/(MEL.length-1):0,6.5)));      // melee round her back, east of her
const ENTRY=Object.fromEntries(ALL.map((id,i)=>[id,[-7+(i%5)*3.4, 45+Math.floor(i/5)*2.6]]));
const COFF=[150,165,180,195,210,-30,-15,0,15,30];                                 // coffin bearings: five west, five east
const TA=ids(WELL1), TB=ids(WELL2);                                               // the two well groups
const SK=ids(SOAKERS), NOSK=ALL.filter(id=>!SK.includes(id));                     // Hungering Pyre: who soaks, who stays out
const NSR=NOSK.filter(id=>id[0]==='r'), NSB=NSR.concat(NOSK.filter(id=>id[0]==='h'));
const SF=NSB.slice(0,2), BEAMER=NSR.length>2?NSR[NSR.length-1]:NSB[NSB.length-1]; // two who carry a Slithering Flame; one who steps out of the beam
const GRIP=[X('r4')].concat(RNG,HEAL).find(id=>!TA.includes(id)&&!TB.includes(id));
const OUTN=ROSTER.map(r=>r[0]).filter(n=>!SOAKERS.includes(n));
const TANKN=[NAMES.mt,NAMES.ot];
const PUD=[38,47,56,65].map(a=>pol(a,51));                                        // where the Essence Rend puddles are placed
const PC=[-32,0];                                                                 // the corpse pile
const CORP={c1:[-33,-7], c2:[-31,0], c3:[-33,7], c4:[-27,-3], c5:[-37,2], c6:[-14,-16], c7:[-44,14], c8:[18,-14]};

/* ---------------- models: low, flat-shaded shapes, facing +Z ---------------- */
const M=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:8},o));
const mesh=(g,m,x=0,y=0,z=0)=>{ const k=new THREE.Mesh(g,m); k.position.set(x,y,z); return k; };
const models={
  boss(){ const g=new THREE.Group(), skin=M(0x3f9488), dark=M(0x1d4b47), gold=M(0xd9b45a,{shininess:40}), bone=M(0xf1ead2), red=M(0xe0563c);
    const glow=new THREE.MeshBasicMaterial({color:0x8dffcf});
    const c1=mesh(new THREE.TorusGeometry(2.3,.85,7,14),dark,0,.8,0); c1.rotation.x=Math.PI/2; g.add(c1);
    const c2=mesh(new THREE.TorusGeometry(1.7,.75,7,14),dark,0,1.9,0); c2.rotation.x=Math.PI/2; g.add(c2);
    g.add(mesh(new THREE.CylinderGeometry(1.05,1.5,3.2,8),skin,0,3.9,0));
    g.add(mesh(new THREE.CylinderGeometry(1.25,1.15,.5,8),gold,0,3.1,0));
    const hood=mesh(new THREE.SphereGeometry(2.1,8,6),dark,0,6.4,-.7); hood.scale.set(1.25,1.15,.35); g.add(hood);
    g.add(mesh(new THREE.BoxGeometry(1.5,1.6,1.5),skin,0,6.5,.1));
    g.add(mesh(new THREE.BoxGeometry(1.6,.5,1.6),gold,0,7.2,.1));
    const crest=mesh(new THREE.BoxGeometry(.3,2,1.7),red,0,8.1,-.1); g.add(crest);
    [-1,1].forEach(s=>{ const tk=mesh(new THREE.ConeGeometry(.2,1.3,5),bone,s*.55,6.3,.95); tk.rotation.x=-.5; tk.rotation.z=-s*.25; g.add(tk);
      g.add(mesh(new THREE.SphereGeometry(.16,6,5),glow,s*.36,6.75,.86));
      g.add(mesh(new THREE.ConeGeometry(.75,1,6),gold,s*1.5,5.5,0));
      const arm=new THREE.Group(); arm.position.set(s*1.5,5.2,0); const up=mesh(new THREE.CylinderGeometry(.33,.38,2.6,6),skin,0,-1.1,0); arm.add(up);
      const orb=mesh(new THREE.SphereGeometry(.5,8,6),glow,0,-2.7,0); arm.add(orb); arm.rotation.z=s*2.2; arm.rotation.x=-.5; g.add(arm); (g.userData.arms=g.userData.arms||[]).push([arm,s]); });
    g.scale.setScalar(1.25); g.userData.anim=(t,grp)=>{ const cast=grp.userData.cast||0; grp.userData.arms.forEach(([a,s])=>{ a.rotation.z=s*(2.2+.12*Math.sin(t*2.2)+.6*cast); a.rotation.x=-.5-.3*cast; }); grp.position.y=.12*Math.sin(t*1.7); };
    return g; },
  skel(){ const g=new THREE.Group(), bone=M(0xe9e2cf), dk=M(0x3a372c);
    [-1,1].forEach(s=>{ g.add(mesh(new THREE.BoxGeometry(.32,1.5,.32),bone,s*.36,.75,0)); const a=mesh(new THREE.BoxGeometry(.26,1.4,.26),bone,s*.85,2.2,.25); a.rotation.x=-.7; g.add(a); });
    g.add(mesh(new THREE.BoxGeometry(1.25,1.3,.7),bone,0,2.15,0)); g.add(mesh(new THREE.BoxGeometry(1.35,.18,.75),dk,0,2.2,0));
    g.add(mesh(new THREE.SphereGeometry(.62,7,6),bone,0,3.4,.05));
    [-1,1].forEach(s=>g.add(mesh(new THREE.BoxGeometry(.24,.24,.1),dk,s*.25,3.45,.6)));
    g.scale.setScalar(1.25); g.userData.anim=(t,grp)=>{ grp.rotation.z=.06*Math.sin(t*5+grp.position.x); }; return g; },
  jawae(){ const g=new THREE.Group(), gh=M(0xffe9a8,{transparent:true,opacity:.62,emissive:0x6b5a1e}), bone=M(0xffffff,{transparent:true,opacity:.8});
    g.add(mesh(new THREE.ConeGeometry(1.7,4.6,7),gh,0,2.3,0)); g.add(mesh(new THREE.SphereGeometry(.95,7,6),gh,0,5.2,0));
    [-1,1].forEach(s=>{ const tk=mesh(new THREE.ConeGeometry(.16,1,5),bone,s*.42,5,.8); tk.rotation.x=-.5; g.add(tk); const a=mesh(new THREE.CylinderGeometry(.25,.3,2.4,5),gh,s*1.5,3.9,.3); a.rotation.z=s*1; g.add(a); });
    g.userData.anim=(t,grp)=>{ grp.position.y=.5+.25*Math.sin(t*2+grp.position.x); }; return g; },
  drowned(){ const g=new THREE.Group(), gh=M(0xe9fbff,{transparent:true,opacity:.82,emissive:0x2a6f80});
    g.add(mesh(new THREE.ConeGeometry(1.6,4.2,7),gh,0,2.1,0)); g.add(mesh(new THREE.SphereGeometry(.9,7,6),gh,0,4.8,0));
    [-1,1].forEach(s=>{ const a=mesh(new THREE.CylinderGeometry(.24,.3,2.6,5),gh,s*1.3,4.6,.2); a.rotation.z=s*2.6; g.add(a); });
    g.scale.setScalar(1.35); g.userData.anim=(t,grp)=>{ grp.position.y=.3+.3*Math.sin(t*2.4); grp.rotation.y+=.3*Math.sin(t*1.3); }; return g; },
  corpse(){ const g=new THREE.Group(), bone=M(0xd6cfba), dk=M(0x3a372c);
    const r=mesh(new THREE.BoxGeometry(1.3,.35,1),bone,0,.2,0); r.rotation.y=.4; g.add(r); g.add(mesh(new THREE.SphereGeometry(.5,6,5),bone,.9,.42,.5));
    const b1=mesh(new THREE.BoxGeometry(1.7,.2,.22),bone,-.5,.14,.8); b1.rotation.y=-.5; g.add(b1); const b2=mesh(new THREE.BoxGeometry(1.5,.2,.22),bone,.2,.14,-.9); b2.rotation.y=.8; g.add(b2);
    g.add(mesh(new THREE.BoxGeometry(.2,.2,.08),dk,1.05,.5,.95)); g.scale.setScalar(1.5); return g; }
};

/* ---------------- the room ---------------- */
const ROOM={coffins:[]};
function buildRoom(scene){
  const R=56, cv=document.createElement('canvas'); cv.width=cv.height=1536; const c=cv.getContext('2d'), W=cv.width, k=W/(2*R), X=x=>(x+R)*k;
  c.fillStyle='#3a403b'; c.fillRect(0,0,W,W);
  let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let ring=0;ring<7;ring++){ const r0=8.6+ring*6.8, r1=r0+6.8, n=10+ring*5;                              // stone slabs, ring by ring
    for(let i=0;i<n;i++){ const a0=i/n*Math.PI*2+ring*.37, a1=(i+1)/n*Math.PI*2+ring*.37, v=rnd();
      c.beginPath(); c.arc(W/2,W/2,r1*k,a0,a1); c.arc(W/2,W/2,r0*k,a1,a0,true); c.closePath();
      c.fillStyle=`rgb(${58+v*22|0},${66+v*22|0},${60+v*20|0})`; c.fill(); c.strokeStyle='rgba(12,16,14,.75)'; c.lineWidth=2.2; c.stroke(); } }
  for(let i=0;i<1400;i++){ const a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*R, s=.5+rnd()*2.2; c.fillStyle=rnd()<.5?`rgba(74,110,78,${.05+rnd()*.12})`:`rgba(10,14,12,${.05+rnd()*.12})`;   // moss and wear
    c.beginPath(); c.arc(X(r*Math.cos(a)),X(r*Math.sin(a)),s*k*.45,0,7); c.fill(); }
  c.strokeStyle='rgba(127,224,180,.42)'; c.lineWidth=3;                                                       // two coiled serpents round the well
  for(let j=0;j<2;j++){ c.beginPath(); for(let i=0;i<=240;i++){ const a=i/240*Math.PI*2, r=12.4+1.5*Math.sin(a*8+j*Math.PI); const x=X(r*Math.cos(a)), y=X(r*Math.sin(a)); i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); }
  COFF.forEach(a=>{ const p=pol(a,48), g=c.createLinearGradient(X(p[0]),X(p[1]),X(0),X(0)); g.addColorStop(0,'rgba(20,24,22,.5)'); g.addColorStop(.75,'rgba(20,24,22,0)');  // the paths the dead walk
    c.strokeStyle=g; c.lineWidth=2.6*k; c.beginPath(); c.moveTo(X(p[0]),X(p[1])); c.lineTo(X(0),X(0)); c.stroke(); });
  c.fillStyle='rgba(150,120,70,.18)'; c.fillRect(X(-6),X(44),12*k,14*k);                                      // the entrance
  const tex=new THREE.CanvasTexture(cv); tex.anisotropy=8;
  const fg=new THREE.CircleGeometry(R,96); fg.rotateX(-Math.PI/2);
  const floor=new THREE.Mesh(fg,new THREE.MeshLambertMaterial({map:tex})); scene.add(floor);
  const stone=M(0x2a2f2b), stone2=M(0x343a35);
  scene.add(mesh(new THREE.CylinderGeometry(R+1.6,R-9,16,48,1),M(0x1a1e1b),0,-8.05,0));
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(R+1,R+1,1.6,96,1,true,.13,Math.PI*2-.26),M(0x2f3531,{side:THREE.DoubleSide})); rim.position.y=.8; scene.add(rim);
  scene.add(mesh(new THREE.BoxGeometry(13,1.2,16),stone,0,-.61,R+7));
  // the well
  const wr=mesh(new THREE.TorusGeometry(8.5,.8,7,40),stone2,0,.35,0); wr.rotation.x=Math.PI/2; scene.add(wr);
  const wc=document.createElement('canvas'); wc.width=wc.height=256; const w=wc.getContext('2d'), gr=w.createRadialGradient(128,128,6,128,128,128);
  gr.addColorStop(0,'#d6fff0'); gr.addColorStop(.35,'#3fd9a6'); gr.addColorStop(1,'#0b3a34'); w.fillStyle=gr; w.fillRect(0,0,256,256);
  w.strokeStyle='rgba(220,255,240,.55)'; w.lineWidth=5; for(let j=0;j<3;j++){ w.beginPath(); for(let i=0;i<=80;i++){ const u=i/80, a=u*5+j*2.1, r=14+u*104; const x=128+r*Math.cos(a), y=128+r*Math.sin(a); i?w.lineTo(x,y):w.moveTo(x,y); } w.stroke(); }
  const wg=new THREE.CircleGeometry(8,48); wg.rotateX(-Math.PI/2); ROOM.water=new THREE.Mesh(wg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wc)})); ROOM.water.position.y=.12; scene.add(ROOM.water);
  ROOM.light=new THREE.PointLight(0x4fffc0,.9,70); ROOM.light.position.set(0,6,0); scene.add(ROOM.light);
  // coffins: upright against the wall, the lid lights up when the dead inside wakes
  COFF.forEach(a=>{ const p=pol(a,52.2), g=new THREE.Group(); g.position.set(p[0],0,p[1]); g.rotation.y=Math.PI/2-Math.atan2(-p[1],-p[0]);
    g.add(mesh(new THREE.BoxGeometry(4,8,2.4),stone,0,4,0)); const lid=new THREE.MeshPhongMaterial({color:0x4a514b,emissive:0x7fe0b4,emissiveIntensity:0,flatShading:true});
    g.add(mesh(new THREE.BoxGeometry(3.2,7,.5),lid,0,4,1.3)); g.add(mesh(new THREE.BoxGeometry(1.2,1.2,.3),M(0xd9b45a),0,6.2,1.55)); g.rotation.x=0; scene.add(g); ROOM.coffins.push(lid); });
  // the serpent idol to the north, pillars, braziers at the door
  const idol=new THREE.Group(), ip=pol(270,51); idol.position.set(ip[0],0,ip[1]);
  idol.add(mesh(new THREE.CylinderGeometry(3.4,4.4,5,8),stone,0,2.5,0)); idol.add(mesh(new THREE.CylinderGeometry(1.6,2.4,12,7),M(0x1d4b47),0,10,0));
  const hd=mesh(new THREE.SphereGeometry(4.2,8,6),M(0x1d4b47),0,17,0); hd.scale.set(1.3,1.2,.4); idol.add(hd); idol.add(mesh(new THREE.BoxGeometry(2.4,2.2,2.6),M(0x255e58),0,17,1.2));
  [-1,1].forEach(s=>idol.add(mesh(new THREE.SphereGeometry(.4,6,5),new THREE.MeshBasicMaterial({color:0xffd75e}),s*.7,17.4,2.5))); scene.add(idol);
  [215,243,297,325].forEach(a=>{ const p=pol(a,55); scene.add(mesh(new THREE.CylinderGeometry(1.7,2,17,7),stone2,p[0],8.5,p[1])); scene.add(mesh(new THREE.BoxGeometry(4.6,1.2,4.6),stone,p[0],17.4,p[1])); });
  [78,102].forEach(a=>{ const p=pol(a,57.5); scene.add(mesh(new THREE.CylinderGeometry(.9,1.2,3.4,6),stone2,p[0],1.7,p[1])); scene.add(mesh(new THREE.SphereGeometry(.9,7,6),new THREE.MeshBasicMaterial({color:0xffa14d}),p[0],3.9,p[1])); });
  if(window.Temple) Temple.install({scene,floor,rim,wr,idol,stone,stone2,room:ROOM,models});
}

/* ---------------- steps ---------------- */
const steps=[
 {id:'intro', t:"Nek'zali the Soulcoiler", sub:'The Venomous Abyss, boss 1, Mythic', icon:'boss', short:'Nothing reaches the well', c:'#7fe0b4',
  li:[`One rule: <b>nothing reaches the well</b>`, `A skeleton in the well: ${T('+5')} energy. Soulcoil Ignition: ${T('+25')}`, `${T('100')} energy is the enrage: a wipe`, `Two phases; the intermission starts at ${T('50%')}`, `Mythic adds <b>Grasping Depths</b> and makes burning corpses mandatory`]},
 {id:'pos', t:'Positions', sub:'At the entrance, facing away', icon:'pos', short:'At the entrance, everyone behind her', c:'#66b3ff',
  li:[`Well in the middle, coffins on both side walls`, `Tank her at the <b>entrance</b>, facing away from the raid`, `Two tanks, taking turns: <b>${TANKN[0]}</b> and <b>${TANKN[1]}</b>`, `Melee close behind her; ranged and healers loosely spread further back`, `<b>Nobody</b> in front of her`]},
 {id:'strikes', t:'Hollowing Strikes', sub:'The tank swap', icon:'strikes', short:'Swap tanks at 6 to 8 stacks', c:'#ff8a7a',
  li:[`Each melee hit: a stacking damage over time effect on the tank`, `Each stack: ${T('5%')} less healing received`, `<span class="my">Tanks</span>Swap at ${T('30 to 40%')} less healing: ${T('6 to 8')} stacks`, `<span class="my">Healers</span>The tank on her is getting ${T('30 to 40%')} less from you by the swap`, `Phase two: Mythic Trap lists ${T('15%')} a stack, so swap by the same ${T('30 to 40%')}`]},
 {id:'barrage', t:'Possession Barrage', sub:'On her current tank', icon:'barrage', short:'Tank runs out 30 yards; lane empty', c:'#9db8ff',
  li:[`Four spirits in a line at her tank`, `Each explodes on the <b>first player it touches</b>, and hits the whole raid`, `Further flown, less damage`, `<span class="my">Tanks</span>Run straight out, at least ${T('30 yards')}, before the cast ends`, `<b>Keep the lane empty</b>: in it, you take all four at full damage`]},
 {id:'amani', t:'Restless Amani', sub:'Skeletons walking to the well', icon:'amani', short:'Break the shield, kill before the well', c:'#e9e2cf',
  li:[`Coffins glow; skeletons walk slowly to the well`, `<b>Gravebound Advance</b>: a shield of ${T('25%')} of their health, broken only by <b>magic damage</b>`, `Shield up: cannot die, cannot be stopped`, `<span class="my">Casters</span>Strip the shield; then everyone kills it`, `Dies: <b>Corpse Blight</b>, raid damage and a ${T('15 s')} damage over time effect`, `Reaches the well: <b>Soulcoil Rite</b>, ${T('+5')} energy, and <b>Ritual Burn</b> (${T('+15%')} from the next Rite, ${T('60 s')})`, `Kill them <b>close together, away from the well</b>: the corpses stay`, `Some raids tank her at the glowing coffins instead, so melee can cleave them`]},
 {id:'rend', t:'Essence Rend', sub:'Puddles to the edge', icon:'rend', short:'Run to the edge, get dispelled there', c:'#c58cff',
  li:[`Several players pulled in for ${T('5 s')}, then knocked away`, `A ${T('15 s')} debuff, dispellable`, `Where it ends: a <b>Latent Cultist</b> explodes for ${T('6 yards')} and leaves a permanent puddle (${T('40%')} slow)`, `Marked: <b>run to the edge</b>`, `<span class="my">Healers</span>Dispel them once they are there`, `Every puddle moves in phase two: place them on purpose`]},
 {id:'ignition', t:'Soulcoil Ignition', sub:'Four Rites in a row', icon:'ignition', short:'Healing cooldown; no Ritual Burn stacks', c:'#ffb366',
  li:[`She teleports to the well and channels ${T('4 s')}`, `A Soulcoil Rite every second: four Rites, ${T('+25')} energy`, `<span class="my">Healers</span>A raid cooldown on every Ignition`, `<b>Anguished Echoes</b>: small circles, step out or get knocked away`, `Go in with <b>no Ritual Burn</b> stacks: with stacks, it is a wipe`]},
 {id:'depths', t:'Grasping Depths', sub:'Mythic only: the Drowned Echo', icon:'depths', short:'A well team kills the Drowned Echo', c:'#6fd6e8',
  li:[`A <b>Drowned Echo</b> wakes in the well and drags the raid toward the middle`, `<b>Immortal Coil</b>: raid damage every second until it dies`, `<span class="my">Group 1</span>${WELL1.join(', ')}`, `<span class="my">Group 2</span>${WELL2.join(', ')}`, `Five dive each time. The groups alternate: nobody dives twice in a row`, `In the well: avoid the <b>Swirling Spirits</b>, kill the Echo`, `<b>Interrupt Soulcoiler's Curse</b>, every cast`, `Leaving gives <b>Soul Exhaustion</b> (${T('300%')} more damage from the well): do not go back in`, `Ignored, it grips a player in and kills them: another Rite`, `Twice in phase one, twice in the intermission, twice in phase two`]},
 {id:'inter', t:'Ritual of Awakening', sub:'The intermission, at 50%', icon:'inter', short:'Burn the corpses, kill both Echoes', c:'#ffd75e',
  li:[`At ${T('50%')} she retreats into the well, immune`, `Kill both <b>Echoes of Jawae</b> to end it`, `<b>Soul Transfer</b>: a ${T('15 s')} beam, then a blast. Be out of it`, `Corpses get up again, stronger, with a pulsing aura: more than one at a time kills the raid`, `<span class="my">Soak</span><b>Hungering Pyre</b>, in the circle on the corpse pile, the same split for every Pyre: ${SOAKERS.join(', ')}`, `<span class="my">Stay out</span>${OUTN.join(', ')}`, `Stayed out: <b>Slithering Flame</b>. Stand on a leftover corpse; it explodes and burns everything within ${T('4 yards')}`, `Grasping Depths comes twice here too`]},
 {id:'p2', t:'Uncoiling', sub:'Phase two: the race', icon:'p2', short:'Bloodlust; stop casting for Invoke', c:'#ff6b5e',
  li:[`<b>Bloodlust</b> as she comes back`, `Raid damage every second until the end`, `Everything from phase one continues, with two more Drowned Echoes`, `<b>Invoke</b>: a Rite, and every puddle moves around the well. Step aside`, `Mythic: Invoke interrupts every cast and silences those players ${T('3 s')}`, `<span class="my">Casters, healers</span><b>Stop casting</b> just before it finishes`, `Kill her before ${T('100')} energy`]},
 {id:'recap', t:'Fight summary', sub:'Summary', icon:'recap', short:'The whole fight in eight lines', c:'#7fe0b4',
  li:[`Entrance, facing away; swap at ${T('6 to 8')} stacks`, `Barrage: tank out ${T('30 yards')}, lane empty`, `Break shields; no skeleton reaches the well`, `Essence Rend to the edge, dispelled there`, `Cooldown on Ignition, no Burn stacks`, `A well team on every Drowned Echo; interrupt the Curse`, `Intermission: burn the corpses, kill both Echoes`, `Bloodlust, stop casting for Invoke, dead before ${T('100')} energy`]}
];

/* ---------------- times used by the meters, the cards and the choreography ---------------- */
const RITE=WD('amani','that is a Soulcoil Rite'), IG0=WD('ignition','channels'), IG1=PE('ignition',3)-.4;
const kf=K=>t=>{ if(t<=K[0][0]) return K[0][1]; for(let i=1;i<K.length;i++) if(t<=K[i][0]) return lerp(K[i-1][1],K[i][1],(t-K[i-1][0])/(K[i][0]-K[i-1][0])); return K[K.length-1][1]; };
const health=kf([[0,100],[S('strikes'),97],[S('barrage'),90],[S('amani'),84],[S('rend'),74],[S('ignition'),68],[S('depths'),61],[S('inter')-.4,52],[P('inter',0)+.8,50],[S('p2')+1,50],[P('p2',3),31],[E('p2')-1.6,0]]);
const energy=kf([[0,0],[RITE,0],[RITE+.5,5],[IG0,5],[IG1,30],[S('inter'),30],[S('p2'),45],[P('p2',4),60],[WD('p2','triggers')+1,65],[E('p2')-1.6,93]]);
const stacks=t=>t<P('strikes',0)+1?0:Math.min(7,1+Math.floor((t-P('strikes',0)-1)/((P('strikes',2)-P('strikes',0)-1)/7)));
const cards={
  demo:{type:'meter', title:'Her energy', max:100, color:'#b98cff', hot:99, marks:[[100,'100: Uncoiled Rage']],
    value:kf([[0,0],[WD('intro','gives her 5'),0],[WD('intro','gives her 5')+.5,5],[WD('intro','gives her 25')-.2,5],[WD('intro','gives her 25')+.6,30],[P('intro',2),30],[WD('intro','she enrages'),100]]), label:(t,v)=>Math.round(v)+' / 100'},
  phases:{type:'list', title:'The fight', rows:[['Phase one','100% to 50%',WD('intro','Two phases')],['Intermission','at 50%',WD('intro','intermission')],['Phase two','50% to dead',WD('intro','at 50%')+.6]]},
  heal:{type:'meter', title:'Healing the tank receives', max:100, color:'#66ffb2', marks:[[70,'swap by here']],
    value:t=>100-5*stacks(t), label:(t,v)=>Math.round(v)+'%'},
  echoes:{type:'list', title:'Drowned Echoes', rows:[['Phase one','2',WD('depths','twice in phase one')],['Intermission','2',WD('depths','twice in the intermission')],['Phase two','2',WD('depths','twice in phase two')]]},
  well:{type:'list', cls:'stack', title:'Soulcoil Well groups', rows:[['<i style="color:#7db8ff">Group 1 go in</i>',WELL1.join(', '),P('depths',3)+.3],['<i style="color:#ffb066">Group 2 go in</i>',WELL2.join(', '),P('depths',3)+.9]]},
  soak:{type:'list', cls:'stack', title:'Hungering Pyre', rows:[['<i style="color:#8fe3a8">Soak the circle</i>',SOAKERS.join(', '),P('inter',5)],['<i style="color:#ff9a90">Stay out of the circle</i>',OUTN.join(', '),P('inter',5)+.6]]},
  p2:{type:'list', title:'Still happening', rows:[['Skeletons','to the well',WD('p2','skeletons')],['Essence Rend','to the edge',WD('p2','Essence Rend')],['Possession Barrage','tank runs out',WD('p2','Barrage')],['Tank swaps','at 30 to 40%',WD('p2','tank swaps')],['Drowned Echo','two more',WD('p2','two more')]]}
};

/* ---------------- the choreography ---------------- */
const GLOW=[];                                    // [coffin index, from, to]: lids that light up
const CAST=[];                                    // [from, to]: when she raises her arms
let pudT=1e9, pudMove=1e9;                        // when the puddles are down; when Invoke moves them
const pudPos=(i,t)=>{ const u=eio(clamp((t-pudMove)/6)); return pol([38,47,56,65][i]+16*u, 51-4*u); };
function choreo(){
  const F=(set,ids,t0,t1,st=.04,via)=>ids.forEach((id,k)=>mv(id,t0+k*st,t1+k*st,set[id],via||[]));
  const allHit=(t,col,str=.7,ids=ALL)=>ids.forEach((id,j)=>hit(t+j*.008,id,col,str));
  const rite=(t,big)=>{ shake(t,big?.5:.3,.6); allHit(t+.1,'#b98cff',big?1:.7); };
  const riteWaves=[], blights=[], bursts=[];        // [t, pos, colour, radius]
  const burst=(t,p,col,r=6)=>bursts.push([t,p,col,r]);
  track('boss',[0,15]); face('boss',0,90);
  ALL.forEach(id=>{ track(id,ENTRY[id]); show(id,0,0); });
  ['skd','sk1','sk2','sk3','sk4','sk5','sk6','e1','e2','de'].forEach(id=>{ track(id,[0,0]); show(id,0,0); });
  Object.entries(CORP).forEach(([id,p])=>{ track(id,p); show(id,0,0); });

  /* ---------------- 1. Nek'zali the Soulcoiler ---------------- */
  const i0=P('intro',0);
  titleCard({t0:.3, t1:P('intro',1)-.4, kicker:'The Venomous Abyss, Mythic', name:"Nek'zali the Soulcoiler",
    chips:[['First boss',i0+1.6],['The rule: <b>nothing reaches the well</b>',WD('intro','one rule')]]});
  cam(0,0,0,150,58,0,2); cam(.4,P('intro',1)-.8,-22,58,30,0,8);
  cam(P('intro',1)-.4,2.4,-10,118,46,6,2); cam(P('intro',3)-.3,2.6,0,150,54,0,4);
  CAST.push([i0+1.2,i0+3]);
  // a skeleton walks into the well: +5. An Ignition: +25. Then the bar fills.
  const dIn=WD('intro','gives her 5'), dIg=WD('intro','gives her 25'), dEn=WD('intro','she enrages');
  track('skd',pol(0,49)); GLOW.push([7,P('intro',1)-.6,P('intro',1)+1.4]); show('skd',P('intro',1),1); mv('skd',P('intro',1)+.1,dIn,[8,0],[],{lin:1}); show('skd',dIn,0);
  riteWaves.push(dIn,dIg,dIg+.25,dIg+.5,dIg+.75); flt(dIn+.1,[0,0],'+5 energy','y'); flt(dIg+.2,[0,0],'+25 energy','y'); CAST.push([dIg-.6,dIg+1]);
  card('demo',P('intro',1)-.2,P('intro',3)-.3); shake(dEn,.6,1); CAST.push([dEn-.2,P('intro',3)-.4]);
  lab(P('intro',0)+3.6,P('intro',1)-.3,'The Soulcoil Well',[0,0],0,-46,'#aef5d6');
  lab(P('intro',1)+.4,dIn+.9,'A skeleton reaches the well',[26,0],0,-40,'#e9e2cf');
  lab(dIg-.6,P('intro',2)-.2,'Soulcoil Ignition','boss',0,-8,'#ffcf9a');
  lab(dEn,P('intro',3)-.3,'Uncoiled Rage: a wipe','boss',0,-8,'#ff9a90');
  card('phases',P('intro',3)-.1,P('intro',4)-.2);
  lab(P('intro',4)+.6,E('intro')-.4,'Mythic: Grasping Depths',[0,0],0,-46,'#9fe7f3');
  lab(WD('intro','burning corpses'),E('intro')-.4,'Mythic: burn every corpse',[-32,0],0,-30,'#ffd9a6');
  ['c1','c2','c3'].forEach(id=>{ show(id,WD('intro','burning corpses')-.2,.95); show(id,E('intro')-.5,0); });
  draw(t=>{ const a=env(t,i0+3.4,P('intro',1)-.2,.4,.4); if(a>0) ring([0,0],10.5,'#7fe0b4',a*(.7+.3*Math.sin(t*4)),{w:.5,glow:1});
    const d=env(t,P('intro',1),dIn,.3,.2); if(d>0) arrow(pol(0,44),[11,0],'#e9e2cf',d*.8,{w:.4,dash:1.2,head:1.8});
    const e=env(t,dEn,P('intro',3)-.3,.2,.4); if(e>0) ring(posOf('boss',t),5+1.2*Math.sin(t*9),'#ff4d4d',e,{w:.6,glow:1});
    const g=env(t,P('intro',4)+.5,E('intro')-.4,.3,.3); if(g>0) ring([0,0],9.6,'#6fd6e8',g,{w:.5,dash:1.4,sp:.6});
    const k=env(t,WD('intro','burning corpses')-.2,E('intro')-.4,.3,.3); if(k>0) ring(PC,9,'#ff9a4d',k,{w:.35,dash:1.2,sp:.4,fill:.07}); });

  /* ---------------- 2. Positions ---------------- */
  const s1=S('pos'), PULL=P('pos',1)-.2, BEH=P('pos',3)-.2;
  ALL.forEach(id=>{ show(id,s1+.1,0); show(id,s1+.7,1); });
  cam(s1-.4,2.6,0,156,56,0,10); cam(PULL-.5,2.4,-8,100,44,4,26); cam(BEH-.4,2.2,-12,82,42,10,35);
  mv('mt',PULL,PULL+1.6,[-3,22]); face('boss',PULL+.6,'mt');
  mv('mt',PULL+1.8,PULL+3.6,FRONT,[[-9,30]]); mv('boss',PULL+2.1,PULL+3.9,BP);
  mv('ot',P('pos',2)-.2,P('pos',2)+1.4,SIDE);
  F(BASE,MEL,BEH,BEH+1.8,.05); F(BASE,HEAL.concat(RNG),BEH+1.2,BEH+3.2,.05);
  metersOn(s1+.6,S('recap')-.3);
  lab(s1+.5,P('pos',0)+2,'The Soulcoil Well',[0,0],0,-40,'#aef5d6');
  lab(WD('pos','coffins'),P('pos',1)-.2,'Coffins',pol(180,47),0,-30,'#e9e2cf'); lab(WD('pos','coffins'),P('pos',1)-.2,'Coffins',pol(0,47),0,-30,'#e9e2cf');
  lab(PULL+.3,P('pos',2)-.1,'To the entrance, facing away','boss',0,-8,'#b9d8ff');
  lab(P('pos',2),BEH,'Two tanks, taking turns','ot',0,46,'#b9d8ff'); names(['mt','ot'],PULL,E('barrage'));
  lab(BEH+.4,WD('pos','ranged and healers'),'Melee: close behind her',BASE[X('m4')],40,-30,'#ffcf9a');
  lab(WD('pos','ranged and healers'),P('pos',4)-.1,'Ranged and healers: loosely spread',BASE[X('r4')],30,34,'#dcc8ff');
  lab(P('pos',4),E('pos')-.2,'Nobody in front of her',[-20,36],0,-26,'#ff9a90');
  draw(t=>{ const w=env(t,s1+.4,P('pos',0)+2.2,.4,.4); if(w>0) ring([0,0],10.5,'#7fe0b4',w*.9,{w:.45,glow:1});
    const c=env(t,WD('pos','coffins')-.1,P('pos',1)-.2,.3,.3); if(c>0) COFF.forEach(a=>ring(pol(a,49),3.4,'#e9e2cf',c*.8,{w:.3,dash:.9,sp:.4}));
    const e=env(t,PULL,P('pos',2),.3,.4); if(e>0) arrow([0,18],[0,31],'#ffe1a6',e,{w:.6,head:2.2,prog:clamp((t-PULL)/1.4)});
    const f=env(t,PULL+3.6,E('pos')+.2,.3,.3); if(f>0){ const b=posOf('boss',t); arrow(toward(b,FRONT,4),toward(b,FRONT,12),'#ffe1a6',f*.9,{w:.5,head:1.8}); }
    const m=env(t,BEH+.2,P('pos',4),.3,.3); if(m>0) patch(add(BP,[17,0]),17,'#78dca2',m*.5,.13);
    const x=env(t,P('pos',4)-.1,E('pos')-.1,.3,.3); if(x>0){ beam([-5,36],[-44,31],9,'#ff4d4d',x*.2); ring([-22,34],6,'#ff655a',x,{w:.4,dash:1,sp:.4}); } });

  /* ---------------- 3. Hollowing Strikes ---------------- */
  const s2=S('strikes'), SW=WD('strikes','taunts'); rw('strikes',s2+.15);
  cam(s2-.3,2.2,-14,62,36,-2,38);
  for(let tt=P('strikes',0)+1;tt<SW;tt+=(P('strikes',2)-P('strikes',0)-1)/7){ hit(tt,'mt','#ff8a7a',.9); CAST.push([tt-.25,tt+.15]); }
  badge('mt',P('strikes',0)+1,E('strikes')+.2,t=>t<SW+2.4?String(stacks(t)):'');
  card('heal',P('strikes',0)+.6,SW+1.6);
  face('boss',SW+.2,'ot'); mv('ot',SW+.3,SW+1.5,FRONT,[[-9,41]]); mv('mt',SW+.2,SW+1.6,SIDE,[[-5,40]]);
  lab(P('strikes',0)+1.2,WD('strikes','each stack'),'A stack with every hit','mt',-10,-34,'#ffb3a8');
  lab(WD('strikes','each stack'),P('strikes',1),'Each stack: 5% less healing received','mt',-10,-34,'#ffb3a8');
  lab(P('strikes',1),SW-.2,'Swap at 6 to 8 stacks','ot',0,36,'#ffe1a6');
  lab(SW,E('strikes')-.2,'The other tank taunts','ot',-10,-34,'#ffe1a6');
  draw(t=>{ const b=env(t,P('strikes',0)+1,SW+2.2,.3,.4); if(b>0) ring(posOf('mt',t),1.9,'#ff655a',b*(.6+.3*Math.sin(t*6)),{w:.3,dash:.6,sp:.8});
    const g=env(t,SW,SW+1.6,.05,.5); if(g>0){ const o=posOf('ot',t), q=posOf('boss',t); arrow(toward(o,q,1.6),toward(q,o,3.6),'#ffe1a6',g,{w:.6,head:1.8,prog:clamp((t-SW)/.3)}); ring(o,1.9,'#ffe1a6',g,{w:.4,glow:1}); } });

  /* ---------------- 4. Possession Barrage ---------------- */
  // First cast: the tank stays close and the raid is hit hard. Second cast: the tank runs out, and it barely hurts.
  const s3=S('barrage'), B0=P('barrage',0)+.4, B1=WD('barrage','explodes')-.2, C0=P('barrage',3)-.3, C1=PE('barrage',3)+.3, OUT=[-39,31]; rw('barrage',s3+.15);
  cam(s3-.3,2.4,-6,92,46,-8,33); cam(C0-.3,2.2,-4,100,48,-14,32);
  const volley=(t0,t1,far)=>{ for(let k=0;k<4;k++){ const a=t1-.9+k*.22; proj(a,a+(far?.75:.4),'boss','ot',{r:.9,col:'#b9cdff',y:2.4}); burst(a+(far?.75:.4),far?OUT:FRONT,'#9db8ff',far?5:9); }
    channel(t0,t1,'Possession Barrage','barrage',{col:'#9db8ff',secs:0}); CAST.push([t0,t1]); };
  volley(B0,B1,false); allHit(B1+.1,'#9db8ff',1.2); shake(B1,.45,.7); ['h2','r3','m4','r6','r8'].map(X).forEach((id,j)=>flt(B1+.15+j*.06,id,'Heavy','r'));
  volley(C0,C1,true); mv('ot',C0+.3,C1-.5,OUT,[[-22,35]]); allHit(C1+.1,'#9db8ff',.4); ['h2','r3','m4'].map(X).forEach((id,j)=>flt(C1+.15+j*.06,id,'Light','g'));
  mv('ot',E('barrage')-1.7,E('barrage')-.1,FRONT,[[-22,35]]);
  lab(B0+.3,B1,'Four spirits, at her tank','ot',-20,-36,'#c9d6ff');
  lab(B1+.2,P('barrage',2),'Explodes on the first player touched: the whole raid is hit',[-7,36.5],0,-60,'#ffb3a8');
  lab(P('barrage',2),C0+.2,'The further they fly, the less it hurts',[-22,34],0,-40,'#c9d6ff');
  lab(C0+.5,P('barrage',4),'Tank: at least 30 yards out','ot',0,-34,'#b9d8ff');
  lab(P('barrage',4),E('barrage')-.3,'Keep this lane empty',[-22,34],0,-40,'#ff9a90');
  draw(t=>{ const l=env(t,B0,E('barrage')-.3,.3,.4); if(l>0){ const danger=t>P('barrage',4)?1:0; beam([-4,36],[-45,30.5],8,danger?'#ff4d4d':'#9db8ff',l*(danger?.26:.14)); beam([-4,36],[-45,30.5],.3,'#c9d6ff',l*.7,{dash:1.2}); }
    const d=env(t,P('barrage',2),E('barrage')-.3,.3,.3); if(d>0){ ring(BP,30,'#ffe1a6',d*.75,{w:.3,dash:1.4,sp:.2}); }
    const r=env(t,C0+.3,C1,.2,.3); if(r>0) arrow([-10,36.5],[-34,32],'#ffe1a6',r,{w:.5,head:2,dash:1.2,prog:clamp((t-C0-.3)/1)}); });

  /* ---------------- 5. Restless Amani ---------------- */
  // Three wake on the west wall: casters strip their shields and they die together, away from the well. One from the east
  // wall is left alone and walks in: a Soulcoil Rite.
  const s4=S('amani'), UP=WD('amani','skeletons climb'), BRK=WD('amani','then everyone'), KILL=P('amani',4)-.25, D={sk1:CORP.c1, sk2:CORP.c2, sk3:CORP.c3}; rw('amani',s4+.15);
  cam(s4-.3,2.6,4,150,56,-4,6); cam(P('amani',1)-.3,2.4,10,96,44,-26,4); cam(P('amani',3)-.3,2.4,6,128,50,-10,12); cam(P('amani',5)-.6,2.2,-6,122,50,8,14); cam(P('amani',6)-.3,2.4,8,100,46,-22,6);
  [1,2,3].forEach(i=>GLOW.push([i,P('amani',0)+.5,UP+1.2]));
  ['sk1','sk2','sk3'].forEach((id,i)=>{ const from=pol(165+i*15,49); mv(id,UP-.5,UP-.4,from); show(id,UP,1); mv(id,UP+.3,BRK+.2,D[id],[],{lin:1}); show(id,KILL,0); show('c'+(i+1),KILL,.95); burst(KILL,D[id],'#e9e2cf',4); flt(BRK+i*.1,id,'Shield broken','y'); });
  for(let tt=P('amani',3)+.3;tt<KILL;tt+=.5) ['sk1','sk2','sk3'].forEach((id,i)=>hit(tt+i*.1,id,'#c58cff',.5));
  blights.push(KILL); allHit(KILL+.2,'#9fd86b',.8); ['h3','r2','m3'].map(X).forEach((id,j)=>flt(KILL+.3+j*.07,id,'Corpse Blight','g'));
  const E4=P('amani',3)+.4; GLOW.push([7,E4-2,E4+1]); mv('sk4',E4-.5,E4-.4,pol(0,49)); show('sk4',E4,1); mv('sk4',E4+.3,RITE,[8.5,0],[],{lin:1}); show('sk4',RITE,0);
  riteWaves.push(RITE); rite(RITE,false); flt(RITE+.15,[0,0],'+5 energy','y');
  ['mt',X('h2'),X('r5'),X('m1'),X('r8')].forEach(id=>badge(id,RITE+.5,E('amani')+.2,()=>'1'));
  lab(P('amani',0)+.6,UP+.3,'Coffins glow',pol(180,47),20,-40,'#aef5d6');
  lab(UP+.6,P('amani',1),'They walk to the well','sk2',0,-8,'#e9e2cf');
  lab(P('amani',1)+.2,P('amani',2),'Gravebound Advance: a quarter of its health','sk2',0,-8,'#9db8ff');
  lab(WD('amani','only magic'),P('amani',2),'Only magic damage breaks it','sk3',20,44,'#dcc8ff');
  lab(P('amani',2),P('amani',3),'Cannot die, cannot be stopped','sk2',0,-8,'#ff9a90');
  lab(P('amani',3)+.2,BRK,'Casters: strip the shields',BASE[X('r8')],-20,-36,'#dcc8ff');
  lab(BRK+.3,KILL,'Now everyone kills them','sk2',0,-8,'#ffe1a6');
  lab(KILL+.3,P('amani',5)-.2,'Corpse Blight: raid damage, 15 s',PC,10,-46,'#c9ec9f');
  lab(P('amani',5),RITE,'One is left alone','sk4',0,-8,'#ff9a90');
  lab(RITE+.3,WD('amani','Ritual Burn'),'Soulcoil Rite: 5 energy, raid damage',[0,0],0,-50,'#d8c2ff');
  lab(WD('amani','Ritual Burn'),P('amani',6)-.1,'Ritual Burn: the next Rite hits 15% harder, for 60 s',BASE[X('h2')],-10,-40,'#ffb3a8');
  lab(P('amani',6)+.4,E('amani')-.3,'Corpses: close together, away from the well',PC,10,-50,'#ffd9a6');
  draw(t=>{ ['sk1','sk2','sk3'].forEach(id=>{ const a=env(t,UP,BRK,.3,.15); if(a>0){ const p=posOf(id,t); ring(p,2.3,'#9db8ff',a,{w:.4,glow:.8,fill:.14}); } });
    const u=t-BRK; if(u>=0&&u<.6) ['sk1','sk2','sk3'].forEach(id=>wave(posOf(id,t),2.3+u*7,.4,'#9db8ff',(1-u/.6)*.9));
    const a4=env(t,E4,RITE,.3,.1); if(a4>0) ring(posOf('sk4',t),2.3,'#9db8ff',a4,{w:.4,glow:.8,fill:.14});
    const st=env(t,P('amani',3)+.2,KILL,.3,.2); if(st>0) ['r7','r1','r2','r3','r5','r4'].map(X).forEach((id,i)=>{ const p=posOf(id,t), q=posOf(['sk1','sk2','sk3'][i%3],t); arrow(toward(p,q,1.6),toward(q,p,2.6),t<BRK?'#c58cff':'#ffe1a6',st*.75,{w:.22,dash:1,head:1,sp:1.6}); });
    const w4=env(t,P('amani',5)-.2,RITE,.3,.1); if(w4>0) arrow(toward(posOf('sk4',t),[0,0],3),[9.5,0],'#ff655a',w4,{w:.4,dash:1,head:1.6});
    const cc=env(t,P('amani',6),E('amani')-.2,.4,.4); if(cc>0){ ring(PC,9,'#ff9a4d',cc,{w:.35,dash:1.2,sp:.4,fill:.07}); arrow([-21,0],[-10.5,0],'#ffd9a6',cc*.8,{w:.3,dash:.9,head:1.2}); } });

  /* ---------------- 6. Essence Rend ---------------- */
  // Four are pulled in and thrown out; they run to the south-east edge, the debuff is dispelled there, and four puddles stay.
  const s5=S('rend'), RT=['r3','h4','r5','m2'].map(X), PL=P('rend',0)+.9, KN=WD('rend','knocks'), RUN=P('rend',1)-.1, DSP=WD('rend','a Latent Cultist')-.3; rw('rend',s5+.15);
  cam(s5-.3,2.4,-10,96,46,12,26); cam(RUN-.2,2.4,-18,92,44,22,32); cam(P('rend',4)-.3,2.4,-10,110,50,14,26);
  channel(PL,KN,'Essence Rend','rend',{col:'#c58cff',secs:5}); CAST.push([PL,KN]);
  RT.forEach((id,i)=>{ const b=BASE[id], inn=toward(b,[0,0],8), out=toward(b,[0,0],-5); mv(id,PL,KN-.1,inn,[],{lin:1}); mv(id,KN,KN+.45,out); hit(KN,id,'#c58cff',1.2); flt(KN+.05+i*.05,id,'Knocked away','r');
    mv(id,RUN+i*.08,RUN+2.4+i*.08,PUD[i]); burst(DSP+i*.12,PUD[i],'#c58cff',6); hit(DSP+i*.12,id,'#8fe3a8',1); mv(id,P('rend',2)+2.4+i*.1,P('rend',2)+4.6+i*.1,b); });
  pudT=DSP; shake(DSP,.2,.4); names(RT,PL,P('rend',2)+4);
  lab(PL+.2,KN,'Pulled toward the middle, 5 s',RT[0],0,-36,'#dcc8ff');
  lab(P('rend',1)+.2,DSP,'A 15 s debuff: healers can dispel it',RT[1],0,-36,'#dcc8ff');
  lab(DSP+.2,P('rend',3)-.1,'Latent Cultist: explodes for 6 yards, leaves a puddle',PUD[1],-30,-46,'#d8c2ff');
  lab(P('rend',3),P('rend',4)-.1,'Marked: run to the edge. Healers: dispel them there',[22,33],0,-70,'#ffe1a6');
  lab(P('rend',4),E('rend')-.3,'They all move in phase two: place them on purpose',PUD[2],-40,-50,'#d8c2ff');
  draw(t=>{ const m=env(t,P('rend',0)+.3,DSP,.3,.15); if(m>0) RT.forEach(id=>{ const p=posOf(id,t); ring(p,2.2,'#c58cff',m,{w:.36,glow:1,fill:.16}); });
    const pu=env(t,PL,KN,.2,.1); if(pu>0) RT.forEach(id=>{ const p=posOf(id,t); arrow(p,toward(p,[0,0],5),'#c58cff',pu*.8,{w:.3,head:1.2,dash:.7}); });
    const e=env(t,P('rend',3)-.1,P('rend',4),.3,.3); if(e>0){ RT.forEach((id,i)=>arrow(toward(BASE[id],PUD[i],2),toward(PUD[i],BASE[id],4.5),'#ffe1a6',e*.9,{w:.34,dash:1,head:1.5,prog:clamp((t-P('rend',3)+.1)/.7)}));
      ['h1','h2'].map(X).forEach(id=>ring(posOf(id,t),2.1,'#78dca2',e*(.7+.3*Math.sin(t*6)),{w:.34,glow:1})); }
    const d=env(t,DSP-.5,DSP+.4,.2,.3); if(d>0) RT.forEach((id,i)=>arrow(toward(posOf(X('h2'),t),PUD[i],1.6),toward(PUD[i],posOf(X('h2'),t),2),'#78dca2',d*.8,{w:.24,dash:.8,head:1}));
    const ed=env(t,RUN,P('rend',3),.4,.4); if(ed>0) ring([0,0],53.5,'#c58cff',ed*.5,{w:.5,dash:2,sp:.1}); });

  /* ---------------- 7. Soulcoil Ignition ---------------- */
  // The channel is 4 seconds in the fight; here it is held open while the step explains it.
  const s6=S('ignition'), TP=P('ignition',0)+.6, BACK=P('ignition',4)-.2, AE=P('ignition',3)+.2, AEL=WD('ignition','step out')+.5; rw('ignition',s6+.15);
  const AEP=[[18,35],[13,42],[26,31],[4,41],[23,40],[10,29]];
  cam(s6-.3,2.6,0,140,54,2,12); cam(P('ignition',2)-.3,2.4,-8,104,48,8,24); cam(BACK-.2,2.4,-10,96,46,8,28);
  show('boss',TP,0); mv('boss',TP+.4,TP+.45,[0,0]); face('boss',TP+.45,90); show('boss',TP+.5,1);
  channel(IG0,IG1,'Soulcoil Ignition','ignition',{col:'#ffb366',secs:4}); CAST.push([IG0,IG1]);
  [0,1,2,3].forEach(i=>{ const tt=lerp(IG0,IG1,(i+1)/4)-.2; riteWaves.push(tt); rite(tt,true); flt(tt+.1,[0,0],'Rite '+(i+1),'y'); });
  ['r2','h3','h4','m5'].map(X).forEach((id,i)=>{ const b=BASE[id], sp=[[18,35],[13,42],[26,31],[4,41]][i]; mv(id,AE-.6,AE-.1,sp); mv(id,AE+.9+i*.1,AE+1.6+i*.1,toward(sp,BP,i===3?-5.5:5.5)); mv(id,AEL+.8,AEL+1.8,b); });
  AEP.forEach((p,i)=>burst(AEL+i*.07,p,'#ffb366',4));
  show('boss',BACK,0); mv('boss',BACK+.4,BACK+.45,BP); face('boss',BACK+.45,'ot'); show('boss',BACK+.5,1);
  lab(TP+.6,IG0+.6,'She teleports to the well','boss',0,-8,'#ffcf9a');
  lab(P('ignition',1),P('ignition',2)-.1,'Four Rites, 25 energy',[0,0],0,60,'#d8c2ff');
  lab(P('ignition',2),P('ignition',3)-.1,'Healers: a raid cooldown',[17,36],0,-72,'#8fe3a8');
  lab(AE+.2,AEL+.6,'Anguished Echoes: step out',[17,36],0,-72,'#ffcf9a');
  lab(P('ignition',4),WD('ignition','A clean'),'Ritual Burn: 0 stacks going in',[17,36],0,-72,'#ffe1a6');
  lab(WD('ignition','A clean'),WD('ignition','One with'),'Clean: a healing check',[17,36],0,-72,'#8fe3a8');
  lab(WD('ignition','One with'),E('ignition')-.3,'With Burn stacks: a wipe',[17,36],0,-72,'#ff9a90');
  draw(t=>{ const h=env(t,P('ignition',2)-.1,P('ignition',3),.3,.4); if(h>0){ patch([17,36],19,'#78dca2',h*.6,.14); HEAL.forEach((id,i)=>ring(posOf(id,t),2.2+.3*Math.sin(t*6+i),'#78dca2',h,{w:.3,glow:1})); }
    const a=env(t,AE,AEL,.2,.05); if(a>0) AEP.forEach((p,i)=>{ const k=clamp((t-AE)/(AEL-AE)); ring(p,3.6,'#ffb366',a,{w:.3,dash:.8,sp:.6,fill:.1}); ring(p,3.6*k,'#ffb366',a*.5,{w:.1,fill:.3}); }); });

  /* ---------------- 8. Grasping Depths ---------------- */
  const s7=S('depths'), D0=P('depths',1), IN4=P('depths',4)-.2, CU0=P('depths',5)-.1, CU1=PE('depths',5)-1, INT=WD('depths','if that cast')-.4, DK=P('depths',6)-.5, LV=P('depths',6); rw('depths',s7+.15);
  const INP=Object.fromEntries(TA.map((id,k)=>[id,pol(90+k*360/TA.length,5)]));
  names(TA.concat(TB),P('depths',3),E('depths')); card('well',P('depths',3)-.1,CU0);
  cam(s7-.3,2.6,0,140,54,2,12); cam(P('depths',3)-.3,2.4,-6,110,48,6,22); cam(IN4-.1,2.6,-10,64,44,0,3); cam(LV+.2,2.4,-6,96,46,4,14); cam(P('depths',8)-.3,2.4,0,130,52,2,12);
  show('de',D0,.9); face('de',D0,90);
  ALL.forEach((id,k)=>{ const b=id==='ot'?FRONT:id==='mt'?SIDE:BASE[id]; mv(id,D0+1.2+k*.02,D0+3.4+k*.02,toward(b,[0,0],5),[],{lin:1}); mv(id,P('depths',2)-.4+k*.02,P('depths',2)+1+k*.02,b); });
  for(let tt=D0+1.5;tt<DK;tt+=1) allHit(tt,'#6fd6e8',.35,ALL.filter((_,j)=>(j+Math.round(tt))%3===0));
  TA.forEach((id,k)=>{ mv(id,IN4+k*.06,IN4+2.3+k*.06,INP[id],[[2+k,12]]); mv(id,LV+.1+k*.06,LV+2.6+k*.06,BASE[id],[[4+k*2,13]]); });
  for(let tt=IN4+2.6;tt<DK;tt+=.6) hit(tt,'de','#ffffff',.5);
  channel(CU0,CU1,"Soulcoiler's Curse",'curse',{col:'#6fd6e8',secs:0,stop:INT,stopText:'Interrupted'}); flt(INT,'de','Interrupted','g');
  show('de',DK,0); burst(DK,[0,0],'#6fd6e8',9);
  lab(D0+.3,D0+2.2,'A Drowned Echo wakes in the well','de',0,-8,'#9fe7f3');
  lab(D0+2.2,WD('depths','Immortal Coil'),'It drags the whole raid in',[12,22],0,-30,'#9fe7f3');
  lab(WD('depths','Immortal Coil'),P('depths',2),'Immortal Coil: raid damage every second',[12,22],0,-30,'#9fe7f3');
  lab(P('depths',2),P('depths',3)-.1,'While it lives, the well can be entered',[0,0],0,60,'#aef5d6');
  
  lab(WD('depths','alternate'),IN4,'Five each, alternating: nobody dives twice in a row',[17,36],0,70,'#ffe1a6');
  lab(IN4+1.6,CU0,'Avoid the Swirling Spirits',[0,0],0,72,'#d6fbff');
  lab(CU0+.2,INT+.2,"Interrupt Soulcoiler's Curse, every time",'de',0,-8,'#ffe1a6');
  lab(LV+.6,P('depths',7)-.1,'Soul Exhaustion: do not go back in',[8,14],40,-30,'#ff9a90');
  lab(P('depths',7),P('depths',8)-.1,'Ignored: it grips a player in and kills them',[0,0],0,-50,'#ff9a90');
  lab(P('depths',8)+.6,E('depths')-.3,'Group 2 takes the next one',[17,36],0,70,'#ffb066');
  card('echoes',P('depths',8)-.1,E('depths')-.2);
  draw(t=>{ const al=env(t,D0,DK,.4,.3);
    if(al>0){ ring([0,0],9.6,'#6fd6e8',al,{w:.5,dash:1.4,sp:.6,glow:.6});
      for(let i=0;i<3;i++){ const a=t*42+i*120; ring(pol(a,6.5),1.2,'#d6fbff',al*.9,{w:.25,fill:.35}); } }
    const pl=env(t,D0+.8,P('depths',2),.3,.3); if(pl>0) for(let i=0;i<8;i++){ const a=i*45+22; arrow(pol(a,34),pol(a,26-((t*3)%4)),'#6fd6e8',pl*.7,{w:.5,head:2}); }
    const tm=env(t,P('depths',3),IN4+2.2,.3,.3); if(tm>0){ TA.forEach(id=>ring(posOf(id,t),2,'#4d9bff',tm,{w:.4,glow:1})); }
    const tb=Math.max(env(t,P('depths',3)+.6,IN4+.6,.3,.3),env(t,P('depths',8)+.4,E('depths')-.2,.3,.3)); if(tb>0) TB.forEach(id=>ring(posOf(id,t),2,'#ff9a3d',tb,{w:.4,glow:1}));
    const go=env(t,IN4-.2,IN4+2,.3,.3); if(go>0) arrow([10,26],[3,10.5],'#4d9bff',go,{w:.6,head:2.2,prog:clamp((t-IN4+.2)/1)});
    const sx=env(t,LV+.4,E('depths')-.3,.3,.3); if(sx>0) TA.forEach(id=>ring(posOf(id,t),1.9,'#ff4d4d',sx*(.6+.3*Math.sin(t*5)),{w:.3,dash:.6,sp:.8}));
    const gr=env(t,P('depths',7),P('depths',8)-.1,.3,.3); if(gr>0){ arrow(BASE[GRIP],[5.5,7],'#ff4d4d',gr*.9,{w:.4,dash:1,head:1.8,prog:clamp((t-P('depths',7))/1)}); ring(BASE[GRIP],2.1,'#ff4d4d',gr*(.6+.4*Math.sin(t*8)),{w:.4,glow:1}); } });

  /* ---------------- 9. Intermission: Ritual of Awakening ---------------- */
  const s8=S('inter'), I0=P('inter',0), EC=P('inter',1), ST0=P('inter',2), ST1=PE('inter',2)+.2, RZ=WD('inter','gets up'), PY0=P('inter',5), SOAK=PE('inter',6)+.3, FL0=P('inter',7), CREM=WD('inter','explodes')+.5, KE=E('inter')-1; rw('inter',s8+.15);
  const E1=[-30,16], E2=[30,16], E1P=[-29,5], E2P=[-30,-5], RI=id=>add(BASE[id],[-24,-5]);
  cam(s8-.3,2.6,0,140,54,0,8); cam(EC-.2,2.4,0,128,52,0,10); cam(P('inter',3)-.4,2.6,12,104,46,-20,4); cam(PY0-.3,2.4,30,104,46,-42,0); cam(FL0-.3,2.6,4,140,54,-6,2); cam(P('inter',9)-.3,2.4,0,128,52,-4,6);
  mv('boss',I0+.3,I0+2.4,[0,0]); face('boss',I0+2.4,90); mv('ot',I0+.4,I0+2,[-6,24]); mv('mt',I0+.5,I0+2.1,[4,24]);
  Object.keys(CORP).forEach(id=>show(id,s8+.3,.95));
  ['e1','e2'].forEach((id,i)=>{ mv(id,EC-.5,EC-.4,i?E2:E1); show(id,EC,1); });
  mv('mt',EC+.4,EC+2.6,[-25,19]); face('e1',EC+.5,'mt'); mv('ot',EC+.4,EC+2.8,[25,19]); face('e2',EC+.5,'ot');
  MEL.forEach((id,k)=>mv(id,EC+.6+k*.05,EC+3+k*.05,add(E1,pol(-60+k*30,5.5))));
  HEAL.concat(RNG).forEach((id,k)=>{ if(id!==BEAMER) mv(id,EC+.8+k*.04,EC+3.6+k*.04,RI(id)); });
  mv(BEAMER,EC+.8,EC+3,[-15,8.2]); mv(BEAMER,WD('inter','be out')-.2,WD('inter','be out')+1.1,[-9,17]); names([BEAMER],ST0,ST1+.6);       // one stands in the beam, and steps out
  channel(ST0,ST1,'Soul Transfer','inter',{col:'#ffd75e',secs:15}); burst(ST1,[-15,8],'#ffd75e',9); shake(ST1,.4,.6);
  // both Echoes are dragged onto the corpse pile
  const DR=P('inter',3)-.6; mv('mt',DR,DR+2.2,[-34,9]); mv('e1',DR+.3,DR+2.5,E1P); mv('ot',ST1-2.5,DR+3.2,[-35,-9],[[8,24],[-20,20],[-40,6]]); mv('e2',ST1-2.2,DR+3.6,E2P,[[10,22],[-18,18],[-36,6]]);
  const PIL=Object.fromEntries(MEL.map((id,k)=>[id,k*360/MEL.length+20]));                     // each melee's bearing round the pile
  MEL.forEach((id,k)=>mv(id,DR+.5+k*.05,DR+2.8+k*.05,add(PC,pol(PIL[id],5.5))));
  for(let tt=EC+3;tt<KE;tt+=.9){ hit(tt,'e1','#ffffff',.4); hit(tt+.3,'e2','#ffffff',.4); }
  // a corpse that nobody burned gets up
  show('c6',RZ,0); mv('sk5',RZ-.5,RZ-.4,CORP.c6); show('sk5',RZ,1); mv('sk5',RZ+.6,PY0+2,[-9.5,-11],[],{lin:1}); const K5=PY0-.4; show('sk5',K5,0); burst(K5,[-11,-12.6],'#e9e2cf',4);
  for(let tt=RZ+.8;tt<K5;tt+=1){ allHit(tt,'#ff655a',.4,ALL.filter((_,j)=>(j+Math.round(tt))%2===0)); }
  // Hungering Pyre: tanks and melee soak it on the pile, and it burns the pile
  channel(PY0,SOAK,'Hungering Pyre','pyre',{col:'#ff9a4d',secs:0});
  // the raidplan's split: the soak group stands in the circle, on the pile; everyone else stays out of it
  const MO=MEL.filter(id=>!SK.includes(id)), BS=SK.filter(id=>id[0]==='h'||id[0]==='r');
  MO.forEach((id,k)=>{ mv(id,PY0+.6+k*.1,PY0+1.9+k*.1,add(PC,pol(PIL[id],14.5))); mv(id,SOAK+.7,SOAK+1.9,add(PC,pol(PIL[id],5.5))); });
  BS.forEach((id,k)=>{ mv(id,PY0+.4+k*.1,PY0+2.8+k*.1,add(PC,pol(50+k*360/BS.length,8.2))); mv(id,SOAK+.9+k*.1,SOAK+3.3+k*.1,RI(id)); });
  names(SK.concat(MO),PY0-.2,SOAK+1.6); card('soak',PY0-.1,FL0-.2);
  burst(SOAK,PC,'#ff9a4d',12); shake(SOAK,.4,.6); SK.forEach((id,j)=>{ hit(SOAK+.05,id,'#ff9a4d',1); if(j%4===0) flt(SOAK+.1+j*.03,id,'Split '+SK.length+' ways','y'); });
  ['c1','c2','c3','c4','c5'].forEach(id=>show(id,SOAK,0));
  // Slithering Flame: two who did not soak carry theirs onto the corpses that are left
  mv(SF[0],FL0+.8,FL0+3.4,add(CORP.c7,[1,1])); mv(SF[1],FL0+.8,FL0+3.8,add(CORP.c8,[1,1]),[[16,12]]); names(SF,FL0,CREM+1.4);
  SF.forEach((id,i)=>{ burst(CREM,CORP[i?'c8':'c7'],'#ff9a4d',5); show(i?'c8':'c7',CREM,0); mv(id,CREM+.8,CREM+3.4,RI(id),i?[[16,12]]:[]); });
  show('e1',KE,0); show('e2',KE+.2,0); burst(KE,E1P,'#ffd75e',6); burst(KE+.2,E2P,'#ffd75e',6);
  lab(I0+2.4,EC,'Immune, in the well','boss',0,-8,'#ffe9a8');
  lab(EC+.4,ST0,'Echoes of Jawae: kill both','e1',0,-8,'#ffe9a8'); lab(EC+.4,ST0,'Echo of Jawae','e2',0,-8,'#ffe9a8');
  lab(ST0+.3,WD('inter','be out'),'Soul Transfer: 15 s, then a blast',[-15,8],0,-44,'#ffe9a8');
  lab(WD('inter','be out'),ST1+.4,'Be out of the beam',BEAMER,20,44,'#ffe1a6');
  lab(RZ+.3,P('inter',4),'A corpse gets up: stronger, pulsing','sk5',0,-8,'#ff9a90');
  lab(P('inter',4),WD('inter','so you burn'),'More than one at a time kills the raid','sk5',0,-8,'#ff9a90');
  lab(WD('inter','so you burn'),PY0,'Burn the corpses',PC,0,-50,'#ffd9a6');
  lab(PY0+.3,P('inter',6),'Hungering Pyre: split within 10 yards',PC,0,-70,'#ffcf9a');
  lab(P('inter',6),SOAK,'Soak group: in the circle, on the pile',PC,0,-70,'#8fe3a8'); lab(P('inter',6)+.3,SOAK,'Everyone else: stay out of the circle',[-12,10],0,-30,'#ff9a90');
  lab(SOAK+.2,FL0,'The pile is burned',PC,0,-50,'#8fe3a8');
  lab(FL0+.3,P('inter',8),'Stayed out: Slithering Flame',SF[0],0,-36,'#ffcf9a');
  lab(P('inter',8)+1.6,CREM+1.2,'Cremation: burns corpses within 4 yards',SF[0],0,-36,'#ffe1a6');
  lab(P('inter',9)+.4,KE,'Grasping Depths twice here too: Group 1, then Group 2',[0,0],0,60,'#9fe7f3');
  lab(KE+.2,E('inter'),'Both Echoes dead: phase two',[0,0],0,-56,'#8fe3a8');
  draw(t=>{ const im=env(t,I0+2.2,KE+.3,.4,.4); if(im>0) ring([0,0],10.2,'#ffd75e',im*(.7+.2*Math.sin(t*3)),{w:.5,glow:1,fill:.08});
    const te=env(t,EC+.2,KE,.4,.3); if(te>0) ['e1','e2'].forEach(id=>beam(posOf(id,t),[0,0],.35,'#ffd75e',te*.8,{dash:1.2,sp:1.2}));
    const s=env(t,ST0,ST1,.3,.1); if(s>0){ const k=clamp((t-ST0)/(ST1-ST0)); beam(posOf('e1',t),[0,0],7,'#ff4d4d',s*(.16+.2*k)); beam(posOf('e1',t),[0,0],7*k,'#ffd75e',s*.3); }
    const au=env(t,RZ,K5,.3,.2); if(au>0){ const p=posOf('sk5',t); ring(p,6+1.4*Math.sin(t*7),'#ff4d4d',au*.8,{w:.4,glow:1,fill:.07}); }
    const pile=env(t,s8+.4,SOAK,.4,.2); if(pile>0&&t<PY0) ring(PC,9,'#ff9a4d',pile*.5,{w:.3,dash:1.2,sp:.4});
    const sg=env(t,PY0+.3,SOAK,.3,.1); if(sg>0){ SK.forEach(id=>ring(posOf(id,t),1.9,'#8fe3a8',sg,{w:.34,glow:1})); MO.forEach(id=>ring(posOf(id,t),1.9,'#ff655a',sg,{w:.3,dash:.6,sp:.8})); }
    const py=env(t,PY0,SOAK,.3,.05); if(py>0){ const k=clamp((t-PY0)/(SOAK-PY0)); ring(PC,10,'#ff9a4d',py,{w:.5,glow:1,fill:.13}); ring(PC,10*k,'#ffcf9a',py*.5,{w:.12,fill:.18}); }
    const fl=env(t,FL0,CREM,.3,.05); if(fl>0) SF.forEach(id=>{ const p=posOf(id,t); ring(p,4,'#ff9a4d',fl,{w:.36,dash:.8,sp:1,fill:.14}); });
    const lf=env(t,FL0+.2,FL0+3,.3,.3); if(lf>0){ arrow(toward(RI(SF[0]),CORP.c7,2),toward(CORP.c7,RI(SF[0]),3),'#ffe1a6',lf*.8,{w:.34,dash:1,head:1.5}); ring(CORP.c7,2.6,'#ffe1a6',lf,{w:.3,dash:.7,sp:.5}); ring(CORP.c8,2.6,'#ffe1a6',lf,{w:.3,dash:.7,sp:.5}); }
    const tb=env(t,P('inter',9),KE,.3,.3); if(tb>0){ TA.forEach(id=>ring(posOf(id,t),2,'#4d9bff',tb,{w:.4,glow:1})); TB.forEach(id=>ring(posOf(id,t),2,'#ff9a3d',tb,{w:.4,glow:1})); ring([0,0],9.6,'#6fd6e8',tb*.8,{w:.5,dash:1.4,sp:.6}); } });

  /* ---------------- 10. Phase two: Uncoiling ---------------- */
  const s9=S('p2'), LUST=WD('p2','Bloodlust'), IV0=P('p2',3)+.3, IV1=WD('p2','triggers')+.9, JV0=P('p2',5)+.2, JV1=PE('p2',6)+.5, DEAD=E('p2')-1.6; rw('p2',s9+.15);
  cam(s9-.3,2.6,-8,104,48,6,26); cam(P('p2',1)-.3,2.6,0,140,54,2,12); cam(P('p2',3)-.3,2.6,-12,100,47,12,28); cam(P('p2',7)-.3,2.6,-8,90,44,6,32);
  mv('boss',s9+.2,s9+2.4,BP); face('boss',s9+.3,'mt'); mv('mt',s9+.2,s9+2.2,FRONT); mv('ot',s9+.3,s9+2.3,SIDE);
  ALL.forEach((id,k)=>{ if(id!=='mt'&&id!=='ot') mv(id,s9+.3+k*.03,s9+3+k*.03,BASE[id]); });
  allHit(LUST,'#ffd75e',1.1); flt(LUST+.1,[17,36],'Bloodlust','y');
  for(let tt=P('p2',1);tt<DEAD;tt+=1){ riteWaves.push(-tt); allHit(tt+.3,'#ff6b5e',.3,ALL.filter((_,j)=>(j+Math.round(tt))%4===0)); }
  card('p2',P('p2',2)-.1,P('p2',3)-.2);
  GLOW.push([2,P('p2',2),P('p2',2)+2.4]); const sk6to=[-30,4]; mv('sk6',P('p2',2)+1.4,P('p2',2)+1.5,pol(180,49)); show('sk6',P('p2',2)+1.6,1); mv('sk6',P('p2',2)+1.8,P('p2',3)-.4,sk6to,[],{lin:1}); show('sk6',P('p2',3)-.5,0); burst(P('p2',3)-.5,sk6to,'#e9e2cf',4);
  channel(IV0,IV1,'Invoke','invoke',{col:'#ff6b5e',secs:0}); CAST.push([IV0,IV1]); riteWaves.push(IV1); rite(IV1,false); pudMove=IV1;
  ['r5','r4','h2','r7'].map(X).forEach((id,i)=>{ mv(id,IV1+.5+i*.15,IV1+1.6+i*.15,toward(BASE[id],BP,7)); mv(id,IV1+6.4,IV1+7.6,toward(BASE[id],BP,3)); });
  ['r6','h3'].map(X).forEach((id,i)=>{ mv(id,IV1+2.2+i*.3,IV1+3.4+i*.3,toward(BASE[id],BP,6.5)); });
  channel(JV0,JV1,'Invoke','invoke',{col:'#ff6b5e',secs:0}); CAST.push([JV0,JV1]); riteWaves.push(JV1); rite(JV1,false); flt(JV1+.1,X('r3'),'Silenced 3 s','r'); hit(JV1,X('r3'),'#ff4d4d',1.4);
  show('boss',DEAD,0); burst(DEAD,BP,'#7fe0b4',10);
  lab(LUST,P('p2',1)-.1,'Bloodlust as she comes back','boss',0,-8,'#ffe9a8');
  lab(P('p2',1)+.2,P('p2',2)-.1,'Uncoiling: raid damage every second',[0,0],0,-50,'#ff9a90');
  lab(IV0+.4,IV1,'The new cast: Invoke','boss',0,-8,'#ffb3a8');
  lab(IV1+.2,P('p2',5)-.1,'Every puddle moves: step aside',[30,40],0,-60,'#d8c2ff');
  lab(JV0+.4,P('p2',6),'Mythic: interrupts every cast, silences 3 s','boss',0,-8,'#ffb3a8');
  lab(P('p2',6),JV1,'Stop casting now',[17,36],0,-72,'#ffe1a6');
  lab(JV1+.3,P('p2',7)+.6,'Kept casting: silenced',X('r3'),0,-36,'#ff9a90');
  lab(P('p2',7)+.8,DEAD,'Dead before 100 energy','boss',0,-8,'#8fe3a8');
  lab(DEAD+.1,E('p2'),"That's the kill",BP,0,-40,'#8fe3a8');
  draw(t=>{ const sc=env(t,P('p2',6),JV1,.2,.1); if(sc>0) HEAL.concat(RNG).forEach(id=>{ if(id!==X('r3')) ring(posOf(id,t),1.9,'#ffe1a6',sc*(.7+.3*Math.sin(t*9)),{w:.34,glow:1}); });
    const pa=env(t,IV1-1.6,IV1+.4,.3,.3); if(pa>0) PUD.forEach((p,i)=>arrow(p,pudPos(i,IV1+7),'#d8c2ff',pa*.8,{w:.3,dash:.9,head:1.4})); });

  /* ---------------- things that last across steps ---------------- */
  draw(t=>{
    // the Essence Rend puddles: down from the dispel, moved by Invoke
    const pa=env(t,pudT,S('recap')-.2,.5,.5); if(pa>0) for(let i=0;i<4;i++){ const u=clamp((t-pudT-i*.12)/.5), p=pudPos(i,t); if(u>0){ patch(p,4*eout(u),'#9a6bff',pa*.9,.42); ring(p,1,'#e3d2ff',pa*.8,{w:.2,fill:.5}); } }
    // every Rite and every Uncoiling tick: a wave out of the well
    riteWaves.forEach(w=>{ const small=w<0, u=t-Math.abs(w), d=small?.9:1.3; if(u>=0&&u<d) wave([0,0],8+eout(u/d)*(small?26:56),small?.8:2,small?'#ff6b5e':'#b98cff',(1-sm(u/d))*(small?.35:.8),.3); });
    blights.forEach(b=>{ const u=t-b; if(u>=0&&u<1.3) wave(PC,eout(u/1.3)*70,2,'#9fd86b',(1-sm(u/1.3))*.7,.3); });
    bursts.forEach(([b,p,col,r])=>{ const u=t-b; if(u>=0&&u<.7){ wave(p,eout(u/.7)*r,.5,col,(1-u/.7)*.95,.6); if(u<.3) patch(p,r*.7,col,(1-u/.3)*.5,.5); } });
  });
  recapSlate({t0:S('recap'), title:'Mythic Nek\'zali: the fight', items:[
    ['pos','Entrance, facing away. Swap at 6 to 8 stacks',P('recap',0)],['barrage','Barrage: tank out 30 yards, lane empty',P('recap',1)],
    ['amani','Break the shields; no skeleton reaches the well',P('recap',2)],['rend','Essence Rend: to the edge, dispelled there',P('recap',3)],
    ['ignition','Healing cooldown on Ignition, no Burn stacks',P('recap',4)],['depths','A well team on every Drowned Echo; interrupt the Curse',P('recap',5)],
    ['inter','Intermission: burn the corpses, kill both Echoes',P('recap',6)],['p2','Bloodlust; stop casting for Invoke; dead before 100 energy',P('recap',7)]]});
  cam(S('recap')-.3,3,0,150,56,0,4); cam(S('recap')+3,30,24,150,56,0,4);
}

// per frame: coffin lids, the well, her casting pose
function frame(t){
  ROOM.coffins.forEach((lid,i)=>{ let g=0; GLOW.forEach(([k,a,b])=>{ if(k===i) g=Math.max(g,env(t,a,b,.5,.6)); }); lid.emissiveIntensity=g*(.75+.25*Math.sin(t*8)); });
  ROOM.water.rotation.y=t*.35; const hot=t>S('p2')?1:0; ROOM.light.intensity=.9+.25*Math.sin(t*2.3)+hot*.5; ROOM.water.material.color.setRGB(1,1-hot*.25,1-hot*.3);
  let c=0; CAST.forEach(([a,b])=>{ c=Math.max(c,env(t,a,b,.25,.3)); }); ACT.boss.g.userData.cast=c;
  if(ROOM.pose){
    const swing=CAST.find(([a,b])=>b-a<.45 && t>=a && t<a+.5);
    const fallStart=E('p2')-2.6;
    ROOM.pose(t,c,swing?(t-swing[0])/.5:-1,t>=fallStart?clamp(t-fallStart):-1);
  }
  if(ROOM.animate) ROOM.animate(t);
}

const actors=[{id:'boss',model:'boss',h:11}].concat(
  ['skd','sk1','sk2','sk3','sk4','sk5','sk6'].map(id=>({id,model:'skel',h:4.6})),
  [{id:'e1',model:'jawae',h:6.6},{id:'e2',model:'jawae',h:6.6},{id:'de',model:'drowned',h:6}],
  Object.keys(CORP).map(id=>({id,model:'corpse',h:1.4})));
const raid=Object.fromEntries(ALL.map(id=>[id,(id==='mt'||id==='ot')?'tank':{m:'melee',h:'healer',r:'ranged'}[id[0]]]));
const roster=ROSTER.map(([name,role,cls])=>({id:IDOF[name],name,role,cls:CLASSES[cls][0],col:CLASSES[cls][1],well:WELL1.includes(name)?1:WELL2.includes(name)?2:0,soak:SOAKERS.includes(name)}));
roster.forEach(p=>{ p.tags=[p.well?'Well group '+p.well:'',p.soak?'Soak':'Stay out'].filter(Boolean);
  p.jobs=[[p.well?'Soulcoil Well: group '+p.well+' ("Group '+p.well+' go in")':'Soulcoil Well: not in a group, stay out','depths'],['Hungering Pyre: '+(p.soak?'soak the circle, on the corpse pile':'stay out of the circle'),'inter']]; });
return {steps,cards,models,actors,raid,names:NAMES,cols:COLS,roster,key:'nekzali-me',buildRoom,choreo,frame,health,energy};
})();
