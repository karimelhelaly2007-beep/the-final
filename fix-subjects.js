
const adm = JSON.parse(localStorage.getItem('tf-adm')||'null');
if (!adm || !adm.token) return 'no admin session';
const SB='https://ngscdufatjsbqfqbnzsj.supabase.co';
const K='sb_publishable_7rRV3z12ihfR0BcOC2NOpA_40Bl9JmP';
const H = {apikey:K,'Content-Type':'application/json',Authorization:'Bearer '+adm.token,Prefer:'return=minimal'};
const rows = [{"id": "arabic-1", "name": "اللغة العربية (١)", "date": "2026-12-30", "size": 84, "from": "#F7E39B", "mid": "#C79A1B", "to": "#6B4F04", "glow": "199,154,27"}, {"id": "social-psych", "name": "علم النفس الاجتماعي", "date": "2027-01-02", "size": 70, "from": "#FFB3CE", "mid": "#DB2777", "to": "#6E0E3A", "glow": "219,39,119"}, {"id": "arab-thought", "name": "تطور الفكر العربي", "date": "2027-01-04", "size": 94, "from": "#F2C58A", "mid": "#C97A2B", "to": "#6B3A0C", "glow": "201,122,43"}, {"id": "sociology-intro", "name": "مدخل إلى علم الاجتماع", "date": "2027-01-09", "size": 64, "from": "#CBB2FF", "mid": "#8B5CF6", "to": "#3C1D7A", "glow": "139,92,246"}, {"id": "anthropology", "name": "مقدمة في الأنثروبولوجيا", "date": "2027-01-11", "size": 76, "from": "#7FF0E2", "mid": "#0F9C90", "to": "#064A45", "glow": "15,156,144"}, {"id": "social-work", "name": "مدخل إلى الخدمة الاجتماعية", "date": "2027-01-13", "size": 60, "from": "#9BE7F7", "mid": "#0891B2", "to": "#064E60", "glow": "8,145,178"}, {"id": "politics", "name": "السياسة والمجتمع", "date": "2027-01-16", "size": 66, "from": "#8FB4FF", "mid": "#2F6FED", "to": "#12306E", "glow": "47,111,237"}, {"id": "english-1", "name": "English (1)", "date": "2027-01-18", "size": 56, "from": "#CFE08A", "mid": "#4D7C0F", "to": "#2A4506", "glow": "77,124,15"}];
const out = [];
for (let i=0;i<rows.length;i++){
  const r = rows[i];
  const c = (window.TF_CONTENT||{})[r.id] || {};
  const res = await fetch(SB+'/rest/v1/subjects?id=eq.'+encodeURIComponent(r.id), {method:'PATCH', headers:H, body: JSON.stringify({
    name: r.name, exam_date: r.date, sort: i, meta: {size:r.size, from:r['from'], mid:r.mid, to:r.to, glow:r.glow, book: c.book||null}
  })});
  out.push(r.id+'='+res.status);
}
return out.join(' ');
