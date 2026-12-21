/* The shared note: one row in a Supabase table that everyone's page reads before the guide is built, so a note saved
   from the "Change the note" box changes the guide for everyone. The key below is the project's publishable key: it can
   read the note and call the save function, which checks the passphrase on the server. It cannot write the table.
   If the note cannot be fetched in time, the last copy this browser saw is used, then the note built into the site. */
const SHARED={url:'https://horeoyumvynpztrvkvci.supabase.co',key:'sb_publishable_DDgdq5LTvAZBS5BE5KnFSw_DrRf9kTl',boss:'ulatek',cache:'ulatek-note-shared',
  note:null,at:null,stale:false,
  head(){ return {apikey:this.key,'Content-Type':'application/json'}; },
  async load(ms){ const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),ms);
    try{ const r=await fetch(`${this.url}/rest/v1/guide_notes?boss=eq.${this.boss}&select=note,updated_at`,{headers:this.head(),signal:ctl.signal,cache:'no-store'});
      if(!r.ok) throw new Error('HTTP '+r.status); const row=(await r.json())[0]||null;
      this.note=row?row.note:null; this.at=row?row.updated_at:null;
      try{ row?localStorage.setItem(this.cache,JSON.stringify(row)):localStorage.removeItem(this.cache); }catch(e){}
    }catch(e){ try{ const row=JSON.parse(localStorage.getItem(this.cache)||'null'); if(row){ this.note=row.note; this.at=row.updated_at; this.stale=true; } }catch(x){} }
    clearTimeout(tm); },
  // resolves to the save time, or throws with a message fit to show
  async save(note,pass){ let r; try{ r=await fetch(`${this.url}/rest/v1/rpc/save_guide_note`,{method:'POST',headers:this.head(),body:JSON.stringify({p_boss:this.boss,p_note:note,p_pass:pass})}); }
    catch(e){ throw new Error('Could not reach the server. Nothing was saved.'); }
    const j=await r.json().catch(()=>null);
    if(!r.ok) throw new Error(j&&j.message?j.message[0].toUpperCase()+j.message.slice(1)+'.':'The server refused the save.');
    if(!j) throw new Error('Wrong passphrase. Nothing was saved.');
    return j; } };
/* Fetch the shared note, then load the scripts that build and run the guide, in order. */
(async then=>{ await SHARED.load(2500);
  for(const src of then){
    await new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>no(new Error('could not load '+src)); document.body.appendChild(s); }); } })(document.currentScript.dataset.then.split(' '));
