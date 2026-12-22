// Oynanabilir pozisyonlar: 3B izdüşümlü saha, kaydırarak pas/şut, dokunarak çalım.
// Dünya: x = genişlik (0 orta), y = kale çizgisinden uzaklık, z = yükseklik (metre). Kale oyun hissi için büyütülmüştür.
const GW = 4.7, GH = 3.1, HALF = 34, TH = 49*Math.PI/180, COS = Math.cos(TH), SIN = Math.sin(TH);
const ADS = ['KUZEY ÇAY','PATİKA','LODOS AIR','MAVİ KEFAL','TUĞLA BANK','ZEYTİN+','NOVA RAY','GÖKBÖRÜ OTO'];

class Pitch {
  constructor(cv) {
    this.cv=cv; this.g=cv.getContext('2d'); this.cam={x:0,y:38,h:29}; this.s=null; this.raf=0; this.shake=0;
    cv.addEventListener('pointerdown',e=>{ if(!this.s||this.s.auto) return; try{cv.setPointerCapture(e.pointerId);}catch{} this.touch=[this.pt(e)]; this.tt=performance.now(); });
    cv.addEventListener('pointermove',e=>{ if(this.touch) { const p=this.pt(e), l=this.touch.at(-1); if(Math.hypot(p[0]-l[0],p[1]-l[1])>4) this.touch.push(p); } });
    const up=()=>{ const t=this.touch; this.touch=null; if(t&&this.s) this.gesture(t); };
    cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',()=>this.touch=null);
    this.ro=new ResizeObserver(()=>this.size()); this.ro.observe(cv); this.size();
  }
  pt(e){ const b=this.cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; }
  size(){ const d=Math.min(2,devicePixelRatio||1), b=this.cv.getBoundingClientRect(); if(!b.width) return; this.W=b.width; this.H=b.height; this.cv.width=b.width*d; this.cv.height=b.height*d; this.g.setTransform(d,0,0,d,0,0); this.F=Math.min(this.W*1.14,this.H*.9); this.crowd=null; if(this.s) this.draw(); }
  // ---- izdüşüm ----
  pr(x,y,z=0){ const c=this.cam, dy=c.y-y, dp=dy*COS+(c.h-z)*SIN, up=dy*SIN+(z-c.h)*COS, k=this.F/dp; return [this.W/2+(x-c.x)*k, this.H*.53-up*k, k]; }
  ray(px,py){ const a=(px-this.W/2)/this.F, b=(this.H*.53-py)/this.F; return [a,-COS-b*SIN,-SIN+b*COS]; }
  ground(px,py){ const [a,dy,dz]=this.ray(px,py), c=this.cam; if(dz>=-.02) return null; const t=c.h/-dz; return [c.x+a*t,c.y+dy*t]; }
  goalPlane(px,py){ const [a,dy,dz]=this.ray(px,py), c=this.cam, t=c.y/-dy; return [c.x+a*t, Math.max(0,c.h+dz*t)]; }

  // ---- sahne kurulumu ----
  // o: {type, kitA,kitD,kitG, att:[oyuncu], def:[oyuncu], gk, zor, save, auto, onEnd}
  start(o) {
    cancelAnimationFrame(this.raf);
    const s=this.s={...o, t:0, ps:[], ball:{x:0,y:20,z:0,st:'held'}, over:false, limit:15, fx:[], trail:[], assist:null, hold:0};
    const A=(x,y,i)=>{ const p=o.att[i]; s.ps.push({t:0,x,y,vx:0,vy:0,p,a:o.attr(p),ph:R(6),role:p.p,sx:x,sy:y}); return s.ps.at(-1); };
    const D=(x,y,i,m)=>{ const p=o.def[i%o.def.length]; s.ps.push({t:1,x,y,vx:0,vy:0,p,a:o.attr(p),ph:R(6),mark:m,sx:x,sy:y}); return s.ps.at(-1); };
    const n=o.att.length, sg=Math.random()<.5?-1:1; let h;
    if (o.type==='pen') { h=A(0,11.8,0); s.ball.y=11; s.frozen=true; }
    else if (o.type==='fk') { const x=o.spot?.[0]??R(-12,12), y=o.spot?.[1]??R(19,25); h=A(x-.6*sg,y+1,0); s.ball.x=x; s.ball.y=y; s.frozen=true;
      const L=Math.hypot(x,y), ux=-x/L, uy=-y/L, off=x>0?-.9:.9; for(let i=0;i<4;i++) { const w=D(x+ux*9.1+(i-1.5)*.95+off,y+uy*9.1,i); w.wall=true; }
      A(-9,8,1); A(9,8.5,2); if(n>3) A(sg*17,16,3); D(-8,6.5,4); D(8,7,5); }
    else if (o.type==='corner') { h=A(sg*33.4,.4,0); s.ball.x=sg*33; s.ball.y=.8; s.frozen=true;
      [[-3,7],[4,8.5],[-sg*8,10],[sg*3,16]].forEach((q,i)=>i+1<n&&A(q[0]+R(-1,1),q[1]+R(-1,1),i+1)); [[-2,5],[3,6],[-sg*6,7.5],[sg*2,12]].forEach((q,i)=>D(q[0],q[1],i)); }
    else {
      const ty=o.type; s.limit=ty==='solo'?9:15;
      if (ty==='solo') { h=A(R(-7,7),27,0); A(h.x+sg*13,25,1); D(h.x+sg*2,31,0); D(-h.x,29,1); }
      else if (ty==='counter') { h=A(R(-6,6),35,0); A(-12,29,1); A(12,28,2); D(-5,24,0); D(6,22,1); D(0,41,2); }
      else if (ty==='wing') { h=A(sg*25,25,0); A(sg*4,18,1); A(-sg*10,20,2); A(sg*8,31,3); D(sg*20,19,0); D(sg*3,14.5,1); D(-sg*8,15,2); D(sg*7,24,3); }
      else { h=A(R(-6,6),31,0); A(-12,23,1); A(12,24,2); A(sg*3,20,3); if(n>4) A(-sg*15,33,4); D(h.x*.5,24.5,0); D(-11,18,1); D(10,19,2); D(sg*2,15.5,3); if(o.zor>0) D(-sg*4,20,4); }
    }
    s.gk={t:1,gk:true,x:0,y:.9,vx:0,vy:0,p:o.gk,a:o.attr(o.gk),ph:0,z:0,dive:0}; s.ps.push(s.gk);
    s.ball.h=h; if(!s.frozen){ s.ball.x=h.x; s.ball.y=h.y-.7; }
    if (o.save&&!s.frozen) for(const p of s.ps) if(!p.gk) { p.y=Math.max(4,p.y-9); p.sy=p.y; if(p===h) s.ball.y=p.y-.7; }
    if (o.save) { s.shotAt = s.frozen ? 1.3 : R(.9,1.6); }
    this.cam.x=s.ball.x*.6; this.cam.y=this.camY(); this.last=performance.now(); this.touch=null;
    const loop=n=>{ if(this.s!==s) return; const dt=Math.min(.04,(n-this.last)/1000); this.last=n; this.step(dt); this.draw(); this.raf=requestAnimationFrame(loop); };
    this.raf=requestAnimationFrame(loop);
  }
  stop(){ cancelAnimationFrame(this.raf); this.s=null; }
  camY(){ return clamp(this.s.ball.y*.72+21,27,50); }

  // ---- kontrol ----
  gesture(t) {
    const s=this.s, b=s.ball; if(s.over) return;
    const a=t[0], z=t.at(-1), len=t.reduce((n,p,i)=>i?n+Math.hypot(p[0]-t[i-1][0],p[1]-t[i-1][1]):0,0);
    if (s.save) { const [x,h]=this.goalPlane(z[0],z[1]); this.dive(clamp(x,-GW-1,GW+1),clamp(h,0,GH)); return; }
    if (b.st!=='held') return;
    if (len<14) { if(s.frozen) return; const g=this.ground(z[0],z[1]); if(!g) return; const h=b.h,d=Math.hypot(g[0]-h.x,g[1]-h.y),k=Math.min(1,9/d); h.dx=clamp(h.x+(g[0]-h.x)*k,-33,33); h.dy=clamp(h.y+(g[1]-h.y)*k,1.5,50); h.dash=.75; return; }
    const pts=[[b.x,b.y]]; let end=null;
    for (const q of t) { const g=this.ground(q[0],q[1]); if(!g||g[1]<=0) { const [x,h]=this.goalPlane(q[0],q[1]); end=[x,h]; continue; } if(end) { end=null; } if(Math.hypot(g[0]-b.x,g[1]-b.y)>2) pts.push(g); }
    if (end) pts.push([end[0],0]);
    if (pts.length<2) return;
    const e=pts.at(-1), p=pts[Math.max(0,pts.length-4)];
    // Kaleye yakın biten çizgi şut sayılır ve kale çizgisine uzatılır.
    if (!end && e[1]<7 && Math.abs(e[0])<8 && !s.ps.some(q=>q.t===0&&q!==b.h&&Math.hypot(q.x-e[0],q.y-e[1])<3.2)) { const dy=p[1]-e[1], k=dy>.3?e[1]/dy:0; end=[clamp(e[0]+(e[0]-p[0])*k,-9,9),.5]; pts.push([end[0],0]); }
    const dur=Math.max(60,performance.now()-this.tt);
    this.kick(pts,end,clamp(len/dur,.35,2.2));
  }
  kick(raw,end,pow=1) {
    const s=this.s,b=s.ball,h=b.h,shot=!!end&&Math.abs(end[0])<13; s.frozen=false;
    let L=0; const cum=[0]; for(let i=1;i<raw.length;i++) cum.push(L+=Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1])); if(L<1) return;
    let P=[]; for(let i=0,j=0;i<=30;i++){ const d=L*i/30; while(j<cum.length-2&&cum[j+1]<d) j++; const u=(d-cum[j])/((cum[j+1]-cum[j])||1); P.push([raw[j][0]+(raw[j+1][0]-raw[j][0])*u,raw[j][1]+(raw[j+1][1]-raw[j][1])*u]); }
    for(let k=0;k<3;k++) P=P.map((p,i)=>i&&i<30?[(P[i-1][0]+p[0]*2+P[i+1][0])/4,(P[i-1][1]+p[1]*2+P[i+1][1])/4]:p);
    // Yetenek hatası: şutta sut, pasta pas niteliği.
    const q=shot?h.a.sut:h.a.pas, sig=clamp((97-q)*.0011,.004,.075)*(1+Math.max(0,pow-1.5)*.5)*L, off=(R()+R()+R()-1.5)*1.3*sig, dx=P[30][0]-P[0][0], dy=P[30][1]-P[0][1];
    P=P.map((p,i)=>{ const u=(i/30)**2; return [p[0]-dy/L*off*u,p[1]+(shot?0:dx/L*off*u)]; });
    let ez=0; if(end) ez=Math.max(0,end[1]+(R()+R()-1)*sig*.9);
    const loft=!shot&&(L>19||h.y<3), sp=shot?19+pow*3.6+(h.a.sut-60)*.05:loft?17+L*.12:14+pow*3;
    b.st='fly'; b.path=P; b.L=L; b.d=0; b.sp=sp; b.shot=shot; b.ez=ez; b.loft=loft?Math.min(6,1.6+L*.09):0; b.from=h; b.h=null; b.end=end; s.tried=new Set(); s.ft=0; s.trail=[];
    h.kick=.25; s.lastPass=shot?s.lastPass:h; Snd.kick(shot?1:.5);
    if (!shot) { const e=P[30]; let r=null,rd=99; for(const p of s.ps) if(p.t===0&&p!==h){ const d=Math.hypot(p.x-e[0],p.y-e[1]); if(d<rd){r=p;rd=d;} } if(r) { r.dx=clamp(e[0],-33,33); r.dy=clamp(e[1],1,50); r.recv=true; } }
    else { s.gk.react=clamp(.3-(s.gk.a.kal-50)*.0025-s.zor*.02,.12,.34); s.gk.tx=null; s.gk.guess=s.type==='pen'?(Math.random()<.45?Math.sign(end[0]||1)*R(1.5,3.6):R(-3.6,3.6)):null; s.shooter=h; s.passer=s.assist; }
  }
  dive(x,z){ const g=this.s.gk; if(g.dive||this.s.over) return; g.tx=x; g.tz=z; g.dive=.001; g.sp=5+(g.a.kal-60)*.06; }

  // ---- fizik ----
  step(rdt) {
    const s=this.s,b=s.ball,gk=s.gk; let k=1;
    if(!s.over&&!s.auto) { if(s.save) k=b.st==='fly'?.5:.8; else if(b.st==='held') k=this.touch?.1:.42; else if(b.shot) k=.8; else k=.85; }
    const dt=rdt*k; s.t+=dt; this.shake*=.9;
    for(const f of s.fx) f.t+=rdt; s.fx=s.fx.filter(f=>f.t<f.d);
    if (s.over) { s.ot+=rdt; this.after(rdt); return; }
    if (s.auto) this.ai(dt);
    if (s.save&&s.shotAt!==null&&s.t>s.shotAt) { s.shotAt=null; const h=b.h, x=R(.8,GW-.35)*(Math.random()<.5?-1:1), z=R(.2,GH-.5), mid=[(b.x+x)/2+R(-2,2),b.y/2]; this.kick([[b.x,b.y],mid,[x,0]],[x,z],1); b.sp=22.5+s.zor*2; gk.react=99; gk.guess=null; }
    // oyuncular
    const att=s.ps.filter(p=>p.t===0), df=s.ps.filter(p=>p.t===1&&!p.gk), line=Math.min(...df.map(d=>d.y).concat(b.y+0)), H=b.h;
    if (!s.frozen) {
      for (const p of att) {
        p.dash=Math.max(0,(p.dash||0)-dt); let tx,ty,sp=5+(p.a.hiz-60)*.04;
        if (p===H) { if(p.dash>0){tx=p.dx;ty=p.dy;sp*=1.65;} else {tx=p.x*.96;ty=Math.max(3,p.y-6);sp*=.62;} }
        else if (p.recv&&b.st==='fly') { tx=p.dx;ty=p.dy;sp*=1.45; }
        else if (b.st==='loose') { tx=b.x;ty=b.y; sp*=1.2; }
        else { p.w=(p.w||0)-dt; if(p.w<=0){ p.w=R(1.2,2.4); p.gx=clamp(p.sx+R(-6,6),-31,31); p.gy=clamp(Math.max(line+.5,5.5)+R(0,4)+(p.role==='MF'?7:p.role==='DF'?11:0),5,42); } tx=p.gx;ty=p.gy;sp*=.8; }
        this.mv(p,tx,ty,sp,dt);
      }
      const f=b.st==='fly'?{x:b.path[30][0],y:b.path[30][1]}:b, near=[...df].sort((p,q)=>Math.hypot(p.x-f.x,p.y-f.y)-Math.hypot(q.x-f.x,q.y-f.y));
      const free=att.filter(a=>a!==H);
      df.forEach((d)=>{ let tx,ty,sp=4.5+(d.a.hiz-60)*.04+s.zor*.35; const i=near.indexOf(d);
        if (b.st==='loose'&&i<2) { tx=b.x;ty=b.y;sp*=1.15; }
        else if (i===0) { const g=Math.hypot(f.x,f.y)||1, lead=H?.6:0; tx=f.x-f.x/g*lead; ty=f.y-f.y/g*lead; sp*=b.st==='fly'?1:.95; }
        else { const m=free.length?free.reduce((q,a)=>{ const v=Math.hypot(a.x-d.x,a.y-d.y)+(df.some(o=>o!==d&&o.mk===a)?9:0); return v<q[0]?[v,a]:q; },[99])[1]:null; d.mk=m; if(m){ tx=m.x*.86;ty=Math.max(3,m.y-1.9);}else{tx=b.x*.5;ty=b.y*.55;} sp*=.82; }
        this.mv(d,tx,ty,sp,dt); });
    }
    this.keeper(dt);
    if (b.st==='held') this.held(dt,df); else if(b.st==='fly') this.fly(dt,att,df); else this.loose(dt);
    if (!s.over&&!s.frozen&&!s.save&&s.t>s.limit) this.end('lost');
    const c=this.cam, q=1-Math.exp(-rdt*4); c.x+=(clamp(b.x*.62,-20,20)-c.x)*q; c.y+=(this.camY()-c.y)*q;
  }
  mv(p,tx,ty,sp,dt){ const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),v=d<.25?0:Math.min(sp,d*4),a=1-Math.exp(-dt*7); p.vx+=((d?dx/d*v:0)-p.vx)*a; p.vy+=((d?dy/d*v:0)-p.vy)*a; p.x+=p.vx*dt; p.y+=p.vy*dt; p.ph+=Math.hypot(p.vx,p.vy)*dt*2.1; if(p.kick>0) p.kick-=dt; }
  held(dt,df) {
    const s=this.s,b=s.ball,h=b.h; if(s.frozen) return; s.hold+=dt;
    const v=Math.hypot(h.vx,h.vy)||1; b.x+=(h.x+h.vx/v*.75-b.x)*Math.min(1,dt*12); b.y+=(h.y+(v>.3?h.vy/v*.75:-.7)-b.y)*Math.min(1,dt*12); b.z=Math.abs(Math.sin(h.ph))*.08;
    if (s.save) return;
    for (const d of df) if(Math.hypot(d.x-b.x,d.y-b.y)<1.15 && s.hold>.35) {
      const rate=(h.dash>.25?.38:1.05)*(1+(d.a.sav-h.a.dri)*.018)*(1+s.zor*.18);
      if (Math.random()<rate*dt) {
        if (Math.random()<.13&&!s.auto) return this.end(h.y<16.5&&Math.abs(h.x)<20?'pen':'foul',{spot:[h.x,Math.max(17.5,h.y)]});
        return this.end('lost');
      }
    }
    const g=s.gk; if(Math.hypot(g.x-b.x,g.y-b.y)<1.4&&Math.random()<dt*5) this.end('saved');
  }
  at(d){ const b=this.s.ball,u=clamp(d/b.L,0,1)*30,i=Math.min(29,Math.floor(u)),f=u-i,p=b.path[i],q=b.path[i+1]; return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,(q[0]-p[0])*30/b.L,(q[1]-p[1])*30/b.L]; }
  fly(dt,att,df) {
    const s=this.s,b=s.ball; s.ft+=dt; b.d+=b.sp*dt; const [x,y,ux,uy]=this.at(b.d), u=clamp(b.d/b.L,0,1); b.x=x;b.y=y;b.ux=ux;b.uy=uy; b.z=b.shot?b.ez*u**1.15+Math.sin(u*Math.PI)*(s.type==='fk'?1.9:.25):b.loft?4*b.loft*u*(1-u):.1;
    s.trail.push([b.x,b.y,b.z]); if(s.trail.length>14) s.trail.shift();
    if(!s.save) for (const d of df) if(!s.tried.has(d)&&b.d>1.2&&b.z<(d.wall?2.15:1.95)&&Math.hypot(d.x-x,d.y-y)<(d.wall?.62:.95+(d.a.sav-60)*.006)) {
      s.tried.add(d); if(Math.random()<(b.shot?(d.wall?.95:.42):.6+(d.a.sav-b.from.a.pas)*.008+s.zor*.05)) { if(b.shot) { this.deflect(ux,uy); return; } this.end('lost'); b.h=d; return; }
    }
    if (!b.shot) for (const a of att) if(a!==b.from&&b.d>2.5&&b.z<2.4&&Math.hypot(a.x-x,a.y-y)<1.75) {
      // Havadan gelen topta yakın markaj hava topunu kazanabilir.
      if (b.loft) { const m=df.find(d=>Math.hypot(d.x-a.x,d.y-a.y)<2.2); if(m&&Math.random()<.42+(m.a.sav-a.a.sut)*.006+s.zor*.06) { this.end('lost'); b.h=m; return; } }
      return this.take(a,b.from);
    }
    if (b.shot&&this.saveCheck()) return;
    if (b.d>=b.L) {
      if (b.end) { const ax=Math.abs(b.x),z=b.ez;
        if (ax<GW+.18&&z<GH+.18&&(ax>GW-.14||z>GH-.14)) { Snd.post(); this.pop('DİREK!'); b.st='loose'; b.vx=-ux*5+R(-4,4); b.vy=R(5,9); b.y=.4; b.shot=false; return; }
        if (ax<GW&&z<GH) return this.end('goal'); return this.end('miss'); }
      b.st='loose'; b.vx=ux*b.sp*.45; b.vy=uy*b.sp*.45; b.z=0;
    }
  }
  deflect(ux,uy){ const b=this.s.ball; Snd.kick(.7); b.st='loose'; b.shot=false; b.vx=ux*4+R(-6,6); b.vy=R(1,6); }
  take(a,from){ const s=this.s,b=s.ball; b.st='held'; b.h=a; b.z=0; b.shot=false; s.hold=0; s.assist=from?.t===0&&from!==a?from:null; for(const p of s.ps){p.recv=false;} a.dash=0; s.limit=Math.max(s.limit,s.t+4.5); Snd.kick(.25); }
  loose(dt) {
    const s=this.s,b=s.ball,f=Math.exp(-dt*1.3); b.vx*=f;b.vy*=f; b.x+=b.vx*dt;b.y+=b.vy*dt; b.z=Math.max(0,b.z-dt*4);
    if (b.y<0||Math.abs(b.x)>HALF||b.y>54) return this.end(Math.abs(b.x)<GW&&b.y<0?'goal':'out');
    let m=null,md=1.15; for(const p of s.ps){ const d=Math.hypot(p.x-b.x,p.y-b.y); if(d<md){m=p;md=d;} }
    if (m) { if(m.t===1) { this.end(m.gk?'saved':'lost'); b.h=m; } else if(s.save) this.end('lost'); else this.take(m,null); }
  }
  keeper(dt) {
    const s=this.s,g=s.gk,b=s.ball;
    if (g.dive) { g.dive+=dt; if(!s.save&&g.guess===null&&b.shot&&b.st==='fly'&&b.y>12) { g.tx=this.aim(b); g.tz=clamp(b.ez,0,2.6); } const d=g.tx-g.x, m=g.sp*dt; g.x+=clamp(d,-m,m); g.z+=clamp((g.tz||0)-g.z,-7*dt,7*dt); g.dir=Math.sign(g.tx-(g.x0??0))||1; return; }
    g.x0=g.x;
    if (b.st==='fly'&&b.shot) {
      g.react-=dt; if(g.react>0) return;
      // Kaleci topun o anki yönüne bakar; falsolu vuruşlar bu yüzden etkilidir.
      g.tx=g.guess??this.aim(b); g.tz=clamp(b.ez,0,2.6); g.sp=(s.type==='pen'?7.8:2.35)+(g.a.kal-50)*.075+(s.zor-1)*.8; g.dive=.001; return;
    }
    if (s.save) return;
    const f=b.st==='fly'?{x:b.path[30][0],y:b.path[30][1]}:b, L=Math.hypot(f.x,f.y)||1; let out=L<13&&b.st!=='fly'?3.2:L<24?1.7:1.1; if(s.type==='pen') out=.2;
    this.mv(g,f.x/L*out*1.25,Math.max(.3,f.y/L*out),4.2,dt);
  }
  aim(b){ return clamp(b.uy<-.05 ? b.x-b.ux/b.uy*b.y : b.end[0],-GW,GW); }
  saveCheck() {
    const s=this.s,b=s.ball,g=s.gk; if(s.gkTried||b.y>g.y+.5) return false;
    const reach=(s.save?1.2:.93)+(g.a.kal-60)*.009, dx=Math.abs(b.x-g.x), dz=Math.max(0,b.z-(g.z+1.5)); if(Math.hypot(dx,dz*.9)>reach) return false;
    s.gkTried=true; if(Math.random()>.93-(b.z>2.4?.15:0)) return false;
    Snd.save(); this.pop('KURTARIŞ!');
    if (s.save||s.type==='pen'||Math.random()<.5) { this.end('saved'); b.h=g; }
    else { b.st='loose'; b.shot=false; b.vx=(b.x>g.x?1:-1)*R(3,8); b.vy=R(5,10); s.gkTried=false; g.dive=0; g.z=0; g.x0=g.x; }
    return true;
  }
  ai(dt){ const s=this.s,b=s.ball; if(b.st!=='held') return; s.think=(s.think??1.1)-dt; if(s.think>0) return; s.think=R(.8,1.5); const h=b.h;
    if(h.y<21||Math.random()<.2){ const x=R(-GW+.4,GW-.4); this.kick([[b.x,b.y],[(b.x+x)/2+R(-3,3),b.y/2],[x,0]],[x,R(.3,2.5)],1.2); }
    else { const m=pick(s.ps.filter(p=>p.t===0&&p!==h)); if(m) this.kick([[b.x,b.y],[m.x+m.vx*.5,m.y+m.vy*.5]],null,1.2); } }
  pop(txt){ this.s.fx.push({txt,t:0,d:1.1}); }
  end(res,x={}) { const s=this.s; if(s.over) return; s.over=true; s.ot=0; s.res=res; s.done=false; s.extra=x; const b=s.ball;
    if (res==='goal') { this.shake=s.auto?0:9; this.pop(s.save?'GOL YEDİN':'GOOOL!'); if(!s.auto) Snd.goal(!s.save); s.conf=s.save?[]:Array.from({length:70},()=>({x:R(this.W),y:R(-this.H*.6,0),v:R(120,300),c:pick([s.kitA.c1,s.kitA.c2,'#fff']),a:R(6)})); b.vx=b.ux*8||0; b.vy=-7; b.in=true; }
    else if (res==='miss') { this.pop('AUT'); b.vx=b.ux*12; b.vy=b.uy*12; Snd.ooh(); }
    else if (res==='saved') { if(!s.fx.length) this.pop('KALECİDE'); if(!s.save) Snd.ooh(); }
    else if (res==='pen') { this.pop('PENALTI!'); Snd.whistle(); } else if(res==='foul') { this.pop('SERBEST VURUŞ'); Snd.whistle(); }
    else if (res==='out') this.pop('TOP DIŞARIDA'); else this.pop('TOP KAPILDI');
  }
  after(dt) {
    const s=this.s,b=s.ball;
    if (b.in) { b.y=Math.max(-1.7,b.y+b.vy*dt); if(b.y<=-1.6) b.vx=0; b.x=clamp(b.x+b.vx*dt,-GW+.2,GW-.2); b.z=Math.max(0,b.z-dt*2.6); }
    else if (s.res==='miss') { b.x+=b.vx*dt; b.y+=b.vy*dt; } else if(b.h) { b.x+=(b.h.x-b.x)*.3; b.y+=(b.h.y-.5-b.y)*.3; b.z=b.h.gk?1:.0; }
    for (const p of s.ps) { if(s.res==='goal'&&p.t===0&&s.shooter) { const q=s.shooter; if(p===q) this.mv(p,p.x>0?24:-24,8,5,dt); else this.mv(p,q.x+(p.x>q.x?1.5:-1.5),q.y+1,6,dt); p.joy=true; } else if(!p.gk) this.mv(p,p.x,p.y,0,dt); }
    const wait=s.res==='goal'?2.3:1.25;
    if (s.ot>wait&&!s.done) { s.done=true; s.onEnd?.({res:s.res,scorer:s.res==='goal'?s.shooter?.p:null,assist:s.res==='goal'?s.passer?.p:null,...s.extra}); }
  }

  // ---- çizim ----
  poly(ps,close){ const g=this.g; g.beginPath(); ps.forEach((p,i)=>{ const q=this.pr(p[0],p[1],p[2]||0); i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); }); if(close) g.closePath(); }
  mkCrowd() {
    const c=document.createElement('canvas'), w=c.width=900,h=c.height=190,g=c.getContext('2d'), s=this.s; g.fillStyle='#0a1f1a'; g.fillRect(0,0,w,h);
    const cs=[s.kitA.c1,s.kitA.c1,s.kitA.c2,s.kitD.c1,'#d9dfd8','#7d8b86','#33433d'];
    for(let r=0;r<17;r++) for(let i=0;i<112;i++) { const x=i*8.1+(r%2)*4,y=h-8-r*10.6; if(Math.random()<.06) continue; g.globalAlpha=1-r*.035; g.fillStyle=pick(cs); g.fillRect(x+1,y,6,7); g.fillStyle=pick(SKIN); g.beginPath(); g.arc(x+4,y-2,2.5,0,7); g.fill(); }
    g.globalAlpha=1; g.fillStyle='#0a1f1a'; for(let i=1;i<5;i++) g.fillRect(i*180-5,0,10,h); this.crowd=c;
  }
  draw() {
    const g=this.g,s=this.s,W_=this.W,H_=this.H; if(!s||!W_) return; if(!this.crowd) this.mkCrowd();
    g.save(); if(this.shake>.4) g.translate(R(-1,1)*this.shake,R(-1,1)*this.shake);
    const sky=g.createLinearGradient(0,0,0,H_*.3); sky.addColorStop(0,'#0b2230'); sky.addColorStop(1,'#1c4a50'); g.fillStyle=sky; g.fillRect(-10,-10,W_+20,H_+20);
    // tribün ve reklam panoları
    const a=this.pr(-48,-9,.9), b=this.pr(48,-9,15), jump=s.res==='goal'&&!s.save?Math.abs(Math.sin(s.ot*11))*5:0; g.drawImage(this.crowd,a[0],b[1]-jump,b[0]-a[0],a[1]-b[1]+8);
    this.poly([[-60,-9],[60,-9],[60,60],[-60,60]],true); g.fillStyle='#24702f'; g.fill();
    for(let y=-9;y<56;y+=5.5) if(Math.round((y+9)/5.5)%2) { this.poly([[-60,y],[60,y],[60,y+5.5],[-60,y+5.5]],true); g.fillStyle='#2d8138'; g.fill(); }
    ADS.forEach((t,i)=>{ const x=-48+i*12,p=this.pr(x,-7,1.5),q=this.pr(x+12,-7,0); g.fillStyle=['#f4f7f2','#ff5c43','#0f3d6b','#f2c14e'][i%4]; g.fillRect(p[0],p[1],q[0]-p[0]+1,q[1]-p[1]); g.fillStyle=i%4===0||i%4===3?'#14211c':'#fff'; g.font=`800 ${(q[1]-p[1])*.74}px "Barlow Condensed",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,(p[0]+q[0])/2,(p[1]+q[1])/2+1); });
    // çizgiler
    g.strokeStyle='rgba(255,255,255,.88)'; g.lineWidth=Math.max(1.5,this.F/260); g.lineJoin='round';
    this.poly([[-HALF,55],[-HALF,0],[HALF,0],[HALF,55]]); g.stroke(); this.poly([[-20.2,0],[-20.2,16.5],[20.2,16.5],[20.2,0]]); g.stroke(); this.poly([[-9.2,0],[-9.2,5.5],[9.2,5.5],[9.2,0]]); g.stroke();
    const arc=[]; for(let i=0;i<=16;i++){ const t=.65+i/16*(Math.PI-1.3); arc.push([Math.cos(t)*9.15,11+Math.sin(t)*9.15]); } this.poly(arc); g.stroke();
    this.poly([[-60,52.5],[60,52.5]]); g.stroke(); { const p=this.pr(0,11); g.fillStyle='#fff'; g.beginPath(); g.ellipse(p[0],p[1],p[2]*.2,p[2]*.13,0,0,7); g.fill(); }
    this.net();
    if (s.save&&s.ball.st==='fly'&&s.ft>.12&&!s.over) { const p=this.pr(s.ball.end[0],0,s.ball.ez),r=p[2]*(1.7-clamp(s.ball.d/s.ball.L,0,1)*1.1); g.strokeStyle='#ffef9e'; g.lineWidth=3; g.beginPath(); g.arc(p[0],p[1],r,0,7); g.stroke(); }
    // hedef işaretleri
    const bl=s.ball; if (bl.st==='held'&&!s.auto&&!s.over&&!s.save) { const h=s.frozen?bl:bl.h,p=this.pr(h.x,h.y); g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.ellipse(p[0],p[1],p[2]*(1.05+Math.sin(performance.now()/160)*.1),p[2]*.72,0,0,7); g.stroke(); if(bl.h.dash>0){ const q=this.pr(bl.h.dx,bl.h.dy); g.beginPath(); g.ellipse(q[0],q[1],q[2]*.5,q[2]*.34,0,0,7); g.stroke(); } }
    const items=[...s.ps,{ball:true,x:bl.x,y:bl.y+.05,z:bl.z}].sort((p,q)=>p.y-q.y);
    for(const it of items) it.ball?this.ball(it):this.player(it);
    if (this.touch&&this.touch.length>1&&bl.st==='held'&&!s.save) { const p=this.pr(bl.x,bl.y); g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=5; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); g.moveTo(p[0],p[1]); const t=this.touch; for(let i=0;i<t.length;i++) { const q=this.ground(t[i][0],t[i][1]); if(q&&Math.hypot(q[0]-bl.x,q[1]-bl.y)<2) continue; g.lineTo(t[i][0],t[i][1]); } g.stroke(); const e=t.at(-1); g.fillStyle='#ff5c43'; g.beginPath(); g.arc(e[0],e[1],8,0,7); g.fill(); g.lineCap='butt'; }
    if (s.conf) for(const c of s.conf) { c.y+=c.v/60; if(c.y>H_) c.y=-10; g.fillStyle=c.c; g.save(); g.translate(c.x,c.y); g.rotate(c.a+s.ot*4); g.fillRect(-4,-2.5,8,5); g.restore(); }
    for (const f of s.fx) if(!s.auto) { const k=Math.min(1,f.t*7), e=f.t>f.d-.25?(f.d-f.t)*4:1; g.globalAlpha=clamp(e,0,1); g.font=`800 ${Math.min(76,W_*.15)*(1.35-.35*k)}px "Barlow Condensed",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=9; g.strokeStyle='#0c2a22'; g.strokeText(f.txt,W_/2,H_*.7); g.fillStyle='#fff'; g.fillText(f.txt,W_/2,H_*.7); g.globalAlpha=1; }
    if (!s.auto&&!s.frozen&&!s.save&&!s.over) { g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(16,H_-14,W_-32,5); g.fillStyle='#fff'; g.fillRect(16,H_-14,(W_-32)*clamp(1-s.t/s.limit,0,1),5); }
    g.restore();
  }
  net() {
    const g=this.g,s=this.s,D=-2.1,b=s.ball, bul=(x,z)=>b.in&&b.y<-1?-.7*Math.exp(-((x-b.x)**2+(z-b.z-.3)**2)/1.2):0;
    g.strokeStyle='rgba(255,255,255,.38)'; g.lineWidth=1;
    for(let i=0;i<=16;i++){ const x=-GW+i*GW/8; const l=[]; for(let j=0;j<=6;j++){const z=GH*j/6; l.push([x,D+bul(x,z)+j*.12,z]);} l.push([x,0,GH]); this.poly(l); g.stroke(); }
    for(let j=0;j<=6;j++){ const z=GH*j/6,l=[[-GW,0,z]]; for(let i=0;i<=16;i++){const x=-GW+i*GW/8; l.push([x,D+bul(x,z)+j*.12,z]);} l.push([GW,0,z]); this.poly(l); g.stroke(); }
    g.strokeStyle='#fff'; g.lineWidth=Math.max(3,this.F/115); g.lineJoin='round'; this.poly([[-GW,0,0],[-GW,0,GH],[GW,0,GH],[GW,0,0]]); g.stroke();
  }
  ball(o){ const g=this.g,b=this.s.ball,sh=this.pr(b.x,b.y,0),p=this.pr(b.x,b.y,b.z+.22),r=Math.max(3.2,p[2]*.33);
    if(b.st==='fly') this.s.trail.forEach((t,i)=>{ const q=this.pr(t[0],t[1],t[2]+.2); g.fillStyle=`rgba(255,255,255,${i/60})`; g.beginPath(); g.arc(q[0],q[1],r*i/14,0,7); g.fill(); });
    g.fillStyle='rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sh[0]+b.z*3,sh[1]+1,r,r*.6,0,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(p[0],p[1],r,0,7); g.fill(); g.strokeStyle='#22302b'; g.lineWidth=1; g.stroke(); const an=(b.x+b.y)*2; g.fillStyle='#22302b'; for(let i=0;i<3;i++){ g.beginPath(); g.arc(p[0]+Math.cos(an+i*2.1)*r*.55,p[1]+Math.sin(an+i*2.1)*r*.55,r*.24,0,7); g.fill(); } }
  player(p) {
    const g=this.g,s=this.s,q=this.pr(p.x,p.y),u=q[2]*1.5/10, kit=p.gk?s.kitG:p.t?s.kitD:s.kitA, v=Math.hypot(p.vx,p.vy), sw=v>.4?Math.sin(p.ph*1.5):0, fs=p.fs||(p.fs=faceSpec(p.p.fs||p.p.i,p.p.c));
    // u: 1 birim = boyun yaklaşık 1/18'i
    g.save(); g.translate(q[0],q[1]); g.fillStyle='rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(u*3,0,u*7,u*3,0,0,7); g.fill(); g.scale(u,u);
    if (p.dive&&!s.over||p.dive&&s.res!=='goal'&&s.over) { const k=Math.min(1,p.dive*6)*Math.min(1,Math.abs(p.tx-(p.x0||0))/1.2); g.translate(0,-(p.z||0)*7-2*k); g.rotate((p.dir||1)*k*1.25); }
    if (p.joy) g.translate(0,-Math.abs(Math.sin(p.ph*1.2+p.x))*3);
    const L=(x1,y1,x2,y2,w,c)=>{ g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); }, ks=p.kick>0?3:0, dive=p.dive>0;
    L(-1.4,-7,-1.6+sw*2,-3.6,2.2,fs.skin); L(-1.6+sw*2,-3.6,-1.6+sw*2.5,-.6-Math.max(0,sw)*1.6,2.2,kit.c2); L(1.4,-7,1.6-sw*2+ks,-3.6-ks*.3,2.2,fs.skin); L(1.6-sw*2+ks,-3.6-ks*.3,1.6-sw*2.5+ks*1.4,-.6-Math.max(0,-sw)*1.6-ks*.5,2.2,kit.c2);
    const arm=p.joy||dive?-19:-9.5; L(-3,-13.4,-4.6-(dive?-2:sw*.8),arm,1.8,p.gk?kit.c1:fs.skin); L(3,-13.4,4.6+(dive?-2:-sw*.8),arm,1.8,p.gk?kit.c1:fs.skin);
    g.fillStyle=kit.sh; g.beginPath(); g.roundRect(-3.2,-9.2,6.4,3.6,1); g.fill(); g.fillStyle=kit.c1; g.beginPath(); g.roundRect(-3.6,-14.8,7.2,6.6,1.8); g.fill(); if(!p.gk&&kit.st){ g.fillStyle=kit.c2; kit.st===1?(g.fillRect(-2.2,-14.6,1.3,6.2),g.fillRect(.9,-14.6,1.3,6.2)):g.fillRect(-3.6,-12.4,7.2,1.8); } g.fillStyle='rgba(0,0,0,.14)'; g.fillRect(1.6,-14.4,2,6);
    // Hücum edenler kaleye (yukarı) bakar: kafanın arkası görünür.
    g.fillStyle=fs.skin; g.beginPath(); g.arc(0,-17,2.5,0,7); g.fill(); g.fillStyle=fs.hair; g.beginPath(); if(p.t===0) g.arc(0,-17.4,2.55,0,7); else g.arc(0,-17.7,2.55,Math.PI,0); if(fs.st!==4) g.fill();
    g.restore();
    if (p.t===0&&!s.auto&&!s.save&&s.ball.h===p) { g.font='600 12px Barlow,sans-serif'; g.textAlign='center'; const n=p.p.n.split(' ').slice(1).join(' '), y=q[1]+u*5+9; g.lineWidth=3; g.strokeStyle='rgba(10,35,28,.8)'; g.strokeText(n,q[0],y); g.fillStyle='#fff'; g.fillText(n,q[0],y); }
  }
}

// Forma renkleri: rakiple karışmasın diye deplasman takımı gerekirse ikinci rengini giyer.
function kits(att,def,home) {
  const K=(a,b,id)=>({c1:a,c2:b,sh:lum(a)>.6?shade(b,-.1):shade(a,-.45),st:hash(id)%3}), first=home, sec=att===home?def:att, k1=K(first.c1,first.c2,first.id);
  const alt=[[sec.c1,sec.c2],[sec.c2,sec.c1],['#f6f7f8',sec.c1],['#17181c',sec.c1]].find(([c])=>cdist(c,first.c1)>140&&cdist(c,'#2d8138')>95)||['#f6f7f8','#17181c'], k2=K(alt[0],alt[1],sec.id);
  const gkc=['#c8f23a','#ff8a1f','#b06cff','#19c6d8'].find(c=>cdist(c,k1.c1)>150&&cdist(c,k2.c1)>150)||'#c8f23a';
  return { kitA:att===home?k1:k2, kitD:att===home?k2:k1, kitG:{c1:gkc,c2:'#17181c',sh:'#17181c',st:0} };
}

// Sesler WebAudio ile üretilir, dosya yoktur.
const Snd = {
  on:true, ac:null,
  init(){ if(!this.on) return null; try{ this.ac??=new (window.AudioContext||window.webkitAudioContext)(); if(this.ac.state==='suspended') this.ac.resume(); }catch{} return this.ac; },
  noise(d,f,v,q=1,at=.01){ const a=this.init(); if(!a) return; const n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0); for(let i=0;i<n;i++) c[i]=Math.random()*2-1; const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime; s.buffer=b; fl.type='bandpass'; fl.frequency.value=f; fl.Q.value=q; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+at); g.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(fl).connect(g).connect(a.destination); s.start(); },
  tone(f,d,v,ty='sine',w=0,f2){ const a=this.init(); if(!a) return; const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+w; o.type=ty; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(a.destination); o.start(t); o.stop(t+d); },
  kick(v){ this.tone(150,.12,.35*v,'sine',0,55); this.noise(.05,1400,.12*v); }, post(){ this.tone(820,.5,.2,'triangle'); }, save(){ this.noise(.12,500,.3); this.ooh(); },
  whistle(){ this.tone(2350,.16,.07,'square'); this.tone(2350,.4,.07,'square',.2); }, goal(ok){ if(ok) { this.noise(2.6,750,.5,.6,.25); this.noise(2.2,1500,.2,.7,.35); } else this.noise(1,350,.18,.7,.2); }, ooh(){ this.noise(.9,480,.22,.9,.15); }
};
