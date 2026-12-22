// node futbol/test/denge.js — pozisyonların gol oranını hızlandırılmış fizikle ölçer.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{ const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:700}}); p.on('pageerror',e=>console.log('HATA',e.message));
await p.setContent('<canvas id=c style="width:390px;height:640px"></canvas>'); for(const f of ['data','art','world','pitch']) await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8')});
console.log(await p.evaluate(()=>{ Snd.on=false; window.requestAnimationFrame=()=>0; const pt=new Pitch(document.querySelector('#c')); pt.draw=()=>{}; const out=[]; W={pid:0};
 const mp=(pos,r)=>{const q=mkPlayer('TR',pos,r,25,'x');q.r=r;return q;}, K=kits({id:'a',c1:'#d62839',c2:'#ffffff'},{id:'b',c1:'#1f5fd0',c2:'#ffffff'},{id:'a',c1:'#d62839',c2:'#ffffff'});
 const run=(type,pol,zor,ra,rd,save)=>{ const n=250,c={}; for(let i=0;i<n;i++){ let res=null; const cnt={pen:1,solo:2,counter:3,wing:4}[type]||5;
  pt.start({type,save,zor,...K,att:Array.from({length:cnt},(_,j)=>mp(j<3?'FW':'MF',ra)),def:Array.from({length:6},()=>mp('DF',rd)),gk:mp('GK',rd),attr,onEnd:r=>res=r.res}); const s=pt.s; let passed=0,wait=0,tapped=0;
  const sh=()=>{const x=(Math.random()<.5?-1:1)*R(2.6,4.3),z=R(.3,2.6),bl=s.ball,cv=type==='fk'?R(2,4)*Math.sign(x||1):R(-2,2); pt.kick([[bl.x,bl.y],[(bl.x+x)/2+cv,bl.y/2],[x,0]],[x,z],1.2);};
  for(let k=0;k<3000&&!res;k++){ pt.step(.016); if(s.over) continue; wait+=.016;
   if(save){ if(s.ball.st==='fly'&&!tapped&&(s.rt=(s.rt||0)+.016)>.45){tapped=1; pt.dive(s.ball.end[0]+R(-.7,.7),s.ball.ez);} continue; }
   if(s.ball.st!=='held') {wait=0;continue;} if(wait<.6) continue; const h=s.ball.h;
   if(pol==='sut'||s.frozen&&type!=='corner'||h.y<18&&!s.frozen) sh();
   else if(pol==='pas') { const df=s.ps.filter(q=>q.t===1&&!q.gk),bl=s.ball; let bst=null,bv=-99; for(const m of s.ps) if(m.t===0&&m!==h){ const L=Math.hypot(m.x-bl.x,m.y-bl.y); let cl=9; for(const d of df){ const u=clamp(((d.x-bl.x)*(m.x-bl.x)+(d.y-bl.y)*(m.y-bl.y))/L/L,0,1); cl=Math.min(cl,Math.hypot(bl.x+(m.x-bl.x)*u-d.x,bl.y+(m.y-bl.y)*u-d.y)); } const v=cl*2-m.y*.4-Math.abs(m.x)*.15; if(v>bv){bv=v;bst=m;} } if(!passed||s.frozen){ passed++; pt.kick([[bl.x,bl.y],[bst.x+bst.vx*.5,bst.y+bst.vy*.5-1]],null,1.2);} else if(h.y<23) sh(); else if(!(h.dash>0)){h.dx=h.x*.9;h.dy=h.y-8;h.dash=.75;} } }
  c[res||'takıldı']=(c[res||'takıldı']||0)+1; } out.push(`${save?'KURTAR ':''}${type} ${pol} zor${zor} ${ra}v${rd}: gol %${Math.round((c.goal||0)/n*100)} ${JSON.stringify(c)}`); };
 for(const z of [0,1,2]) { run('open','sut',z,65,65); run('open','pas',z,65,65); }
 for(const t of ['wing','counter','solo','corner','fk','pen']) run(t,'pas',1,65,65); run('open','pas',1,80,65); run('open','pas',1,60,80); run('open','pas',1,85,85);
 run('open','',1,65,65,true); run('open','',2,85,65,true); run('pen','',1,65,65,true); return out.join('\n'); })); await b.close(); })();
