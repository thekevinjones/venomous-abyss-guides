/* "Change the note": paste the note exported from wowutils. "Preview here" rebuilds the guide from it in this browser only
   (localStorage). "Save for everyone" stores it as the shared note (shared.js), after the server checks the passphrase;
   the first save sets the passphrase. The narration does not change with the note. */
(()=>{
const $=id=>document.getElementById(id), ta=$('notet'), msg=$('notem'), st=$('notes');
if(!ta) return;
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const put=(el,head,items,bad)=>{ el.className=el.id+(bad?' bad':''); el.innerHTML='<b>'+esc(head)+'</b>'+(items&&items.length?'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''); };
const say=(h,i,b)=>put(msg,h,i,b);
const when=t=>{ try{ return new Date(t).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}); }catch(e){ return t; } };
const extra=NOTE.warnings.concat(GUIDE.strangers.length?['Drawn grey, as ranged, because the guide has no role or class for them: '+GUIDE.strangers.join(', ')]:[]);
if(NOTE.source==='preview'){ put(st,'Showing your preview. Only this browser sees it.',extra); $('noter').hidden=false; $('noted').open=true; }
else if(NOTE.source==='shared') put(st,'Showing the raid\'s saved note'+(SHARED.at?', saved '+when(SHARED.at):'')+(SHARED.stale?' (this browser\'s last copy; the server did not answer)':'')+'.',extra);
else put(st,'Showing the note built into the site. Nobody has saved one for everyone yet.',extra);
if(NOTE.error){ say(NOTE.error,null,1); $('noted').open=true; }
if(NOTE.text) ta.value=NOTE.text;
// nothing pasted or saved yet: start from the note built into the site
else fetch('note.txt').then(r=>r.ok?r.text():'').then(t=>{ if(t&&!ta.value) ta.value=t.trim(); }).catch(()=>{});
// reads the box; returns the text when the guide can be built from it
const check=()=>{ const t=ta.value.trim(); if(!t){ say('Paste the note first.',null,1); return null; }
  const r=parseNote(t,PLAN.aliases); if(!r.plan){ say('Not usable. The note is missing:',r.errors,1); return null; }
  try{ BUILD(r.plan); }catch(e){ say('Not usable.',[e.message],1); return null; } return t; };
$('notea').addEventListener('click',()=>{ const t=check(); if(!t) return;
  try{ localStorage.setItem(NOTE.key,t); }catch(e){ say('This browser will not store a preview.',null,1); return; } location.reload(); });
$('noter').addEventListener('click',()=>{ try{ localStorage.removeItem(NOTE.key); }catch(e){} location.reload(); });
$('notesv').addEventListener('click',async()=>{ const t=check(); if(!t) return; const pass=$('notek').value;
  if(pass.length<8){ say('Type the passphrase (at least 8 characters).',null,1); $('notek').focus(); return; }
  const b=$('notesv'); b.disabled=true; say('Saving…');
  try{ await SHARED.save(t,pass); try{ localStorage.removeItem(NOTE.key); }catch(e){} location.reload(); }
  catch(e){ say(e.message,null,1); b.disabled=false; } });
})();
