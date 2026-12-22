// node futbol/test/world.test.js — kariyer mantığını 12 sezon boyunca oynatır.
const fs=require('fs'),path=require('path'),assert=require('assert');
const src=['data','art','world'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')).join('\n');
new Function('assert','console',src+`
newWorld({name:'Test',nat:'TR',face:'x',zor:1});
assert.equal(W.clubs.length,120); assert.equal(new Set(W.clubs.map(c=>c.n)).size,120);
for (const k in CLUBS) assert.equal(CLUBS[k].split('\\n').length,20,k);
for (const c of W.clubs) assert(EMB[c.e]&&c.c1&&c.c2&&crest(c).includes('<svg'),c.n);
takeJob(mkOffers()[0]);
for (let s=0;s<12;s++) {
  let x,n=0,t=Date.now();
  while(x=nextMatch()){ const m={...x.m}; simMatch(m,x.ko); const me=isMine(m.h)?m.h:m.a, L=lineupOf(me);
    assert.equal(new Set(L.xi).size,11); L.xi.forEach(i=>assert(squad(me).some(p=>p.i===i)));
    if(n===3) { const c=W.players.filter(p=>p.t!==W.mgr.club&&willing(p)&&askPrice(p)<myClub().m)[0]; if(c) assert.equal(buy(c.i),''); }
    if(n===5) { const p=squad(W.mgr.club).find(canSell); if(p) assert.equal(sell(p.i),''); }
    const nat=W.inbox.find(i=>i.act?.t==='nation'); if(nat&&!W.mgr.nation) W.mgr.nation=nat.act.k;
    finishUserMatch(x,{hg:m.hg,ag:m.ag,ph:m.ph,pa:m.pa,scorers:[L.xi[10]],assists:[],played:L.xi,cards:[L.xi[2]],inj:n%7?[]:[L.xi[4]]}); n++; }
  assert(n>=18);
  for (const k of LIGS) for (const d of [1,2]) { const t=ligTable(k+d); assert.equal(t.length,10); t.forEach(e=>assert.equal(e.o,18)); assert(W.comps['C'+k].win); }
  assert(W.comps.E.win); if(isWC()) assert(W.comps.W.win);
  const e=endSeason(), c=T(e.club);
  console.log('S'+(s+1),c.n,'lig',c.d,'sıra',e.pos,'maç',n,'güç',power(c.id),'para',money(c.m),'itibar',W.mgr.rep|0,'güven',W.mgr.conf|0,'oyuncu',W.players.length,e.sacked?'KOVULDU':'',(Date.now()-t)+'ms');
  for (const k of LIGS) { assert.equal(divTeams(k,1).length,10); assert.equal(divTeams(k,2).length,10); }
  for (const c of W.clubs) assert(squad(c.id).length>=14&&squad(c.id).some(p=>p.p==='GK'),c.n);
  nextSeason(e.sacked?W.offers[0]:s%4===3?W.offers[0]:null);
  const copy=JSON.stringify(W); W=JSON.parse(copy); reindex(); if(s===11) console.log('kayıt',(copy.length/1024|0)+'KB');
}
const pk=exportPack(); pk.kulupler[0].ad='<b>X'; pk.kulupler[0].logo='javascript:1'; assert.equal(applyPack(pk),120); assert(!T('TR0').logo); assert(crest(T('TR0')).indexOf('<b>')<0);
assert.throws(()=>applyPack({}));
console.log('TAMAM');`)(assert,console);
