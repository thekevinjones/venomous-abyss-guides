/* Reads the raid note exported from wowutils (the text pasted into the in-game note addon) and returns the assignment
   lists the Ula'tek guide animates. Used by tools/note/parse.js to write ulatek/plan.js, and by the page's "Change the note"
   box to re-read a pasted note in the browser.

   It reads the "tag:NAMES;assign:WHAT;" lines, which carry every assignment in a fixed form, and the timed "Soak Circles"
   reminders for the three Serpent's Bite times. Cooldown lines and the jump-help rows are ignored.
   parseNote(text, aliases) -> {plan, errors, warnings}; plan is null when a list the guide needs is missing. */
function parseNote(text, ALIAS){
text=String(text||'').replace(/^\uFEFF/,''); ALIAS=ALIAS||{};
const fix=n=>ALIAS[n]||n, list=s=>s.trim().split(/\s+/).filter(Boolean).map(fix);
const warn=[], errs=[], ignored=[];
const fields=l=>{ const o={}; l.split(';').forEach(p=>{ const i=p.indexOf(':'); if(i>0) o[p.slice(0,i).trim()]=p.slice(i+1).trim(); }); return o; };
const mark=s=>{ const m=/\{(\w+)\}/.exec(s); return m?m[1]:null; };
const side=s=>/^left/i.test(s)?'L':/^right/i.test(s)?'R':null;

const plan={ pick:{}, pickBackup:[], soaks:{}, sides:{}, small:{}, big:{L:{},R:{}}, kicks:{}, groups:{}, bites:[], invite:[] };
const head=/EncounterID:(\d+);Difficulty:(\w+);Name:([^\n\r;]+)/.exec(text);
if(head) Object.assign(plan,{encounter:+head[1],difficulty:head[2],boss:head[3].trim()});

for(const raw of text.split(/\r?\n/)){ const l=raw.trim(); if(!l) continue;
  if(l.startsWith('invitelist:')){ plan.invite=l.slice(11).replace(/;$/,'').split(',').map(s=>fix(s.trim().split('-')[0])).filter(Boolean); continue; }
  if(!l.startsWith('tag:')||!l.includes(';assign:')) continue;
  const f=fields(l), who=list(f.tag), a=f.assign; let m;
  if((m=/^Pick up egg:\s*(Melee|Left|Right|Far)\s+(center|centre|edge)$/i.exec(a))){ const q=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase(); (plan.pick[q]=plan.pick[q]||{})[/edge/i.test(m[2])?'edge':'centre']=who[0]; }
  else if(/^Pick up egg:\s*Backup$/i.test(a)) plan.pickBackup=who;
  else if((m=/^Tentacle Soak:\s*(Left|Right) Soak #(\d)\s+(Eggs|Filler)$/i.exec(a))){ const s=plan.soaks[m[2]]=plan.soaks[m[2]]||{side:side(m[1])}; s[/eggs/i.test(m[3])?'eggs':'filler']=who; }
  else if((m=/^P2 Side:\s*(Left|Right) Go/i.exec(a))) plan.sides[side(m[1])]={players:who,mark:mark(a)};
  else if((m=/^Pick up:\s*(Left|Right) far Big egg$/i.exec(a))) plan.big[side(m[1])].far=who[0];
  else if((m=/^Pick up:\s*(Left|Right) Big egg$/i.exec(a))) plan.big[side(m[1])].close=who[0];
  else if((m=/^Pick up:\s*(Left|Right) side small eggs$/i.exec(a))) plan.small[side(m[1])]=who;
  else if(/^\{\w+\}\s*Kick/i.test(a)){ const k=plan.kicks[mark(a)]=plan.kicks[mark(a)]||{lead:null,then:[]}; if(/Kick and mark/i.test(a)) k.lead=who[0]; else if(!k.then.includes(who[0])) k.then.push(who[0]); }
  else if(/^Intermission:/i.test(a)) plan.groups[mark(a)]=who;
  else if((m=/^Serpent's Bite:\s*Group Soak (\d)( backup)?$/i.exec(a))){ const b=plan.bites[m[1]-1]=plan.bites[m[1]-1]||{main:[],backup:[]}; b[m[2]?'backup':'main']=who; }
  else ignored.push(a);
}
// the three bite times: the "Soak Circles" reminders, in order
const biteTimes=[...new Set(text.split(/\r?\n/).filter(l=>/^time:/.test(l)&&/text:Soak Circles/i.test(l)).map(l=>+fields(l).time))].sort((a,b)=>a-b);
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
plan.bites.forEach((b,i)=>{ if(biteTimes[i]!=null) b.at=clock(biteTimes[i]); });

/* ---- checks ---- */
const need=(ok,msg)=>{ if(!ok) errs.push(msg); };
['Melee','Left','Right','Far'].forEach(q=>need(plan.pick[q]&&plan.pick[q].centre&&plan.pick[q].edge,`Pick up egg: ${q} needs a centre and an edge carrier`));
['1','2'].forEach(n=>need(plan.soaks[n]&&plan.soaks[n].eggs&&plan.soaks[n].filler,`Tentacle Soak #${n} needs an Eggs row and a Filler row`));
['L','R'].forEach(s=>{ const S=s==='L'?'Left':'Right'; need(plan.sides[s],`P2 Side: ${S} is missing`); need(plan.small[s],`${S} side small eggs are missing`); need(plan.big[s].far&&plan.big[s].close,`${S} big eggs need a far and a close carrier`); });
need(Object.keys(plan.kicks).length===4&&Object.values(plan.kicks).every(k=>k.lead),'Kicks: four marked adds are needed, each with a "Kick and mark" player');
need(Object.keys(plan.groups).length===3,'Intermission: three groups are needed');
need(plan.bites.length===3&&plan.bites.every(b=>b&&b.main.length),"Serpent's Bite: three leech groups are needed");
if(errs.length) return {plan:null,errors:errs,warnings:warn};

plan.roster=plan.sides.L.players.concat(plan.sides.R.players);
const R=new Set(plan.roster), dup=plan.roster.filter((n,i)=>plan.roster.indexOf(n)!==i);
if(dup.length) warn.push('On both sides: '+dup.join(', '));
const every=[];
const use=(label,names)=>names.forEach(n=>{ every.push(n); if(!R.has(n)) warn.push(`${n} is on "${label}" but on neither side`); });
Object.entries(plan.pick).forEach(([q,p])=>use('Pick up egg '+q,[p.centre,p.edge])); use('Pick up egg backup',plan.pickBackup);
Object.entries(plan.soaks).forEach(([n,s])=>{ use('Soak #'+n+' eggs',s.eggs); use('Soak #'+n+' filler',s.filler); });
['L','R'].forEach(s=>{ use('small eggs',plan.small[s]); use('big eggs',[plan.big[s].far,plan.big[s].close]); });
Object.entries(plan.kicks).forEach(([m,k])=>use('kick '+m,[k.lead].concat(k.then)));
Object.entries(plan.groups).forEach(([m,g])=>use('intermission '+m,g));
plan.bites.forEach((b,i)=>use('bite '+(i+1),b.main.concat(b.backup)));
const grouped=Object.values(plan.groups).flat();
plan.roster.forEach(n=>{ const c=grouped.filter(x=>x===n).length; if(c!==1) warn.push(`${n} is in ${c} intermission groups`); });
const carriers=Object.values(plan.pick).flatMap(p=>[p.centre,p.edge]), soakEggs=Object.values(plan.soaks).flatMap(s=>s.eggs);
const a=carriers.filter(n=>!soakEggs.includes(n)), b=soakEggs.filter(n=>!carriers.includes(n));
if(a.length||b.length) warn.push(`Egg carriers and the soak "Eggs" rows differ: ${a.join(', ')||'nobody'} picks up an egg but is not on an Eggs row; ${b.join(', ')||'nobody'} is on an Eggs row but picks up no egg`);
const soakAll=Object.values(plan.soaks).flatMap(s=>s.eggs.concat(s.filler)), noSoak=plan.roster.filter(n=>!soakAll.includes(n));
if(noSoak.length) warn.push('On no tentacle soak row: '+noSoak.join(', '));
if(plan.invite.length){ const inv=new Set(plan.invite), x=plan.roster.filter(n=>!inv.has(n)), y=plan.invite.filter(n=>!R.has(n));
  if(x.length||y.length) warn.push(`Invite list and sides differ: ${x.join(', ')||'nobody'} has a side but is not invited; ${y.join(', ')||'nobody'} is invited but has no side`); }
if(ignored.length) plan.ignored=[...new Set(ignored)];
plan.warnings=warn;
plan.aliases=ALIAS;
return {plan,errors:[],warnings:warn};
}
if(typeof module!=='undefined') module.exports={parseNote};
