// Kariyer dünyası: takımlar, oyuncular, fikstür, transfer, sezon döngüsü. DOM'a dokunmaz (testler Node'da çalışır).
const R = (a=1,b) => b === undefined ? Math.random()*a : a + Math.random()*(b-a);
const RI = (a,b) => Math.floor(R(a,b+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const avg = a => a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0;
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=RI(0,i);[a[i],a[j]]=[a[j],a[i]];} return a; };
const poisson = l => { let k=0,p=Math.exp(-l),s=p,u=Math.random(); while(u>s && k<12){k++;p*=l/k;s+=p;} return k; };

let W = null;               // etkin kariyer
let SQ = new Map(), PM = new Map(), NTS = {};
const LIGS = Object.keys(NATS).filter(k=>NATS[k].lig);
const SAVE_V = 1;

// ---------- Erişim ----------
function reindex() {
  SQ = new Map(); PM = new Map(); NTS = {};
  for (const c of W.clubs) SQ.set(c.id, []);
  for (const p of W.players) { PM.set(p.i, p); SQ.get(p.t)?.push(p); }
  for (const k in NATS) NTS['N:'+k] = { id:'N:'+k, nat:true, n:NATS[k].n, s:k, c1:COL[NATS[k].c[0]], c2:COL[NATS[k].c[1]] };
}
const T = id => NTS[id] || W.clubs.find(c=>c.id===id);
const P = id => PM.get(id);
const isNT = id => id[0]==='N' && id[1]===':';
const squad = id => isNT(id) ? (W.nts?.[id]||[]).map(P).filter(Boolean) : SQ.get(id) || [];
const myClub = () => W.mgr.club && T(W.mgr.club);
const isMine = id => id === W.mgr.club || (W.mgr.nation && id === 'N:'+W.mgr.nation);
const sk = k => W.mgr.skills[k] || 0;

// ---------- Oyuncu ----------
function mkPlayer(nat, pos, r, age, team) {
  const [f,l] = NAMES[nat], i = ++W.pid;
  const po = clamp(r + Math.max(0,(27-age))*R(.4,1.9) + R(0,2), r, 96);
  return { i, n:pick(f)+' '+pick(l), c:nat, p:pos, a:age, r:+clamp(r,35,95).toFixed(1), po:+po.toFixed(1), t:team, f:100, g:0, as:0, ap:0, inj:0, ban:0, y:0 };
}
function attr(p) {
  const h = hash('a'+p.i), nz = k => ((h>>>(k*4))&15)*.6-4.5, o = {GK:[-38,-20,-22,-30,-25],DF:[-20,-6,-8,4,-1],MF:[-5,4,2,-8,0],FW:[4,-4,3,-30,4]}[p.p];
  const [s,pa,d,df,sp] = o.map((v,k)=>Math.round(clamp(p.r+v+nz(k),15,99)));
  return { sut:s, pas:pa, dri:d, sav:df, hiz:sp, kal: p.p==='GK' ? Math.round(p.r) : 20 };
}
const value = p => { const a=p.a, k = a<21?1.5:a<24?1.3:a<28?1.1:a<31?.8:a<33?.45:.2; return Math.max(.05, .25*Math.exp((p.r-55)/5.6)*k*(1+Math.max(0,p.po-p.r)*.02)); };
const wage = p => value(p)*.0035;
const money = m => m>=1 || m<=-1 ? '€'+m.toFixed(m>=100||m<=-100?0:1).replace('.',',')+'M' : '€'+Math.round(m*1000)+' bin';
const eff = (p, line) => p.r*(.82+.18*p.f/100) - (line!==undefined && POS[line]!==p.p ? (line===0||p.p==='GK' ? 40 : 9) : 0);
const fit = p => !p.inj && !p.ban;

// ---------- Kadro ----------
const slotLine = (form,i) => { const [d,m]=FORMS[form]; return i===0?0 : i<=d?1 : i<=d+m?2 : 3; };
function autoXI(id, form='4-3-3') {
  const pool = squad(id).filter(fit), used = new Set(), xi = [];
  const all = pool.length >= 11 ? pool : squad(id);
  for (let i=0;i<11;i++) {
    const L = slotLine(form,i); let b=null,bv=-99;
    for (const p of all) if(!used.has(p.i)) { const v=eff(p,L); if(v>bv){b=p;bv=v;} }
    if (b) { used.add(b.i); xi.push(b.i); }
  }
  return xi;
}
function lineupOf(id) {
  if (!isMine(id)) return { form:'4-3-3', xi:autoXI(id), men:0 };
  const key = isNT(id) ? 'nt' : 'club';
  let L = W.lineup[key];
  const own = new Set(squad(id).map(p=>p.i));
  if (!L || L.id!==id) L = W.lineup[key] = { id, form:'4-3-3', xi:autoXI(id), men:0 };
  // Sakat, cezalı ya da ayrılan oyuncunun yerine en uygun yedek girer.
  L.xi = L.xi.filter(Boolean);
  for (let i=0;i<11;i++) {
    const p = P(L.xi[i]);
    if (!p || !own.has(p.i) || !fit(p)) {
      const ln = slotLine(L.form,i), rest = squad(id).filter(q=>fit(q) && !L.xi.includes(q.i)).sort((a,b)=>eff(b,ln)-eff(a,ln));
      if (rest[0]) L.xi[i] = rest[0].i;
      else if (!p || !own.has(p.i)) L.xi[i] = squad(id).find(q=>!L.xi.includes(q.i))?.i;
    }
  }
  return L;
}
function lines(id, L = lineupOf(id)) {
  const g=[[],[],[],[]]; L.xi.forEach((pid,i)=>{ const p=P(pid); if(p){ const ln=slotLine(L.form,i); g[ln].push(eff(p,ln)); } });
  const [gk,df,mf,fw] = g.map(avg), [nd,nm,nf] = FORMS[L.form];
  const att = .6*fw+.4*mf + (nf-3)*1.2 + (nm-3)*.5, def = .5*df+.3*gk+.2*mf + (nd-4)*1.5 + (nm-3)*.4;
  return { gk, df, mf, fw, att, def, ovr:avg(g.flat()) };
}
const power = id => Math.round(lines(id).ovr);

// ---------- Dünya kurulumu ----------
function foreigner(home, r) {
  const ks = Object.keys(NATS).filter(k=>k!==home), w = ks.map(k => (NATS[k].w||1.2) * (r>76 && (NATS[k].w||0)>=2 ? 2.2 : 1));
  let u = R(w.reduce((a,b)=>a+b)); for (let i=0;i<ks.length;i++) if((u-=w[i])<0) return ks[i]; return ks[0];
}
const SQUAD_SHAPE = ['GK','GK','DF','DF','DF','DF','DF','DF','MF','MF','MF','MF','MF','MF','FW','FW','FW','FW','FW'];
function newWorld(o) {
  W = { v:SAVE_V, pid:0, season:1, year:2026, day:0, clubs:[], players:[], comps:{}, cal:[], inbox:[], lineup:{}, nts:{}, records:[],
    mgr:{ n:o.name, c:o.nat, face:o.face, club:null, nation:null, rep:18, conf:60, lvl:1, xp:0, pts:1, skills:{huc:0,sav:0,mot:0,paz:0,gel:0}, st:{o:0,g:0,b:0,m:0}, cups:[], hist:[] },
    set:{ zor:o.zor??1, ses:true, hint:0 }, phase:'pick' };
  for (const k of LIGS) CLUBS[k].split('\n').forEach((ln,i) => {
    const [n,s,c,e] = ln.split('|'), d = i<10?1:2;
    const str = (d===1 ? 81-i*1.55 : 65-(i-10)*1.15) + NATS[k].guc*(d===1?1:.6) + R(-1,1);
    const club = { id:k+i, n, s, c:k, d, c1:COL[c[0]], c2:COL[c[1]], e, fac:{st:d===1?2:0,tr:d===1?2:0,ac:d===1?1:0}, m:0 };
    W.clubs.push(club);
    SQUAD_SHAPE.forEach((pos,j) => {
      const first = [0,2,3,4,5,8,9,10,14,15,16].includes(j), r = str + (first?R(-2,4.5):R(-9,-1)), age = first?RI(20,33):RI(17,29);
      W.players.push(mkPlayer(Math.random()<.6?k:foreigner(k,r), pos, r, age, club.id));
    });
  });
  reindex();
  for (const c of W.clubs) c.m = +(squad(c.id).reduce((a,p)=>a+value(p),0)*.12+.6).toFixed(2);
  if (o.pack) applyPack(o.pack);
  startSeason(true);
  return W;
}

// ---------- Fikstür ----------
function roundRobin(ids) {
  const a=shuffle(ids), n=a.length, out=[];
  for (let r=0;r<n-1;r++) {
    const ms=[]; for(let i=0;i<n/2;i++){ const x=a[i],y=a[n-1-i]; ms.push((r+(i?i:0))%2 ? mk(x,y) : mk(y,x)); }
    out.push(ms); a.splice(1,0,a.pop());
  }
  return [...out, ...out.map(ms=>ms.map(m=>mk(m.a,m.h)))];
}
const mk = (h,a) => ({h,a,hg:null,ag:null});
const pairUp = ids => { const out=[]; for(let i=0;i<ids.length;i+=2) out.push(mk(ids[i],ids[i+1])); return out; };
const KO = ['Son 16','Çeyrek final','Yarı final','Final'];
const CONT = 'Kıta Şampiyonlar Kupası', WCN = 'Dünya Şampiyonası';
const divTeams = (k,d) => W.clubs.filter(c=>c.c===k&&c.d===d).map(c=>c.id);
const isWC = () => W.season%2===0;

function startSeason(first) {
  W.comps = {}; W.day = 0;
  const seedRank = id => W.lastPos?.[id] ?? -power(id);
  for (const k of LIGS) for (const d of [1,2]) W.comps[k+d] = { type:'L', name:NATS[k]['l'+d], c:k, d, fx:roundRobin(divTeams(k,d)) };
  for (const k of LIGS) {
    const two = divTeams(k,2).sort((a,b)=>seedRank(a)-seedRank(b)); let s = two.slice(0,6);
    if (W.mgr.club && two.includes(W.mgr.club) && !s.includes(W.mgr.club)) s[5]=W.mgr.club;
    W.comps['C'+k] = { type:'K', name:NATS[k].cup, c:k, rounds:[pairUp(shuffle([...divTeams(k,1),...s]))] };
  }
  const q = W.qual || (() => { const top=[],third=[]; for(const k of LIGS){ const s=divTeams(k,1).sort((a,b)=>power(b)-power(a)); top.push(s[0],s[1]); third.push(s[2]); } return [...top,...third.sort((a,b)=>power(b)-power(a)).slice(0,4)]; })();
  W.comps.E = { type:'K', name:CONT, rounds:[pairUp(shuffle(q))] };
  const cal=[]; let c=0,e=0;
  for (let r=0;r<18;r++) { cal.push({t:'L',r}); if([2,6,10,14].includes(r)) cal.push({t:'C',r:c++}); if([4,8,12,16].includes(r)) cal.push({t:'E',r:e++}); }
  if (isWC()) { for(let r=0;r<6;r++) cal.push({t:'W',r}); }
  W.cal = cal; W.phase = W.mgr.club ? 'play' : 'pick';
  for (const p of W.players) { p.g=p.as=p.ap=p.y=0; p.f=100; p.inj=p.ban=0; }
  if (W.mgr.club) setGoal();
}
function setGoal() {
  const c=myClub(), rank = divTeams(c.c,c.d).sort((a,b)=>power(b)-power(a)).indexOf(c.id)+1;
  W.goal = c.d===2 ? (rank<=3 ? {pos:2,t:'Bir üst lige yüksel'} : rank<=7 ? {pos:5,t:'İlk 5 içinde bitir'} : {pos:8,t:'İlk 8 içinde bitir'})
    : rank===1 ? {pos:1,t:'Ligi şampiyon bitir'} : rank<=4 ? {pos:3,t:'İlk 3 içinde bitir'} : rank<=7 ? {pos:6,t:'İlk 6 içinde bitir'} : {pos:8,t:'Ligde kal'};
}
function setupWC() {
  W.nts = {};
  for (const k in NATS) W.nts['N:'+k] = callUp(k);
  const g = shuffle(Object.keys(W.nts)), groups=[0,1,2,3].map(i=>g.slice(i*4,i*4+4));
  const gf = [0,1,2].map(r=>groups.flatMap(([a,b,c,d])=>[[mk(a,b),mk(c,d)],[mk(a,c),mk(b,d)],[mk(a,d),mk(b,c)]][r]));
  W.comps.W = { type:'W', name:WCN, groups, gf, rounds:[] };
}
function callUp(k) {
  const need={GK:2,DF:7,MF:7,FW:5}, out=[];
  for (const pos in need) {
    const l = W.players.filter(p=>p.c===k&&p.p===pos).sort((a,b)=>b.r-a.r).slice(0,need[pos]);
    out.push(...l.map(p=>p.i));
  }
  return out;
}
function dayMatches(d) {
  const out=[];
  for (const key in W.comps) { const c=W.comps[key];
    if (d.t==='L'&&c.type==='L') c.fx[d.r].forEach(m=>out.push({key,m,ko:false}));
    else if (d.t==='C'&&key[0]==='C'&&c.type==='K') (c.rounds[d.r]||[]).forEach(m=>out.push({key,m,ko:true}));
    else if (d.t==='E'&&key==='E') (c.rounds[d.r]||[]).forEach(m=>out.push({key,m,ko:true}));
    else if (d.t==='W'&&key==='W') (d.r<3?c.gf[d.r]:c.rounds[d.r-3]||[]).forEach(m=>out.push({key,m,ko:d.r>2})); }
  return out;
}
const dayLabel = (d,key) => d.t==='L' ? `${W.comps[key].name} · ${d.r+1}. hafta` : `${W.comps[key].name} · ${d.t==='W' ? (d.r<3?`Grup maçı ${d.r+1}`:KO[d.r-2]) : KO[d.r]}`;
const winner = m => m.hg>m.ag||(m.hg===m.ag&&m.ph>m.pa) ? m.h : m.a;

// Kullanıcının sıradaki maçını bulur; maçı olmayan günleri kendisi oynatır.
function nextMatch() {
  while (W.day < W.cal.length) {
    const d=W.cal[W.day];
    if (d.t==='W' && d.r===0 && !W.comps.W) setupWC();
    const x = dayMatches(d).find(({m})=>m.hg===null && (isMine(m.h)||isMine(m.a)));
    if (x) return { ...x, d, label:dayLabel(d,x.key) };
    closeDay();
  }
  return null;
}
function table(teams, fxs) {
  const t={}; teams.forEach(id=>t[id]={id,o:0,g:0,b:0,m:0,a:0,y:0,p:0,f:[]});
  for (const m of fxs) { if(m.hg===null||!t[m.h]) continue;
    for (const [id,x,y] of [[m.h,m.hg,m.ag],[m.a,m.ag,m.hg]]) { const e=t[id]; e.o++; e.a+=x; e.y+=y; if(x>y){e.g++;e.p+=3;e.f.push('G');}else if(x===y){e.b++;e.p++;e.f.push('B');}else{e.m++;e.f.push('M');} } }
  return Object.values(t).sort((a,b)=>b.p-a.p||(b.a-b.y)-(a.a-a.y)||b.a-a.a||(a.id<b.id?-1:1));
}
const ligTable = key => { const c=W.comps[key]; return table(divTeams(c.c,c.d), c.fx.flat()); };
const grpTable = i => table(W.comps.W.groups[i], W.comps.W.gf.flat());
const posOf = id => { const c=T(id); return ligTable(c.c+c.d).findIndex(e=>e.id===id)+1; };

// ---------- Maç simülasyonu ----------
function goalRates(h,a,Lh,La,neutral) {
  const x=lines(h,Lh), y=lines(a,La), k=.052;
  return [clamp(1.3+(x.att-y.def)*k+(neutral?0:.22),.15,5), clamp(1.15+(y.att-x.def)*k,.15,5)];
}
function pickScorer(xi, form) {
  const ps = xi.map((id,i)=>[P(id),[0,1,3,8][slotLine(form,i)]]).filter(x=>x[0]);
  let u=R(ps.reduce((s,[p,w])=>s+w*p.r,0)); for(const [p,w] of ps) if((u-=w*p.r)<0) return p; return ps[10]?.[0]||ps[0][0];
}
function credit(id, L, goals) {
  for (const pid of L.xi) { const p=P(pid); if(p) p.ap++; }
  for (let i=0;i<goals;i++) { const s=pickScorer(L.xi,L.form); s.g++; if(Math.random()<.7){ const a=pickScorer(L.xi,L.form); if(a!==s) a.as++; } }
}
function simMatch(m, ko, neutral) {
  const Lh=lineupOf(m.h), La=lineupOf(m.a), [x,y]=goalRates(m.h,m.a,Lh,La,neutral);
  m.hg=poisson(x); m.ag=poisson(y);
  if (ko && m.hg===m.ag) { m.ph=RI(3,5); m.pa=RI(3,5); if(m.ph===m.pa) Math.random()<.5?m.ph++:m.pa++; }
  credit(m.h,Lh,m.hg); credit(m.a,La,m.ag);
}
// Günün kalan maçlarını oynatır, turları ilerletir, haftayı kapatır.
function closeDay() {
  const d=W.cal[W.day];
  if (d.t==='W' && d.r===0 && !W.comps.W) setupWC();
  for (const {m,ko} of dayMatches(d)) if (m.hg===null) simMatch(m,ko,d.t==='W');
  for (const key in W.comps) { const c=W.comps[key];
    if ((d.t==='C'&&key[0]==='C'&&c.type==='K')||(d.t==='E'&&key==='E')) { const w=c.rounds[d.r].map(winner); if(w.length>1) c.rounds.push(pairUp(w)); else c.win=w[0]; }
    if (d.t==='W'&&key==='W') {
      if (d.r===2) { const t=[0,1,2,3].map(grpTable); c.rounds.push(pairUp([t[0][0],t[1][1],t[2][0],t[3][1],t[1][0],t[0][1],t[3][0],t[2][1]].map(e=>e.id))); }
      if (d.r>2) { const w=c.rounds[d.r-3].map(winner); if(w.length>1) c.rounds.push(pairUp(w)); else c.win=w[0]; }
    } }
  const rec = 24 + sk('mot')*3;
  for (const p of W.players) { p.f=Math.min(100,p.f+(p.t===W.mgr.club?rec:30)); if(p.inj) p.inj--; }
  W.day++;
  if (W.mgr.club) weekly();
}
function news(txt, act) { W.inbox.unshift({ id:(W.nid=(W.nid||0)+1), s:W.season, d:W.day, txt, act }); W.inbox.length=Math.min(W.inbox.length,30); }

function weekly() {
  const c=myClub(), sq=squad(c.id);
  if (Math.random()<.14 && sq.length>15) {
    const p=pick(sq), buyers=W.clubs.filter(k=>k.id!==c.id && Math.abs(power(k.id)-p.r)<7);
    if (buyers.length && !W.inbox.some(x=>x.act?.t==='bid'&&!x.done)) { const b=pick(buyers), fee=+(value(p)*R(.9,1.45)).toFixed(2);
      news(`${b.n}, ${p.n} için ${money(fee)} teklif etti.`, {t:'bid',p:p.i,c:b.id,fee}); }
  }
  if (isWC() && W.day===13 && !W.mgr.nation) {
    const ks=Object.keys(NATS).filter(k=>{ const need=NATS[k].lig||NATS[k].w>2?62:42; return W.mgr.rep>=(k===W.mgr.c?need-15:need); });
    if (ks.length) { const k=ks.includes(W.mgr.c)?W.mgr.c:pick(ks); news(`${NATS[k].n} federasyonu seni milli takımın başında istiyor. ${WCN} sezon sonunda.`, {t:'nation',k}); }
  }
}

// Kullanıcı maçının sonucu. r: {hg,ag,ph,pa,scorers:[pid],assists:[pid],played:[pid],cards:[],inj:[]}
function finishUserMatch(x, r) {
  const {m}=x, me=isMine(m.h)?m.h:m.a, opp=me===m.h?m.a:m.h, home=me===m.h, nt=isNT(me), c=!nt&&myClub();
  const pw=power(me), po=power(opp), ovrMe=lines(me).ovr;
  m.hg=r.hg; m.ag=r.ag; if(r.ph!==undefined){m.ph=r.ph;m.pa=r.pa;}
  const L=lineupOf(opp); credit(opp,L,home?r.ag:r.hg);
  for (const p of squad(me)) if (p.ban>0) p.ban--;
  for (const pid of r.played) { const p=P(pid); p.ap++; p.f=clamp(p.f-RI(18,28)+(p.p==='GK'?14:0),35,100); if(!nt) grow(p,1); }
  for (const s of r.scorers) if(P(s)) { P(s).g++; grow(P(s),2); }
  for (const s of r.assists) if(P(s)) P(s).as++;
  for (const id of r.cards||[]) { const p=P(id); if(++p.y>=4){p.y=0;p.ban=1;news(`${p.n} sarı kart cezalısı, sonraki maçta yok.`);} }
  for (const id of r.inj||[]) { const p=P(id); p.inj=RI(1,5)+1; news(`${p.n} sakatlandı, yaklaşık ${p.inj-1} maç yok.`); }
  const my=home?r.hg:r.ag, th=home?r.ag:r.hg, res = my>th?1:my<th?-1:(r.ph!==undefined?((home?r.ph>r.pa:r.pa>r.ph)?1:-1):0);
  const diff=clamp((po-pw)/8,-1,1), G=W.mgr;
  G.st.o++; res>0?G.st.g++:res<0?G.st.m++:G.st.b++;
  G.conf=clamp(G.conf+(res>0?3.5+diff*2:res<0?-4.5+diff*2.5:diff*2),0,100);
  G.rep=clamp(G.rep+(res>0?.45+diff*.3:res<0?-.3+diff*.2:diff*.15),1,100);
  const out={res,xp:res>0?35:res===0?15:8,inc:0}; addXP(out.xp);
  if (c) {
    const sv=squad(c.id).reduce((a,p)=>a+value(p),0), inc=home?(.12+sv*.013)*(1+c.fac.st*.18):(.04+sv*.003), w=squad(c.id).reduce((a,p)=>a+wage(p),0), bonus=res>0?.03+sv*.002:0;
    out.inc=inc+bonus-w; c.m=+(c.m+out.inc).toFixed(3);
  }
  closeDay();
  const comp=W.comps[x.key]; if (comp.win===me) trophy(comp.name,x.key==='W'?16:x.key==='E'?10:5,me);
  return out;
}
function trophy(n,rep,id) { W.mgr.cups.push({n,y:W.year+W.season-1,t:T(id).n,id}); W.mgr.rep=clamp(W.mgr.rep+rep,1,100); addXP(150); if(!isNT(id)){ T(id).m+=rep; W.mgr.conf=clamp(W.mgr.conf+15,0,100);} news(`${n} şampiyonu oldun! ${T(id).n} tarihe geçti.`); W.newCup={n,id}; }
function addXP(x) { const g=W.mgr; g.xp+=x; while(g.xp>=g.lvl*120){ g.xp-=g.lvl*120; g.lvl++; g.pts++; news(`Teknik direktör seviyen ${g.lvl} oldu. Bir yetenek puanı kazandın.`);} }
function grow(p,k) { if(p.r>=p.po) return; const c=myClub(), a=p.a<22?1.7:p.a<26?1.1:p.a<30?.5:.1; p.r=+Math.min(p.po,p.r+(p.po-p.r)*.01*k*a*(1+(c?.fac.tr||0)*.15+sk('gel')*.12)).toFixed(2); }

// ---------- Transfer ----------
const askPrice = p => { const s=squad(p.t).map(q=>q.r).sort((a,b)=>b-a), key=p.r>=(s[4]||0); return +(value(p)*(key?1.45:1.15)*(1-sk('paz')*.04)).toFixed(2); };
const willing = p => p.r - power(W.mgr.club) <= 7 + W.mgr.rep*.04;
const sellPrice = p => +(value(p)*(.78+((hash(p.i+'s'+W.season+'d'+(W.day>>2))%30)/100)+sk('paz')*.02)).toFixed(2);
function buy(pid) {
  const p=P(pid), c=myClub(), fee=askPrice(p);
  if (p.t===c.id) return 'Bu oyuncu zaten sende.';
  if (squad(c.id).length>=26) return 'Kadro dolu (26). Önce oyuncu sat.';
  if (!willing(p)) return `${p.n} bu seviyede bir kulübe gelmek istemiyor.`;
  if (c.m<fee) return `Bütçe yetmiyor: ${money(fee)} gerekli.`;
  const from=T(p.t); c.m-=fee; from.m+=fee; move(p,c.id); backfill(from.id,p.p,p.r-4); news(`${p.n} ${money(fee)} karşılığında ${from.n} takımından geldi.`); return '';
}
const canSell = p => { const s=squad(p.t); return s.length>14 && s.filter(q=>q.p===p.p).length>({GK:1,DF:4,MF:3,FW:2}[p.p]); };
function sell(pid, to, fee) {
  const p=P(pid); if(p.t!==W.mgr.club) return 'Bu oyuncu artık sende değil.'; if(!canSell(p)) return 'Bu mevkide kadron çok daralır, satamazsın.';
  fee??=sellPrice(p); to??=pick(W.clubs.filter(k=>k.id!==p.t).sort((a,b)=>Math.abs(power(a.id)-p.r)-Math.abs(power(b.id)-p.r)).slice(0,8)).id;
  myClub().m+=fee; move(p,to); news(`${p.n}, ${money(fee)} bedelle ${T(to).n} takımına satıldı.`); return '';
}
function move(p,to) { p.t=to; p.f=Math.max(p.f,80); reindex(); }
function backfill(cid,pos,r) { if(squad(cid).filter(q=>q.p===pos).length>=({GK:2,DF:5,MF:5,FW:4}[pos])) return; const k=T(cid).c; W.players.push(mkPlayer(k,pos,r+R(-3,2),RI(19,27),cid)); reindex(); }
const FAC = {st:['Stadyum','Maç geliri artar'],tr:['Antrenman tesisi','Oyuncular daha hızlı gelişir'],ac:['Altyapı','Her sezon daha iyi gençler çıkar']};
const facCost = l => [.8,2,5,12,26][l];
function upgrade(k) { const c=myClub(), l=c.fac[k]; if(l>=5) return 'En üst seviyede.'; if(c.m<facCost(l)) return `Bütçe yetmiyor: ${money(facCost(l))} gerekli.`; c.m-=facCost(l); c.fac[k]++; return ''; }

// ---------- İş teklifleri ----------
const reqRep = id => clamp((power(id)-54)*2.5,0,95);
function takeJob(id) { W.mgr.club=id; W.mgr.conf=60; W.lineup.club=null; W.offers=null; W.inbox.forEach(x=>{ if(x.act?.t==='bid') x.done=true; });
  const c=T(id), key='C'+c.c, comp=W.comps[key];
  if (W.day===0 && comp && !comp.rounds[0].some(m=>m.h===id||m.a===id)) { const m=comp.rounds[0].find(m=>T(m.h).d===2||T(m.a).d===2); if(m) T(m.h).d===2?m.h=id:m.a=id; }
  setGoal(); W.phase='play'; news(`${c.n} yönetimi hoş geldin dedi. Sezon hedefi: ${W.goal.t}.`); }
function mkOffers(n=3) {
  const r=W.mgr.rep, pool=W.clubs.filter(c=>c.id!==W.mgr.club), near=pool.filter(c=>{const q=reqRep(c.id);return q<=r+4&&q>=r-24;});
  const low=pool.slice().sort((a,b)=>reqRep(a.id)-reqRep(b.id)).slice(0,8), s=shuffle(near).slice(0,n);
  while (s.length<n) { const c=pick(low); if(!s.includes(c)) s.push(c); }
  return s.map(c=>c.id);
}

// ---------- Sezon sonu ----------
function endSeason() {
  const c=myClub(), G=W.mgr, sum={season:W.season,year:W.year+W.season-1,champs:[],up:[],down:[]};
  const tb={}; for(const k of LIGS) for(const d of [1,2]) tb[k+d]=ligTable(k+d).map(e=>e.id);
  const key=c.c+c.d, pos=tb[key].indexOf(c.id)+1; Object.assign(sum,{pos,club:c.id,lig:W.comps[key].name,goal:W.goal,ok:pos<=W.goal.pos});
  if (pos===1) trophy(W.comps[key].name,c.d===1?9:4,c.id);
  sum.prize=+((c.d===1?14:2.2)*(11-pos)/10).toFixed(1); c.m+=sum.prize;
  G.conf=clamp(G.conf+(sum.ok?18:-(pos-W.goal.pos)*7),0,100); G.rep=clamp(G.rep+(sum.ok?4:-2),1,100);
  sum.cups=G.cups.filter(x=>x.y===sum.year);
  for (const k of LIGS) sum.champs.push([W.comps[k+1].name,tb[k+1][0]],[W.comps['C'+k].name,W.comps['C'+k].win]);
  sum.champs.push([CONT,W.comps.E.win]); if(W.comps.W) sum.champs.push([WCN,W.comps.W.win]);
  const top=W.players.filter(p=>T(p.t).c===c.c&&T(p.t).d===c.d).sort((a,b)=>b.g-a.g)[0]; sum.top=[top.n,top.g,top.t];
  G.hist.unshift({y:sum.year,club:c.n,id:c.id,lig:sum.lig,pos,cups:sum.cups.map(x=>x.n)});
  // Küme düşme / yükselme ve kıta kupası katılımı
  const thirds=[]; W.qual=[]; W.lastPos={};
  for (const k of LIGS) {
    const a=tb[k+1], b=tb[k+2]; W.qual.push(a[0],a[1]); thirds.push(a[2]);
    a.slice(8).forEach(id=>{T(id).d=2;sum.down.push(id);}); b.slice(0,2).forEach(id=>{T(id).d=1;sum.up.push(id);});
    [...a,...b].forEach((id,i)=>W.lastPos[id]=i);
  }
  W.qual.push(...thirds.sort((x,y)=>power(y)-power(x)).slice(0,4));
  sum.sacked = G.conf<=12;
  ageWorld(sum);
  W.offers = mkOffers(sum.sacked?3:G.rep>25?2:1);
  if (sum.sacked) { G.club=null; G.rep=clamp(G.rep-4,1,100); }
  if (W.comps.W) G.nation = G.nation && !sum.sacked ? G.nation : null;
  W.sum=sum; W.phase='end'; return sum;
}
function ageWorld(sum) {
  sum.retired=[]; sum.youth=[]; const mine=W.mgr.club, keep=[];
  for (const p of W.players) {
    p.a++; const c=T(p.t);
    if (p.a>=37 || (p.a>=34 && Math.random()<.3)) {
      if (p.t===mine) sum.retired.push(p.n);
      if (p.t!==mine) keep.push(mkPlayer(Math.random()<.65?c.c:foreigner(c.c,60),p.p,avg(squad(c.id).map(q=>q.r))-R(0,7),RI(17,22),p.t));
      continue;
    }
    if (p.a>31) p.r=+Math.max(40,p.r-R(.2,2.4)).toFixed(1);
    else if (p.r<p.po) p.r=+Math.min(p.po,p.r+(p.po-p.r)*R(.1,p.t===mine?.25:.4)).toFixed(1);
    keep.push(p);
  }
  W.players=keep; reindex();
  if (mine) { const c=T(mine), n=1+Math.ceil(c.fac.ac/2);
    for(let i=0;i<n;i++) youth(c,pick(['DF','MF','FW','DF','MF','FW','GK']),sum);
    for (const pos of POS) while(squad(mine).filter(p=>p.p===pos).length<({GK:2,DF:4,MF:4,FW:3}[pos])) youth(c,pos,sum); }
  // Yapay kulüpler arası transferler: güçlü kulüp daha iyisini alır, karşılığında oyuncu verir.
  for (let i=0;i<90;i++) { const a=pick(W.clubs), b=pick(W.clubs); if(a.id===mine||b.id===mine||power(b.id)<=power(a.id)) continue;
    const pos=pick(POS), x=squad(a.id).filter(p=>p.p===pos).sort((p,q)=>q.r-p.r)[0], y=squad(b.id).filter(p=>p.p===pos).sort((p,q)=>q.r-p.r)[1]; if(x&&y&&x.r>y.r+1){ x.t=b.id; y.t=a.id; reindex(); } }
}
function youth(c,pos,sum) { const base=avg(squad(c.id).map(p=>p.r)), p=mkPlayer(c.c,pos,base-R(4,13)+c.fac.ac*.9,RI(16,18),c.id); p.po=+clamp(p.r+R(8,20)+c.fac.ac*1.6,p.r,95).toFixed(1); W.players.push(p); reindex(); sum.youth.push(p.i); }
function nextSeason(jobId) { W.season++; if(jobId) { W.mgr.club=jobId; W.mgr.conf=60; W.lineup.club=null; } W.sum=null; W.offers=null; W.inbox=[]; startSeason(); news(`${W.year+W.season-1} sezonu başladı. Hedef: ${W.goal.t}.`); }

// ---------- Paket (isim, renk, logo) ----------
const okLogo = s => typeof s==='string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length<120000;
const okCol = s => /^#[0-9a-f]{6}$/i.test(s||'');
function exportPack() { return { oyun:'saha-krali', v:1, kulupler:W.clubs.map(c=>({id:c.id,ad:c.n,kisa:c.s,renk1:c.c1,renk2:c.c2,...(c.logo?{logo:c.logo}:{}),oyuncular:squad(c.id).map(p=>({ad:p.n,mevki:p.p,guc:Math.round(p.r),yas:p.a}))})) }; }
function applyPack(pack) {
  if (!pack || !Array.isArray(pack.kulupler)) throw new Error('Paket okunamadı: "kulupler" listesi yok.');
  let n=0;
  for (const k of pack.kulupler) {
    const c=W.clubs.find(x=>x.id===k.id); if(!c) continue; n++;
    if (typeof k.ad==='string'&&k.ad.trim()) c.n=k.ad.trim().slice(0,30);
    if (typeof k.kisa==='string'&&k.kisa.trim()) c.s=k.kisa.trim().slice(0,4);
    if (okCol(k.renk1)) c.c1=k.renk1; if (okCol(k.renk2)) c.c2=k.renk2; if (okLogo(k.logo)) c.logo=k.logo;
    const left=squad(c.id).slice();
    for (const o of Array.isArray(k.oyuncular)?k.oyuncular:[]) {
      const ad=typeof o==='string'?o:o?.ad; if(typeof ad!=='string'||!ad.trim()) continue;
      let j=left.findIndex(p=>p.p===o.mevki); if(j<0) j=0; const p=left.splice(j,1)[0]; if(!p) break;
      p.n=ad.trim().slice(0,30); if(+o.guc) { p.r=clamp(+o.guc,35,95); p.po=Math.max(p.po,p.r); } if(+o.yas) p.a=clamp(Math.round(+o.yas),16,40);
    }
  }
  return n;
}
