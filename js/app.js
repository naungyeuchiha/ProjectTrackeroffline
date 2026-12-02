const ST=['Complete','On Track','At Risk','On Hold','Not Started','Closed'],PH=['Not Started','Planning','Implementation','Go-Live'];
const COL={Complete:'#10b981','On Track':'#3b82f6','At Risk':'#ef4444','On Hold':'#f59e0b','Not Started':'#94a3b8',Closed:'#6b7280'};
let P=[],E={},view='dash',F={q:'',team:'',mem:'',st:''},curTeam='',D=0;
try{E=JSON.parse(localStorage.getItem('ptv2_e')||'{}')}catch(e){}
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pst=()=>{try{localStorage.setItem('ptv2_e',JSON.stringify(E))}catch(e){}};
const TD=new Date();TD.setHours(0,0,0,0);
const iso=d=>d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
const fd=d=>d?d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'—';
const M='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
function dt(v){if(v instanceof Date)return isNaN(v)?null:v;if(typeof v=='number')return v>20000?new Date(Math.round((v-25569)*864e5)):null;
 const m=String(v||'').match(/\d{4}-\d\d-\d\d|\d{1,2}[-\/ ]+[A-Za-z]{3,9}[-\/ ,]+\d{2,4}|\d{1,2}[\/-]\d{1,2}[\/-]\d{4}/g);if(!m)return null;
 for(let i=m.length-1;i>=0;i--){const s=m[i];let y,mo,d,p;
  if(/^\d{4}-/.test(s))[y,mo,d]=s.split('-').map(Number);
  else if(p=s.match(/^(\d{1,2})[-\/ ]+([A-Za-z]+)[-\/ ,]+(\d+)$/)){d=+p[1];mo=M.indexOf(p[2].slice(0,3).toLowerCase())+1;y=+p[3];if(y<100)y+=2000}
  else{p=s.split(/[\/-]/).map(Number);if(p[0]>12)[d,mo,y]=p;else[mo,d,y]=p}
  if(mo<1||mo>12)continue;let r=new Date(y,mo-1,d);if(r.getMonth()!=mo-1)r=new Date(y,mo,0);return r}return null}
function pct(v){if(v===''||v==null)return null;let n=typeof v=='number'?v:parseFloat(v);if(isNaN(n))return null;if(typeof v=='string'&&/%/.test(v))n/=100;else if(n>1)n/=100;return Math.min(1,Math.max(0,n))}
function norm(S){const out=[],seen={};
 for(const sh in S){if(OWN.test(sh))continue;const dteam=/^opex/i.test(sh)?'OPEX':/^dx/i.test(sh)?'DX':/^ai/i.test(sh)?'AI & Innovation':'Application';
  for(const raw of S[sh]){const o={};for(const k in raw)o[String(k).replace(/\s+/g,' ').trim().toLowerCase()]=raw[k];
   const g=(...a)=>{for(const k of a){const v=o[k];if(v!=null&&String(v).trim()!=='')return v}return''};
   const name=String(g('project name','project')).trim();if(!name)continue;
   let team=String(g('team')).trim();team=team==='IT'||!team?dteam:team;
   const owner=String(g('it owner')).trim(),pm=String(g('pm','project manager')).trim(),pf='pm' in o;
   const mem=[...new Set(((pf?pm+','+owner:owner+','+pm)).split(/[,\/&;]|\band\b/i).map(s=>s.replace(/\?+/g,'').trim()).filter(s=>s.length>1&&!/^(n\/?a|tbc|-|not sure|mit team|infra team|app team|project team|ba team)$/i.test(s)))];
   let pr=pct(g('project progress %'));const t=(g('status')+' '+g('excat status')).toLowerCase();
   let st=/cancel|cancle|drop|closed/.test(t)?'Closed':/complete|go live|go-live/.test(t)?'Complete':/hold/.test(t)?'On Hold':/risk|delay/.test(t)?'At Risk':/not started|to be started/.test(t)?'Not Started':(/progress|track|open/.test(t)||pr>0)?'On Track':'Not Started';
   if(st=='Complete')pr=1;
   const p=String(g('project phase')),ph=/plan/i.test(p)?'Planning':/impl/i.test(p)?'Implementation':/go.?live/i.test(p)?'Go-Live':'Not Started';
   const r={sh,row:raw.__row,name,team,owner,pm,ba:String(g('business analyst')),mem,pr:pr||0,st,ph,sub:String(g('sub phase')),start:dt(g('start date','actual start date','excepted start date')),end:dt(g('plan go-live date','end date','excepted end date','actual end date')),
    bod:/^yes/i.test(String(g('bod commitment project'))),obj:String(g('objective / description','deliverables')),cur:String(g('current status','action plan')),nxt:String(g('next action items')),rem:String(g('remarks'))};
   r.k=sh+'|'+name;seen[r.k]=(seen[r.k]||0)+1;if(seen[r.k]>1)r.k+='#'+seen[r.k];out.push(r)}}
 return out}
function applyEdits(r){const e=E[r.k];if(e){const f={...e.f};if(f.end)f.end=new Date(f.end+'T00:00:00');Object.assign(r,f,{ed:1,up:e.u})}}
function load(S){P=norm(S);N.forEach(n=>P.push(mk(n)));P.forEach((r,i)=>{r.i=i;r.b={st:r.st,pr:r.pr,ph:r.ph,end:r.end,nxt:r.nxt};applyEdits(r)})}
function save(r,f,note,q){const e=E[r.k]||(E[r.k]={f:{},u:[]});Object.assign(e.f,f);if(note)e.u.unshift({d:iso(new Date()),t:note});pst();applyEdits(r);if(!q)render()}
const od=r=>r.end&&r.end<TD&&r.st!='Complete'&&r.st!='Closed';
const cnt=a=>a.reduce((c,r)=>(c[r.st]=(c[r.st]||0)+1,c),{});
const teams=()=>[...new Set(P.map(r=>r.team))],lead=r=>r.mem[0]||'—';
const pill=s=>`<span class="pill" style="--c:${COL[s]}">${s}</span>`;
const bar=(p,c)=>`<div class="bar"><i style="width:${Math.round(p*100)}%;background:${c||'var(--ac)'}"></i></div>`;
const snip=(r,n=190)=>{const t=r.up&&r.up[0]?r.up[0].d+' – '+r.up[0].t:String(r.cur||r.nxt||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n)+'…':t||'—'};
function toast(t){const e=$('#tt');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)}
function donut(c,sz,ctr){const t=ST.reduce((a,s)=>a+(c[s]||0),0)||1,R=70,C=2*Math.PI*R;let o=0;
 return `<svg viewBox="0 0 200 200" width="${sz}" height="${sz}"><g transform="rotate(-90 100 100)" fill="none" stroke-width="26">`+ST.map(s=>{const l=(c[s]||0)/t*C,x=`<circle cx="100" cy="100" r="${R}" stroke="${COL[s]}" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-o}"/>`;o+=l;return x}).join('')+`</g><text x="100" y="100" text-anchor="middle" font-size="36" font-weight="700" fill="currentColor">${t}</text><text x="100" y="122" text-anchor="middle" font-size="12" fill="#94a3b8">${ctr}</text></svg>`}
const legend=c=>ST.map(s=>`<div class="lgd"><i style="background:${COL[s]}"></i>${s}<b>${c[s]||0}</b></div>`).join('');
function kpis(a){const c=cnt(a),ac=a.filter(r=>r.st!='Closed'),av=ac.length?ac.reduce((s,r)=>s+r.pr,0)/ac.length:0;
 return '<div class="kpis">'+[['Projects',a.length,'#6366f1'],['Complete',c.Complete||0,COL.Complete],['On Track',c['On Track']||0,COL['On Track']],['At Risk',c['At Risk']||0,COL['At Risk']],['On Hold',c['On Hold']||0,COL['On Hold']],['Overdue',a.filter(od).length,'#e11d48'],['Avg progress',Math.round(av*100)+'%','#0ea5e9']].map(x=>`<div class="kpi" style="--c:${x[2]}"><b data-n="${x[1]}">${x[1]}</b><span>${x[0]}</span></div>`).join('')+'</div>'}
function phases(a){const ac=a.filter(r=>r.st!='Closed'),n=PH.map(p=>ac.filter(r=>r.ph==p).length),m=Math.max(1,...n);return PH.map((p,i)=>`<div class="ph"><span>${p}</span>${bar(n[i]/m)}<b>${n[i]}</b></div>`).join('')}
function attn(a,n,sl){const x=a.filter(r=>r.st=='At Risk'||od(r)).sort((p,q)=>(q.st=='At Risk')-(p.st=='At Risk')||(p.end||9e15)-(q.end||9e15)).slice(0,n);
 return x.length?x.map(r=>`<div class="at"><div><b>${esc(r.name.slice(0,60))}</b><small>${esc(r.team)} · ${esc(lead(r))} · due <span class="${od(r)?'late':''}">${fd(r.end)}</span></small>${sl?`<small class="cl">${esc(snip(r,110))}</small>`:''}</div>${pill(r.st)}</div>`).join(''):'<p class="sub">Nothing flagged 🎉</p>'}
const hd=(t,s)=>`<h1>${t}</h1><p class="sub">${s}</p>`;
function dash(){const a=P,c=cnt(a),b=a.filter(r=>r.bod);
 const tb=teams().map(t=>{const x=a.filter(r=>r.team==t),y=cnt(x);return `<div class="tr" onclick="goTeam('${esc(t)}')"><span>${esc(t)}</span><div class="stk">${ST.map(s=>y[s]?`<i title="${s}: ${y[s]}" style="flex:${y[s]};background:${COL[s]}">${y[s]}</i>`:'').join('')}</div><b>${x.length}</b></div>`}).join('');
 return hd('Executive Overview','IT portfolio health across all teams · '+fd(new Date()))+kpis(a)+
 `<div class="g2"><div class="card"><h3>Portfolio status</h3><div class="row">${donut(c,210,'projects')}<div>${legend(c)}</div></div></div><div class="card"><h3>Status by team <small style="display:inline">· click a team for its report</small></h3>${tb}</div></div>
 <div class="g2"><div class="card"><h3>Delivery phase (active projects)</h3>${phases(a)}<h3 style="margin-top:22px">BOD commitment projects</h3><div class="ph" style="grid-template-columns:110px 1fr 60px"><span>${b.filter(r=>r.st=='Complete').length} of ${b.length} done</span>${bar(b.length?b.filter(r=>r.st=='Complete').length/b.length:0,COL.Complete)}<b>${b.filter(od).length} late</b></div></div>
 <div class="card"><h3>Needs attention</h3>${attn(a,7)}</div></div>`}
const flt=()=>P.filter(r=>(!F.team||r.team==F.team)&&(!F.mem||r.mem.includes(F.mem))&&(!F.st||r.st==F.st)&&(!F.q||(r.name+' '+r.owner+' '+r.pm).toLowerCase().includes(F.q.toLowerCase())));
const opts=(l,v,all)=>`<option value="">${all}</option>`+l.map(x=>`<option ${v==x?'selected':''}>${esc(x)}</option>`).join('');
function trk(){return hd('Project Tracker','Change a status inline or open a project to post an update. Nothing is written to Excel until you press Complete (bottom-left) and submit.')+
 `<div class="tools"><input placeholder="Search project or owner…" value="${esc(F.q)}" oninput="F.q=this.value;rows()"><select onchange="F.team=this.value;render()">${opts(teams(),F.team,'All teams')}</select><select onchange="F.mem=this.value;render()">${opts([...new Set(P.flatMap(r=>r.mem))].sort(),F.mem,'All members')}</select><small id="cn" style="display:inline"></small><button class="add" onclick="np(F.team,'')">＋ New project</button><div class="chips">${['',...ST].map(s=>`<button class="${F.st==s?'on':''}" onclick="F.st='${s}';render()">${s||'All'}</button>`).join('')}</div></div>
 <div class="card tw" style="padding:0"><table><thead><tr><th>Project</th><th>Team</th><th>Phase</th><th>Progress</th><th>Status</th><th>Plan go-live</th></tr></thead><tbody id="tb"></tbody></table></div>`}
function rows(){const a=flt();$('#tb').innerHTML=a.map(r=>`<tr><td><a onclick="op(${r.i})">${esc(r.name.slice(0,90))}</a>${r.ed?'<em class="ed" title="edited"></em>':''}<small>${esc(r.mem.join(', ')||'Unassigned')}</small></td><td>${esc(r.team)}</td><td>${r.ph}</td><td class="pg">${bar(r.pr,COL[r.st])}<b>${Math.round(r.pr*100)}%</b></td><td><select class="ss" style="--c:${COL[r.st]}" onchange="qs(${r.i},this.value)">${ST.map(s=>`<option ${s==r.st?'selected':''}>${s}</option>`).join('')}</select></td><td class="${od(r)?'late':''}">${fd(r.end)}</td></tr>`).join('')||'<tr><td colspan="6">No projects match.</td></tr>';$('#cn').textContent=a.length+' projects'}
function qs(i,s){save(P[i],s=='Complete'?{st:s,pr:1}:{st:s},'Status changed to '+s)}
function op(i){const r=P[i];D=i;$('#dr').innerHTML=`<div class="dh"><div><h2>${esc(r.name)}</h2><small>${esc(r.team)} · ${esc(r.mem.join(', ')||'Unassigned')}</small></div><button class="x" onclick="cl()">✕</button></div>
<label>Status</label><div class="seg">${ST.map(s=>`<button class="${s==r.st?'on':''}" style="--c:${COL[s]}" data-s="${s}" onclick="document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b==this))">${s}</button>`).join('')}</div>
<label>Progress <b id="pv">${Math.round(r.pr*100)}%</b></label><input type="range" id="fp" min="0" max="100" step="5" value="${Math.round(r.pr*100)}" oninput="$('#pv').textContent=this.value+'%'">
<div class="two"><div><label>Phase</label><select id="fph">${PH.map(p=>`<option ${p==r.ph?'selected':''}>${p}</option>`).join('')}</select></div><div><label>Plan go-live</label><input type="date" id="fe" value="${iso(r.end)}"></div></div>
${glh(r)}<label>This week’s update</label><textarea id="fu" rows="3" placeholder="What changed? (saved with today’s date)"></textarea><label>Next action</label><textarea id="fn" rows="2">${esc(r.nxt)}</textarea>
<button class="pri" onclick="sv()">Save update</button><label>History</label><div class="hist">${(r.up||[]).map(u=>`<p><b>${u.d}</b> ${esc(u.t)}</p>`).join('')}<p class="old">${esc(r.cur.trim())}</p></div>`;
 $('#dr').classList.add('open');$('#scr').classList.add('open')}
function sv(){const r=P[D],s=$('#dr .seg .on').dataset.s,f={st:s,pr:s=='Complete'?1:+$('#fp').value/100,ph:$('#fph').value,nxt:$('#fn').value},e=$('#fe').value;if(e)f.end=e;
 for(const k in f){const c=k=='end'?iso(r.end):r[k];if(k=='pr'?Math.round(f.pr*100)==Math.round(r.pr*100):f[k]===c)delete f[k]}
 const n=$('#fu').value.trim();if(!Object.keys(f).length&&!n){cl();return toast('No changes')}save(r,f,n);cl();toast('Saved locally · press Complete to submit to Excel')}
function sl(a,title,body,n,N){return `<div class="sw"><div class="slide" id="s${n}"><div class="sh"><div><small>IT Project Portfolio · ${fd(new Date())}</small><h2>${esc(title)}</h2></div><small style="color:#94a3b8">${n+1} / ${N}</small></div>${body}<div class="sf2"><span>Source: IT_Project_list.xlsx</span><span>${a.length} projects</span></div></div><button onclick="cap(${n})">⬇ Save slide as PNG</button></div>`}
function team(){const a=P.filter(r=>!curTeam||r.team==curTeam),c=cnt(a),nm=curTeam||'All Teams',o={'At Risk':0,'On Hold':1,'On Track':2,'Not Started':3,Complete:4,Closed:5},
 s=[...a].sort((p,q)=>o[p.st]-o[q.st]||(p.end||9e15)-(q.end||9e15)),ch=[];for(let i=0;i<s.length;i+=7)ch.push(s.slice(i,i+7));const N=ch.length+1;
 const sum=kpis(a)+`<div class="sg"><div class="cd2"><h4>Status</h4><div class="row" style="gap:14px">${donut(c,170,'projects')}<div>${legend(c)}</div></div></div><div class="cd2"><h4>Delivery phase</h4>${phases(a)}</div><div class="cd2"><h4>Needs attention</h4>${attn(a,4,1)}</div></div>`;
 const det=ch.map((x,i)=>sl(a,nm+' · Project status',`<table><thead><tr><th>Project</th><th>Phase</th><th>Progress</th><th>Status</th><th>Plan go-live</th><th style="width:31%">Latest update</th></tr></thead><tbody>${x.map(r=>`<tr><td style="max-width:260px"><b class="cl">${esc(r.name)}</b><small>${esc(r.mem.join(', '))}</small></td><td>${r.ph}</td><td class="pg">${bar(r.pr,COL[r.st])}<b>${Math.round(r.pr*100)}%</b></td><td>${pill(r.st)}</td><td class="${od(r)?'late':''}">${fd(r.end)}</td><td><div class="cl">${esc(snip(r,170))}</div></td></tr>`).join('')}</tbody></table>`,i+1,N)).join('');
 return hd('Team Reports','Presentation-ready 16:9 slides — save each as a PNG and drop it into PowerPoint.')+`<div class="tabs">${['',...teams()].map(t=>`<button class="${t==curTeam?'on':''}" onclick="curTeam='${esc(t)}';render()">${esc(t||'All teams')}</button>`).join('')}<button class="add" onclick="np(curTeam,'')">＋ New project${curTeam?' in '+esc(curTeam):''}</button></div><div class="stage">${sl(a,nm+' · Status report',sum,0,N)}${det}</div>`}
async function saveFile(name,data){try{const d=await (window.claude&&claude.use?claude.use('downloads'):null);if(d){await d.save({filename:name,data});return}}catch(e){if(e&&e.code=='declined')return}
 const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3e3)}
function th(){const d=document.documentElement,c=d.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');d.dataset.theme=c=='dark'?'light':'dark'}
function go(v){view=v;render();$('#m').scrollTop=0}function goTeam(t){curTeam=t;go('team')}

/* ---- My Updates: one-screen check-in for each team member ---- */
let ME='';try{ME=localStorage.getItem('ptv2_me')||''}catch(e){}
const fresh=r=>r.up&&r.up[0]&&(TD-new Date(r.up[0].d+'T00:00:00'))/864e5<=7;
const wk=a=>{const n=a.filter(fresh).length;return `<b>${n} of ${a.length}</b> projects updated in the last 7 days${bar(a.length?n/a.length:0,COL.Complete)}`};
const mine=()=>P.filter(r=>r.mem.includes(ME)&&(F.done||(r.st!='Complete'&&r.st!='Closed')));
function mcard(r){const w=r.up&&r.up[0],d=w?Math.floor((TD-new Date(w.d+'T00:00:00'))/864e5):null;
 return `<div class="mc" id="c${r.i}" style="--c:${COL[r.st]}"><div><h4>${esc(r.name)}</h4><small>${esc(r.team)} · ${r.ph} · due <span class="${od(r)?'late':''}">${fd(r.end)}</span></small><div class="cl nt">${esc(snip(r,230))}</div><small style="margin-top:8px">${d==null?'<span class="stale">No update logged yet</span>':d<=7?`<span class="fresh">✓ Updated ${d?d+' days ago':'today'}</span>`:`<span class="stale">Last update ${d} days ago</span>`} · <a onclick="op(${r.i})">More details</a></small></div>
 <div><div class="seg">${ST.map(s=>`<button class="${s==r.st?'on':''}" style="--c:${COL[s]}" onclick="mq(${r.i},'st','${s}')">${s}</button>`).join('')}</div>
 <div class="pw"><input type="range" min="0" max="100" step="5" value="${Math.round(r.pr*100)}" oninput="this.nextElementSibling.textContent=this.value+'%'" onchange="mq(${r.i},'pr',this.value/100)"><b>${Math.round(r.pr*100)}%</b></div>
 <div class="gl"><span>Plan go-live</span><input type="date" value="${iso(r.end)}" onchange="mq(${r.i},'end',this.value)">${r.b&&iso(r.end)!==iso(r.b.end)?`<small>was ${fd(r.b.end)}</small>`:''}</div><div class="ui"><input id="u${r.i}" placeholder="This week’s update — press Enter to post" onkeydown="if(event.key=='Enter')mp(${r.i})"><button class="pri" onclick="mp(${r.i})">Post</button></div></div></div>`}
function me(){const M=[...new Set(P.flatMap(r=>r.mem))].sort(),a=ME?mine():[];
 return hd('My Updates','Pick your name, then update each project in a few taps — status, progress and a weekly note. Changes are staged — press Complete (bottom-left) to submit them to Excel.')+
 `<div class="me-top"><select onchange="ME=this.value;try{localStorage.setItem('ptv2_me',ME)}catch(e){}render()">${opts(M,ME,'— Select your name —')}</select><label class="ck"><input type="checkbox" ${F.done?'checked':''} onchange="F.done=this.checked;render()"> Show completed</label><button class="add" style="margin-left:0" onclick="np('',ME)">＋ New project</button><div class="wk card" id="wk">${wk(a)}</div></div>`+
 (ME?a.map(mcard).join('')||'<p class="sub">No active projects for you 🎉</p>':'<p class="sub">Choose your name above to see your projects.</p>')}
function mcRefresh(i){const e=$('#c'+i);if(e)e.outerHTML=mcard(P[i]);const w=$('#wk');if(w)w.innerHTML=wk(mine());$('#ec').textContent=pend()||''}
function mp(i){const el=$('#u'+i),t=el.value.trim();if(!t)return toast('Type a short update first');save(P[i],{},t,1);mcRefresh(i);toast('Update posted')}
/* ============ Offline Excel engine (JSZip) — reads and patches the real .xlsx ============ */
const OWN=/^(reference|sheet1|users|action log|golive history|weekly snapshot)$/i,NAME='IT_Project_list.xlsx',AUTO=/^(Status changed to|Status →|Progress →|Plan go-live →)/;
const SV={Complete:['Complete','Complete'],'On Track':['In progress','On Track'],'At Risk':['In progress','Risk'],'On Hold':['On Hold','On Hold'],'Not Started':['To be started','To be started'],Closed:['Cancle','Cancel']};
let RAWB=null,WBX=null,MODE='',DXF=0,ALOG=[],GLH=[],SNAP=[],USR=[],ULS=null,N=[];
try{N=JSON.parse(localStorage.getItem('ptv2_n')||'[]');ULS=JSON.parse(localStorage.getItem('ptv2_ul')||'null')}catch(e){}
const pn=()=>{try{localStorage.setItem('ptv2_n',JSON.stringify(N));localStorage.setItem('ptv2_ul',JSON.stringify(ULS))}catch(e){}};
const f2=d=>String(d.getDate()).padStart(2,'0')+'-'+M[d.getMonth()][0].toUpperCase()+M[d.getMonth()].slice(1)+'-'+String(d.getFullYear()).slice(2);
const serial=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+25569;
const ts=d=>iso(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const wk0=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return iso(x)};
const CW=()=>wk0(new Date()),LW=()=>wk0(new Date(Date.now()-7*864e5));
const b64=a=>{let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)};
const colN=s=>[...s.replace(/\d/g,'')].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1;
const colL=n=>{let s='';for(n++;n>0;n=(n-1)/26|0)s=String.fromCharCode(65+(n-1)%26)+s;return s};
const XP=s=>new DOMParser().parseFromString(s,'application/xml'),XD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const XS=d=>{const s=new XMLSerializer().serializeToString(d);return s.startsWith('<?xml')?s:XD+s};
const xe=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
async function readX(bytes){const z=await JSZip.loadAsync(bytes),T=async p=>z.file(p)?await z.file(p).async('string'):'';
 const wbx=XP(await T('xl/workbook.xml')),rl=XP(await T('xl/_rels/workbook.xml.rels')),rt={};
 [...rl.getElementsByTagName('Relationship')].forEach(e=>rt[e.getAttribute('Id')]=e.getAttribute('Target'));
 const sx=await T('xl/sharedStrings.xml'),ss=sx?[...XP(sx).getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
 const sty=XP(await T('xl/styles.xml')),nf={};[...sty.getElementsByTagName('numFmt')].forEach(e=>nf[e.getAttribute('numFmtId')]=e.getAttribute('formatCode'));
 const xf=[...(sty.getElementsByTagName('cellXfs')[0]||{children:[]}).children].map(x=>{const i=+x.getAttribute('numFmtId'),f=(nf[i]||'').replace(/"[^"]*"|\[[^\]]*\]|\\./g,'');return(i>=14&&i<=22)||(i>=45&&i<=47)||(f&&/[dmy]/i.test(f)&&!/[#0]/.test(f))});
 const S={},H={},paths={};
 for(const sh of wbx.getElementsByTagName('sheet')){const name=sh.getAttribute('name'),tg=rt[sh.getAttribute('r:id')],path=tg.startsWith('/')?tg.slice(1):'xl/'+tg;paths[name]=path;
  const doc=XP(await T(path)),rows=[...doc.getElementsByTagName('row')].map(r=>{const o={n:+r.getAttribute('r'),c:{}};
   for(const c of r.children){if(c.localName!='c')continue;const t=c.getAttribute('t'),vv=c.getElementsByTagName('v')[0],v=vv?vv.textContent:'';let x;
    if(t=='s')x=ss[+v];else if(t=='inlineStr')x=[...c.getElementsByTagName('t')].map(q=>q.textContent).join('');else if(t=='str')x=v;else if(t=='b')x=v=='1';
    else if(t=='e'||v==='')x=undefined;else{x=Number(v);if(xf[+c.getAttribute('s')]){const d=new Date(Math.round((x-25569)*864e5));x=new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())}}
    if(x!==undefined&&x!=='')o.c[colN(c.getAttribute('r'))]=x}return o}).filter(o=>Object.keys(o.c).length);
  const hr=rows[0],hd=hr?hr.c:{},cols={};let mx=-1;
  for(const c in hd){mx=Math.max(mx,+c);const n=String(hd[c]).replace(/\s+/g,' ').trim().toLowerCase();if(n&&cols[n]==null)cols[n]=+c}
  H[name]={hr:hr?hr.n:1,cols,max:mx};
  S[name]=rows.slice(1).map(r=>{const o={__row:r.n};for(const c in hd)if(r.c[c]!==undefined)o[hd[c]]=r.c[c];return o}).filter(o=>Object.keys(o).length>1)}
 return{z,S,H,paths}}
function setV(d,c,v){while(c.firstChild)c.removeChild(c.firstChild);c.removeAttribute('t');const ns=c.namespaceURI,mk2=n=>d.createElementNS(ns,n);
 if(typeof v=='number'||(v&&v.d)){const e=mk2('v');e.textContent=typeof v=='number'?v:serial(v.d);c.appendChild(e);if(v.d)c.setAttribute('s',DXF)}
 else{c.setAttribute('t','inlineStr');const i=mk2('is'),t=mk2('t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=String(v);i.appendChild(t);c.appendChild(i)}}
function rowEl(d,n){const sd=d.getElementsByTagName('sheetData')[0];let ins=null;for(const r of sd.children){const k=+r.getAttribute('r');if(k==n)return r;if(k>n){ins=r;break}}const e=d.createElementNS(sd.namespaceURI,'row');e.setAttribute('r',n);sd.insertBefore(e,ins);return e}
function cellEl(row,c){let ins=null;for(const x of row.children){const k=colN(x.getAttribute('r'));if(k==c)return x;if(k>c){ins=x;break}}const e=row.ownerDocument.createElementNS(row.namespaceURI,'c');e.setAttribute('r',colL(c)+row.getAttribute('r'));row.insertBefore(e,ins);return e}
const lastRow=d=>{let m=0;for(const r of d.getElementsByTagName('row'))if(r.getElementsByTagName('v').length||r.getElementsByTagName('is').length)m=Math.max(m,+r.getAttribute('r'));return m};

/* ============ Staged changes -> what really changed ============ */
function diff(r,who){const b=r.b||{},o={any:false,chg:[],note:''};if(r.isNew){o.any=true;return o}
 if(r.st!==b.st){o.st=1;o.chg.push('Status '+b.st+' → '+r.st)}
 if(Math.round(r.pr*100)!=Math.round(b.pr*100)){o.pr=1;o.chg.push('Progress '+Math.round(b.pr*100)+'% → '+Math.round(r.pr*100)+'%')}
 if(r.ph!==b.ph){o.ph=1;o.chg.push('Phase '+b.ph+' → '+r.ph)}
 if(iso(r.end)!==iso(b.end)){o.end=1;o.chg.push('Plan go-live '+fd(b.end)+' → '+fd(r.end))}
 if((r.nxt||'')!==(b.nxt||'')){o.nxt=1;o.chg.push('Next action updated')}
 const ns=(r.up||[]).filter(u=>!AUTO.test(u.t));
 if(ns.length){o.note=ns.map(u=>f2(new Date(u.d+'T00:00:00'))+(who?' ('+who+')':'')+' – '+u.t).join('\n');o.txt=ns.map(u=>u.t).join(' | ')}
 o.any=!!(o.chg.length||ns.length);return o}
const dirty=()=>P.filter(r=>diff(r).any),pend=()=>dirty().length+(ULS?1:0);
const users=()=>ULS||(USR.length?USR.map(u=>String(u.Name||'').trim()).filter(Boolean):[...new Set(P.filter(r=>!r.isNew).flatMap(r=>r.mem))].sort());

/* ============ Write: patch the original workbook, keep its formatting ============ */
async function build(who){const X=await readX(RAWB),z=X.z,docs={},now=new Date(),at=ts(now),cw=CW(),sid=Date.now().toString(36),lg=[],gl=[],sn=[],added={};
 let sx=await z.file('xl/styles.xml').async('string');DXF=+sx.match(/<cellXfs count="(\d+)"/)[1];
 sx=sx.replace(/<cellXfs count="\d+"/,`<cellXfs count="${DXF+1}"`).replace('</cellXfs>','<xf numFmtId="15" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>');z.file('xl/styles.xml',sx);
 const D=async sh=>docs[sh]||(docs[sh]=XP(await z.file(X.paths[sh]).async('string'))),cf=(sh,n)=>n.map(k=>X.H[sh].cols[k]).find(c=>c!=null);
 const put=async(sh,row,names,val,label)=>{if(val==null||val==='')return;const d=await D(sh);let c=cf(sh,names);if(c==null){if(!label)return;const h=X.H[sh];c=++h.max;h.cols[label.toLowerCase()]=c;setV(d,cellEl(rowEl(d,h.hr),c),label)}setV(d,cellEl(rowEl(d,row),c),val)};
 const putSt=async(sh,row,st)=>{const d=await D(sh),v=SV[st];['status','excat status'].map(n=>X.H[sh].cols[n]).filter(c=>c!=null).sort((a,b)=>a-b).forEach((c,i)=>setV(d,cellEl(rowEl(d,row),c),v[i]))};
 const snapRow=(wk,r,st,pr,end,note)=>[wk,r.isNew?r.sh+'|'+r.name:r.k,r.name,r.team,st,Math.round(pr*100),iso(end),note||'',who,at,wk==cw?'':'Yes'];
 for(const r of P){if(r.isNew||!r.ed||!X.paths[r.sh])continue;const d=diff(r,who);if(!d.any)continue;const sh=r.sh,row=r.row;
  if(d.st)await putSt(sh,row,r.st);if(d.pr)await put(sh,row,['project progress %'],r.pr);if(d.ph)await put(sh,row,['project phase'],r.ph);
  if(d.end)await put(sh,row,['plan go-live date'],r.end?{d:r.end}:'','Plan Go-Live Date');if(d.nxt)await put(sh,row,['next action items'],r.nxt,'Next Action Items');
  if(d.note)await put(sh,row,['current status','action plan'],d.note+(r.cur?'\n'+r.cur:''),'Current Status');
  const other=d.chg.filter(x=>!x.startsWith('Plan go-live'));if(other.length||d.txt)lg.push([r,'Status update',other.join('; '),d.txt||'']);
  if(d.end){lg.push([r,'Plan go-live change',d.chg.find(x=>x.startsWith('Plan go-live')),d.txt||'']);gl.push([at,who,r.name,r.team,iso(r.b.end),iso(r.end),d.txt||''])}
  if(!SNAP.some(s=>s['Project Key']==r.k&&String(s['Week Of'])<cw))sn.push(snapRow(LW(),r,r.b.st,r.b.pr,r.b.end,''));
  sn.push(snapRow(cw,r,r.st,r.pr,r.end,d.txt))}
 for(const r of P){if(!r.isNew||!X.paths[r.sh])continue;const sh=r.sh,d=await D(sh),nr=lastRow(d)+1;added[sh]=(added[sh]||0)+1;
  const no=X.S[sh].reduce((m,o)=>Math.max(m,+o['No.']||0),0)+added[sh];
  await put(sh,nr,['no.'],no);await put(sh,nr,['project name','project'],r.name);await put(sh,nr,['team'],r.team=='Application'?'IT':r.team=='AI & Innovation'?'':r.team);
  await put(sh,nr,X.H[sh].cols['pm']!=null?['pm']:['it owner'],r.mem[0]);await put(sh,nr,['project phase'],'Not Started');await put(sh,nr,['project progress %'],0);await putSt(sh,nr,'Not Started');
  await put(sh,nr,['excepted start date','start date'],{d:new Date(TD)});if(r.end)await put(sh,nr,['plan go-live date'],{d:r.end},'Plan Go-Live Date');
  lg.push([r,'New project','Team '+r.team+(r.mem[0]?' · lead '+r.mem[0]:''),'']);sn.push(snapRow(cw,r,'Not Started',0,r.end,''))}
 const addRows=async(name,head,rows,rep)=>{if(!rows.length&&!rep)return;const key=Object.keys(X.paths).find(k=>k.toLowerCase()==name.toLowerCase());
  if(key&&!rep){const d=await D(key);let n=lastRow(d);for(const row of rows){n++;const re=rowEl(d,n);row.forEach((v,c)=>{if(v!==''&&v!=null)setV(d,cellEl(re,c),v)})}return}
  const all=[head,...rows],w=head.map((_,i)=>Math.min(60,Math.max(12,...all.map(r=>String(r[i]==null?'':r[i]).length)))+2),
   cel=(v,c,n)=>typeof v=='number'?`<c r="${colL(c)}${n}"><v>${v}</v></c>`:`<c r="${colL(c)}${n}" t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`,
   xml=XD+`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x,i)=>`<col min="${i+1}" max="${i+1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${all.map((r,i)=>`<row r="${i+1}">${r.map((v,c)=>v===''||v==null?'':cel(v,c,i+1)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  if(key){z.file(X.paths[key],xml);delete docs[key];return}
  const k=Math.max(0,...Object.keys(z.files).map(f=>(f.match(/^xl\/worksheets\/sheet(\d+)\.xml$/)||[0,0])[1]).map(Number))+1;
  let wb=await z.file('xl/workbook.xml').async('string'),rl=await z.file('xl/_rels/workbook.xml.rels').async('string'),ct=await z.file('[Content_Types].xml').async('string');
  const rid='rId'+(Math.max(0,...[...rl.matchAll(/Id="rId(\d+)"/g)].map(m=>+m[1]))+1),sidn=Math.max(0,...[...wb.matchAll(/sheetId="(\d+)"/g)].map(m=>+m[1]))+1;
  z.file('xl/workbook.xml',wb.replace('</sheets>',`<sheet name="${name}" sheetId="${sidn}" r:id="${rid}"/></sheets>`));
  z.file('xl/_rels/workbook.xml.rels',rl.replace('</Relationships>',`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${k}.xml"/></Relationships>`));
  z.file('[Content_Types].xml',ct.replace('</Types>',`<Override PartName="/xl/worksheets/sheet${k}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`));
  z.file(`xl/worksheets/sheet${k}.xml`,xml);X.paths[name]=`xl/worksheets/sheet${k}.xml`};
 await addRows('Action Log',['Submission ID','Submitted At','Week Of','Submitted By','Type','Project','Team','Details','Comment'],lg.map(([r,t,d,c])=>[sid,at,cw,who,t,r.name,r.team,d,c]));
 await addRows('GoLive History',['Changed At','Changed By','Project','Team','Previous Plan Go-Live','New Plan Go-Live','Reason'],gl);
 await addRows('Weekly Snapshot',['Week Of','Project Key','Project','Team','Status','Progress %','Plan Go-Live','Comment','Updated By','Submitted At','Baseline'],sn);
 const cur=users(),ul=cur.some(u=>u.toLowerCase()==who.toLowerCase())?cur:[...cur,who];
 if(ULS||!USR.length||ul.length!=cur.length)await addRows('Users',['Name','Team','Added'],ul.map(u=>[u,'',at]),1);
 for(const sh in docs){const d=docs[sh];[...d.getElementsByTagName('row')].forEach(r=>r.removeAttribute('spans'));[...d.getElementsByTagName('dimension')].forEach(e=>e.remove());z.file(X.paths[sh],XS(d))}
 return await z.generateAsync({type:'uint8array',compression:'DEFLATE'})}

/* ============ Where the data lives: linked folder (read+write) > server copy > embedded copy ============ */
const idb=()=>new Promise((ok,no)=>{const q=indexedDB.open('ptv2',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const getH=async()=>{try{const d=await idb();return await new Promise(r=>{const q=d.transaction('k').objectStore('k').get('dir');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}};
const setH=async h=>{const d=await idb();d.transaction('k','readwrite').objectStore('k').put(h,'dir')};
async function perm(h,ask){const o={mode:'readwrite'};return(await h.queryPermission(o))=='granted'||(ask&&(await h.requestPermission(o))=='granted')}
async function loc(h){let d=h;try{await d.getFileHandle(NAME)}catch(e){try{d=await h.getDirectoryHandle('data')}catch(e2){throw new Error('Pick the folder that contains data/'+NAME)}}return{dir:d,fh:await d.getFileHandle(NAME)}}
async function link(){if(!window.showDirectoryPicker)throw new Error('Saving into a folder needs Microsoft Edge or Google Chrome');const h=await showDirectoryPicker({mode:'readwrite',id:'pt-data'});await loc(h);await setH(h);return h}
async function readSrc(){const h=await getH();
 if(h)try{if(await perm(h,false)){const{fh}=await loc(h);MODE='folder';return new Uint8Array(await(await fh.getFile()).arrayBuffer())}}catch(e){console.warn(e)}
 if(/^https?:/.test(location.protocol))try{const r=await fetch('data/'+NAME+'?t='+Date.now(),{cache:'no-store'});if(r.ok){MODE='http';return new Uint8Array(await r.arrayBuffer())}}catch(e){}
 if(window.XLSX_B64){MODE='snap';return Uint8Array.from(atob(window.XLSX_B64),c=>c.charCodeAt(0))}
 throw new Error('data/'+NAME+' not found')}
async function writeSrc(bytes){const h=await getH();
 if(h&&await perm(h,true)){const{dir,fh}=await loc(h);let w=await fh.createWritable();await w.write(bytes);await w.close();
  w=await(await dir.getFileHandle('data.js',{create:true})).createWritable();await w.write('window.XLSX_B64="'+b64(bytes)+'";\n');await w.close();return 'folder'}
 saveFile(NAME,bytes);return 'download'}
async function ingest(bytes){RAWB=bytes;WBX=await readX(bytes);const own=n=>WBX.S[Object.keys(WBX.S).find(k=>k.toLowerCase()==n)]||[];
 ALOG=own('action log');GLH=own('golive history');SNAP=own('weekly snapshot');USR=own('users');load(WBX.S);render()}
async function boot(){try{await ingest(await readSrc())}catch(e){toast('Could not load data: '+e.message)}render()}
async function lk(){try{let h=await getH();if(!(h&&await perm(h,true)))await link();await ingest(await readSrc());toast('Linked — Complete & Submit now updates the Excel file')}catch(e){if(e.name!='AbortError')toast(e.message)}}
function cx(){const e=$('#cx');if(!e)return;const t={folder:['#10b981','Linked to data folder','Submit updates the Excel file'],http:['#f59e0b','Loaded from server','Link the folder to save'],snap:['#f59e0b','Offline copy','Link the folder to save']}[MODE]||['#94a3b8','Loading…',''];e.innerHTML=`<b style="color:${t[0]}">●</b> ${t[1]}<small>${t[2]}</small>`}

/* ============ Complete → name → Submit ============ */
function openM(h){$('#md .mb').innerHTML=h;$('#md').classList.add('open');$('#scr').classList.add('open')}
function openD(h){$('#dr').innerHTML=h;$('#dr').classList.add('open');$('#scr').classList.add('open')}
function cl(){['#dr','#md','#scr'].forEach(s=>$(s).classList.remove('open'))}
function cm(){const d=dirty();if(!d.length&&!ULS)return toast('Nothing to submit yet — update a status or add a project first');
 const c=[d.filter(r=>!r.isNew).length,d.filter(r=>r.isNew).length,d.filter(r=>!r.isNew&&diff(r).end).length];
 openM(`<h2 style="margin:0">Complete &amp; submit</h2><p class="sub" style="margin:6px 0 0">${c[0]} project update(s) · ${c[1]} new project(s) · ${c[2]} plan go-live change(s)</p><label>Who is submitting?</label><input id="sbn" list="sbl" placeholder="Select your name" value="${esc(ME)}" autocomplete="off"><datalist id="sbl">${users().map(u=>`<option value="${esc(u)}">`).join('')}</datalist><div class="mrow"><button class="ghost" onclick="cl()">Cancel</button><button class="pri" onclick="submit()">Submit to Excel</button></div>`);$('#sbn').focus()}
async function submit(){const who=$('#sbn').value.trim();if(!who)return toast('Please select or type your name');
 try{const h=await getH();if(!(h&&await perm(h,true))&&window.showDirectoryPicker)await link()}catch(e){return toast(e.name=='AbortError'?'Cancelled — no data folder linked':e.message)}
 cl();toast('Submitting to Excel…');
 try{await ingest(await readSrc());const out=await build(who),how=await writeSrc(out);E={};N=[];ULS=null;pst();pn();ME=who;try{localStorage.setItem('ptv2_me',who)}catch(e){}
  await ingest(out);toast(how=='folder'?'Submitted ✓ Excel file updated':'Submitted ✓ Excel downloaded — replace the file in your data folder')}
 catch(e){console.error(e);toast('Submit failed: '+e.message)}}

/* ============ New project (name + team) ============ */
const sheetFor=t=>{const re=/opex/i.test(t)?/^opex/i:/^dx/i.test(t)?/^dx/i:/^ai/i.test(t)?/^ai/i:/^app/i;const k=Object.keys(WBX?WBX.S:{});return k.find(n=>re.test(n))||k[0]};
const mk=n=>({sh:sheetFor(n.team),name:n.name,team:n.team,owner:n.lead,pm:'',ba:'',mem:n.lead?[n.lead]:[],pr:0,st:'Not Started',ph:'Not Started',sub:'',start:new Date(TD),end:n.end?new Date(n.end+'T00:00:00'):null,bod:false,obj:'',cur:'',nxt:'',rem:'',isNew:1,ed:1,k:'new|'+n.id});
function np(team,lead){const MB=[...new Set(P.flatMap(r=>r.mem))].sort();openD(`<div class="dh"><div><h2>New project</h2><small>Added as a new row when you press Complete and submit.</small></div><button class="x" onclick="cl()">✕</button></div>
<label>Project name *</label><input id="nn" placeholder="e.g. Claims chatbot"><label>Team *</label><select id="nt">${teams().map(t=>`<option ${t==team?'selected':''}>${esc(t)}</option>`).join('')}</select>
<label>Lead / PM (optional)</label><input id="nl" list="ml" value="${esc(lead)}"><datalist id="ml">${MB.map(m=>`<option value="${esc(m)}">`).join('')}</datalist><label>Plan go-live (optional)</label><input type="date" id="ned"><button class="pri" onclick="addP()">Add project</button>`);$('#nn').focus()}
function addP(){const v=id=>$('#'+id).value.trim(),name=v('nn');if(!name)return toast('Enter a project name');
 const n={id:Date.now().toString(36),name,team:v('nt'),lead:v('nl'),end:v('ned')};N.push(n);pn();const r=mk(n);r.b={st:r.st,pr:0,ph:r.ph,end:r.end,nxt:''};r.i=P.length;P.push(r);cl();render();toast('Project added — press Complete to submit it to Excel')}
const glh=r=>{const h=GLH.filter(x=>x.Project==r.name&&x.Team==r.team).reverse(),p=r.b&&iso(r.end)!==iso(r.b.end)?`<p><b>Pending</b> ${fd(r.b.end)} → ${fd(r.end)}</p>`:'';
 return `<label>Plan go-live history</label><div class="hist">${p}${h.map(x=>`<p><b>${esc(x['Changed At']||'')}</b> ${esc(x['Previous Plan Go-Live']||'—')} → ${esc(x['New Plan Go-Live']||'')}<small>${esc(x['Changed By']||'')}${x.Reason?' · '+esc(x.Reason):''}</small></p>`).join('')||(p?'':'<p class="old">No changes recorded yet.</p>')}</div>`};

/* ============ Weekly check-in, week compare, action log ============ */
function chk(){const U=users(),cw=CW(),sub={};ALOG.filter(a=>String(a['Week Of'])==cw).forEach(a=>{const n=String(a['Submitted By']).toLowerCase(),t=String(a['Submitted At']);if(!sub[n]||t>sub[n])sub[n]=t});return{U,sub,left:U.filter(u=>!sub[u.toLowerCase()])}}
const ring=p=>`<svg viewBox="0 0 120 120" width="130" height="130"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--bd)" stroke-width="12"/><circle cx="60" cy="60" r="50" fill="none" stroke="#10b981" stroke-width="12" stroke-linecap="round" stroke-dasharray="${p*314} 314" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" font-size="26" font-weight="800" fill="currentColor">${Math.round(p*100)}%</text></svg>`;
function wkc(){const{U,sub,left}=chk(),cw=CW(),done=U.length-left.length,row=(u,ok)=>`<div class="ur"><div class="av">${esc(u[0]||'?')}</div><div><b>${esc(u)}</b><small>${P.filter(r=>r.mem.includes(u)&&r.st!='Closed').length} active projects${ok?' · submitted '+esc(sub[u.toLowerCase()]):''}</small></div><button class="x" title="Remove from list" onclick="ur(${U.indexOf(u)})">✕</button></div>`;
 return hd('Weekly Check-in','Week of '+fd(new Date(cw+'T00:00:00'))+' · who still has to update, from the assigned user list and the Action Log')+
 `<div class="g2"><div class="card ring">${ring(U.length?done/U.length:0)}<div><h3 style="margin:0">${done} of ${U.length} submitted</h3><p class="sub" style="margin:4px 0 12px">${left.length?left.length+' still to update this week':'Everyone has updated this week 🎉'}</p><button class="add" style="margin:0" onclick="remind()">Copy reminder</button></div></div>
 <div class="card"><h3>Assigned users</h3><div class="ui2"><input id="nu2" placeholder="Add a name…" onkeydown="if(event.key=='Enter')ua()"><button class="add" style="margin:0" onclick="ua()">Add</button></div><small>${ULS||!USR.length?'Unsaved list — written to the Excel “Users” sheet on submit':'Stored in the Excel “Users” sheet'}</small></div></div>
 <div class="g2"><div class="card"><h3>⏳ Left to update (${left.length})</h3>${left.map(u=>row(u,0)).join('')||'<p class="sub">Nobody 🎉</p>'}</div><div class="card"><h3>✓ Submitted (${done})</h3>${U.filter(u=>sub[u.toLowerCase()]).map(u=>row(u,1)).join('')||'<p class="sub">No submissions yet this week.</p>'}</div></div>`}
function ur(i){ULS=users().filter((_,j)=>j!=i);pn();render()}
function ua(){const v=$('#nu2').value.trim();if(!v)return;const u=users();if(!u.some(x=>x.toLowerCase()==v.toLowerCase()))ULS=[...u,v];pn();render()}
function remind(){const t='Weekly project update reminder — still waiting for: '+chk().left.join(', ');try{navigator.clipboard.writeText(t);toast('Reminder copied')}catch(e){toast(t)}}
function cmp(){const cw=CW(),sn={};SNAP.forEach(s=>(sn[s['Project Key']]=sn[s['Project Key']]||[]).push({w:String(s['Week Of']),st:s.Status,pr:(+s['Progress %']||0)/100,note:s.Comment||'',by:s['Updated By']||''}));
 const A=P.filter(r=>r.st!='Closed'&&(!F.team||r.team==F.team)).map(r=>{const h=sn[r.k]||[],a=h.filter(x=>x.w<cw).pop(),t=h.filter(x=>x.w==cw).pop(),l=a||{st:r.b.st,pr:r.b.pr,note:'',by:''},p=(r.up||[]).find(u=>!AUTO.test(u.t)),d=Math.round((r.pr-l.pr)*100),tn=p?p.t:t?t.note:'';
  return{r,l,d,tn,tb:p?'pending submit':t?t.by:'',ch:d!=0||r.st!=l.st||!!tn}}),R=A.filter(x=>!F.chg||x.ch),av=f=>A.length?Math.round(A.reduce((s,x)=>s+f(x),0)/A.length*100):0,a0=av(x=>x.l.pr),a1=av(x=>x.r.pr);
 const K=[['Avg last week',a0+'%','#94a3b8'],['Avg this week',a1+'%','#6366f1'],['Change',(a1>=a0?'+':'')+(a1-a0)+' pts',a1>=a0?'#10b981':'#ef4444'],['Projects moved',A.filter(x=>x.d>0).length,'#10b981'],['Status changes',A.filter(x=>x.r.st!=x.l.st).length,'#f59e0b']];
 return hd('Week Compare','Last week vs this week — progress, status and the comments people submitted')+`<div class="kpis" style="grid-template-columns:repeat(5,1fr)">${K.map(x=>`<div class="kpi" style="--c:${x[2]}"><b ${/^\d+%?$/.test(x[1])||typeof x[1]=='number'?`data-n="${x[1]}"`:''}>${x[1]}</b><span>${x[0]}</span></div>`).join('')}</div>
 <div class="tools"><select onchange="F.team=this.value;render()">${opts(teams(),F.team,'All teams')}</select><label class="ck"><input type="checkbox" ${F.chg?'checked':''} onchange="F.chg=this.checked;render()"> Changed only</label><small>${R.length} projects</small></div>
 <div class="card tw" style="padding:0"><table><thead><tr><th>Project</th><th>Last week</th><th>This week</th><th>Δ</th><th style="width:22%">Last week’s comment</th><th style="width:22%">This week’s comment</th></tr></thead><tbody>${R.map(({r,l,d,tn,tb})=>`<tr><td><a onclick="op(${r.i})">${esc(r.name.slice(0,60))}</a><small>${esc(r.team)} · ${esc(lead(r))}</small></td><td>${pill(l.st)}<div class="pg">${bar(l.pr,COL[l.st])}<b>${Math.round(l.pr*100)}%</b></div></td><td>${pill(r.st)}<div class="pg">${bar(r.pr,COL[r.st])}<b>${Math.round(r.pr*100)}%</b></div></td><td><span class="dl ${d>0?'up':d<0?'dn':'z'}">${d>0?'▲ +'+d:d<0?'▼ '+d:'–'}</span></td><td><div class="cl">${esc(l.note)||'—'}</div><small>${esc(l.by)}</small></td><td><div class="cl">${esc(tn)||'—'}</div><small>${esc(tb)}</small></td></tr>`).join('')||'<tr><td colspan="6">Nothing to show.</td></tr>'}</tbody></table></div>`}
function alog(){const g={};ALOG.forEach(a=>{const k=a['Submission ID'];(g[k]=g[k]||{at:String(a['Submitted At']),by:a['Submitted By'],it:[]}).it.push(a)});
 const L=Object.values(g).filter(s=>!F.who||s.by==F.who).sort((p,q)=>q.at<p.at?-1:1);
 return hd('Action Log','Every submit — who sent it and when (stored in the “Action Log” sheet of the Excel file)')+`<div class="tools"><select onchange="F.who=this.value;render()">${opts([...new Set(ALOG.map(a=>a['Submitted By']))].sort(),F.who,'Everyone')}</select><small>${L.length} submissions</small></div>`+
 (L.map(s=>{const c={};s.it.forEach(a=>c[a.Type]=(c[a.Type]||0)+1);return `<div class="card lg2"><div class="av">${esc(String(s.by||'?')[0])}</div><div style="flex:1"><div class="lh"><b>${esc(s.by)}</b><span>${esc(s.at)}</span></div>${Object.entries(c).map(([t,n])=>`<span class="chp">${n} ${esc(t)}</span>`).join('')}<details><summary>View ${s.it.length} item(s)</summary>${s.it.map(a=>`<div class="li"><b>${esc(a.Project||'')}</b><i>${esc(a.Type)}</i><small>${esc(a.Details||'')}${a.Comment?' · “'+esc(a.Comment)+'”':''}</small></div>`).join('')}</details></div></div>`}).join('')||'<p class="sub">No submissions yet — they appear here after someone presses Complete and submits.</p>')}

/* ============ Render, animation, slide capture (no libraries) ============ */
function anim(){document.querySelectorAll('.kpis>*,.g2>.card,.tr,.at,tbody tr,.mc,.ur,.lg2').forEach((e,i)=>e.style.animationDelay=Math.min(i,26)*28+'ms');
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 document.querySelectorAll('[data-n]').forEach(e=>{if(e.closest('.slide'))return;const n=parseFloat(e.dataset.n),s=/%$/.test(e.dataset.n)?'%':'',t0=performance.now();if(isNaN(n))return;(function f(now){const k=Math.min(1,(now-t0)/900);e.textContent=Math.round(n*(1-Math.pow(1-k,3)))+s;if(k<1)requestAnimationFrame(f)})(t0)})}
function render(){cx();const V={dash,trk,me,wkc,cmp,team,alog};document.querySelectorAll('.nv').forEach(b=>b.classList.toggle('on',b.dataset.v==view));
 const m=$('#m');m.innerHTML=(V[view]||dash)();m.classList.remove('in');void m.offsetWidth;m.classList.add('in');if(view=='trk')rows();
 const n=pend();$('#ec').textContent=n||'';$('#cb').classList.toggle('hot',n>0);$('#wkb').textContent=chk().left.length||'';anim()}
async function cap(n){try{toast('Rendering slide…');const x=new XMLSerializer().serializeToString($('#s'+n)),css=$('#css').textContent+'*{animation:none!important;transition:none!important}',
 svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><foreignObject width="1280" height="720"><div xmlns="http://www.w3.org/1999/xhtml"><style><![CDATA[${css}]]></style>${x}</div></foreignObject></svg>`,img=new Image();
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();const c=document.createElement('canvas');c.width=2560;c.height=1440;const g=c.getContext('2d');g.scale(2,2);g.drawImage(img,0,0);
 c.toBlob(b=>saveFile((curTeam||'All-teams').replace(/\W+/g,'-')+'-slide-'+(n+1)+'.png',b),'image/png')}catch(e){toast('This browser could not capture the slide — try Edge or Chrome')}}
function mq(i,k,v){const r=P[i],f={};if(k=='st'){f.st=v;if(v=='Complete')f.pr=1}else if(k=='end'){if(!v)return;f.end=v}else f.pr=v;save(r,f,k=='st'?'Status → '+v:k=='end'?'Plan go-live → '+v:'Progress → '+Math.round(v*100)+'%',1);mcRefresh(i)}
boot();
