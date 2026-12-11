
const adm = JSON.parse(localStorage.getItem('tf-adm')||'null');
if (!adm || !adm.token) return 'no admin session';
const SB='https://ngscdufatjsbqfqbnzsj.supabase.co';
const K='sb_publishable_7rRV3z12ihfR0BcOC2NOpA_40Bl9JmP';
const H = {apikey:K,'Content-Type':'application/json',Authorization:'Bearer '+adm.token};
const subj = window.SUBJECTS||[];
const ids = Object.keys(window.TF_CONTENT||{});
const log = [];
for (let si=0; si<ids.length; si++) {
  const id = ids[si];
  const c = window.TF_CONTENT[id];
  const meta = subj.filter(function(s){return s.id===id;})[0] || {};
  let r = await fetch(SB+'/rest/v1/subjects?id=eq.'+encodeURIComponent(id), {method:'DELETE', headers:Object.assign({},H,{Prefer:'return=minimal'})});
  log.push(id+':del='+r.status);
  r = await fetch(SB+'/rest/v1/subjects', {method:'POST', headers:Object.assign({},H,{Prefer:'return=minimal'}), body: JSON.stringify([{
    id: id, name: meta.name||id, sort: subj.map(function(s){return s.id;}).indexOf(id), exam_date: meta.date||null,
    meta: {size:meta.size, from:meta.from, mid:meta.mid, to:meta.to, glow:meta.glow, book:c.book||null}
  }])});
  log.push(id+':subj='+r.status);
  const parts = c.parts||[];
  for (let i=0;i<parts.length;i++){
    const p = parts[i];
    const pr = await fetch(SB+'/rest/v1/parts', {method:'POST', headers:Object.assign({},H,{Prefer:'return=representation'}), body: JSON.stringify([{subject_id:id, sort:i, title:p.title||'', importance:p.importance||''}])});
    let pj = null; try { pj = await pr.json(); } catch(e){}
    const pid = pj && pj[0] && pj[0].id;
    if (!pid) { log.push(id+' part'+i+' FAIL '+pr.status); continue; }
    const rows = ['explanation','detailed_summary','quick_summary'].map(function(k,ki){
      const f = p[k]||{};
      return {part_id:pid, kind:k, sort:ki, title:'', body:{importance:f.importance||'', pages:f.pages||[]}};
    });
    const br = await fetch(SB+'/rest/v1/blocks', {method:'POST', headers:Object.assign({},H,{Prefer:'return=minimal'}), body: JSON.stringify(rows)});
    if (br.status>=300) log.push(id+' part'+i+' blocks='+br.status);
    const pex = p.exams||[];
    if (pex.length) {
      const er = await fetch(SB+'/rest/v1/exams', {method:'POST', headers:Object.assign({},H,{Prefer:'return=minimal'}), body: JSON.stringify(pex.map(function(e,ei){ return {
        subject_id:id, kind:'part', part_sort:i, sort:ei, title:e.title||'', importance:e.importance||'', content_type:e.content_type||'', questions:e.questions||[]
      };}))});
      if (er.status>=300) log.push(id+' part'+i+' pexams='+er.status);
    }
  }
  const fex = c.exams||[];
  if (fex.length) {
    const fr = await fetch(SB+'/rest/v1/exams', {method:'POST', headers:Object.assign({},H,{Prefer:'return=minimal'}), body: JSON.stringify(fex.map(function(e,ei){ return {
      subject_id:id, kind:'final', part_sort:0, sort:ei, title:e.title||'', importance:e.importance||'', content_type:e.content_type||'', questions:e.questions||[]
    };}))});
    if (fr.status>=300) log.push(id+' finals='+fr.status);
  }
  log.push(id+':parts='+parts.length+':finals='+fex.length);
}
return log.join(' | ');
