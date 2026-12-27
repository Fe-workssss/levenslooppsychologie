/* ---------- Leren: vereenvoudigde leerstof ---------- */
const LEERCH={...CH,9:"De ouderdom"};
const LEERQ=LEER.flatMap((s,i)=>s.v.map((v,k)=>({n:40000+i*10+k,h:s.h,gen:'leer',q:v.q,c:v.c,w:v.w,e:v.e,sec:s.id})));
ALLQ.push(...LEERQ);
const fmtL=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
function leerHTML(txt){let out='',list='',tab=[];
  const flush=()=>{if(list){out+=`</${list}>`;list=''}if(tab.length){const r=tab.map(l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));
    out+=`<div class="ltab${r[0].length>2?' breed':''}"><table><thead><tr>${r[0].map(c=>`<th>${fmtL(c)}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(x=>`<tr>${x.map((c,j)=>`<td${c?'':' class="leeg"'} data-l="${esc((r[0][j]||'').replace(/\*\*|\?$/g,''))}">${fmtL(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;tab=[]}};
  txt.split('\n').forEach(l=>{
    if(l.startsWith('|')){if(list){out+=`</${list}>`;list=''}tab.push(l);return}
    const m=l.match(/^(- |\d+\. )(.*)/);
    if(m){const t=m[1]==='- '?'ul':'ol';if(tab.length||(list&&list!==t))flush();if(!list){out+=`<${t}>`;list=t}out+=`<li>${fmtL(m[2])}</li>`;return}
    flush();if(l.trim())out+=`<p>${fmtL(l)}</p>`});
  flush();return out}
const leerNext=s=>{const a=LEER.filter(x=>x.h===s.h);return a[a.indexOf(s)+1]};
function leren(){keyHandler=null;const p=location.hash.slice(1).split('/');
  const s=LEER.find(x=>x.h===+p[1]&&x.id===p[2]);if(s)return leerSec(s);
  const g=store.get('gelezen',{});const nx=LEER.find(x=>!g[x.h+x.id]);
  app.innerHTML=head('Leren',`De leerstof in eenvoudige taal · ${Object.keys(g).length} van ${LEER.length} onderdelen gelezen`)+
  `<p class="hint">Lees een stukje, beantwoord de twee vragen en ga door. De vragen komen later vanzelf terug bij Vandaag. Dit vervangt je handboek niet.</p>
  ${nx?`<p><button class="btn" id="verder">${Object.keys(g).length?'Verder':'Begin'} met H${nx.h}: ${esc(nx.t)}</button></p>`:''}
  ${Object.keys(LEERCH).map(h=>{const a=LEER.filter(x=>x.h===+h),n=a.filter(x=>g[x.h+x.id]).length;return `<div class="card lh"><div class="lhk"><h2>H${h} · ${esc(LEERCH[h])}</h2><span class="hint counter">${n} / ${a.length}</span></div><div class="bar"><i style="width:${n/a.length*100}%;background:var(--ok)"></i></div>
    <ol class="llijst">${a.map(x=>`<li><a href="#leren/${x.h}/${x.id}"><span class="lvk${g[x.h+x.id]?' aan':''}" aria-hidden="true">${g[x.h+x.id]?'✓':''}</span><span>${esc(x.t)}${g[x.h+x.id]?'<span class="vh"> (gelezen)</span>':''}</span></a></li>`).join('')}</ol></div>`}).join('')}`;
  if(nx)$('#verder').onclick=()=>location.hash=`#leren/${nx.h}/${nx.id}`}
function leerSec(s){const a=LEER.filter(x=>x.h===s.h),i=a.indexOf(s),nx=a[i+1],pv=a[i-1];const qs=LEERQ.filter(q=>q.h===s.h&&q.sec===s.id);const done={};
  const os=qs.map(d=>shuffle([{t:d.c,ok:true},...d.w.map(w=>({t:w[0],ok:false,why:w[1]}))]));
  app.innerHTML=`<header><div><button class="back" id="lback">← Alle hoofdstukken</button><h1>${esc(s.t)}</h1><div class="sub">H${s.h} · ${esc(LEERCH[s.h])} · deel ${i+1} van ${a.length} · in het boek: ${esc(s.p)}</div></div></header>
  <article class="card lart"><div class="lkort"><b>In het kort</b> ${fmtL(s.k)}</div>${leerHTML(s.b)}<div class="lniet"><b>Niet verwarren</b> ${fmtL(s.x)}</div></article>
  <h2 class="sech">Heb je het?</h2>${qs.map((d,k)=>`<div class="card lq" data-q="${k}"><p class="q">${esc(d.q)}</p><div class="opts">${os[k].map((o,j)=>`<button class="opt" data-i="${j}"><span class="l">${'ABC'[j]}</span><span>${esc(o.t)}</span></button>`).join('')}</div><div class="lfb" aria-live="polite"></div></div>`).join('')}
  <div class="actions"><button class="btn sec" id="lpv"${pv?'':' disabled'}>← Vorige</button><button class="btn" id="lnx">${nx?`Gelezen, verder met: ${esc(nx.t)}`:'Hoofdstuk afronden'}</button></div>`;
  $('#lback').onclick=()=>location.hash='#leren';if(pv)$('#lpv').onclick=()=>location.hash=`#leren/${pv.h}/${pv.id}`;
  document.querySelectorAll('.lq').forEach(box=>{const k=+box.dataset.q,d=qs[k];box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(done[k]!==undefined)return;const j=+b.dataset.i,o=os[k][j];done[k]=o.ok;
    const r=store.get('leerres',{});r[qKey(d)]=o.ok?1:0;store.set('leerres',r);srsLog(d,o.ok,2);mcLog(d,o.ok);if(o.ok){addXP(5);clearMiss(qKey(d))}else logMiss(qKey(d));
    box.querySelectorAll('.opt').forEach((x,m)=>{x.disabled=true;if(os[k][m].ok)x.classList.add('ok');else if(m===j)x.classList.add('bad')});
    box.querySelector('.lfb').innerHTML=fbBox(o.ok,(o.why?esc(o.why)+' ':'')+esc(d.e))})});
  $('#lnx').onclick=()=>{const g=store.get('gelezen',{});if(!g[s.h+s.id]){g[s.h+s.id]=1;store.set('gelezen',g);addXP(5)}
    if(nx){location.hash=`#leren/${nx.h}/${nx.id}`;return}
    const r=store.get('leerres',{}),all=LEERQ.filter(q=>q.h===s.h),seen=all.filter(q=>qKey(q) in r),ok=seen.filter(q=>r[qKey(q)]);
    endScreen(`Leren: hoofdstuk ${s.h}`,ok.length,seen.length,seen.filter(q=>!r[qKey(q)]).map(q=>`${esc(q.q)}<br>Juist: <b>${esc(q.c)}</b><br><span class="hint">${esc(q.e)}</span>`),()=>{location.hash='#leren'},`${seen.length} van ${all.length} controlevragen beantwoord, telkens je laatste antwoord. Wat je fout had, komt terug bij Vandaag.`);$('#again').textContent='Naar alle hoofdstukken'}}

/* ---------- Vandaag: gespreid herhalen met zekerheid ---------- */
const SRSDAG=[1,1,3,7,14,30];
const dagNr=(t=Date.now())=>{const d=new Date(t);return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
function mcLog(d,ok){const st=store.get('mcstat',{}),k=MCKEY(d),s=st[k]||[0,0,0];s[0]++;if(!ok)s[1]++;s[2]=Date.now();st[k]=s;store.set('mcstat',st)}
/* z: 2 = zeker of niet gevraagd, 1 = twijfel, 0 = gok. Waarde per vraag: [trap, dag waarop ze terugkomt, keer zeker maar fout] */
function srsLog(d,ok,z){const r=store.get('srs',{}),k=qKey(d),s=r[k]||[0,0,0];
  if(ok){if(z===2)s[0]=Math.min(5,s[0]+1);else if(z===1)s[0]=Math.max(1,Math.min(s[0],2));else s[0]=0}
  else{s[0]=0;if(z===2)s[2]++}
  if(ok&&z===2&&s[0]>=3)s[2]=0;
  s[1]=dagNr()+SRSDAG[s[0]];r[k]=s;store.set('srs',r)}
function vandaagLijst(){const r=store.get('srs',{}),st=store.get('mcstat',{}),miss=missAll(),dag=dagNr(),pool=mcPool();
  const due=[],fout=[],nieuw=[];
  pool.forEach(d=>{const k=qKey(d),s=r[k];if(s){if(s[1]<=dag)due.push([s[2]*10+dag-s[1]+Math.random(),d]);return}
    if(miss[k]||(st[MCKEY(d)]||[0,0])[1])fout.push(d);else nieuw.push(d)});
  return {due:due.sort((a,b)=>b[0]-a[0]).map(x=>x[1]),fout,nieuw}}
function mengH(a){const by={};shuffle(a).forEach(d=>(by[d.h]=by[d.h]||[]).push(d));const out=[];while(Object.keys(by).length)shuffle(Object.keys(by)).forEach(h=>{out.push(by[h].pop());if(!by[h].length)delete by[h]});return out}
function vandaagKeuze(){const L=vandaagLijst(),N=20;const a=L.due.slice(0,N),b=mengH(L.fout).slice(0,Math.min(8,N-a.length));
  const g=store.get('gelezen',{}),gh=new Set(LEER.filter(s=>g[s.h+s.id]).map(s=>s.h));const nw=gh.size?L.nieuw.filter(d=>gh.has(d.h)):L.nieuw;
  const c=mengH(nw).slice(0,Math.min(Math.max(7,15-a.length-b.length),N-a.length-b.length));return {a,b,c,q:mengH(a.concat(b,c)),due:L.due.length}}
let vd=null;
function vandaag(){keyHandler=null;const K=vandaagKeuze();
  if(!K.q.length){app.innerHTML=head('Vandaag','Gespreid herhalen')+chipsHTML()+'<div class="card"><h2>Niets te herhalen</h2><p>Voor deze hoofdstukken ben je klaar voor vandaag. Morgen komt er weer iets terug.</p></div>';bindChips(vandaag);return}
  vd={q:K.q.map(d=>vdItem(d)),i:0,ok:0,n:0,wrong:[],z:[[0,0],[0,0],[0,0]],zf:[],total:K.q.length,mix:[K.a.length,K.b.length,K.c.length]};vdRender()}
const vdItem=(d,her)=>({d,her,o:shuffle([{t:d.c,ok:true},...d.w.map(w=>({t:w[0],ok:false,why:w[1]}))])});
function vdRender(){const it=vd.q[vd.i],d=it.d;let z=null,done=false;
  app.innerHTML=head('Vandaag',`${vd.i+1} van ${vd.q.length} · ${vd.mix[0]} herhalen, ${vd.mix[1]} eerdere fouten, ${vd.mix[2]} nieuw`)+`<div class="bar" style="margin-bottom:14px"><i style="width:${vd.i/vd.q.length*100}%;background:var(--accent)"></i></div><div class="card">
  <div class="meta">H${d.h}${it.her?' · nog eens, je had ze daarnet fout':''}</div><p class="q">${qfmt(d.q)}</p>
  <div class="zk" role="group" aria-label="Hoe zeker ben je?"><b>1. Denk eerst zelf na. Hoe zeker ben je?</b>${[['2','Zeker'],['1','Twijfel'],['0','Gok']].map(([v,t])=>`<button class="chip zb" data-z="${v}" aria-pressed="false">${t}</button>`).join('')}</div>
  <div id="vo" hidden><p class="hint" style="margin:14px 0 8px"><b>2. Kies je antwoord</b></p><div class="opts">${it.o.map((o,i)=>`<button class="opt" data-i="${i}"><span class="l">${'ABC'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div></div>
  <div id="fb" aria-live="polite"></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="nx" hidden>Volgende →</button></div></div>`;
  const zet=v=>{if(done)return;z=v;document.querySelectorAll('.zb').forEach(b=>{const on=+b.dataset.z===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('#vo').hidden=false};
  const pick=i=>{if(done||z===null||!it.o[i])return;done=true;const g=it.o[i].ok;
    document.querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(it.o[k].ok)b.classList.add('ok');else if(k===i)b.classList.add('bad')});document.querySelectorAll('.zb').forEach(b=>b.disabled=true);
    if(!it.her){vd.n++;vd.z[z][1]++;if(g){vd.ok++;vd.z[z][0]++;addXP(5)}srsLog(d,g,z);mcLog(d,g);if(g)clearMiss(qKey(d));else{logMiss(qKey(d));
      const li=`${z===2?'<span class="zk1">zeker, maar fout</span> ':''}${qfmt(d.q)}<br>Jouw antwoord: ${esc(it.o[i].t)}<br>Juist: <b>${esc(d.c)}</b><br><span class="hint">${esc(d.e)}</span>`;if(z===2)vd.wrong.unshift(li);else vd.wrong.push(li)}}
    if(!g&&!it.her)vd.q.splice(Math.min(vd.q.length,vd.i+5),0,vdItem(d,true));
    const s=(store.get('srs',{})[qKey(d)]||[0])[0];const dg=SRSDAG[s];
    $('#fb').innerHTML=fbBox(g,`${!g&&it.o[i].why?'<b>'+esc(it.o[i].t)+'</b>: '+esc(it.o[i].why)+'<br>':''}${esc(d.e)}<div class="hint" style="margin-top:8px">${!g&&z===2?'Je was zeker, maar het klopte niet. Die onthoud je best extra goed. ':''}Komt terug ${dg===1?'morgen':`over ${dg} dagen`}.</div>`);$('#nx').hidden=false;$('#nx').focus()};
  document.querySelectorAll('.zb').forEach(b=>b.onclick=()=>zet(+b.dataset.z));document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.i));
  $('#nx').onclick=()=>{vd.i++;if(vd.i<vd.q.length)return vdRender();const t=['Gok','Twijfel','Zeker'];const L=vandaagLijst().due.length;
    endScreen('Vandaag',vd.ok,vd.n,vd.wrong,vandaag,[2,1,0].filter(k=>vd.z[k][1]).map(k=>`<b>${t[k]}:</b> ${vd.z[k][0]} van ${vd.z[k][1]} juist`).join(' · ')+`<br>De score telt je eerste antwoord. ${vd.z[2][1]-vd.z[2][0]?`${vd.z[2][1]-vd.z[2][0]} keer was je zeker maar fout: die staan bovenaan.`:'Je was nooit zeker en fout.'} ${L?`Er staan nog ${L} herhalingen klaar.`:'Alle herhalingen van vandaag zijn gedaan.'}`)};
  keyHandler=e=>{if(e.target.tagName==='BUTTON'&&e.key==='Enter')return;const y=e.key.toLowerCase(),k={a:0,b:1,c:2}[y],zz={'1':2,'2':1,'3':0}[y];if(!done&&zz!==undefined)zet(zz);else if(!done&&k!==undefined)pick(k);else if(done&&e.key==='Enter')$('#nx').click()}}
function startBlok(){const K=vandaagKeuze(),g=Object.keys(store.get('gelezen',{})).length;
  return `<div class="duo"><button class="tile groot" data-m="leren"><span class="ic">📖</span><b>Leren</b><span>De leerstof per hoofdstuk in eenvoudige taal, met twee vragen na elk stukje.</span><span class="counter">${g} van ${LEER.length} onderdelen gelezen</span></button>
  <button class="tile groot" data-m="vandaag"><span class="ic">🔁</span><b>Vandaag</b><span>Eén gemengde sessie. Wat je fout had komt snel terug, wat je kent pas later.</span><span class="counter">${K.q.length?`${K.q.length} vragen klaar${K.due?` · ${K.due} ${K.due===1?'herhaling staat':'herhalingen staan'} open`:''}`:'Klaar voor vandaag'}</span></button></div>`}
