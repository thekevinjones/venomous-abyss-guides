/* "Change the note": paste the note exported from wowutils and the guide rebuilds from it. The note is kept in this browser
   only (localStorage); nothing is uploaded and nobody else sees it. To change the guide for everyone, replace ulatek/note.txt
   and run tools/note/parse.js. */
(()=>{
const $=id=>document.getElementById(id), ta=$('notet'), msg=$('notem'), ap=$('notea'), rs=$('noter');
if(!ta) return;
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const say=(head,items,bad)=>{ msg.className='notem'+(bad?' bad':''); msg.innerHTML='<b>'+esc(head)+'</b>'+(items&&items.length?'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''); };
if(NOTE.local){ ta.value=NOTE.local; rs.hidden=false;
  const extra=NOTE.warnings.concat(GUIDE.strangers.length?['Drawn grey, as ranged, because the guide has no role or class for them: '+GUIDE.strangers.join(', ')]:[]);
  say('Showing a note pasted in this browser. Only you see it. The narration still speaks the original.',extra); $('noted').open=true; }
else if(NOTE.error){ let t=''; try{ t=localStorage.getItem(NOTE.key)||''; }catch(e){} ta.value=t; rs.hidden=false; say('The pasted note could not be used, so this is the site\'s own note.',[NOTE.error],1); $('noted').open=true; }
ap.addEventListener('click',()=>{
  const t=ta.value.trim(); if(!t){ say('Paste the note first.',null,1); return; }
  const r=parseNote(t,PLAN.aliases);
  if(!r.plan){ say('Not applied. The note is missing:',r.errors,1); return; }
  try{ BUILD(r.plan); }catch(e){ say('Not applied.',[e.message],1); return; }
  try{ localStorage.setItem(NOTE.key,t); }catch(e){ say('Not applied: this browser will not store the note.',null,1); return; }
  location.reload();
});
rs.addEventListener('click',()=>{ try{ localStorage.removeItem(NOTE.key); }catch(e){} location.reload(); });
})();
