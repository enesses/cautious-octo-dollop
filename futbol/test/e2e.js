// node futbol/test/e2e.js [mac|sezon|hepsi] [ekran görüntüsü klasörü] — gerçek tarayıcıda bir kariyer başlatır ve maç oynar.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),mod=process.argv[2]||'hepsi',out=process.argv[3],mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/json'};
(async()=>{
  const srv=http.createServer((q,r)=>{const f=path.join(root,q.url==='/'?'index.html':q.url.split('?')[0]); if(!fs.existsSync(f)){r.writeHead(404);return r.end();} r.writeHead(200,{'content-type':mime[path.extname(f)]||'text/plain'}); r.end(fs.readFileSync(f));}).listen(0);
  const b=await chromium.launch(),pg=await b.newPage({viewport:{width:390,height:780},hasTouch:true,isMobile:true}),err=[]; pg.on('pageerror',e=>err.push(e.message));
  const shot=async n=>out&&pg.screenshot({path:path.join(out,n+'.png')}), tap=s=>pg.locator(s).first().click();
  const wide=async n=>assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&(!document.querySelector('.scr')||document.querySelector('.scr').scrollWidth<=innerWidth)),'yatay taşma: '+n);
  await pg.goto('http://localhost:'+srv.address().port); await pg.waitForTimeout(1500); await shot('1-acilis'); assert.equal(await pg.evaluate(()=>getComputedStyle(document.querySelector('#app')).maxWidth),'560px','stil yüklenmedi');
  await tap('[data-a=new]'); await pg.fill('#fn','Kerem Ulusoy'); await shot('2-kurulum'); await tap('#fs .btn.p'); await shot('3-teklif'); await tap('.offer'); await shot('4-kulup'); await wide('home');
  for(const t of ['squad','trans','lig','mgr']){ await tap(`[data-v=${t}]`); await pg.waitForTimeout(100); await shot('5-'+t); await wide(t); }
  await tap('[data-v=squad]'); await tap('.pit [data-a=slot]:nth-child(5)'); await tap('[data-a=swap]'); await tap('.scr [data-a=pl]'); await shot('6-oyuncu'); await tap('[data-a=close]');
  await tap('[data-v=mgr]'); await tap('[data-a=edit]'); await pg.setInputFiles('#el',path.join(root,'icon-192.png')); await pg.waitForTimeout(400); await pg.fill('#en','Deneme <b>SK'); await shot('7-editor'); await tap('[data-a=esave]');
  assert((await pg.locator('.top h2').textContent())==='Deneme <b>SK'); await tap('[data-v=home]');
  if(mod!=='sezon') {
  await tap('[data-a=play]'); await tap('[data-m=speed]'); await pg.waitForTimeout(1500); await shot('8-mac');
  // Pozisyonları oyuncu gibi oynar: kaleye kaydırır, kurtarışta dokunur.
  let n=0; const t0=Date.now();
  while(!(await pg.locator('.res').count())&&Date.now()-t0<200000){
    const st=await pg.evaluate(()=>{const m=UI.mt;if(!m||!m.inScene)return null;const p=m.pitch,s=p.s;if(!s||s.over)return null;const r=p.cv.getBoundingClientRect(),b=p.pr(s.ball.x,s.ball.y),g=p.pr(Math.random()<.5?-3.6:3.6,0,1.2);return{save:!!s.save,fly:s.ball.st==='fly',held:s.ball.st==='held',b:[b[0]+r.x,b[1]+r.y],g:[g[0]+r.x,g[1]+r.y],e:s.ball.end&&(q=>[q[0]+r.x,q[1]+r.y])(p.pr(s.ball.end[0],0,s.ball.ez)),y:s.ball.y,type:s.type,t:s.t};});
    if(!st){ await pg.waitForTimeout(40); continue; }
    if(st.save){ if(st.fly&&st.e){ await pg.mouse.click(...st.e); if(n<9) await shot('9-kurtaris'); } }
    else if(st.held&&(st.y<24||st.type==='pen'||st.t>2)){ await pg.mouse.move(...st.b); await pg.mouse.down(); await pg.mouse.move((st.b[0]+st.g[0])/2+14,(st.b[1]+st.g[1])/2,{steps:4}); await pg.mouse.move(...st.g,{steps:4}); if(n<4) await shot('9-poz-'+n+'-'+st.type); await pg.mouse.up(); n++; await pg.waitForTimeout(330); if(n<4) await shot('9-sut-'+n); }
    await pg.waitForTimeout(40);
  }
  assert(await pg.locator('.res').count(),'maç bitmedi'); await shot('10-sonuc'); console.log('çizilen vuruş:',n,'skor:',await pg.locator('.big').textContent());
  await tap('[data-a=go]'); await shot('11-sonra');
  }
  if(mod!=='mac') {
  // Sezonun kalanını hızlı geçerek bitirir.
  const seas=await pg.evaluate(async()=>{ let k=0; while(W.phase==='play'){ UI.tab='home'; UI.render(); if(W.phase!=='play') break; UI.act('play'); UI.mt.skip=true; while(UI.mt) await new Promise(r=>setTimeout(r,5)); k++; } return k; });
  await pg.waitForTimeout(200); await shot('12-sezon'); console.log('kalan maç:',seas); await tap('[data-a=stay],[data-a=njob]'); assert(await pg.evaluate(()=>W.season===2));
  await pg.reload(); await tap('[data-a=cont]'); assert(await pg.locator('.next').count());
  await pg.setViewportSize({width:360,height:640}); for(const t of ['home','squad','trans','lig','mgr']){ await tap(`[data-v=${t}]`); await wide('360 '+t); }
  }
  assert.deepEqual(err,[]); console.log('TAMAM'); await b.close(); srv.close();
})().catch(e=>{console.error(e);process.exit(1);});
