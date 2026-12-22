// Kullanıcının maçı: zaman akışı, pozisyonlar, skor, penaltılar, maç içi taktik.
class Match {
  constructor(x, root, onDone) {
    Object.assign(this,{x,root,onDone,min:0,sp:1,paused:false,ev:[],my:0,op:0,scorers:[],assists:[],cards:[],inj:[],subs:0,mom:[],shots:[0,0],ch:[0,0]});
    const {m}=x; this.me=isMine(m.h)?m.h:m.a; this.opp=this.me===m.h?m.a:m.h; this.home=this.me===m.h; this.neutral=x.key==='W';
    this.L=lineupOf(this.me); this.OL=lineupOf(this.opp); this.keep=[...this.L.xi]; this.played=new Set(this.L.xi); this.off=new Set();
    const H=T(m.h),A=T(m.a);
    root.innerHTML=`<div class="mt"><header class="mhead"><div class="mt-t">${crest(H,34)}<b>${esc(H.s)}</b></div><div class="mscore"><b id="msc">0 - 0</b><span id="mmin">0'</span></div><div class="mt-t r"><b>${esc(A.s)}</b>${crest(A,34)}</div></header>
<div class="mbody"><div id="mlive"><p class="mlabel">${esc(x.label)}</p><div class="mvs"><figure>${crest(H,84)}<figcaption>${esc(H.n)}<small>Güç ${power(m.h)}</small></figcaption></figure><figure>${crest(A,84)}<figcaption>${esc(A.n)}<small>Güç ${power(m.a)}</small></figcaption></figure></div>
<div class="mom" id="mom" aria-hidden="true"></div><ul id="mfeed" class="feed" aria-live="polite"></ul></div><canvas id="cv" hidden></canvas><div id="mhint" hidden></div></div>
<footer class="mfoot"><button data-m="pause">${icon('squad',20)}Taktik</button><button data-m="speed">${icon('fast',20)}<span id="msp">1x</span></button><button data-m="skip">${icon('skip',20)}Geç</button></footer></div>`;
    root.querySelector('.mfoot').onclick=e=>{ const b=e.target.closest('[data-m]')?.dataset.m; if(b==='speed'){this.sp=this.sp===1?3:1;this.$('msp').textContent=this.sp+'x';} if(b==='skip') this.skip=true; if(b==='pause'&&!this.inScene) { this.paused=true; UI.tactics(this,()=>this.paused=false); } };
    this.pitch=new Pitch(this.$('cv')); this.run();
  }
  $(i){ return this.root.querySelector('#'+i); }
  wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
  say(t,k=''){ this.ev.push({m:this.min,t,k}); const li=document.createElement('li'); li.className=k; li.innerHTML=`<b>${this.min}'</b><span>${esc(t)}</span>`; this.$('mfeed').prepend(li); while(this.$('mfeed').children.length>14) this.$('mfeed').lastChild.remove(); }
  score(){ const [h,a]=this.home?[this.my,this.op]:[this.op,this.my]; this.$('msc').textContent=`${h} - ${a}`; this.$('mmin').textContent=this.min+"'"; }
  xi(){ return this.L.xi.map((id,i)=>({p:P(id),ln:slotLine(this.L.form,i)})).filter(o=>!this.off.has(o.p.i)); }
  rates() {
    const a=lines(this.me,this.L), b=lines(this.opp,this.OL), men=this.L.men, red=this.off.size;
    const z=[1.18,1,.86][W.set.zor], hv=this.neutral?0:this.home?.35:-.15;
    const mine=clamp(4.6+(a.att-b.def)*.13+(a.mf-b.mf)*.05+hv+men*.9+sk('huc')*.25-red*.8,1.8,9)*z;
    const his=clamp(3.6+(b.att-a.def)*.13+(b.mf-a.mf)*.05-hv+men*.8-sk('sav')*.22+red*.9,1.2,9)/z;
    return {mine,his,conv:clamp(.27+(b.fw-a.gk)*.007,.1,.5),conv2:clamp(.27+(a.fw-b.gk)*.007,.1,.5)};
  }
  async run() {
    Snd.whistle(); this.say('Hakem düdüğü çaldı, maç başladı.');
    for (this.min=1;this.min<=90;this.min++) {
      while(this.paused) await this.wait(80);
      if(this.dead) return;
      await this.tick(); this.score();
      if (this.min===45) { this.say('İlk yarı bitti.','info'); if(!this.skip) await this.wait(700/this.sp); }
      if (!this.skip) await this.wait(120/this.sp);
    }
    this.min=90; const ko=this.x.ko; let pens;
    if (ko&&this.my===this.op) { this.say('Berabere bitti: seri penaltılar!','info'); pens=await this.shootout(); }
    Snd.whistle(); this.finish(pens);
  }
  async tick() {
    const r=this.rates(), u=Math.random(), pm=r.mine/90, ph=r.his/90; this.mom.push((Math.random()-.5)*.6+(pm-ph)*8);
    if (u<pm) { this.mom[this.mom.length-1]=1; this.ch[0]++; await this.attack(r); }
    else if (u<pm+ph) { this.mom[this.mom.length-1]=-1; this.ch[1]++; await this.defend(r); }
    else if (u>.988) { const p=pick(this.xi()).p; if(p.p!=='GK'&&!this.cards.includes(p.i)) { this.cards.push(p.i); this.say(`${p.n} sarı kart gördü.`,'card'); } }
    else if (u>.9862) { const o=pick(this.xi().filter(o=>o.ln)); this.inj.push(o.p.i); this.say(`${o.p.n} sakatlandı ve oyundan çıkıyor.`,'bad'); const s=this.bench().sort((a,b)=>eff(b,o.ln)-eff(a,o.ln))[0]; if(s&&this.subs<5) this.sub(o.p.i,s.i); else this.off.add(o.p.i); }
    else if (Math.random()<.035) this.say(pick(['Orta sahada mücadele sertleşti.','Taraftarlar tribünde coştu.','Top taca çıktı, tempo düştü.','İki takım da boşluk arıyor.','Uzun bir pas trafiği var.']));
    this.$('mom').innerHTML=this.mom.map((v,i)=>`<i style="left:${i*1.11}%;height:${Math.min(50,Math.abs(v)*46+3)}%;${v>0?'bottom:50%':'top:50%'}" class="${v>0?'u':''}"></i>`).join('');
  }
  bench(){ return squad(this.me).filter(p=>fit(p)&&!this.L.xi.includes(p.i)&&!this.played.has(p.i)); }
  sub(out,inn){ const i=this.L.xi.indexOf(out); if(i<0||this.subs>=5||this.played.has(inn)) return false; this.L.xi[i]=inn; this.played.add(inn); this.subs++; this.say(`Değişiklik: ${P(inn).n} girdi, ${P(out).n} çıktı.`,'info'); return true; }
  goal(p,as){ this.my++; this.scorers.push(p.i); if(as&&as.i!==p.i) this.assists.push(as.i); this.say(`GOL! ${p.n}${as&&as.i!==p.i?` (asist ${as.n})`:''}`,'goal'); this.score(); }
  conc(p){ this.op++; this.say(`${T(this.opp).n} golü buldu: ${p.n}.`,'bad'); this.score(); }
  crew(n){ const o=this.xi().filter(o=>o.ln).map(o=>[o.p,[0,.25,1.3,2.6][o.ln]*R(.5,1)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,n); return o; }
  async attack(r) {
    this.shots[0]++;
    if (this.skip) { if(Math.random()<r.conv2) this.goal(pickScorer(this.L.xi,this.L.form),Math.random()<.7?pickScorer(this.L.xi,this.L.form):null); return; }
    const u=Math.random(), t=u<.42?'open':u<.62?'wing':u<.78?'counter':u<.86?'solo':u<.93?'fk':u<.98?'corner':'pen';
    this.say({open:'Yerleşik atak geliyor!',wing:'Kanattan geliyoruz!',counter:'Kontratak fırsatı!',solo:'Kaleciyle karşı karşıya!',fk:'Tehlikeli yerden serbest vuruş.',corner:'Korner kazandık.',pen:'Penaltı! Topun başına geçiyoruz.'}[t],'info');
    let res=await this.scene({type:t}); 
    for (let i=0;i<2&&(res.res==='pen'||res.res==='foul');i++) res=await this.scene({type:res.res==='pen'?'pen':'fk',spot:res.res==='foul'?res.spot:null});
    if (res.res==='goal') this.goal(res.scorer,res.assist); else this.say({saved:'Kaleci gole izin vermedi.',miss:'Top az farkla dışarıda.',lost:'Atak savunmada kaldı.',out:'Top oyun alanını terk etti.'}[res.res]||'Atak sonuçsuz kaldı.');
  }
  async defend(r) {
    const s=pickScorer(this.OL.xi,this.OL.form); this.shots[1]++;
    if (this.skip||Math.random()<.55) { this.say(`${T(this.opp).n} atakta: ${s.n} vurdu...`); if(!this.skip) await this.wait(500/this.sp); if(Math.random()<r.conv*.8) this.conc(s); else this.say(pick(['Savunma son anda araya girdi.','Kalecimiz topu kontrol etti.','Şut üstten auta çıktı.'])); return; }
    this.say(`${s.n} kaleye geliyor! Kaleci sensin.`,'bad'); const res=await this.scene({type:Math.random()<.12?'pen':'open',save:true,lead:s});
    if (res.res==='goal') this.conc(s); else this.say('Harika kurtarış!','goal');
  }
  scene(o) {
    this.inScene=true; const cv=this.$('cv'), me=T(this.me), op=T(this.opp), H=this.home?me:op; cv.hidden=false; this.$('mlive').hidden=true; this.root.querySelector('.mfoot').hidden=true; this.pitch.size();
    const mine=this.xi(), opx=this.OL.xi.map((id,i)=>({p:P(id),ln:slotLine(this.OL.form,i)})), hint=this.$('mhint');
    const out=l=>l.filter(q=>q.ln).map(q=>q.p), gk=l=>l.find(q=>q.ln===0)?.p||l[0].p; let att,def,g;
    if (o.save) { att=[o.lead,...out(opx).filter(p=>p.i!==o.lead.i).slice(-4).reverse()]; def=out(mine).slice(0,6); g=gk(mine); }
    else { att=this.crew(5); if(o.type==='pen'||o.type==='fk'||o.type==='solo') att.sort((a,b)=>attr(b).sut-attr(a).sut); else if(o.type==='corner') att.sort((a,b)=>attr(b).pas-attr(a).pas); if(o.kicker) att=[o.kicker,...att.filter(p=>p!==o.kicker)]; def=out(opx).slice(0,6); g=gk(opx); }
    if (o.type==='solo') att.length=2; if(o.type==='counter') att.length=3; if(o.type==='wing') att.length=4; if(o.type==='pen') att.length=1;
    const tip=o.save?'Kaleci sensin: topun gideceği yere dokun.':o.type==='pen'?'Toptan kalenin içine doğru kaydır.':o.type==='fk'?'Barajın üstünden ya da yanından kavisli çiz.':o.type==='corner'?'Ceza sahasındaki arkadaşına doğru çiz.':'Kaydır: pas ya da şut. Dokun: çalım.';
    hint.textContent=tip; hint.hidden=false; clearTimeout(this.ht); this.ht=setTimeout(()=>hint.hidden=true,W.set.hint<6?3600:1700); W.set.hint++;
    this.pitch.crowd=null;
    return new Promise(res=>this.pitch.start({...o,...kits(o.save?op:me,o.save?me:op,H),att,def,gk:g,attr,zor:W.set.zor,onEnd:r=>{ this.pitch.stop(); cv.hidden=true; hint.hidden=true; this.$('mlive').hidden=false; this.root.querySelector('.mfoot').hidden=false; this.inScene=false; res(r); }}));
  }
  async shootout() {
    let a=0,b=0; const ks=this.xi().filter(o=>o.ln).map(o=>o.p).sort((x,y)=>attr(y).sut-attr(x).sut), ok=this.OL.xi.slice(1).map(P).reverse(), r=this.rates();
    const show=()=>this.$('mmin').textContent=`Pen ${this.home?a:b}-${this.home?b:a}`; show();
    for (let i=0;;i++) {
      if (this.skip) a+=Math.random()<.74; else { const x=await this.scene({type:'pen',kicker:ks[i%ks.length]}); if(x.res==='goal') a++; this.say(`${ks[i%ks.length].n}: ${x.res==='goal'?'gol':'kaçtı'}. (${a}-${b})`,x.res==='goal'?'goal':'bad'); } show();
      if (i<5&&(a>b+5-i||b>a+4-i)) break;
      if (this.skip) b+=Math.random()<.74; else { const s=ok[i%ok.length],x=await this.scene({type:'pen',save:true,lead:s}); if(x.res==='goal') b++; this.say(`${s.n}: ${x.res==='goal'?'gol':'kurtardık'}. (${a}-${b})`,x.res==='goal'?'bad':'goal'); } show();
      if (i<4?(a>b+4-i||b>a+4-i):a!==b) break;
    }
    return this.home?[a,b]:[b,a];
  }
  finish(pens) {
    const r={hg:this.home?this.my:this.op,ag:this.home?this.op:this.my,scorers:this.scorers,assists:this.assists,cards:this.cards,inj:this.inj,played:[...this.played]}; if(pens) [r.ph,r.pa]=pens;
    // Maç içi değişiklikler sonraki maçın ilk 11'ini bozmaz.
    this.L.xi=this.keep; this.pitch.ro.disconnect();
    const o=finishUserMatch(this.x,r); this.onDone(r,o,this);
  }
}
