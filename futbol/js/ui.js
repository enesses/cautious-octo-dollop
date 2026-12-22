// Ekranlar ve gezinme. Kayıt yalnızca bu tarayıcıda (localStorage) tutulur.
const KEY='saha-krali-1', PKEY='saha-krali-paket';
const LS={ get(k){try{return localStorage.getItem(k);}catch{return null;}}, set(k,v){try{localStorage.setItem(k,v);return true;}catch{return false;}} };
const $=s=>document.querySelector(s), app=$('#app');
const rc=r=>`<b class="rt ${r>=80?'a':r>=70?'b':''}">${Math.round(r)}</b>`;
const last=p=>p.n.split(' ').slice(1).join(' ')||p.n;
const seg=(act,o,cur)=>`<div class="seg">${o.map(([k,t])=>`<button data-a="${act}" data-v="${k}" class="${k==cur?'on':''}" aria-pressed="${k==cur}">${t}</button>`).join('')}</div>`;
const bar=(v,m=100)=>`<div class="bar"><i class="${v/m<.35?'low':v/m<.6?'mid':''}" style="width:${clamp(v/m*100,0,100)}%"></i></div>`;

const UI={
  tab:'home', st:{sq:'club',lg:null,lv:'t',mp:'',mm:'afford',q:'',sel:null,ob:0}, pitch:null,
  save(){ if(W&&!LS.set(KEY,JSON.stringify(W))&&!this.warned){this.warned=true;this.toast('Kayıt yapılamadı: tarayıcı depolamaya izin vermiyor.');} },
  toast(t){ const e=$('#toast'); e.textContent=t; e.hidden=false; clearTimeout(this.tt); this.tt=setTimeout(()=>e.hidden=true,2600); },
  sheet(h,done){ $('#sheet').innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`; $('#sheet').hidden=false; this.sd=done; },
  close(){ const s=$('#sheet'); if(s.hidden) return; s.hidden=true; const d=this.sd; this.sd=null; d?.(); },
  hd:(h,s='',pre='')=>`<div class="hd">${pre}<div><h2>${h}</h2><small>${s}</small></div><button class="x" data-a="close" aria-label="Kapat">${icon('x')}</button></div>`,

  // ---------- Açılış ----------
  title(){
    this.pitch?.stop(); const has=!!LS.get(KEY);
    app.innerHTML=`<div class="title"><canvas id="demo" aria-hidden="true"></canvas><div class="tt"><h1>Saha Kralı</h1><p>Pası çiz, golü at, kulübünü zirveye taşı.</p></div><div class="tb">${has?'<button class="btn p w" data-a="cont">Kariyere devam et</button><button class="btn w" data-a="new">Yeni kariyer</button>':'<button class="btn p w" data-a="new">Kariyere başla</button>'}<small>Kulüpler, armalar ve futbolcular kurgusaldır.</small></div></div>`;
    // Açılıştaki saha: yapay zekâ kendi kendine oynar.
    const mkP=(i,p)=>({i,n:'',c:pick(Object.keys(NATS)),p,r:80,a:25}), th=['TR','EN','IT','FR'].map(k=>{const l=pick(CLUBS[k].split('\n')).split('|');return{id:l[1],c1:COL[l[2][0]],c2:COL[l[2][1]]};});
    const pt=this.pitch=new Pitch($('#demo')), go=()=>{ if(!$('#demo')) return pt.stop(); const [a,b]=shuffle(th); pt.crowd=null; pt.start({type:pick(['open','wing','counter']),auto:true,zor:0,...kits(a,b,a),att:['MF','FW','FW','MF','MF'].map((p,i)=>mkP(RI(1,9999),p)),def:Array.from({length:5},(_,i)=>mkP(RI(1,9999),'DF')),gk:mkP(7,'GK'),attr,onEnd:go}); }; go();
  },
  setup(){
    this.pitch?.stop(); this.f??={name:'',nat:'TR',face:'coach0',zor:1}; const f=this.f;
    app.innerHTML=`<form class="setup" id="fs"><h1>Teknik direktörünü yarat</h1><label for="fn">Adın<input id="fn" maxlength="24" autocomplete="off" placeholder="Örneğin Kerem Ulusoy" value="${esc(f.name)}"></label>
<label for="fc">Ülken<select id="fc">${Object.entries(NATS).map(([k,n])=>`<option value="${k}" ${k===f.nat?'selected':''}>${n.n}</option>`).join('')}</select></label>
<div><label>Görünüm</label><div class="faces">${Array.from({length:8},(_,i)=>`<button type="button" data-a="face" data-v="coach${i}" class="${f.face==='coach'+i?'on':''}" aria-label="Görünüm ${i+1}">${face('coach'+i,f.nat,'#ff5c43',80,true)}</button>`).join('')}</div></div>
<div><label>Zorluk</label>${seg('zor',[[0,'Kolay'],[1,'Normal'],[2,'Zor']],f.zor)}</div>
${LS.get(PKEY)?'<p><small>Kayıtlı takım paketin bu kariyere uygulanacak.</small></p>':''}<button class="btn p w">Teklifleri gör</button><button type="button" class="btn w" data-a="title">Geri</button></form>`;
    $('#fs').onsubmit=e=>{ e.preventDefault(); this.rd(); let pack=null; try{pack=JSON.parse(LS.get(PKEY)||'null');}catch{} const o={...f,name:f.name.trim()||'Kerem Ulusoy',pack}; try{newWorld(o);}catch{newWorld({...o,pack:null});} W.offers=mkOffers(3); this.save(); this.pick(); };
    $('#fc').onchange=()=>{ this.rd(); this.setup(); };
  },
  rd(){ if($('#fn')){this.f.name=$('#fn').value;this.f.nat=$('#fc').value;} },
  offerBtn(id,a='job'){ const c=T(id); return `<button class="offer" data-a="${a}" data-v="${id}">${crest(c,54)}<span class="g"><b>${esc(c.n)}</b><small class="row" style="gap:6px">${flag(c.c,18)}${esc(NATS[c.c]['l'+c.d])}</small><small>Güç ${power(id)} · Bütçe ${money(c.m)}</small></span></button>`; },
  pick(){
    const all=this.all; this.allC??=W.mgr.c in CLUBS?W.mgr.c:'TR';
    app.innerHTML=`<div class="setup"><h1>${all?'Takımını seç':'Üç kulüp seni istiyor'}</h1><p>${all?'İstediğin kulüple başlayabilirsin. Güçlü kulüplerde yönetim daha çok şey bekler.':'Küçük bir kulüpten başla, itibarını büyüt, devlere yüksel.'}</p>
${all?`<label for="ac">Ülke<select id="ac">${LIGS.map(k=>`<option value="${k}" ${k===this.allC?'selected':''}>${NATS[k].n}</option>`).join('')}</select></label><div>${W.clubs.filter(c=>c.c===this.allC).map(c=>this.offerBtn(c.id)).join('')}</div>`:`<div>${W.offers.map(id=>this.offerBtn(id)).join('')}</div>`}
<button class="btn w" data-a="all">${all?'Tekliflere dön':'Tüm takımlardan seç'}</button></div>`;
    if(all) $('#ac').onchange=e=>{this.allC=e.target.value;this.pick();};
  },

  // ---------- Ana kabuk ----------
  render(keep){
    if (W.phase==='end') return this.end(); if (W.phase==='pick') return this.pick();
    const y=keep?$('.scr')?.scrollTop:0, c=myClub();
    if (this.tab==='home') this.nx=nextMatch(); if(this.tab==='home'&&!this.nx) { endSeason(); this.save(); return this.end(); }
    const tabs=[['home','Kulüp','home'],['squad','Kadro','squad'],['trans','Transfer','swap'],['lig','Ligler','cup'],['mgr','Kariyer','coach']];
    app.innerHTML=`<div class="shell"><header class="top">${crest(c,36)}<div><h2>${esc(c.n)}</h2><small>${W.year+W.season-1} · ${esc(NATS[c.c]['l'+c.d])}</small></div><div class="m">${money(c.m)}<small>bütçe</small></div></header><main class="scr">${this[this.tab]()}</main><nav class="tabs">${tabs.map(([k,t,i])=>`<button data-a="tab" data-v="${k}" class="${k===this.tab?'on':''}" ${k===this.tab?'aria-current="page"':''}>${icon(i)}${t}</button>`).join('')}</nav></div>`;
    if(y) $('.scr').scrollTop=y; this.save();
  },
  home(){
    const {m,label}=this.nx, h=T(m.h),a=T(m.a),c=myClub(),t=ligTable(c.c+c.d),me=t.find(e=>e.id===c.id),pos=t.indexOf(me)+1,G=W.mgr;
    return `<section class="next" style="--k1:${h.c1};--k2:${cdist(h.c1,a.c1)>70?a.c1:a.c2}"><p class="lb">${esc(label)}</p><div class="mvs"><figure>${crest(h,82)}<figcaption>${esc(h.n)}<small>Güç ${power(m.h)}</small></figcaption></figure><figure>${crest(a,82)}<figcaption>${esc(a.n)}<small>Güç ${power(m.a)}</small></figcaption></figure></div><button class="btn p w" data-a="play">Maça çık</button></section>
<section class="kv" style="margin-top:0"><div><b>${pos}.</b><small>ligde sıra</small></div><div><b>${me.p}</b><small>puan</small></div><div><b>${me.f.slice(-5).join(' ')||'-'}</b><small>son maçlar</small></div></section>
<section><div class="row"><h3 class="g">Yönetim güveni</h3><b>%${Math.round(G.conf)}</b></div><div style="margin:8px 0">${bar(G.conf)}</div><small>Sezon hedefi: ${W.goal.t}</small></section>
<section><h3>Gelen kutusu</h3>${W.inbox.length?`<ul class="inb">${W.inbox.slice(0,8).map(x=>`<li>${esc(x.txt)}${x.act&&!x.done?`<div class="row"><button class="btn s" data-a="ok" data-v="${x.id}">Kabul et</button><button class="btn s" data-a="no" data-v="${x.id}">Reddet</button></div>`:''}</li>`).join('')}</ul>`:'<p class="empty">Henüz mesaj yok. İlk maçtan sonra haberler burada görünür.</p>'}</section>
<section><h3>Tesisler</h3><ul class="skl">${Object.entries(FAC).map(([k,[n,d]])=>{const l=c.fac[k];return `<li><div class="g" style="flex:1"><b>${n}</b><br><small>${d}</small><div class="pip">${[0,1,2,3,4].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>${l<5?`<button class="btn s" data-a="fac" data-v="${k}">${money(facCost(l))}</button>`:'<small>Tamam</small>'}</li>`;}).join('')}</ul></section>`;
  },
  pit(L,id,sel){
    const c=T(id),[d,m,f]=FORMS[L.form],K=kits(c,{id:'z',c1:'#ffffff',c2:'#000000'},c).kitA;
    return `<div class="pit">${L.xi.map((pid,i)=>{ const p=P(pid),ln=slotLine(L.form,i),n=[1,d,m,f][ln],k=[0,i-1,i-1-d,i-1-d-m][ln],x=ln?(k+.5)/n*88+6:50,y=[89,69,43,16][ln]-(ln&&n>2?Math.abs(k-(n-1)/2)/(n/2)*-5:0); if(!p) return ''; const bad=!fit(p)||(POS[ln]!==p.p);
      return `<button data-a="slot" data-v="${p.i}" class="${sel===p.i?'sel':''}" style="left:${x}%;top:${y}%" aria-label="${esc(p.n)}"><i class="kitn" style="font-style:normal;background:${ln?K.c1:'#c8f23a'};color:${lum(ln?K.c1:'#c8f23a')>.55?'#111':'#fff'}">${Math.round(p.r)}</i><span class="${bad?'warn':''}">${esc(last(p))}</span><small style="color:${p.f<65?'#ffd0c6':'#fff'}">%${Math.round(p.f)}</small></button>`; }).join('')}</div>`;
  },
  prow(p,a='pl',ex=''){ return `<button data-a="${a}" data-v="${p.i}">${face(p.fs||p.i,p.c,T(p.t).c1,42)}<span class="g"><b>${esc(p.n)}</b><small><i class="ps" style="font-style:normal">${POSTR[p.p]}</i>${flag(p.c,17)}${p.a} yaş${ex}${p.inj?'<span class="neg">Sakat</span>':p.ban?'<span class="neg">Cezalı</span>':''}</small></span>${rc(p.r)}</button>`; },
  squad(){
    const nt=W.mgr.nation&&W.nts['N:'+W.mgr.nation], id=this.st.sq==='nt'&&nt?'N:'+W.mgr.nation:W.mgr.club, L=lineupOf(id), sel=this.st.sel, rest=squad(id).filter(p=>!L.xi.includes(p.i)).sort((a,b)=>POS.indexOf(a.p)-POS.indexOf(b.p)||b.r-a.r), l=lines(id);
    return `${nt?seg('sq',[['club','Kulüp'],['nt',NATS[W.mgr.nation].n]],this.st.sq):''}<div>${seg('form',Object.keys(FORMS).map(k=>[k,k]),L.form)}</div>${this.pit(L,id,sel)}
<div class="kv" style="margin-top:0"><div><b>${Math.round(l.att)}</b><small>hücum</small></div><div><b>${Math.round(l.mf)}</b><small>orta saha</small></div><div><b>${Math.round(l.def)}</b><small>savunma</small></div></div>
<div class="row">${`<div class="g">${seg('men',[[-1,'Savunma'],[0,'Dengeli'],[1,'Hücum']],L.men)}</div>`}<button class="btn s" data-a="auto">En iyi 11</button></div>
${sel?`<div class="row"><button class="btn s g" data-a="pl" data-v="${sel}">${esc(last(P(sel)))} kartını aç</button><button class="btn s" data-a="slot" data-v="${sel}">Vazgeç</button></div>`:''}
<section><h3>${sel?'Yerine kim girsin?':'Yedekler'}</h3><div class="list">${rest.map(p=>this.prow(p,sel?'swap':'pl',`<span>%${Math.round(p.f)} form</span>`)).join('')}</div></section>`;
  },
  trans(){
    const s=this.st,c=myClub(); let l=W.players.filter(p=>p.t!==c.id&&(!s.mp||p.p===s.mp)); const q=s.q.toLocaleLowerCase('tr');
    if(q) l=l.filter(p=>p.n.toLocaleLowerCase('tr').includes(q)||T(p.t).n.toLocaleLowerCase('tr').includes(q)); else if(s.mm==='afford') l=l.filter(p=>value(p)<c.m&&willing(p)&&askPrice(p)<=c.m); else if(s.mm==='young') l=l.filter(p=>p.a<22&&willing(p)).sort((a,b)=>b.po-a.po);
    if(s.mm!=='young'||q) l.sort((a,b)=>b.r-a.r); l=l.slice(0,40);
    return `<label for="tq">Oyuncu ya da kulüp ara<input id="tq" type="search" value="${esc(s.q)}" autocomplete="off"></label>${seg('mp',[['','Hepsi'],...POS.map(p=>[p,POSNAME[p]])],s.mp)}${seg('mm',[['afford','Alabileceklerim'],['young','Genç yetenekler'],['all','En iyiler']],s.mm)}
<div class="list" id="tl">${this.tlist(l)}</div>`;
  },
  tlist(l){ return l.length?l.map(p=>this.prow(p,'pl',`<span>${money(askPrice(p))}</span>`)).join(''):'<p class="empty">Bu filtreye uyan oyuncu yok. Başka bir mevki dene ya da bütçeyi artırmak için oyuncu sat.</p>'; },
  lig(){
    const s=this.st,c=myClub(); s.lg??=c.c+c.d; if(!W.comps[s.lg]) s.lg=c.c+c.d; const comp=W.comps[s.lg];
    const opts=Object.entries(W.comps).map(([k,x])=>`<option value="${k}" ${k===s.lg?'selected':''}>${esc(x.name)}${x.c?` (${NATS[x.c].n})`:''}</option>`).join('');
    const tb=(t,up,dn)=>`<table><thead><tr><th>#</th><th class="tn">Takım</th><th>O</th><th>G</th><th>B</th><th>M</th><th>Av</th><th>P</th></tr></thead><tbody>${t.map((e,i)=>`<tr class="${isMine(e.id)?'me':''} ${i<up?'up':i>=dn?'dn':''}"><td>${i+1}</td><td class="tn"><button data-a="club" data-v="${e.id}">${crest(T(e.id),22)}${esc(T(e.id).n)}</button></td><td>${e.o}</td><td>${e.g}</td><td>${e.b}</td><td>${e.m}</td><td>${e.a-e.y}</td><td>${e.p}</td></tr>`).join('')}</tbody></table>`;
    const fx=ms=>`<ul class="fx">${ms.map(m=>`<li class="${isMine(m.h)||isMine(m.a)?'me':''}"><span>${esc(T(m.h).n)}${crest(T(m.h),22)}</span><b>${m.hg===null?'-':`${m.hg} - ${m.ag}`}${m.ph!==undefined?`<small>pen ${m.ph}-${m.pa}</small>`:''}</b><span>${crest(T(m.a),22)}${esc(T(m.a).n)}</span></li>`).join('')}</ul>`;
    let body='';
    if (comp.type==='L') { const r=clamp(W.cal.slice(0,W.day).filter(d=>d.t==='L').length,0,17); s.rd??=r; const rd=clamp(s.rd,0,17);
      const sc=W.players.filter(p=>p.g&&T(p.t).c===comp.c&&T(p.t).d===comp.d).sort((a,b)=>b.g-a.g||b.as-a.as).slice(0,15);
      body=seg('lv',[['t','Puan durumu'],['f','Fikstür'],['g','Gol krallığı']],s.lv)+(s.lv==='t'?tb(ligTable(s.lg),2,comp.d===1?8:99)+`<p><small>${comp.d===1?'Yeşil: Kıta Şampiyonlar Kupası. Kırmızı: küme düşme.':'Yeşil: üst lige yükselme.'}</small></p>`:s.lv==='f'?`<div class="row"><button class="btn s" data-a="rd" data-v="${rd-1}" ${rd?'':'disabled'}>Önceki</button><h3 class="g" style="text-align:center">${rd+1}. hafta</h3><button class="btn s" data-a="rd" data-v="${rd+1}" ${rd<17?'':'disabled'}>Sonraki</button></div>${fx(comp.fx[rd])}`:sc.length?`<div class="list">${sc.map(p=>`<button data-a="pl" data-v="${p.i}">${crest(T(p.t),28)}<span class="g"><b>${esc(p.n)}</b><small>${esc(T(p.t).n)} · ${p.as} asist</small></span><b class="rt">${p.g}</b></button>`).join('')}</div>`:'<p class="empty">Henüz gol atılmadı.</p>');
    } else { const rs=comp.rounds.map((r,i)=>`<section><h3>${comp.type==='W'?KO[i+1]:KO[i]}</h3>${fx(r)}</section>`).reverse().join('');
      body=(comp.win?`<div class="row">${crest(T(comp.win),44)}<h2>Şampiyon: ${esc(T(comp.win).n)}</h2></div>`:'')+rs+(comp.type==='W'?comp.groups.map((g,i)=>`<section><h3>${'ABCD'[i]} Grubu</h3>${tb(grpTable(i),2,99)}</section>`).join(''):''); }
    return `<label for="lg">Turnuva<select id="lg">${opts}</select></label>${body}`;
  },
  mgr(){
    const G=W.mgr,S={huc:['Hücum','Daha çok gol pozisyonu'],sav:['Savunma','Rakibe daha az pozisyon'],mot:['Motivasyon','Oyuncular daha çabuk dinlenir'],paz:['Pazarlık','Ucuza al, pahalıya sat'],gel:['Gelişim','Oyuncular daha hızlı gelişir']};
    return `<div class="row" style="gap:16px">${face(G.face,G.c,'#ff5c43',92,true)}<div class="g"><h2>${esc(G.n)}</h2><p class="row" style="gap:7px">${flag(G.c,18)}Seviye ${G.lvl}</p>${G.nation?`<p>${NATS[G.nation].n} milli takım hocası</p>`:''}<div style="margin-top:8px">${bar(G.xp,G.lvl*120)}</div><small>Sonraki seviyeye ${G.lvl*120-G.xp} puan</small></div></div>
<section class="kv"><div><b>${Math.round(G.rep)}</b><small>itibar</small></div><div><b>${G.st.o}</b><small>maç</small></div><div><b>%${G.st.o?Math.round(G.st.g/G.st.o*100):0}</b><small>galibiyet</small></div></section>
<section><h3>Yetenekler${G.pts?` · ${G.pts} puanın var`:''}</h3><ul class="skl">${Object.entries(S).map(([k,[n,d]])=>`<li><div style="flex:1"><b>${n}</b><br><small>${d}</small><div class="pip">${[0,1,2,3,4].map(i=>`<i class="${i<G.skills[k]?'on':''}"></i>`).join('')}</div></div>${G.pts&&G.skills[k]<5?`<button class="btn s" data-a="skill" data-v="${k}">Geliştir</button>`:''}</li>`).join('')}</ul></section>
<section><h3>Kupa dolabı</h3>${G.cups.length?`<ul class="cups" style="margin-top:12px">${[...G.cups].reverse().map(c=>`<li>${icon('cup',50)}${esc(c.n)}<br><small>${c.y} · ${esc(c.t)}</small></li>`).join('')}</ul>`:'<p class="empty">Dolap boş. Kupa maçları 3. haftadan sonra başlıyor.</p>'}</section>
<section><h3>Geçmiş sezonlar</h3>${G.hist.length?`<ul class="list">${G.hist.map(h=>`<li><b class="rt">${h.pos}.</b><span class="g"><b>${h.y} · ${esc(h.club)}</b><small>${esc(h.lig)}${h.cups.length?' · '+h.cups.map(esc).join(', '):''}</small></span></li>`).join('')}</ul>`:'<p class="empty">İlk sezonun sürüyor.</p>'}</section>
<section><h3>Ayarlar</h3><div style="display:grid;gap:10px;margin-top:10px">${seg('dz',[[0,'Kolay'],[1,'Normal'],[2,'Zor']],W.set.zor)}<div class="two"><button class="btn" data-a="snd">${icon('snd',20)}Ses: ${W.set.ses?'açık':'kapalı'}</button><button class="btn" data-a="edit">Takım editörü</button></div><div class="two"><button class="btn" data-a="title">Ana menü</button><button class="btn" data-a="resign">Yeni kariyer</button></div></div></section>`;
  },

  // ---------- Paneller ----------
  player(id){
    const p=P(id); if(!p) return; const c=myClub(),a=attr(p),mine=p.t===c.id,N={sut:'Şut',pas:'Pas',dri:'Çalım',sav:'Savunma',hiz:'Hız'}; if(p.p==='GK') Object.assign(N,{kal:'Kalecilik'});
    this.sheet(this.hd(esc(p.n),`${esc(T(p.t).n)} · ${POSNAME[p.p]} · ${p.a} yaş`,face(p.fs||p.i,p.c,T(p.t).c1,64))+`<div class="row">${rc(p.r)}<div class="g"><small>Potansiyel: ${p.po-p.r>12?'çok yüksek':p.po-p.r>6?'yüksek':p.po-p.r>2?'orta':'zirvesinde'} · Değer ${money(value(p))}</small><br><small>Bu sezon ${p.ap} maç, ${p.g} gol, ${p.as} asist</small></div>${flag(p.c,34)}</div>
<div class="atts">${Object.entries(N).map(([k,n])=>`<span>${n}</span>${bar(a[k])}<b>${a[k]}</b>`).join('')}</div>${p.inj?`<p class="neg">Sakat: yaklaşık ${p.inj} maç yok.</p>`:''}
${mine?`<button class="btn w" data-a="sell" data-v="${p.i}">Sat: ${money(sellPrice(p))}</button>`:`<button class="btn p w" data-a="buy" data-v="${p.i}" ${willing(p)&&askPrice(p)<=c.m?'':'disabled'}>Transfer et: ${money(askPrice(p))}</button>${!willing(p)?'<p><small>Bu oyuncu şu an kulübünün seviyesine gelmek istemiyor.</small></p>':askPrice(p)>c.m?`<p><small>Bütçen ${money(c.m)}, bu transfere yetmiyor.</small></p>`:''}`}`);
  },
  club(id){ const c=T(id); this.sheet(this.hd(esc(c.n),`Güç ${power(id)}`,crest(c,54))+`<div class="list">${squad(id).slice().sort((a,b)=>POS.indexOf(a.p)-POS.indexOf(b.p)||b.r-a.r).map(p=>this.prow(p)).join('')}</div>`); },
  tactics(mt,done){
    let out=null; const draw=()=>{ this.sheet(this.hd('Taktik',`${5-mt.subs} değişiklik hakkın var`)+seg('tmen',[[-1,'Savunma'],[0,'Dengeli'],[1,'Hücum']],mt.L.men)+this.pit(mt.L,mt.me,out)+`<h3>${out?'Yerine kim girsin?':'Çıkaracağın oyuncuya dokun'}</h3>${out?`<div class="list">${mt.bench().map(p=>this.prow(p,'tsub',`<span>%${Math.round(p.f)} form</span>`)).join('')||'<p class="empty">Uygun yedek kalmadı.</p>'}</div>`:'<button class="btn p w" data-a="close">Maça dön</button>'}`,done); };
    this.tx=(a,v)=>{ if(a==='tmen'){mt.L.men=+v;} else if(a==='slot'){ out=out===+v||mt.subs>=5?null:+v; if(mt.subs>=5) this.toast('Değişiklik hakkın bitti.'); } else if(a==='tsub'){ mt.sub(out,+v); out=null; } draw(); }; draw();
  },
  // ---------- Maç ----------
  play(){ const x=this.nx; $('#toast').hidden=true; this.tx=null; Snd.on=W.set.ses; Snd.init(); this.mt=new Match(x,app,(r,o,mt)=>{ this.mt=null; this.st.rd=null; this.save(); this.result(x,r,o,mt); }); },
  result(x,r,o,mt){
    const h=T(x.m.h),a=T(x.m.a),cup=W.newCup; W.newCup=null; const g=mt.ev.filter(e=>e.k==='goal'&&e.t.startsWith('GOL')||e.t.includes('golü buldu'));
    app.innerHTML=`<div class="res ${o.res>0?'win':o.res<0?'los':''}"><h1>${cup?'Şampiyon!':o.res>0?'Galibiyet':o.res<0?'Mağlubiyet':'Beraberlik'}</h1>${cup?`<div style="text-align:center;color:var(--gold)">${icon('cup',110)}<h2>${esc(cup.n)}</h2></div>`:''}<div class="mvs"><figure>${crest(h,72)}<figcaption>${esc(h.n)}</figcaption></figure><figure>${crest(a,72)}<figcaption>${esc(a.n)}</figcaption></figure></div><p class="big">${r.hg} - ${r.ag}</p>${r.ph!==undefined?`<p style="text-align:center">Penaltılar ${r.ph}-${r.pa}</p>`:''}
<ul class="feed">${g.map(e=>`<li><b>${e.m}'</b><span>${esc(e.t)}</span></li>`).join('')||'<li>Maçta gol sesi çıkmadı.</li>'}</ul><section class="kv"><div><b>${mt.ch.join(' - ')}</b><small>pozisyon (sen, rakip)</small></div><div><b>+${o.xp}</b><small>deneyim</small></div><div><b>${o.inc?money(o.inc):'-'}</b><small>gelir gider farkı</small></div></section><button class="btn p w" data-a="go">Devam</button></div>`;
  },
  end(){
    const s=W.sum, c=T(s.club); this.tab='home'; this.st.lg=null; this.st.sel=null; this.st.sq='club';
    app.innerHTML=`<div class="res ${s.sacked?'los':s.ok?'win':''}"><h1>${s.year} sezonu bitti</h1><div style="display:grid;justify-items:center;gap:10px;text-align:center">${crest(c,96)}<h2>${esc(c.n)}</h2><p>${esc(s.lig)}</p></div><section class="kv"><div><b>${s.pos}.</b><small>bitiş sırası</small></div><div><b>${s.ok?'Tuttu':'Tutmadı'}</b><small>${s.goal.t}</small></div><div><b>${money(s.prize)}</b><small>lig ödülü</small></div></section>
${s.up.includes(s.club)?'<p class="pos"><b>Üst lige yükseldin!</b></p>':s.down.includes(s.club)?'<p class="neg"><b>Takımın alt lige düştü.</b></p>':''}${s.sacked?'<p><b>Yönetim yollarını ayırdı.</b> Yeni bir kulüple devam etmelisin.</p>':''}
<section><h3>Şampiyonlar</h3><ul class="list">${s.champs.map(([n,id])=>`<li>${crest(T(id),30)}<span class="g"><b>${esc(T(id).n)}</b><small>${esc(n)}</small></span></li>`).join('')}</ul><p style="margin-top:10px"><small>Gol kralı: ${esc(s.top[0])}, ${s.top[1]} gol (${esc(T(s.top[2]).n)})</small></p></section>
${s.youth.length&&!s.sacked?`<section><h3>Altyapıdan gelenler</h3><div class="list">${s.youth.map(P).filter(Boolean).map(p=>this.prow(p)).join('')}</div>${s.retired.length?`<p style="margin-top:10px"><small>Futbolu bırakanlar: ${s.retired.map(esc).join(', ')}</small></p>`:''}</section>`:''}
<section><h3>${s.sacked?'Seni isteyen kulüpler':'İş teklifleri'}</h3><div style="margin-top:10px">${W.offers.map(id=>this.offerBtn(id,'njob')).join('')}</div></section>${s.sacked?'':`<button class="btn p w" data-a="stay">${esc(c.n)} ile devam et</button>`}</div>`;
  },
  // ---------- Editör ----------
  edit(id){
    this.eid=id||this.eid||W.mgr.club; const c=T(this.eid);
    this.sheet(this.hd('Takım editörü','İsim, renk, logo ve oyuncuları değiştir')+`<label for="ec">Kulüp<select id="ec">${LIGS.map(k=>`<optgroup label="${NATS[k].n}">${W.clubs.filter(x=>x.c===k).map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
<div class="row">${crest(c,72)}<div class="g"><label for="el">Logo yükle<input id="el" type="file" accept="image/png,image/jpeg,image/webp"></label>${c.logo?'<button class="btn s" data-a="nologo" style="margin-top:8px">Çizim armaya dön</button>':''}</div></div>
<label for="en">Ad<input id="en" maxlength="30" value="${esc(c.n)}"></label><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px"><label for="es">Kısaltma<input id="es" maxlength="4" value="${esc(c.s)}"></label><label for="e1">1. renk<input id="e1" type="color" value="${c.c1}"></label><label for="e2">2. renk<input id="e2" type="color" value="${c.c2}"></label></div>
<div><h3>Oyuncular</h3><div style="display:grid;gap:8px;margin-top:10px">${squad(c.id).map(p=>`<div class="row"><span class="ps" style="width:40px;text-align:center">${POSTR[p.p]}</span><input class="epn" id="ep${p.i}" data-p="${p.i}" maxlength="30" value="${esc(p.n)}" aria-label="Oyuncu adı"></div>`).join('')}</div></div>
<button class="btn p w" data-a="esave">Kaydet</button><h3>Takım paketi</h3><p><small>Bütün kulüpleri tek metinde düzenle. Kopyala, bir metin düzenleyicide değiştir, geri yapıştır. Yapıştırdığın paket yeni kariyerlerde de kullanılır.</small></p><textarea id="epk" rows="4" aria-label="Paket metni" placeholder="Paket metnini buraya yapıştır"></textarea><div class="two"><button class="btn" data-a="pcopy">Paketi kopyala</button><button class="btn" data-a="pload">Paketi uygula</button></div>`,()=>this.render(true));
    $('#ec').onchange=e=>this.edit(e.target.value);
    $('#el').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ const im=await createImageBitmap(f),k=document.createElement('canvas'),z=Math.min(128/im.width,128/im.height); k.width=k.height=128; k.getContext('2d').drawImage(im,64-im.width*z/2,64-im.height*z/2,im.width*z,im.height*z); this.esave(); const u=k.toDataURL('image/png'); if(okLogo(u)) T(this.eid).logo=u; this.keepPack(); this.edit(); this.toast('Logo eklendi.'); }catch{ this.toast('Bu görsel açılamadı. PNG ya da JPG dene.'); } };
  },
  esave(){ const c=T(this.eid),n=$('#en').value.trim(); if(n) c.n=n; const s=$('#es').value.trim(); if(s) c.s=s.toLocaleUpperCase('tr'); c.c1=$('#e1').value; c.c2=$('#e2').value; document.querySelectorAll('.epn').forEach(i=>{ const v=i.value.trim(); if(v) P(+i.dataset.p).n=v; }); this.save(); },
  // Pakette yalnızca kulüp kimliği saklanır; oyuncular yeni kariyerde yeniden üretilir ya da yapıştırılan paketten gelir.
  keepPack(full){ LS.set(PKEY,JSON.stringify(full||{kulupler:exportPack().kulupler.map(({oyuncular,...k})=>k)})); },

  act(a,v,el){
    const s=this.st;
    if (!$('#sheet').hidden&&this.tx&&this.mt&&['tmen','slot','tsub'].includes(a)) return this.tx(a,v);
    switch(a){
      case 'new': this.all=false; if(LS.get(KEY)) return this.sheet(this.hd('Yeni kariyer','Mevcut kariyerin silinir')+'<button class="btn p w" data-a="newok">Sil ve yeniden başla</button><button class="btn w" data-a="close">Vazgeç</button>'); return this.setup();
      case 'newok': this.sd=null; this.close(); return this.setup();
      case 'cont': try{ W=JSON.parse(LS.get(KEY)); reindex(); Snd.on=W.set.ses; this.pitch?.stop(); this.tab='home'; this.st.lg=null; this.render(); }catch(e){ console.error(e); W=null; this.toast('Kayıt okunamadı. Yeni kariyer başlatabilirsin.'); } return;
      case 'title': if(W) this.save(); return this.title();
      case 'face': this.rd(); this.f.face=v; return this.setup(); case 'zor': this.rd(); this.f.zor=+v; return this.setup();
      case 'all': this.all=!this.all; return this.pick();
      case 'job': takeJob(v); this.tab='home'; return this.render();
      case 'njob': nextSeason(v); return this.render(); case 'stay': nextSeason(); return this.render();
      case 'tab': this.tab=v; s.sel=null; return this.render();
      case 'close': return this.close(); case 'play': return this.play(); case 'go': this.tab='home'; return this.render();
      case 'pl': return this.player(+v); case 'club': return isNT(v)&&!W.nts[v]?0:this.club(v);
      case 'slot': s.sel=s.sel===+v?null:+v; return this.render(true);
      case 'swap': { const L=this.curL(),i=L.xi.indexOf(s.sel); if(i>=0) L.xi[i]=+v; s.sel=null; return this.render(true); }
      case 'form': { const L=this.curL(); L.form=v; L.xi=autoXI(L.id,v); s.sel=null; return this.render(true); }
      case 'men': this.curL().men=+v; return this.render(true); case 'auto': { const L=this.curL(); L.xi=autoXI(L.id,L.form); s.sel=null; this.toast('En iyi 11 kuruldu.'); return this.render(true); }
      case 'sq': s.sq=v; s.sel=null; return this.render(); case 'mp': s.mp=v; return this.render(true); case 'mm': s.mm=v; s.q=''; return this.render(true);
      case 'lv': s.lv=v; return this.render(true); case 'rd': s.rd=+v; return this.render(true);
      case 'fac': { const e=upgrade(v); this.toast(e||`${FAC[v][0]} geliştirildi.`); return this.render(true); }
      case 'skill': W.mgr.skills[v]++; W.mgr.pts--; return this.render(true);
      case 'buy': { const e=buy(+v); this.close(); this.toast(e||'Transfer tamam!'); return this.render(true); } case 'sell': { const e=sell(+v); this.close(); this.toast(e||'Oyuncu satıldı.'); return this.render(true); }
      case 'ok': case 'no': { const x=W.inbox.find(i=>i.id===+v); x.done=true; if(a==='ok') { if(x.act.t==='bid') this.toast(sell(x.act.p,x.act.c,x.act.fee)||'Oyuncu satıldı.'); else { W.mgr.nation=x.act.k; this.toast(`${NATS[x.act.k].n} artık sana emanet.`); } } return this.render(true); }
      case 'dz': W.set.zor=+v; return this.render(true); case 'snd': W.set.ses=!W.set.ses; Snd.on=W.set.ses; return this.render(true);
      case 'edit': return this.edit(); case 'esave': this.esave(); this.keepPack(); this.close(); return this.toast('Değişiklikler kaydedildi.');
      case 'nologo': this.esave(); delete T(this.eid).logo; this.keepPack(); return this.edit();
      case 'pcopy': { const t=JSON.stringify(exportPack(),null,1); $('#epk').value=t; navigator.clipboard?.writeText(t).then(()=>this.toast('Paket kopyalandı.'),()=>{$('#epk').select();this.toast('Metni elle kopyala.');}); return; }
      case 'pload': try{ const j=JSON.parse($('#epk').value),n=applyPack(j); this.keepPack(j); this.save(); this.edit(); this.toast(`${n} kulüp güncellendi.`); }catch{ this.toast('Paket okunamadı. Metnin tamamını yapıştırdığından emin ol.'); } return;
      case 'resign': return this.act('new');
    }
  },
  curL(){ return lineupOf(this.st.sq==='nt'&&W.mgr.nation?'N:'+W.mgr.nation:W.mgr.club); }
};
document.addEventListener('click',e=>{ if(e.target.id==='sheet') return UI.close(); const b=e.target.closest('[data-a]'); if(b&&!b.disabled) UI.act(b.dataset.a,b.dataset.v,b); });
document.addEventListener('change',e=>{ if(e.target.id==='lg'){UI.st.lg=e.target.value;UI.st.lv='t';UI.st.rd=null;UI.render();} });
document.addEventListener('input',e=>{ if(e.target.id==='tq'){ UI.st.q=e.target.value; clearTimeout(UI.qt); UI.qt=setTimeout(()=>{ if(!$('#tq')) return; UI.render(true); const i=$('#tq'); i.focus(); i.setSelectionRange(i.value.length,i.value.length); },250); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') UI.close(); });
UI.title();
if ('serviceWorker' in navigator && location.protocol==='https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
