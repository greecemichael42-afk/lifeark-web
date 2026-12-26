/* =====================================================================
   Life Ark — seasonal layer (Christmas 2026 → 31 Jan 2027; the bundle offer itself ends 7 Jan)
   Loaded by the date-gated loader at the top of site.js. Additive only:
   snow with depth over every hero, a night grade + a living Christmas
   tree on the homepage hero, gift-wrapped covers that untie themselves
   on the books hero, a gold sheen across covers, and the relationships
   bundle (tree, two books as gifts, split-flap countdown, gift option).
   ===================================================================== */
(function(){
'use strict';
if(window.__lifearkXmas) return; window.__lifearkXmas=true;

var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var small=matchMedia('(max-width:700px)').matches;
var root=document.documentElement;
root.classList.add('xmas');
var snowOff=false; try{ snowOff=localStorage.getItem('lifeark-snow')==='off'; }catch(_){}
if(snowOff) root.classList.add('xm-nosnow');
var R=Math.random, TAU=Math.PI*2;
var XQ=null; var END=Date.UTC(2027,0,7,21,59,59);           // 7 Jan 2027, 23:59:59 Cairo
var GIFT_WIRED=true;                            // gift delivery (dedication email) needs a backend update first
var ORDER_ENDPOINT='https://script.google.com/macros/s/AKfycbw9g6PGoRBuyK1nep1U45EoSBAI0ZUKjI2wXaTdV7Iv-7HWHz-tJNj_yWPSWD4ZBElg/exec'; // same book-delivery web app as site.js

function el(tag,cls,html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function onVisible(node,cb,th){ var io=new IntersectionObserver(function(es){ es.forEach(function(e){ cb(e.isIntersecting,e); }); },{threshold:th||0}); io.observe(node); return io; }
var pointer={x:.5,y:.5};
addEventListener('pointermove',function(e){ pointer.x=e.clientX/innerWidth; pointer.y=e.clientY/innerHeight; },{passive:true});
addEventListener('touchmove',function(e){ var t=e.touches[0]; if(t){ pointer.x=t.clientX/innerWidth; pointer.y=t.clientY/innerHeight; } },{passive:true});
// phones: tilting the device moves the snow and the tree the way the mouse does on a laptop (where the browser allows it without a prompt)
if(window.DeviceOrientationEvent && !(typeof DeviceOrientationEvent.requestPermission==='function')) addEventListener('deviceorientation',function(e){ if(e.gamma==null) return; pointer.x=Math.max(0,Math.min(1,.5+e.gamma/50)); pointer.y=Math.max(0,Math.min(1,.5+((e.beta||45)-45)/60)); },{passive:true});
var lastScroll=scrollY, scrollKick=0;
addEventListener('scroll',function(){ scrollKick+=scrollY-lastScroll; lastScroll=scrollY; },{passive:true});

/* ---------- sprites ---------- */
function glowSprite(size,stops){ var c=document.createElement('canvas'); c.width=c.height=size; var g=c.getContext('2d'); var gr=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2); stops.forEach(function(s){ gr.addColorStop(s[0],s[1]); }); g.fillStyle=gr; g.fillRect(0,0,size,size); return c; }
function sphereSprite(size,base,dark,hi){ var c=document.createElement('canvas'); c.width=c.height=size; var g=c.getContext('2d'), r=size/2;
  var gr=g.createRadialGradient(r*.72,r*.62,r*.05,r,r,r); gr.addColorStop(0,hi); gr.addColorStop(.28,base); gr.addColorStop(1,dark);
  g.fillStyle=gr; g.beginPath(); g.arc(r,r,r*.96,0,TAU); g.fill();
  var rim=g.createRadialGradient(r*1.25,r*1.35,r*.2,r,r,r); rim.addColorStop(0,'rgba(255,240,200,.0)'); rim.addColorStop(.85,'rgba(255,230,170,.0)'); rim.addColorStop(1,'rgba(255,230,170,.55)');
  g.fillStyle=rim; g.beginPath(); g.arc(r,r,r*.96,0,TAU); g.fill();
  g.fillStyle='rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(r*.66,r*.52,r*.16,r*.09,-.6,0,TAU); g.fill();
  return c; }

/* =====================================================================
   SNOW — three depths, wind gusts, pointer + scroll parallax
   ===================================================================== */
var SPR=null;
function snowSprites(){ if(SPR) return SPR;
  SPR={ far:glowSprite(16,[[0,'rgba(255,255,255,1)'],[.35,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]),
        mid:glowSprite(32,[[0,'rgba(255,255,255,1)'],[.3,'rgba(240,247,255,.8)'],[1,'rgba(230,240,255,0)']]),
        near:glowSprite(96,[[0,'rgba(255,255,255,.55)'],[.55,'rgba(235,244,255,.42)'],[.8,'rgba(225,238,255,.16)'],[1,'rgba(225,238,255,0)']]),
        gold:glowSprite(96,[[0,'rgba(255,236,190,.6)'],[.55,'rgba(250,214,150,.4)'],[.8,'rgba(240,200,130,.14)'],[1,'rgba(240,200,130,0)']]),
        star:glowSprite(24,[[0,'rgba(255,255,255,1)'],[.25,'rgba(220,232,255,.7)'],[1,'rgba(200,220,255,0)']]) };
  return SPR; }

function Snow(host,opt){
  opt=opt||{};
  var cv=el('canvas','xm-snow'); cv.setAttribute('aria-hidden','true'); host.appendChild(cv);
  var ctx=cv.getContext('2d'), S=snowSprites(), W=0,H=0,dpr=1, flakes=[], stars=[], shoot=null, nextShoot=4000, running=false, visible=false, last=0, px=.5, py=.5;
  function size(){ var r=host.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1, small?1.5:2); W=Math.max(1,r.width); H=Math.max(1,r.height); cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); seed(); }
  function mk(layer){ var f={l:layer,x:R()*W,y:R()*H,ph:R()*TAU,gold:false};
    if(layer===0){ f.r=.7+R()*1.1; f.vy=16+R()*16; f.a=.35+R()*.45; f.z=.15+R()*.2; f.amp=6+R()*8; }
    else if(layer===1){ f.r=1.6+R()*2.2; f.vy=34+R()*30; f.a=.55+R()*.4; f.z=.45+R()*.25; f.amp=12+R()*14; }
    else { f.r=9+R()*17; f.vy=74+R()*60; f.a=.14+R()*.2; f.z=.85+R()*.5; f.amp=22+R()*26; f.gold=R()<.22; }
    return f; }
  function seed(){ var d=(opt.density||1)*(small?1.7:1), area=W*H, n0=Math.min(240,area/5200*d), n1=Math.min(110,area/13000*d), n2=Math.min(26,area/78000*d), i;
    flakes=[]; for(i=0;i<n0;i++) flakes.push(mk(0)); for(i=0;i<n1;i++) flakes.push(mk(1)); for(i=0;i<n2;i++) flakes.push(mk(2));
    stars=[]; if(opt.stars){ var ns=small?70:90; for(i=0;i<ns;i++) stars.push({x:R()*W,y:R()*H*.46,r:.5+R()*1.3,ph:R()*TAU,sp:.6+R()*2.2}); } }
  function frame(t){ if(!running) return; requestAnimationFrame(frame);
    var dt=Math.min(.05,(t-last)/1000||0); last=t;
    px+=(pointer.x-px)*.04; py+=(pointer.y-py)*.04;
    var wind=(Math.sin(t*.00013)*.6+Math.sin(t*.00041+1.7)*.4)*46 + Math.max(0,Math.sin(t*.00007+.8))*38;
    var kick=scrollKick; scrollKick=0;
    ctx.clearRect(0,0,W,H);
    var i,f,s,sz,x,y;
    if(stars.length){ for(i=0;i<stars.length;i++){ s=stars[i]; ctx.globalAlpha=.25+.75*Math.pow(.5+.5*Math.sin(t*.001*s.sp+s.ph),3); sz=s.r*7; ctx.drawImage(S.star,s.x-sz/2+(px-.5)*-8,s.y-sz/2,sz,sz); }
      nextShoot-=dt*1000; if(nextShoot<=0 && !shoot){ shoot={x:W*(.25+R()*.6),y:H*(.04+R()*.16),vx:-(380+R()*240),vy:120+R()*90,life:0,max:.9+R()*.4}; nextShoot=7000+R()*9000; }
      if(shoot){ shoot.life+=dt; shoot.x+=shoot.vx*dt; shoot.y+=shoot.vy*dt; var k=1-shoot.life/shoot.max; if(k<=0) shoot=null; else { var tx=shoot.x-shoot.vx*.16, ty=shoot.y-shoot.vy*.16, gr=ctx.createLinearGradient(shoot.x,shoot.y,tx,ty); gr.addColorStop(0,'rgba(255,250,230,'+(.95*k)+')'); gr.addColorStop(1,'rgba(255,240,200,0)'); ctx.globalAlpha=1; ctx.strokeStyle=gr; ctx.lineWidth=1.8; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(shoot.x,shoot.y); ctx.lineTo(tx,ty); ctx.stroke(); ctx.globalAlpha=k; ctx.drawImage(S.star,shoot.x-9,shoot.y-9,18,18); } } }
    for(i=0;i<flakes.length;i++){ f=flakes[i];
      f.ph+=dt*(.6+f.z); f.x+=(wind*(.25+f.z)+Math.cos(f.ph)*f.amp)*dt; f.y+=f.vy*dt - kick*f.z*.32;
      if(f.y>H+f.r*2){ f.y=-f.r*2; f.x=R()*W; } else if(f.y<-f.r*3){ f.y=H+f.r; }
      if(f.x>W+40) f.x=-40; else if(f.x<-40) f.x=W+40;
      x=f.x+(px-.5)*f.z*-70; y=f.y+(py-.5)*f.z*-34; sz=f.r*2*(f.l===2?1:2.2);
      ctx.globalAlpha=f.a*(f.l===0?(.7+.3*Math.sin(f.ph*2.3)):1);
      ctx.drawImage(f.l===0?S.far:f.l===1?S.mid:(f.gold?S.gold:S.near), x-sz/2, y-sz/2, sz, sz); }
    ctx.globalAlpha=1; }
  function sync(){ var want=visible && !document.hidden && !root.classList.contains('xm-nosnow') && !reduce; if(want&&!running){ running=true; last=performance.now(); requestAnimationFrame(frame); } else if(!want) running=false; }
  size(); cv.classList.add('on');
  var rt; addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(size,160); });
  onVisible(host,function(v){ visible=v; sync(); });
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('xm-snow-toggle',sync);
  return {sync:sync};
}

/* =====================================================================
   SPARKS — gold glints, used when a gift opens
   ===================================================================== */
function Sparks(cv){
  var ctx=cv.getContext('2d'), P=[], running=false, last=0, dpr=1, W=0,H=0, G=glowSprite(32,[[0,'rgba(255,252,236,1)'],[.3,'rgba(255,226,160,.85)'],[1,'rgba(240,200,130,0)']]);
  function size(){ var r=cv.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  function frame(t){ var dt=Math.min(.05,(t-last)/1000||0); last=t; ctx.clearRect(0,0,W,H); ctx.globalCompositeOperation='lighter';
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.life+=dt; if(p.life>=p.max){ P.splice(i,1); continue; }
      p.vy+=260*dt; p.vx*=.985; p.x+=p.vx*dt; p.y+=p.vy*dt; var k=1-p.life/p.max, s=p.s*(.5+k);
      ctx.globalAlpha=k*(.6+.4*Math.sin(p.life*30+p.ph)); ctx.drawImage(G,p.x-s/2,p.y-s/2,s,s);
      if(p.glint){ ctx.globalAlpha=k; ctx.strokeStyle='rgba(255,246,220,.9)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(p.x-s*.7,p.y); ctx.lineTo(p.x+s*.7,p.y); ctx.moveTo(p.x,p.y-s*.7); ctx.lineTo(p.x,p.y+s*.7); ctx.stroke(); } }
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    if(P.length) requestAnimationFrame(frame); else running=false; }
  size(); addEventListener('resize',size);
  return { size:size, burst:function(x,y,n,pow){ if(reduce) return; pow=pow||1; for(var i=0;i<n;i++){ var a=R()*TAU, v=(60+R()*240)*pow; P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*pow,life:0,max:.7+R()*.9,s:5+R()*11,ph:R()*TAU,glint:R()<.3}); }
      if(!running){ running=true; last=performance.now(); requestAnimationFrame(frame); } } };
}

/* =====================================================================
   THE TREE — a turning, three-dimensional Christmas tree drawn in light:
   layered boughs with frost, a garland of warm lights that climbs it,
   glass ornaments, a velvet bow and the star on top.
   ===================================================================== */
function Tree(cv,opt){
  opt=opt||{};
  var ctx=cv.getContext('2d'), W=0,H=0,dpr=1, running=false, visible=false, last=0, started=0, ang=R()*TAU, spd=.24, spdT=.24, pxs=.5;
  var NF=small?2400:(opt.dense?3400:2600), TIERS=7, fol=[], lights=[], balls=[], i;
  var GREENS=[]; for(i=0;i<28;i++){ GREENS.push('hsl('+(152-i*.5)+','+(52-i*.4)+'%,'+(6+i*1.25)+'%)'); }
  var GL={ warm:glowSprite(48,[[0,'rgba(255,250,230,1)'],[.18,'rgba(255,214,130,.95)'],[.5,'rgba(255,170,70,.28)'],[1,'rgba(255,150,50,0)']]),
           white:glowSprite(48,[[0,'rgba(255,255,255,1)'],[.2,'rgba(220,235,255,.9)'],[.5,'rgba(170,200,255,.25)'],[1,'rgba(160,190,255,0)']]),
           red:glowSprite(48,[[0,'rgba(255,235,225,1)'],[.2,'rgba(255,90,80,.9)'],[.5,'rgba(220,40,50,.26)'],[1,'rgba(200,30,40,0)']]),
           halo:glowSprite(256,[[0,'rgba(255,248,224,1)'],[.1,'rgba(255,226,160,.8)'],[.32,'rgba(240,200,130,.26)'],[.62,'rgba(170,195,255,.07)'],[1,'rgba(160,190,255,0)']]) };
  var SPH=[ sphereSprite(64,'#c8203a','#4a0612','#ff9aa6'), sphereSprite(64,'#e2b659','#6e4c12','#fff3cf'), sphereSprite(64,'#dfe9f7','#6f84a6','#ffffff'), sphereSprite(64,'#27539c','#0a1a3c','#9cc2ff') ];
  function prof(y){ var s=(y*TIERS)%1; return (.05+.95*Math.pow(y,.9))*(.7+.3*s); }
  (function build(){ var y,a,rr,p,f;
    for(i=0;i<NF;i++){ y=Math.pow(R(),.55); p=prof(y); rr=p*(.3+.7*Math.sqrt(R())); fol.push({y:y+(rr/p)*.022,a:R()*TAU,r:rr,sh:R(),sz:1.3+R()*2.4,frost:(rr>p*.84 && R()<.2)}); }
    var NL=170; for(i=0;i<NL;i++){ f=i/NL; y=.07+f*.9; lights.push({f:f,y:y,a:f*TAU*8.5+R()*.25,r:prof(y)*1.02,ph:R()*TAU,k:R()<.14?'white':(R()<.12?'red':'warm'),sz:.8+R()*.6}); }
    var NB=30; for(i=0;i<NB;i++){ f=(i+.5)/NB; y=.17+f*.8; balls.push({y:y,a:i*2.39996,r:prof(y)*1.04,c:i%4,sz:(.026+R()*.014),ph:R()*TAU}); } })();
  function size(){ var r=cv.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1, small?1.5:2); W=Math.max(1,r.width); H=Math.max(1,r.height); cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); if(!running) draw(performance.now()); }
  function starPath(cx,cy,ro,ri,rot){ ctx.beginPath(); for(var k=0;k<10;k++){ var r=k%2?ri:ro, a=rot+k*Math.PI/5-Math.PI/2; ctx[k?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r); } ctx.closePath(); }
  function bow(cx,cy,s,k){ if(k<=0) return; ctx.save(); ctx.translate(cx,cy); ctx.scale(s*k,s*k);
    var g=ctx.createLinearGradient(0,-1,0,1.4); g.addColorStop(0,'#e33a52'); g.addColorStop(.5,'#b3182f'); g.addColorStop(1,'#5e0a18');
    ctx.fillStyle=g; ctx.strokeStyle='rgba(240,206,142,.85)'; ctx.lineWidth=.045; ctx.lineJoin='round';
    // tails
    ctx.beginPath(); ctx.moveTo(-.1,.05); ctx.bezierCurveTo(-.5,.6,-.7,1.1,-.86,1.6); ctx.lineTo(-.5,1.42); ctx.lineTo(-.34,1.7); ctx.bezierCurveTo(-.2,1.1,0,.6,.1,.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(.1,.05); ctx.bezierCurveTo(.5,.6,.7,1.1,.86,1.6); ctx.lineTo(.5,1.42); ctx.lineTo(.34,1.7); ctx.bezierCurveTo(.2,1.1,0,.6,-.1,.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    // loops
    ctx.beginPath(); ctx.moveTo(0,0); ctx.bezierCurveTo(-.5,-.9,-1.7,-.75,-1.55,-.02); ctx.bezierCurveTo(-1.45,.6,-.5,.45,0,0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.bezierCurveTo(.5,-.9,1.7,-.75,1.55,-.02); ctx.bezierCurveTo(1.45,.6,.5,.45,0,0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(60,4,14,.45)'; ctx.beginPath(); ctx.ellipse(-.86,-.1,.36,.2,-.25,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(.86,-.1,.36,.2,.25,0,TAU); ctx.fill();
    // knot
    var kg=ctx.createLinearGradient(-.25,-.25,.25,.25); kg.addColorStop(0,'#f0566c'); kg.addColorStop(1,'#8c1024'); ctx.fillStyle=kg; ctx.beginPath(); ctx.ellipse(0,0,.26,.3,0,0,TAU); ctx.fill(); ctx.stroke();
    ctx.restore(); }
  function draw(t){
    var dt=Math.min(.05,(t-last)/1000||0); last=t;
    var el=reduce?99999:(started?t-started:0);
    pxs+=(pointer.x-pxs)*.05; spd+=(spdT-spd)*.04; ang+=spd*dt;
    var S=H*.8, top=H*.135, cx=W/2+(pxs-.5)*-10, Rpx=Math.min(S*.4,W*.44);
    var grow=Math.min(1,el/1900), lit=Math.max(0,Math.min(1,(el-1300)/2400)), starK=Math.max(0,Math.min(1,(el-3300)/900)), bowK=Math.max(0,Math.min(1,(el-2900)/500));
    bowK=bowK<1?bowK*(1.7-.7*bowK):1;
    ctx.clearRect(0,0,W,H);
    // pool of light on the ground + trunk
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.5*lit+.12; ctx.drawImage(GL.halo,cx-Rpx*1.5,top+S-Rpx*.42,Rpx*3,Rpx*.84); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
    var tg=ctx.createLinearGradient(cx-10,0,cx+10,0); tg.addColorStop(0,'#1c0f08'); tg.addColorStop(.5,'#4a2c18'); tg.addColorStop(1,'#140a05'); ctx.fillStyle=tg; ctx.fillRect(cx-S*.022,top+S*.97,S*.044,S*.075);
    // dark body so the boughs never read as see-through
    ctx.beginPath(); var st=70,k,y; for(k=0;k<=st;k++){ y=k/st; if(1-y>grow*1.04) continue; ctx.lineTo(cx-prof(y)*Rpx*.93, top+y*S+prof(y)*Rpx*.05); } for(k=st;k>=0;k--){ y=k/st; if(1-y>grow*1.04) continue; ctx.lineTo(cx+prof(y)*Rpx*.93, top+y*S+prof(y)*Rpx*.05); }
    ctx.closePath(); var bg=ctx.createLinearGradient(cx-Rpx,0,cx+Rpx,0); bg.addColorStop(0,'#02100a'); bg.addColorStop(.45,'#0a2a1b'); bg.addColorStop(1,'#020d08'); ctx.fillStyle=bg; ctx.fill();
    var pass,f,th,x,z,kk,X,Y,sz,a,b,c;
    for(pass=0;pass<2;pass++){
      // boughs
      for(i=0;i<fol.length;i++){ f=fol[i]; if(1-f.y>grow*1.04) continue; th=f.a+ang; z=Math.sin(th)*f.r; if((z<0)!==(pass===0)) continue; x=Math.cos(th)*f.r; kk=1+z*.2; X=cx+x*Rpx*kk; Y=top+f.y*S-z*Rpx*.15; sz=f.sz*kk*(S/520);
        if(f.frost){ ctx.fillStyle=pass?'rgba(236,246,255,.92)':'rgba(190,210,235,.5)'; ctx.fillRect(X,Y,sz*1.1,sz*.9); }
        else { c=Math.max(0,Math.min(27,(4+f.sh*13+(z/f.r||0)*5+(pass?5:0)+lit*3)|0)); ctx.fillStyle=GREENS[c]; ctx.fillRect(X,Y,sz*1.5,sz); } }
      // garland of lights
      ctx.globalCompositeOperation='lighter';
      for(i=0;i<lights.length;i++){ b=lights[i]; if(1-b.f>lit*1.02) continue; th=b.a+ang; z=Math.sin(th)*b.r; if((z<0)!==(pass===0)) continue; x=Math.cos(th)*b.r; kk=1+z*.2; X=cx+x*Rpx*kk; Y=top+b.y*S-z*Rpx*.15;
        a=(.5+.5*Math.pow(.5+.5*Math.sin(t*.0032+b.ph),2))*(pass?1:.32); sz=(S/26)*b.sz*kk*(pass?1:.7); ctx.globalAlpha=a; ctx.drawImage(GL[b.k],X-sz/2,Y-sz/2,sz,sz); }
      ctx.globalCompositeOperation='source-over';
      // ornaments
      for(i=0;i<balls.length;i++){ b=balls[i]; var pop=Math.max(0,Math.min(1,(grow*1.04-(1-b.y))*5)); if(pop<=0) continue; pop=pop<1?pop*(1.6-.6*pop):1;
        th=b.a+ang+Math.sin(t*.0014+b.ph)*.035; z=Math.sin(th)*b.r; if((z<0)!==(pass===0)) continue; x=Math.cos(th)*b.r; kk=1+z*.2; X=cx+x*Rpx*kk; Y=top+b.y*S-z*Rpx*.15+S*.018; sz=S*b.sz*kk*pop;
        ctx.globalAlpha=pass?1:.5; ctx.fillStyle='#caa24e'; ctx.fillRect(X-sz*.16,Y-sz*1.18,sz*.32,sz*.26); ctx.drawImage(SPH[b.c],X-sz,Y-sz,sz*2,sz*2);
        if(pass){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.35*lit*(.6+.4*Math.sin(t*.002+b.ph)); ctx.drawImage(GL.warm,X-sz*2,Y-sz*2,sz*4,sz*4); ctx.globalCompositeOperation='source-over'; } }
      ctx.globalAlpha=1;
    }
    // bow + star
    var sy=top-S*.012, sr=S*.058;
    bow(cx,top+S*.05,S*.046,bowK);
    if(starK>0){ var pulse=1+.06*Math.sin(t*.003), ig=starK<1?starK*(2.2-1.2*starK):1;
      ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.9*starK; var hs=sr*11*ig*pulse; ctx.drawImage(GL.halo,cx-hs/2,sy-hs/2,hs,hs);
      for(k=0;k<4;k++){ var ra=k*Math.PI/2+Math.sin(t*.0004)*.12+(k%2?0:0), len=sr*(k%2?3.2:5.4)*ig*(1+.12*Math.sin(t*.0026+k)), lg=ctx.createLinearGradient(cx-Math.cos(ra)*len,sy-Math.sin(ra)*len,cx+Math.cos(ra)*len,sy+Math.sin(ra)*len); lg.addColorStop(0,'rgba(255,240,200,0)'); lg.addColorStop(.5,'rgba(255,250,230,.95)'); lg.addColorStop(1,'rgba(255,240,200,0)');
        if(k<2){ ctx.strokeStyle=lg; ctx.lineWidth=Math.max(1,sr*.07); ctx.beginPath(); ctx.moveTo(cx-Math.cos(ra)*len,sy-Math.sin(ra)*len); ctx.lineTo(cx+Math.cos(ra)*len,sy+Math.sin(ra)*len); ctx.stroke(); } }
      ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
      var sg=ctx.createRadialGradient(cx-sr*.2,sy-sr*.25,0,cx,sy,sr*1.1); sg.addColorStop(0,'#fffbe6'); sg.addColorStop(.45,'#f6d581'); sg.addColorStop(1,'#b3862a');
      starPath(cx,sy,sr*ig*pulse,sr*.44*ig*pulse,Math.sin(t*.0006)*.08); ctx.fillStyle=sg; ctx.shadowColor='rgba(255,226,160,.9)'; ctx.shadowBlur=sr*.9; ctx.fill(); ctx.shadowBlur=0; ctx.strokeStyle='rgba(255,250,230,.8)'; ctx.lineWidth=1; ctx.stroke(); }
  }
  function frame(t){ if(!running) return; draw(t); requestAnimationFrame(frame); }
  function sync(){ var want=visible && !document.hidden && !reduce; if(want&&!running){ running=true; if(!started) started=performance.now(); last=performance.now(); requestAnimationFrame(frame); } else if(!want) running=false; }
  size(); var rt; addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(size,160); });
  onVisible(cv,function(v){ visible=v; sync(); },.15);
  document.addEventListener('visibilitychange',sync);
  if(opt.interactive){ cv.addEventListener('pointermove',function(e){ var r=cv.getBoundingClientRect(); spdT=.24+((e.clientX-r.left)/r.width-.5)*2.6; }); ['pointerleave','pointerup','pointercancel'].forEach(function(ev){ cv.addEventListener(ev,function(){ spdT=.24; }); }); }
  return {draw:draw};
}

/* =====================================================================
   WIRING
   ===================================================================== */
var FLAKE_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 5.5l-2-2M12 5.5l2-2M12 18.5l-2 2M12 18.5l2 2M6.4 8.8L3.6 9.6M6.4 8.8L5.6 6M17.6 15.2l2.8-.8M17.6 15.2l.8 2.8M17.6 8.8l.8-2.8M17.6 8.8l2.8.8M6.4 15.2l-.8 2.8M6.4 15.2l-2.8-.8"/></svg>';
function addToggle(host){ var b=el('button','xm-toggle',FLAKE_SVG); b.type='button'; b.setAttribute('aria-label','تشغيل أو إيقاف الثلج'); b.title='الثلج';
  b.addEventListener('click',function(){ var off=root.classList.toggle('xm-nosnow'); try{ localStorage.setItem('lifeark-snow',off?'off':'on'); }catch(_){} document.dispatchEvent(new Event('xm-snow-toggle')); });
  host.appendChild(b); }

// 1) snow over every hero
var home=document.querySelector('.hero'), ph=document.querySelector('.page-hero');
if(home){ Snow(home,{stars:true}); if(!reduce) addToggle(home); }
if(ph){ Snow(ph,{}); if(!reduce) addToggle(ph); }

// 2) homepage hero: Christmas night + the tree
if(home){ var scrim=home.querySelector('.hero-scrim'), night=el('div','xm-night'), tint=el('div','xm-tint'); night.setAttribute('aria-hidden','true'); tint.setAttribute('aria-hidden','true');
  var after=scrim?scrim.nextSibling:home.firstChild; home.insertBefore(night,after); home.insertBefore(tint,after);
  var hc=el('canvas','xm-tree xm-tree-hero'); hc.setAttribute('aria-hidden','true'); home.insertBefore(hc,after); Tree(hc,{}); }

// 3) books hero fan: gift-wrapped covers that untie themselves, then a gold sheen forever
(function(){ var fan=document.getElementById('bookFan'); if(!fan) return;
  var covers=[].slice.call(fan.querySelectorAll('.hmcover'));
  covers.forEach(function(c){ var card=c.closest('.fan-card')||c, i=parseFloat(getComputedStyle(card).getPropertyValue('--i'))||0; var sh=el('i','xm-sheen'); sh.style.setProperty('--i',i); c.appendChild(sh); c._i=i; });
  if(reduce) return;
  var sp=el('canvas','xm-sparks'); sp.setAttribute('aria-hidden','true'); fan.appendChild(sp); var sparks=Sparks(sp);
  var wraps=covers.map(function(c,n){ var w=el('span','xm-wrap '+((c._i+(c.classList.contains('fs-b')?1:0))%2?'pb':'pa'),'<i class="door l"></i><i class="door r"></i><i class="flash"></i><i class="rib v"></i><i class="rib h"></i><i class="bow"></i><i class="knot"></i>'); w.setAttribute('aria-hidden','true'); w.style.setProperty('--xd',(c._i*.19)+'s'); c.appendChild(w); return w; });
  var done=false;
  function go(){ if(done) return; done=true; setTimeout(function(){ sparks.size();
    wraps.forEach(function(w,n){ w.classList.add('go'); var c=covers[n];
      setTimeout(function(){ var fr=sp.getBoundingClientRect(), r=c.getBoundingClientRect(); sparks.burst(r.left-fr.left+r.width/2, r.top-fr.top+r.height*.44, 22, small?.8:1); }, (c._i*.19+.72)*1000);
      setTimeout(function(){ w.remove(); }, (c._i*.19+1.9)*1000); }); }, 1750); }
  if(fan.classList.contains('in')) go(); else { var mo=new MutationObserver(function(){ if(fan.classList.contains('in')){ mo.disconnect(); go(); } }); mo.observe(fan,{attributes:true,attributeFilter:['class']}); }
})();
// sheen on the big covers down the page
[].forEach.call(document.querySelectorAll('.book-cover'),function(c){ if(c.querySelector('.bcimg')) c.appendChild(el('i','xm-sheen')); });

// 4) the relationships bundles — books.html only. One card per bundle (same build), sharing one order/gift flow below.
(function(){ if(!document.getElementById('orderModal') || Date.now()>END) return;
  var CHECK='<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
  var GIFT='<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2 9h20M12 9v12M12 9c-2.5 0-5-1-5-3.2S10 3 12 9zM12 9c2.5 0 5-1 5-3.2S14 3 12 9z"/></svg>';
  var BUNDLES=[
    { id:'bundle-2', before:'relations-4', keys:'relations-3,relations-4', covers:['relations-3','relations-4'], old:'700',
      name:'باندل العيد — سلسلة عن العلاقات: الكتاب الثالث + الكتاب الرابع — Christmas Bundle (Relationships Series, Books 3 + 4)',
      h3:['سلسلة عن العلاقات · الكتابان الجديدان معًا','The Relationships Series · The Two New Books Together'],
      sub:['في البدء كانت علاقة — الكتاب الثالث: أصبحتُ العالم الذي تخاف منه + الكتاب الرابع: دفعتُ نفسي ثمنًا','In the Beginning Was a Relationship — Book Three: I Became the World You Fear + Book Four: I Paid with Myself'],
      size:['٢٥ فصلًا — ٩٢٢ صفحة','25 chapters — 922 pages'], pill:['عرض العيد · ٣ + ٤','Christmas Offer · 3 + 4'],
      ref:'باندل العيد · الكتابان الثالث والرابع (500 ج.م / $50 للكتابين)' },
    { id:'bundle', before:'relations-2', keys:'relations-1,relations-2', covers:['relations-1','relations-2'], old:'600',
      name:'باندل العيد — سلسلة عن العلاقات: الكتاب الأول + الكتاب الثاني — Christmas Bundle (Relationships Series, Books 1 + 2)',
      h3:['سلسلة عن العلاقات · الكتابان معًا','The Relationships Series · Both Books Together'],
      sub:['في البدء كانت علاقة — الكتاب الأول + الكتاب الثاني: له الحق في ألا يختارني','In the Beginning Was a Relationship — Book One + Book Two: He Has the Right Not to Choose Me'],
      size:['٢٢ فصلًا — ٩١١ صفحة','22 chapters — 911 pages'], pill:['عرض العيد · ١ + ٢','Christmas Offer · 1 + 2'],
      ref:'باندل العيد (500 ج.م / $50 للكتابين)' }
  ].filter(function(b){ return document.getElementById(b.before); });
  if(!BUNDLES.length) return;
  var nav=document.querySelector('.subnav .wrap'), navFirst=nav?nav.firstChild:null, cur=null, open=function(){};
  BUNDLES.forEach(function(B){ var first=document.getElementById(B.before);
  var sec=el('section','svc xm-bundle-sec'); sec.id=B.id;
  sec.innerHTML='<div class="wrap"><div class="xm-bundle">'+
    '<div class="xb-stage" aria-hidden="true"><div class="xb-glow"></div><canvas class="xm-tree xb-tree"></canvas><div class="xb-floor"></div>'+
      '<div class="xb-books">'+
        '<span class="xb-bk b1"><span class="bk"></span><i class="sp"></i><i class="pg"></i><img src="assets/img/'+B.covers[0]+'-cover.jpg" alt="" /><i class="xm-sheen"></i></span>'+
        '<span class="xb-bk b2"><span class="bk"></span><i class="sp"></i><i class="pg"></i><img src="assets/img/'+B.covers[1]+'-cover.jpg" alt="" /><i class="xm-sheen"></i></span>'+
        '<span class="xb-tie"><i class="v"></i><i class="h"></i><i class="bow"></i><i class="knot"></i></span>'+
      '</div><canvas class="xb-spark"></canvas></div>'+
    '<div class="xb-info">'+
      '<div class="pt">'+GIFT.replace('<svg','<svg')+'<span class="lead-ar">عرض العيد · حتى ٧ يناير</span><span class="lead-en">Christmas offer · until 7 January</span></div>'+
      '<h3><span class="lead-ar">'+B.h3[0]+'</span><span class="lead-en">'+B.h3[1]+'</span></h3>'+
      '<p class="sub"><span class="lead-ar">'+B.sub[0]+'</span><span class="lead-en">'+B.sub[1]+'</span></p>'+
      '<ul>'+
        '<li>'+CHECK+'<span><span class="lead-ar">'+B.size[0]+'</span><span class="lead-en">'+B.size[1]+'</span></span></li>'+
        '<li>'+CHECK+'<span><span class="lead-ar">نسختان PDF تصلان على إيميلك بعد تأكيد الدفع</span><span class="lead-en">Two PDFs emailed to you once payment is confirmed</span></span></li>'+
        (GIFT_WIRED?'<li>'+CHECK+'<span><span class="lead-ar">ويمكن إرسالهما هدية باسمك إلى إيميل شخص آخر</span><span class="lead-en">Or send them as a gift, in your name, to someone else&rsquo;s email</span></span></li>':'')+
      '</ul>'+
      '<div class="xb-price"><s><span class="lead-ar">'+B.old+' ج.م</span><span class="lead-en">'+B.old+' EGP</span></s><b><span class="lead-ar">500 ج.م</span><span class="lead-en">500 EGP</span></b><span class="xb-usd xb-sep">/</span><span class="xb-usd">$50</span></div>'+
      '<div class="xb-count"></div>'+
      '<p class="xb-until"><span class="lead-ar">ينتهي العرض مع نهاية يوم ٧ يناير</span><span class="lead-en">The offer ends at the close of 7 January</span></p>'+
      '<div class="xb-buy"><button type="button" class="btn btn-gold" data-xb="buy"><span class="lead-ar">اطلب الكتابين</span><span class="lead-en">Order Both Books</span></button>'+
      (GIFT_WIRED?'<button type="button" class="btn btn-ghost" data-xb="gift">'+GIFT+'<span class="lead-ar">أرسلهما هدية</span><span class="lead-en">Send as a Gift</span></button>':'')+'</div>'+
    '</div></div></div>';
  first.parentNode.insertBefore(sec,first);
  if(nav){ var pill=el('a','xm-pill','<span class="lead-ar">'+B.pill[0]+'</span><span class="lead-en">'+B.pill[1]+'</span>'); pill.href='#'+B.id; nav.insertBefore(pill,navFirst); }
  Snow(sec,{density:.55});
  var card=sec.querySelector('.xm-bundle'), stage=sec.querySelector('.xb-stage'), books=sec.querySelector('.xb-books');
  Tree(sec.querySelector('.xb-tree'),{dense:true,interactive:true});
  var sparks=Sparks(sec.querySelector('.xb-spark'));
  var opened=false; onVisible(card,function(v){ if(!v||opened) return; opened=true; card.classList.add('in');
    setTimeout(function(){ card.classList.add('open'); sparks.size(); var r=stage.getBoundingClientRect(), c=sec.querySelector('.xb-spark').getBoundingClientRect(), b=books.getBoundingClientRect(); sparks.burst(b.left-c.left+b.width/2, b.top-c.top+b.height*.45, 46, small?1:1.25); }, reduce?0:1500); },.3);
  // the stage tilts with the pointer, so the books read as objects
  if(!reduce){ stage.addEventListener('pointermove',function(e){ var r=stage.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; books.style.setProperty('--ry',(-14+x*30)+'deg'); books.style.setProperty('--rx',(6-y*16)+'deg'); });
    ['pointerleave','pointerup','pointercancel'].forEach(function(ev){ stage.addEventListener(ev,function(){ books.style.removeProperty('--ry'); books.style.removeProperty('--rx'); }); }); }

  // split-flap countdown
  var units=[['d','يوم','days'],['h','ساعة','hours'],['m','دقيقة','min'],['s','ثانية','sec']], cards={}, cnt=sec.querySelector('.xb-count');
  units.forEach(function(u,n){ var f=el('div','fc','<div class="fc-card"><span class="t"></span><span class="b"></span><span class="ft"></span><span class="fb"></span></div><em><span class="lead-ar">'+u[1]+'</span><span class="lead-en">'+u[2]+'</span></em>'); cnt.appendChild(f); cards[u[0]]={c:f.firstChild,v:null}; if(n<3) cnt.appendChild(el('span','fc-sep',':')); });
  function setCard(o,v){ v=(v<10?'0':'')+v; if(o.v===v) return; var c=o.c, q=function(s){ return c.querySelector(s); }, old=o.v; o.v=v;
    if(old===null||reduce){ ['.t','.b','.ft','.fb'].forEach(function(s){ q(s).textContent=v; }); return; }
    q('.t').textContent=v; q('.ft').textContent=old; q('.b').textContent=old; q('.fb').textContent=v; c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
    clearTimeout(o.tm); o.tm=setTimeout(function(){ q('.b').textContent=v; q('.ft').textContent=v; c.classList.remove('flip'); },640); }
  function tick(){ var ms=Math.max(0,END-Date.now()), s=Math.floor(ms/1000); setCard(cards.d,Math.floor(s/86400)); setCard(cards.h,Math.floor(s%86400/3600)); setCard(cards.m,Math.floor(s%3600/60)); setCard(cards.s,s%60); }
  tick(); setInterval(tick,1000);
  sec.addEventListener('click',function(e){ var b=e.target.closest('[data-xb]'); if(b) open(b.getAttribute('data-xb'),B); });
  });

  // order / gift — rides the existing order modal without touching its code; `cur` is the bundle being ordered
  var modal=document.getElementById('orderModal'), form=document.getElementById('orderForm'), prod=document.getElementById('orderProduct'), feeAr=document.getElementById('orderFeeAr'), feeEn=document.getElementById('orderFeeEn'), mode='';
  function clean(){ mode=''; cur=null; var g=form.querySelector('.xm-giftfields'); if(g) g.remove(); var n=form.querySelector('.xm-preview-note'); if(n) n.remove(); }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-order]'); if(b && !b.hasAttribute('data-xb-proxy')) clean(); },true);
  open=function(kind,B){ var any=document.querySelector('[data-order]'); if(!any) return; any.setAttribute('data-xb-proxy',''); any.click(); any.removeAttribute('data-xb-proxy'); clean(); mode=kind; cur=B;
    prod.value=B.name+(kind==='gift'?' · هدية / Gift':'');
    if(feeAr) feeAr.textContent='حوّل قيمة الكتابين (500 ج.م / $50) إلى:'; if(feeEn) feeEn.textContent='Transfer the price of both books (500 EGP / $50) to:';
    if(kind==='gift'){ var g=el('div','xm-giftfields',
        '<div class="gh"><span class="lead-ar">بيانات الهدية</span><span class="lead-en">Gift details</span></div>'+
        '<div><label><span class="lead-ar">اسم من تُهدى إليه</span><span class="lead-en">Recipient&rsquo;s name</span></label><input type="text" name="gift_name" /></div>'+
        '<div><label><span class="lead-ar">بريده الإلكتروني</span><span class="lead-en">Recipient&rsquo;s email</span></label><input type="email" name="gift_email" placeholder="example@email.com" /></div>'+
        '<div><label><span class="lead-ar">كلمة إهداء (اختياري)</span><span class="lead-en">A dedication (optional)</span></label><textarea name="gift_note"></textarea></div>');
      var notes=form.querySelector('textarea[name="notes"]'); var slot=notes?notes.closest('div'):null; form.insertBefore(g,slot||form.lastElementChild); giftCard(g,form); }
    var card=modal.querySelector('.modal-card'); if(card) card.scrollTop=0; };
  // The bundle goes to the delivery backend as ONE order whose book is both keys joined by a comma
  // (backend v15+): Michael gets one email with one approve button, and that one press emails both books.
  document.addEventListener('submit',function(e){ if(e.target!==form || !mode || !cur) return; e.preventDefault(); e.stopImmediatePropagation();
    if(mode==='gift' && !GIFT_WIRED){ if(!form.querySelector('.xm-preview-note')){ var n=el('div','xm-preview-note','نسخة معاينة: إرسال الهدية لسه مش مفعّل.'); form.appendChild(n); n.scrollIntoView({block:'center',behavior:'smooth'}); } return; }
    var f=form, name=(f.fullname.value||'').trim(), wa=(f.whatsapp.value||'').trim(), email=(f.email.value||'').trim();
    var bad=function(x){ x.focus(); x.style.borderColor='#e0894f'; };
    if(!name){ bad(f.fullname); return; } if(!wa){ bad(f.whatsapp); return; }
    if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ bad(f.email); return; }
    var rc=f.querySelector('input[type=file][name="payment_receipt"]'); if(!rc || !rc.files || !rc.files.length){ if(rc){ bad(rc); rc.scrollIntoView({block:'center'}); } return; }
    var gift=null; if(mode==='gift'){ var gn=f.querySelector('[name=gift_name]'), ge=f.querySelector('[name=gift_email]'), gt=f.querySelector('[name=gift_note]');
      if(!gn || !(gn.value||'').trim()){ if(gn){ bad(gn); gn.scrollIntoView({block:'center'}); } return; }
      if(!ge || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((ge.value||'').trim())){ if(ge){ bad(ge); ge.scrollIntoView({block:'center'}); } return; }
      gift={ name:gn.value.trim(), email:ge.value.trim(), note:((gt&&gt.value)||'').trim().slice(0,400) }; }
    var file=rc.files[0], ref=(f.reference.value||'').trim()||'—';
    var B=cur, send=function(b64){ [B.keys].forEach(function(key){
        var payload={ name:gift?gift.name:name, email:gift?gift.email:email, whatsapp:wa, book:key, method:f.method.value, reference:ref+' · '+B.ref, receipt:b64?{ name:file.name, type:file.type, dataBase64:b64 }:null };
        if(gift){ payload.giftFrom=name; payload.giverEmail=email; payload.giftNote=gift.note; payload.reference+=' · هدية'; }
        try{ fetch(ORDER_ENDPOINT,{method:'POST',body:JSON.stringify(payload),mode:'no-cors'}).catch(function(){}); }catch(_){} });
      var v=document.getElementById('orderView'), d=document.getElementById('orderDone'); if(v) v.style.display='none'; if(d) d.style.display='block'; var c=modal.querySelector('.modal-card'); if(c) c.scrollTop=0; clean(); };
    var r=new FileReader(); r.onload=function(){ send(String(r.result).split(',')[1]||''); }; r.onerror=function(){ send(''); }; r.readAsDataURL(file);
  },true);
})();
/* =====================================================================
   5) STRING LIGHTS under the header — every page. Each bulb is a small
   pendulum: scrolling, the mouse or a finger passing by sets it swinging;
   a tap on a bulb flashes it with a soft chime.
   ===================================================================== */
(function(){ var hdr=document.getElementById('hdr'); if(!hdr) return;
  var cv=el('canvas','xm-lights'); cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
  var ctx=cv.getContext('2d'), W=0, H=small?96:132, dpr=1, B=[], running=false, last=0, top=0, t0=performance.now();
  var COLS=[[255,72,60],[255,198,88],[66,214,124],[96,164,255],[255,240,214]];
  var GL=COLS.map(function(c){ var s=c.join(','); return glowSprite(72,[[0,'rgba('+s+',.95)'],[.22,'rgba('+s+',.42)'],[1,'rgba('+s+',0)']]); });
  var SWAG=small?124:176, SAG=small?13:20, STEP=small?32:40, LEN=small?14:18, RAD=small?5.6:7.2, gar=document.createElement('canvas'), O=[], OL=LEN+RAD*2.25+(small?5:7), OR=RAD*1.45, OC=[['#fff6d0','#e3b84f','#6d4d12'],['#ffd6cf','#d2222c','#5a0a10'],['#ffffff','#b9c7da','#46546a']];
  function wireY(x){ var u=((x%SWAG)+SWAG)%SWAG/SWAG; return 13+SAG*4*u*(1-u); }
  function size(){ dpr=Math.min(window.devicePixelRatio||1,2); W=innerWidth; cv.width=W*dpr; cv.height=H*dpr; cv.style.height=H+'px'; ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.floor(W/STEP), off=(W-n*STEP)/2+STEP/2, old=B; B=[]; for(var i=0;i<n;i++){ var o=old[i]||{a:0,w:0,f:0}; B.push({x:off+i*STEP,a:o.a,w:o.w,f:o.f,c:i%COLS.length,ph:i*.83}); } var oo=O; O=[]; for(var ox=SWAG, oi=0; ox<W-12; ox+=SWAG, oi++){ var op=oo[oi]||{a:0,w:0}; O.push({x:ox,a:op.a,w:op.w,k:oi%3}); } buildGar(); }
  var px=-999, py=-999, pvx=0, lastPX=null, sc=0, lastY=scrollY, sub=document.querySelector('.subnav'), prose=document.querySelector('.article .article-prose'), lit=0;
  function readLit(){ if(!prose) return; var pr=prose.getBoundingClientRect(), p=Math.max(0,Math.min(1,(innerHeight*.62-pr.top)/Math.max(1,pr.height))), nl=p>=.985?B.length:Math.floor(p*B.length); if(nl>lit){ for(var k=lit;k<nl;k++){ var bb=B[B.length-1-k]; if(bb){ bb.f=1; bb.w+=(R()-.5)*3; } } } lit=nl; }
  addEventListener('pointermove',function(e){ if(lastPX!=null) pvx=pvx*.5+(e.clientX-lastPX)*.5; lastPX=e.clientX; px=e.clientX; py=e.clientY; },{passive:true});
  addEventListener('touchmove',function(e){ var t=e.touches[0]; if(!t) return; if(lastPX!=null) pvx=pvx*.5+(t.clientX-lastPX)*.5; lastPX=t.clientX; px=t.clientX; py=t.clientY; },{passive:true});
  addEventListener('touchend',function(){ lastPX=null; px=py=-999; },{passive:true});
  addEventListener('scroll',function(){ sc+=scrollY-lastY; lastY=scrollY; },{passive:true});
  var AC=null, NOTES=[523.25,587.33,659.25,783.99,880];
  function chime(i){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); var o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime; o.type='sine'; o.frequency.value=NOTES[i%NOTES.length]*2; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.05,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.9); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+.95); }catch(_){} }
  addEventListener('pointerdown',function(e){ var y=e.clientY-top; if(y<-6 || y>H+6) return; var best=null, bd=26*26;
    B.forEach(function(b,i){ var bx=b.x+Math.sin(b.a)*(LEN+RAD), by=wireY(b.x)+Math.cos(b.a)*(LEN+RAD), d=(bx-e.clientX)*(bx-e.clientX)+(by-y)*(by-y); if(d<bd){ bd=d; best=i; } });
    if(best!=null){ var b=B[best]; b.f=1; b.w+=(R()<.5?-1:1)*7; if(B[best-1]) B[best-1].w+=2.5; if(B[best+1]) B[best+1].w-=2.5; chime(best); wake(); } },{passive:true});
  function bow(g,x,y,z){ g.save(); g.translate(x,y); g.shadowColor='rgba(0,0,0,.5)'; g.shadowBlur=5; g.shadowOffsetY=2;
    [-1,1].forEach(function(d){ g.fillStyle='#8f1420'; g.beginPath(); g.moveTo(0,0); g.lineTo(d*z*.95,z*2); g.lineTo(d*z*.3,z*1.8); g.closePath(); g.fill(); });
    [-1,1].forEach(function(d){ var lg=g.createLinearGradient(0,-z,d*z*2,z*.5); lg.addColorStop(0,'#a5161f'); lg.addColorStop(.5,'#e8323c'); lg.addColorStop(1,'#9c121c'); g.fillStyle=lg; g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(d*z*1.2,-z*1.15,d*z*2.1,-z*.25,d*z*1.55,z*.5); g.bezierCurveTo(d*z*1.05,z*.75,d*z*.4,z*.3,0,0); g.fill(); g.shadowColor='transparent'; g.strokeStyle='rgba(255,170,160,.55)'; g.lineWidth=.7; g.beginPath(); g.moveTo(d*z*.35,-z*.3); g.quadraticCurveTo(d*z*1.2,-z*.8,d*z*1.6,-z*.1); g.stroke(); });
    var kg=g.createRadialGradient(-z*.1,-z*.1,0,0,0,z*.42); kg.addColorStop(0,'#fff3c8'); kg.addColorStop(.5,'#e9c56a'); kg.addColorStop(1,'#8a6a2c'); g.fillStyle=kg; g.beginPath(); g.arc(0,0,z*.4,0,TAU); g.fill(); g.restore(); }
  function buildGar(){ gar.width=Math.max(1,W*dpr); gar.height=H*dpr; var g=gar.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.lineCap='round'; var NL=small?8.5:11.5, x, y, a, l;
    [['#06140d',1.6,1.25,1.7],['#0e3320',1.25,1.08,1.7],['#1a5735',1,.92,2],['#2f8554',.8,.74,2.8],['#7cc59a',.6,.5,6]].forEach(function(p,k){ g.strokeStyle=p[0]; g.lineWidth=p[1]; g.shadowColor=k?'transparent':'rgba(0,0,0,.6)'; g.shadowBlur=k?0:8; g.shadowOffsetY=k?0:5; g.globalAlpha=k===4?.5:1; g.beginPath();
      for(x=-10;x<W+10;x+=p[3]*(.7+R()*.6)){ y=wireY(x)+(R()-.5)*(k<2?5:3)-(k>2?1.5:0); a=R()*TAU; l=NL*p[2]*(.5+R()*.65); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*l*1.2,y+Math.sin(a)*l*.78); } g.stroke(); });
    g.globalAlpha=1; g.shadowColor='transparent';
    for(x=-4;x<W+4;x+=3+R()*4){ if(R()<.6){ y=wireY(x)-NL*.38+(R()-.5)*3; var rw=2+R()*3.4, rh=1.1+R()*1.4; g.globalAlpha=.5; g.fillStyle='#9db4d2'; g.beginPath(); g.ellipse(x,y+.9,rw,rh,0,0,TAU); g.fill(); g.globalAlpha=.8+R()*.2; g.fillStyle='#fff'; g.beginPath(); g.ellipse(x,y,rw,rh,0,0,TAU); g.fill(); } }
    g.globalAlpha=1; for(x=0;x<=W+SWAG*.5;x+=SWAG) bow(g,x,wireY(x)+1,small?5.6:7.4); }
  function draw(t){ var T=(t-t0)/1000, i, b, col, br; ctx.clearRect(0,0,W,H);
    var par=(px>-900?(px-W/2):0)*-.012;
    for(i=0;i<B.length;i++){ b=B[i]; var x2=b.x+STEP/2+par, y2=wireY(x2)+LEN*.5+Math.sin(T*.9+b.ph)*.8, c2=(b.c+2)%COLS.length; br=reduce?.6:(.35+.45*Math.pow(.5+.5*Math.sin(T*1.3+b.ph*1.7),1.5)); if(prose && (B.length-1-i)>=lit) br=.08;
      ctx.fillStyle='rgba('+COLS[c2].join(',')+','+(.25+.5*br)+')'; ctx.beginPath(); ctx.ellipse(x2,y2,RAD*.42,RAD*.6,0,0,TAU); ctx.fill();
      ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.1+.45*br; var g2=RAD*4.2; ctx.drawImage(GL[c2],x2-g2/2,y2-g2/2,g2,g2); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }
    ctx.drawImage(gar,0,0,W,H);
    for(i=0;i<B.length;i++){ b=B[i]; var wy=wireY(b.x), s=Math.sin(b.a), c=Math.cos(b.a), bx=b.x+s*(LEN+RAD*1.1), by=wy+c*(LEN+RAD*1.1); col=COLS[b.c];
      br=reduce?.85:(.5+.5*Math.pow(.5+.5*Math.sin(T*1.7-b.ph),1.6)); if(prose && (B.length-1-i)>=lit) br=.12; br=Math.min(1.25,br+b.f*.9);
      ctx.save(); ctx.translate(b.x,wy); ctx.rotate(-b.a);
      ctx.strokeStyle='#0b2015'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,LEN-5); ctx.stroke();
      var cg=ctx.createLinearGradient(-3.2,0,3.2,0); cg.addColorStop(0,'#5a4318'); cg.addColorStop(.35,'#f3dc98'); cg.addColorStop(1,'#7a5c22'); ctx.fillStyle=cg; ctx.fillRect(-3.2,LEN-6,6.4,5.6);
      ctx.beginPath(); ctx.moveTo(-2.8,LEN-.8); ctx.bezierCurveTo(-RAD*1.18,LEN+RAD*.5,-RAD*.95,LEN+RAD*2.15,0,LEN+RAD*2.25); ctx.bezierCurveTo(RAD*.95,LEN+RAD*2.15,RAD*1.18,LEN+RAD*.5,2.8,LEN-.8); ctx.closePath();
      var g=ctx.createRadialGradient(-RAD*.3,LEN+RAD*.85,RAD*.1,0,LEN+RAD*1.15,RAD*1.4); g.addColorStop(0,'rgba(255,255,255,'+(.5+.45*Math.min(1,br))+')'); g.addColorStop(.32,'rgba('+col.join(',')+','+(.6+.4*Math.min(1,br))+')'); g.addColorStop(1,'rgba('+Math.round(col[0]*.28)+','+Math.round(col[1]*.28)+','+Math.round(col[2]*.28)+',.97)');
      ctx.fillStyle=g; ctx.fill(); ctx.strokeStyle='rgba(255,255,255,'+(.1+.12*br)+')'; ctx.lineWidth=.7; ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,'+(.5+.35*Math.min(1,br))+')'; ctx.beginPath(); ctx.ellipse(-RAD*.4,LEN+RAD*.8,RAD*.15,RAD*.36,.45,0,TAU); ctx.fill(); ctx.restore();
      ctx.globalCompositeOperation='lighter'; var gs=RAD*(5.6+2.4*br); ctx.globalAlpha=Math.min(1,.16+.6*br); ctx.drawImage(GL[b.c],bx-gs/2,by-gs/2,gs,gs);
      ctx.globalAlpha=Math.min(.5,.05+.2*br); ctx.drawImage(GL[b.c],bx-gs*.6,by-gs*.1,gs*1.2,gs*1.15); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }
    for(i=0;i<O.length;i++){ var o=O[i], oc=OC[o.k], cy=OL+OR; ctx.save(); ctx.translate(o.x,wireY(o.x)+2); ctx.rotate(-o.a);
      ctx.strokeStyle='rgba(233,197,106,.85)'; ctx.lineWidth=.9; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,OL-3); ctx.stroke();
      ctx.fillStyle='#e9c56a'; ctx.fillRect(-2.6,OL-4,5.2,4.4); ctx.fillStyle='rgba(255,246,208,.8)'; ctx.fillRect(-2.6,OL-4,1.5,4.4);
      ctx.shadowColor='rgba(0,0,0,.45)'; ctx.shadowBlur=7; ctx.shadowOffsetY=3; var og=ctx.createRadialGradient(-OR*.38,cy-OR*.4,OR*.08,0,cy,OR); og.addColorStop(0,oc[0]); og.addColorStop(.42,oc[1]); og.addColorStop(1,oc[2]); ctx.fillStyle=og; ctx.beginPath(); ctx.arc(0,cy,OR,0,TAU); ctx.fill(); ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
      ctx.save(); ctx.beginPath(); ctx.arc(0,cy,OR,0,TAU); ctx.clip(); ctx.strokeStyle='rgba(255,255,255,.28)'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.ellipse(0,cy+OR*.05,OR*1.02,OR*.3,0,0,Math.PI); ctx.stroke(); ctx.fillStyle='rgba(255,190,110,.22)'; ctx.beginPath(); ctx.ellipse(OR*.35,cy+OR*.55,OR*.5,OR*.28,-.5,0,TAU); ctx.fill(); ctx.restore();
      ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-OR*.4,cy-OR*.42,OR*.16,OR*.28,.6,0,TAU); ctx.fill(); ctx.restore(); } }
  function frame(t){ if(!running) return; requestAnimationFrame(frame); var dt=Math.min(.05,(t-last)/1000||0); last=t;
    var r=hdr.getBoundingClientRect(); var nt=Math.max(0,Math.round(r.bottom)-1); if(sub){ var sr=sub.getBoundingClientRect(); if(sr.top<=nt+6 && sr.bottom>nt) nt=Math.round(sr.bottom)-1; } if(nt!==top){ top=nt; cv.style.transform='translateY('+top+'px)'; }
    var kick=Math.max(-60,Math.min(60,sc)); sc=0; pvx*=.86; readLit();
    for(var i=0;i<B.length;i++){ var b=B[i]; var drive=kick*.05*(.6+.4*Math.sin(b.ph*3));
      var dx=b.x-px, dy=(wireY(b.x)+LEN+top)-py; if(dx*dx+dy*dy<3600) drive+=Math.max(-14,Math.min(14,pvx*.5))*(1-Math.sqrt(dx*dx+dy*dy)/60);
      b.w+=(-38*b.a-2.1*b.w)*dt+drive*dt*8; b.a+=b.w*dt; if(b.a>1.1){ b.a=1.1; b.w*=-.4; } if(b.a<-1.1){ b.a=-1.1; b.w*=-.4; } b.f=Math.max(0,b.f-dt*1.6); }
    for(i=0;i<O.length;i++){ var o=O[i], dv=kick*.04, qx=o.x-px, qy=(wireY(o.x)+OL+OR+top)-py, qd=qx*qx+qy*qy; if(qd<4900) dv+=Math.max(-14,Math.min(14,pvx*.5))*(1-Math.sqrt(qd)/70); o.w+=(-20*o.a-1.3*o.w)*dt+dv*dt*8; o.a+=o.w*dt; if(o.a>1){ o.a=1; o.w*=-.4; } if(o.a<-1){ o.a=-1; o.w*=-.4; } }
    draw(t); }
  function wake(){ if(reduce){ draw(performance.now()); return; } if(!running && !document.hidden){ running=true; last=performance.now(); requestAnimationFrame(frame); } }
  size(); addEventListener('resize',function(){ size(); if(reduce) draw(performance.now()); });
  if(reduce && prose) addEventListener('scroll',function(){ readLit(); draw(performance.now()); },{passive:true});
  document.addEventListener('visibilitychange',function(){ if(document.hidden) running=false; else wake(); });
  var r0=hdr.getBoundingClientRect(); top=Math.max(0,Math.round(r0.bottom)-1); cv.style.transform='translateY('+top+'px)';
  wake();
})();

/* =====================================================================
   6) SNOW GLOBE — homepage. The ark at night inside a glass ball: drag it,
   tap it, scroll past it or shake the phone and the snow lifts and settles.
   ===================================================================== */
(function(){ var worlds=document.getElementById('worlds'); if(!home || !worlds) return;
  var sec=el('section','xm-globe-sec','<div class="xm-globe"><canvas aria-hidden="true"></canvas></div><p class="xm-globe-hint"><span class="lead-ar">هزّها</span><span class="lead-en">Shake it</span></p>');
  worlds.parentNode.insertBefore(sec,worlds.nextSibling);
  var box=sec.querySelector('.xm-globe'), cv=sec.querySelector('canvas'), ctx=cv.getContext('2d'), S=0, HH=0, dpr=1, running=false, visible=false, last=0, T=0;
  var N=small?230:320, F=[], ox=0, oy=0, ovx=0, ovy=0, rot=0, rotv=0, glowS=glowSprite(64,[[0,'rgba(255,255,255,1)'],[.35,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]), lamp=glowSprite(96,[[0,'rgba(255,214,130,.95)'],[.3,'rgba(255,190,90,.4)'],[1,'rgba(255,180,80,0)']]);
  var STARS=[]; for(var i=0;i<34;i++) STARS.push({a:R()*TAU,d:Math.sqrt(R())*.92,s:.4+R()*1.1,ph:R()*TAU});
  for(i=0;i<N;i++){ var a=R()*TAU, d=Math.sqrt(R())*.93; F.push({x:Math.cos(a)*d,y:Math.sin(a)*d,vx:0,vy:0,s:.7+R()*1.9,ph:R()*TAU,rest:false,dp:.5+R()*.5}); }
  function size(){ var r=box.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2); S=Math.max(1,r.width); HH=r.height; cv.width=S*dpr; cv.height=HH*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); size3(); }
  function shake(ix,iy,pow){ for(var i=0;i<F.length;i++){ var f=F[i]; if(R()>pow*1.2+.25) continue; f.rest=false; f.vx+=ix*(.5+R())+(R()-.5)*pow*2.4; f.vy+=iy*(.5+R())-R()*pow*2.6; } wake(); }
  function ship(cx,cy,r,T){ var bob=Math.sin(T*1.1)*r*.018, tilt=Math.sin(T*.8+.6)*.045; ctx.save(); ctx.translate(cx,cy+r*.36+bob); ctx.rotate(tilt); var u=r*.01;
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.55+.15*Math.sin(T*6.1); ctx.drawImage(lamp,-u*4-u*26,-u*40-u*26,u*52,u*52); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    var hg=ctx.createLinearGradient(0,-u*14,0,u*14); hg.addColorStop(0,'#7a4a22'); hg.addColorStop(.5,'#4a2a12'); hg.addColorStop(1,'#1c0f06'); ctx.fillStyle=hg;
    ctx.beginPath(); ctx.moveTo(-u*46,-u*12); ctx.quadraticCurveTo(-u*40,u*14,-u*22,u*15); ctx.lineTo(u*24,u*15); ctx.quadraticCurveTo(u*44,u*12,u*52,-u*16); ctx.quadraticCurveTo(u*30,-u*8,0,-u*9); ctx.quadraticCurveTo(-u*28,-u*8,-u*46,-u*12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(240,206,142,.55)'; ctx.lineWidth=u*1.1; ctx.beginPath(); ctx.moveTo(-u*45,-u*11); ctx.quadraticCurveTo(-u*28,-u*7,0,-u*8); ctx.quadraticCurveTo(u*30,-u*7,u*51,-u*15); ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,.28)'; ctx.lineWidth=u*.8; for(var k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(-u*(40-k*3),-u*4+k*u*6); ctx.quadraticCurveTo(0,u*2+k*u*6,u*(44-k*4),-u*6+k*u*6); ctx.stroke(); }
    var cg=ctx.createLinearGradient(0,-u*34,0,-u*9); cg.addColorStop(0,'#8c5a2c'); cg.addColorStop(1,'#4f2f15'); ctx.fillStyle=cg; ctx.fillRect(-u*24,-u*30,u*44,u*21);
    ctx.fillStyle='#2a1608'; ctx.beginPath(); ctx.moveTo(-u*29,-u*30); ctx.lineTo(-u*2,-u*45); ctx.lineTo(u*25,-u*30); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(246,250,255,.92)'; ctx.beginPath(); ctx.moveTo(-u*29,-u*30); ctx.lineTo(-u*2,-u*45); ctx.lineTo(u*25,-u*30); ctx.lineTo(u*19,-u*30.5); ctx.lineTo(-u*2,-u*41); ctx.lineTo(-u*23,-u*30.5); ctx.closePath(); ctx.fill();
    var wl=.75+.25*Math.sin(T*5.3); ctx.fillStyle='rgba(255,206,110,'+wl+')'; [-16,-4,8].forEach(function(wx){ ctx.fillRect(u*wx,-u*25,u*6,u*8); });
    ctx.fillStyle='#3a2210'; ctx.fillRect(-u*4.6,-u*22,u*.0001,0);
    ctx.restore(); }
  function draw(){ ctx.clearRect(0,0,S,HH); var r=S*.43, cx=S/2+ox, cy=r+S*.05+oy; if(G3) draw3();
    ctx.save(); ctx.translate(S/2,HH); ctx.rotate(rot); ctx.translate(-S/2,-HH);
    // stand
    var by=cy+r*.86-oy*.6, bw=r*1.26, bh=HH-by-4, bx=S/2+ox*.5;
    var sg=ctx.createLinearGradient(bx-bw/2,0,bx+bw/2,0); sg.addColorStop(0,'#2a1a0a'); sg.addColorStop(.22,'#8a6230'); sg.addColorStop(.45,'#e2bd74'); sg.addColorStop(.62,'#9a7136'); sg.addColorStop(1,'#241608');
    ctx.fillStyle='rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(bx,HH-5,bw*.62,7,0,0,TAU); ctx.fill();
    ctx.fillStyle=sg; ctx.beginPath(); ctx.moveTo(bx-bw*.40,by); ctx.lineTo(bx+bw*.40,by); ctx.quadraticCurveTo(bx+bw*.47,by+bh*.5,bx+bw*.56,by+bh-6); ctx.quadraticCurveTo(bx,by+bh+6,bx-bw*.56,by+bh-6); ctx.quadraticCurveTo(bx-bw*.47,by+bh*.5,bx-bw*.40,by); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,236,190,.5)'; ctx.fillRect(bx-bw*.41,by+bh*.18,bw*.82,1.2); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(bx-bw*.5,by+bh*.72,bw,1.4);
    ctx.fillStyle='rgba(20,10,2,.78)'; ctx.font='700 '+Math.max(9,r*.085)+'px "Cormorant Garamond",serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('LIFE ARK · 2027',bx,by+bh*.46);
    // outer halo
    ctx.globalCompositeOperation='lighter'; var hg=ctx.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.28); hg.addColorStop(0,'rgba(240,206,142,.20)'); hg.addColorStop(1,'rgba(240,206,142,0)'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(cx,cy,r*1.28,0,TAU); ctx.fill(); ctx.globalCompositeOperation='source-over';
    // inside the glass
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,TAU); ctx.clip();
    if(!G3){ var ng=ctx.createLinearGradient(0,cy-r,0,cy+r); ng.addColorStop(0,'#040b1c'); ng.addColorStop(.5,'#0c2140'); ng.addColorStop(.72,'#12395a'); ng.addColorStop(1,'#061726'); ctx.fillStyle=ng; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    var mg=ctx.createRadialGradient(cx+r*.42,cy-r*.5,0,cx+r*.42,cy-r*.5,r*.6); mg.addColorStop(0,'rgba(255,244,214,.95)'); mg.addColorStop(.12,'rgba(255,238,200,.55)'); mg.addColorStop(.2,'rgba(200,220,255,.16)'); mg.addColorStop(1,'rgba(200,220,255,0)'); ctx.fillStyle=mg; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    for(var i=0;i<STARS.length;i++){ var st=STARS[i], sy=Math.sin(st.a)*st.d; if(sy>.15) continue; ctx.globalAlpha=.35+.55*(.5+.5*Math.sin(T*1.9+st.ph)); ctx.fillStyle='#fff'; ctx.fillRect(cx+Math.cos(st.a)*st.d*r,cy+sy*r,st.s,st.s); } ctx.globalAlpha=1;
    var wave=function(yb,amp,sp,col,ph){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(cx-r,cy+r); for(var x=-r;x<=r;x+=6){ ctx.lineTo(cx+x,cy+r*yb+Math.sin(x/r*5+T*sp+ph)*amp*r+Math.sin(x/r*11-T*sp*1.4+ph)*amp*r*.4); } ctx.lineTo(cx+r,cy+r); ctx.closePath(); ctx.fill(); };
    wave(.40,.022,.9,'rgba(20,70,100,.75)',0);
    ship(cx,cy,r,T);
    wave(.47,.026,1.3,'rgba(14,52,80,.92)',1.7); wave(.60,.03,1.7,'rgba(8,34,56,.96)',3.1);
    ctx.globalCompositeOperation='lighter'; ctx.save(); ctx.translate(cx-r*.04,cy+r*.62); ctx.scale(1,1.9); var rg=ctx.createRadialGradient(0,0,0,0,0,r*.26); rg.addColorStop(0,'rgba(255,200,110,'+(.20+.05*Math.sin(T*3.1))+')'); rg.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,0,r*.26,0,TAU); ctx.fill(); ctx.restore(); ctx.globalCompositeOperation='source-over'; }
    for(i=0;i<F.length;i++){ var f=F[i], s=f.s*(S/420)*(1.2+f.dp); ctx.globalAlpha=f.rest?.9:(.55+.45*f.dp); ctx.drawImage(glowS,cx+f.x*r-s,cy+f.y*r-s,s*2,s*2); } ctx.globalAlpha=1;
    var ig=ctx.createRadialGradient(cx,cy,r*.62,cx,cy,r); ig.addColorStop(0,'rgba(0,0,0,0)'); ig.addColorStop(.82,'rgba(2,8,20,.18)'); ig.addColorStop(1,'rgba(2,8,20,.62)'); ctx.fillStyle=ig; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    ctx.restore();
    // glass
    ctx.globalCompositeOperation='lighter';
    var g1=ctx.createRadialGradient(cx-r*.42,cy-r*.5,0,cx-r*.42,cy-r*.5,r*.62); g1.addColorStop(0,'rgba(255,255,255,.55)'); g1.addColorStop(.3,'rgba(220,235,255,.16)'); g1.addColorStop(1,'rgba(220,235,255,0)'); ctx.fillStyle=g1; ctx.beginPath(); ctx.arc(cx,cy,r,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=r*.022; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(cx,cy,r*.9,Math.PI*1.08,Math.PI*1.38); ctx.stroke();
    ctx.strokeStyle='rgba(255,236,200,.22)'; ctx.lineWidth=r*.014; ctx.beginPath(); ctx.arc(cx,cy,r*.93,Math.PI*.12,Math.PI*.36); ctx.stroke();
    ctx.globalCompositeOperation='source-over';
    var rim=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r); rim.addColorStop(0,'rgba(255,255,255,.75)'); rim.addColorStop(.5,'rgba(160,190,230,.25)'); rim.addColorStop(1,'rgba(240,206,142,.6)'); ctx.strokeStyle=rim; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(cx,cy,r,0,TAU); ctx.stroke();
    ctx.restore(); }
  /* ---- 6a) the inside of the globe in real 3D: a ray-marched ark on a
     moving sea at night (moonlight, soft shadows, a bow lantern that lights
     the deck and glitters on the water, lit windows, snow on the roof). The
     camera orbits slowly and a drag spins it. Falls back to the flat drawing
     when WebGL is not available. ---- */
  var glc=el('canvas','xm-globe-gl'); glc.setAttribute('aria-hidden','true'); box.insertBefore(glc,cv);
  var G3=null, yaw=.75, yawv=0, q3=small?.66:1, slowAvg=.016, slowN=0;
  var FS=[
  '#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
  'uniform vec2 uRes; uniform float uT,uYaw,uFlick,uCam;',
  'const vec3 moonD=vec3(-0.5494,0.4995,-0.6693);',
  'float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
  'float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }',
  'mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }',
  'float sdBox(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }',
  'float waveH(vec2 p){ return .018*sin(p.x*3.1+uT*1.1)+.014*sin(p.y*4.3-uT*1.4+1.7)+.008*sin((p.x+p.y)*7.+uT*2.1); }',
  'float bobY(){ return .015+.022*sin(uT*1.1); }',
  'vec3 toArk(vec3 p){ p.y-=bobY(); p.xy=rot(.035*sin(uT*.8+.6))*p.xy; p.yz=rot(.05*sin(uT*.63))*p.yz; return p; }',
  'vec3 lanternPos(){ vec3 a=vec3(.78,.66,0.); a.yz=a.yz*rot(.05*sin(uT*.63)); a.xy=a.xy*rot(.035*sin(uT*.8+.6)); a.y+=bobY(); return a; }',
  'float hull(vec3 a){ float x=a.x/.98; float x2=x*x; float sheer=.17+.20*x2*x2+.03*x2; float e=(length(vec3(x,(a.y-.17)/.42,a.z/.36))-1.)*.34; float d=max(e,a.y-sheer); float rail=max(abs(e)-.012,abs(a.y-sheer-.012)-.022); return min(d,rail); }',
  'vec2 map(vec3 p){ vec3 a=toArk(p); float res=hull(a); float m=1.;',
  '  float d=sdBox(a-vec3(0.,.27,0.),vec3(.46,.10,.19))-.008; if(d<res){ res=d; m=2.; }',
  '  vec2 q=vec2(abs(a.z),a.y-.37); d=max(max(dot(q-vec2(.25,0.),vec2(.5300,.8480)),-q.y),abs(a.x)-.52); if(d<res){ res=d; m=3.; }',
  '  d=max(length(a.xz-vec2(.78,0.))-.012,abs(a.y-.45)-.18); if(d<res){ res=d; m=4.; }',
  '  d=length(a-vec3(.78,.66,0.))-.036; if(d<res){ res=d; m=5.; }',
  '  return vec2(res,m); }',
  'vec3 nrm(vec3 p){ vec2 e=vec2(.002,-.002); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }',
  'float shadow(vec3 p){ float r=1.,t=.03; for(int i=0;i<14;i++){ float h=map(p+moonD*t).x; r=min(r,10.*h/t); t+=clamp(h,.02,.14); if(r<.02||t>1.6) break; } return clamp(r,0.,1.); }',
  'vec3 sky(vec3 rd){ float h=clamp(rd.y,0.,1.); vec3 c=mix(vec3(.006,.034,.105),vec3(.0008,.006,.034),pow(h,.5));',
  '  float d=max(dot(rd,moonD),0.); c+=vec3(1.,.95,.8)*(smoothstep(.9986,.9992,d)*1.6+pow(d,220.)*.55+pow(d,14.)*.10);',
  '  vec2 s=rd.xz/(abs(rd.y)+.25)*26.; vec2 id=floor(s); float hh=hash(id); vec2 f=fract(s)-.5; c+=step(.955,hh)*smoothstep(.16,0.,length(f))*(.5+.5*sin(uT*2.+hh*40.))*smoothstep(.02,.2,rd.y)*1.3;',
  '  float au=noise(vec2(rd.x*3.+uT*.05,rd.z*3.))*smoothstep(.1,.45,rd.y)*smoothstep(.95,.45,rd.y); c+=vec3(.05,.22,.16)*au*.3; return c; }',
  'vec3 shade(vec3 p,vec3 rd,float m,vec3 lp){ vec3 n=nrm(p); vec3 a=toArk(p); vec3 em=vec3(0.); vec3 c;',
  '  float grain=.75+.5*noise(vec2(a.x*38.,a.y*7.+a.z*7.));',
  '  if(m<1.5){ float pl=.78+.22*smoothstep(0.,.1,abs(fract(a.y*15.)-.5)); c=vec3(.46,.21,.07)*pl*grain; float xx=a.x/.98; float shr=.17+.20*xx*xx*xx*xx+.03*xx*xx; c=mix(c,vec3(.72,.46,.17)*grain,smoothstep(.03,.0,abs(a.y-shr-.012))); c*=.55+.45*smoothstep(.0,.09,a.y); c=mix(c,vec3(.9,.94,1.),smoothstep(.75,.95,n.y)*.8); }',
  '  else if(m<2.5){ float pl=.8+.2*smoothstep(0.,.1,abs(fract(a.x*13.)-.5)); c=vec3(.66,.34,.11)*pl*grain;',
  '    float wx=abs(fract(a.x/.23+.5)-.5)*.23; float win=step(wx,.046)*step(abs(a.y-.275),.05)*step(abs(a.x),.44)*step(.5,abs(n.z));',
  '    float bar=step(.006,wx)*step(.006,abs(a.y-.275)); em=vec3(1.,.72,.3)*win*bar*(1.3+.5*uFlick)*(.75+.25*noise(a.xy*30.+uT*.4)); c=mix(c,vec3(.08,.05,.03),win); }',
  '  else if(m<3.5){ c=vec3(.17,.09,.05)*(.75+.25*step(.5,fract(a.x*16.+floor(a.y*38.)*.5))); float sn=smoothstep(.2,.55,n.y+(noise(a.xz*13.)-.5)*.35); c=mix(c,vec3(.92,.95,1.),sn*.94); }',
  '  else if(m<4.5){ c=vec3(.2,.13,.07); }',
  '  else { c=vec3(.2); em=vec3(1.,.75,.35)*3.2*(.8+.2*uFlick); }',
  '  float diff=max(dot(n,moonD),0.); float sh=shadow(p+n*.012); vec3 L=lp-p; float dl=length(L); L/=dl; float att=1./(1.+dl*dl*9.);',
  '  vec3 col=c*(vec3(.03,.045,.09)*(.6+.4*n.y)+vec3(.40,.52,.82)*diff*sh*.75+vec3(1.,.58,.2)*max(dot(n,L),0.)*att*3.4*uFlick);',
  '  col+=vec3(.3,.45,.7)*pow(1.-max(dot(n,-rd),0.),3.)*.10; col+=c*vec3(1.,.6,.22)*.22*smoothstep(.5,.05,length(a.yz-vec2(.2,0.)))*step(a.y,.2)*(m<1.5?1.:0.); return col+em; }',
  'void main(){ vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y; uv*=1.+.16*dot(uv,uv); uv.y+=.3;',
  '  vec3 ro=vec3(sin(uYaw)*2.75,uCam,cos(uYaw)*2.75),ta=vec3(0.,.2,0.); vec3 f=normalize(ta-ro),rt=normalize(cross(f,vec3(0.,1.,0.))),up=cross(rt,f); vec3 rd=normalize(uv.x*rt+uv.y*up+2.35*f);',
  '  vec3 lp=lanternPos(); float t=1.2,m=0.; bool hit=false;',
  '  for(int i=0;i<STEPS;i++){ vec2 h=map(ro+rd*t); if(h.x<.0018*t){ hit=true; m=h.y; break; } t+=h.x*.85; if(t>5.5) break; }',
  '  float tw=rd.y<-.0001?-ro.y/rd.y:1e5; vec3 col;',
  '  if(hit&&t<tw){ col=shade(ro+rd*t,rd,m,lp); }',
  '  else if(tw<1e4){ vec3 pw=ro+rd*tw; vec2 e=vec2(.02,0.); float h0=waveH(pw.xz); vec3 n=normalize(vec3(h0-waveH(pw.xz+e.xy),.02,h0-waveH(pw.xz+e.yx)));',
  '    n=normalize(n+vec3(noise(pw.xz*22.+uT*.7)-.5,0.,noise(pw.xz*22.-uT*.6+7.)-.5)*.10);',
  '    float fr=.05+.95*pow(1.-max(dot(n,-rd),0.),5.); vec3 rr=reflect(rd,n); rr.y=abs(rr.y); vec3 rc=sky(rr);',
  '#ifndef LOW',
  '    float t2=.04; for(int j=0;j<22;j++){ vec3 p2=pw+rr*t2; vec2 h2=map(p2); if(h2.x<.004){ rc=shade(p2,rr,h2.y,lp)*.85; break; } t2+=h2.x; if(t2>3.) break; }',
  '#endif',
  '    float dh=hull(toArk(vec3(pw.x,0.,pw.z)));',
  '    col=mix(vec3(.002,.016,.045),rc,fr); col=mix(col,rc*.6,smoothstep(.45,0.,dh)*.3);',
  '    vec3 L=lp-pw; float dl=length(L); L/=dl; vec3 hv=normalize(L-rd); col+=vec3(1.,.66,.28)*pow(max(dot(n,hv),0.),40.)*1.7/(1.+dl*dl*.8)*uFlick;',
  '    hv=normalize(moonD-rd); col+=vec3(.9,.95,1.)*pow(max(dot(n,hv),0.),180.)*1.2;',
  '    col*=1.-.45*smoothstep(.3,0.,dh); float foam=smoothstep(.045,0.,dh)*(.45+.55*noise(pw.xz*34.+uT)); col=mix(col,vec3(.8,.88,.95),foam*.6);',
  '    col=mix(col,sky(normalize(vec3(rd.x,.015,rd.z))),smoothstep(2.5,9.,tw)); }',
  '  else col=sky(rd);',
  '  vec3 v=lp-ro; float tc=dot(v,rd); float dL=length(v-rd*tc); if(tc>0.&&!(hit&&t<tc-.08&&t<tw)) col+=vec3(1.,.7,.3)*.011/(dL*dL+.004)*uFlick;',
  '  col=1.-exp(-col*1.75); col=mix(col,col*col*(3.-2.*col),.35); gl_FragColor=vec4(pow(col,vec3(.4545)),1.); }'].join('\n');
  (function(){ try{ var gl=glc.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'default'}); if(!gl) return;
      function sh(type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ window.__xmGlErr=gl.getShaderInfoLog(s); return null; } return s; }
      var vs=sh(gl.VERTEX_SHADER,'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }'), fs=sh(gl.FRAGMENT_SHADER,'#define STEPS '+(small?46:64)+'\n'+(small?'#define LOW\n':'')+FS); if(!vs || !fs) return;
      var pr=gl.createProgram(); gl.attachShader(pr,vs); gl.attachShader(pr,fs); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return; gl.useProgram(pr);
      var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); var loc=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      G3={gl:gl,uRes:gl.getUniformLocation(pr,'uRes'),uT:gl.getUniformLocation(pr,'uT'),uYaw:gl.getUniformLocation(pr,'uYaw'),uFlick:gl.getUniformLocation(pr,'uFlick'),uCam:gl.getUniformLocation(pr,'uCam')};
      glc.addEventListener('webglcontextlost',function(e){ e.preventDefault(); G3=null; glc.style.display='none'; draw(); });
    }catch(_){ G3=null; }
    if(!G3) glc.remove(); })();
  function size3(){ if(!G3) return; var r=S*.43, px=Math.max(64,Math.round(2*r*Math.min(dpr,small?1.5:2)*q3)); glc.style.width=glc.style.height=(2*r)+'px'; glc.style.left=(S/2-r)+'px'; glc.style.top=(S*.05)+'px'; glc.style.transformOrigin=r+'px '+(HH-S*.05)+'px'; if(glc.width!==px){ glc.width=glc.height=px; } G3.gl.viewport(0,0,px,px); }
  function draw3(){ var gl=G3.gl; gl.uniform2f(G3.uRes,glc.width,glc.height); gl.uniform1f(G3.uT,T+20); gl.uniform1f(G3.uYaw,yaw); gl.uniform1f(G3.uFlick,.86+.14*Math.sin(T*6.1)*Math.sin(T*2.3)); gl.uniform1f(G3.uCam,Math.max(.34,Math.min(.9,.62-(pointer.y-.5)*.4))); gl.drawArrays(gl.TRIANGLES,0,3);
    glc.style.transform='rotate('+rot.toFixed(4)+'rad) translate('+ox.toFixed(1)+'px,'+oy.toFixed(1)+'px)'; }
  var sk=0, lsy=scrollY;
  addEventListener('scroll',function(){ sk+=scrollY-lsy; lsy=scrollY; },{passive:true});
  function frame(t){ if(!running) return; requestAnimationFrame(frame); var dt=Math.min(.05,(t-last)/1000||0); last=t; T+=dt;
    if(Math.abs(sk)>2 && visible){ var k=Math.max(-40,Math.min(40,sk)); shake(0,-k*.012,Math.min(.5,Math.abs(k)/90)); rotv+=k*.0009; } sk=0;
    ovx+=(-90*ox-11*ovx)*dt; ovy+=(-90*oy-11*ovy)*dt; ox+=ovx*dt; oy+=ovy*dt; rotv+=(-60*rot-7*rotv)*dt; rot+=rotv*dt; yaw+=(.11+yawv)*dt; yawv*=Math.pow(.25,dt);
    if(G3 && slowN<400){ slowN++; slowAvg=slowAvg*.92+dt*.08; if(slowN>45 && slowAvg>.036){ if(q3>.36){ q3*=.8; slowN=10; slowAvg=.02; size3(); } else if(slowAvg>.046){ G3=null; glc.style.display='none'; } } }
    var gx=(pointer.x-.5)*.10;
    for(var i=0;i<F.length;i++){ var f=F[i]; if(f.rest){ if(R()<dt*.035){ f.rest=false; f.vy=-(.25+R()*.5); f.vx=(R()-.5)*.5; } else continue; }
      f.vy+=(.42*f.dp)*dt; f.vx+=(gx+Math.sin(T*.9+f.ph)*.16)*dt; var dr=Math.pow(.12,dt); f.vx*=dr; f.vy=f.vy>0?Math.min(f.vy,.16+.14*f.dp)*1:f.vy*dr; f.x+=f.vx*dt; f.y+=f.vy*dt;
      var d=Math.sqrt(f.x*f.x+f.y*f.y); if(d>.955){ f.x*=.955/d; f.y*=.955/d; if(f.y>.55 && f.vy>=0){ f.rest=true; f.vx=f.vy=0; } else { var nx=f.x/.955, ny=f.y/.955, dot=f.vx*nx+f.vy*ny; f.vx-=1.5*dot*nx; f.vy-=1.5*dot*ny; } } }
    draw(); }
  function wake(){ if(reduce){ draw(); return; } if(!running && visible && !document.hidden){ running=true; last=performance.now(); requestAnimationFrame(frame); } }
  var dragging=false, lx=0, ly=0, asked=false;
  function askMotion(){ if(asked) return; asked=true; try{ if(window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission==='function') DeviceMotionEvent.requestPermission().catch(function(){}); }catch(_){} }
  cv.addEventListener('pointerdown',function(e){ dragging=true; lx=e.clientX; ly=e.clientY; try{ cv.setPointerCapture(e.pointerId); }catch(_){} askMotion(); shake((R()-.5)*1.2,-1.1,.75); rotv+=(R()-.5)*.5; ovy-=30; user(.64); });
  cv.addEventListener('pointermove',function(e){ if(!dragging && e.pointerType!=='mouse') return; var dx=e.clientX-lx, dy=e.clientY-ly; lx=e.clientX; ly=e.clientY; if(!dragging){ if(Math.abs(dx)+Math.abs(dy)>14) shake(dx*.01,dy*.01,.12); return; }
    ovx+=dx*9; ovy+=dy*5; rotv+=dx*.004; yawv+=dx*.035; shake(dx*.03,dy*.03,Math.min(.9,(Math.abs(dx)+Math.abs(dy))/40)); user(Math.min(.3,(Math.abs(dx)+Math.abs(dy))/150)); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ cv.addEventListener(ev,function(){ dragging=false; }); });
  var la=null; addEventListener('devicemotion',function(e){ var a=e.accelerationIncludingGravity; if(!a || !visible) return; if(la){ var dx=a.x-la.x, dy=a.y-la.y, m=Math.abs(dx)+Math.abs(dy)+Math.abs(a.z-la.z); if(m>7){ shake(-dx*.12,dy*.12,Math.min(1,m/22)); rotv+=dx*.01; user(Math.min(.5,m/36)); } } la={x:a.x,y:a.y,z:a.z}; },{passive:true});
  size(); addEventListener('resize',function(){ size(); draw(); }); draw();
  /* ---- 6b) a card bursts out of the globe on a real shake: one line of
     Michael's own writing (essays, posts, books — verbatim), never repeated
     until all have been seen; it can be saved or shared as a picture. ---- */
  var QUOTES=[
    'لقد أخذ منك الماضي ما استطاع أخذه في ذلك الوقت، فلا تمنحه بقية حياتك أيضًا.',
    'ليس مطلوبًا منك أن تدفن نفسك بجوار كل شيء دفنته الحياة.',
    'حياتك أكبر من الشيء الذي فقدته.',
    'نحن لا نمحو كل ما عشناه لكي نتمكن من استقبال ما سنعيشه.',
    'من الممكن أن تستعيد حياتك دون أن تبرئ من آذاك.',
    'ماذا لو سمحت لنفسك بأن تشتاق دون أن تعود؟',
    'أستطيع أن أتمنى لو كانت حياتي مختلفة، وأن أعيش الحياة الموجودة بالفعل.',
    'إلى متى ستظل تقدم لهذه الخسائر سنوات جديدة من عمرك؟',
    'أن أتعلم الحزن بدلًا من قضاء حياتي أهرب منه.',
    'تعرف كيف تهرب من الهشاشة، لكنك لم تتعلم كيف تستريح.',
    'ماذا تريد من الحياة حين لا تعود مطالبًا بأن تثبت لأحد أنك استطعت النجاة منها؟',
    'لن يصفق لك أحد لأنك توقفت عن كراهية نفسك.',
    'ربما تشعر فقط أن الحياة أصبحت ممكنة مرة أخرى.',
    'يمكن أن تتوقف عن محاولة إثبات ندمك بتدمير نفسك.',
    'أن تخرج وقد فقدت وهمك القديم عن نفسك، دون أن تفقد حقك في أن تصبح شخصًا أفضل.',
    'المحبة ليست مسابقة في القدرة على الألم.',
    'ليس كل من يبكي أكثر يحب أكثر.',
    'من قال إن علينا إخراج الموتى من قلوبنا حتى نستطيع استعادة حياتنا؟',
    'التوقف عن الحياة لا يعطّل الزمن.',
    'هناك آلام ينبغي أن نتعلم احتمالها، وهناك آلام ينبغي أن نكف عن صناعتها.',
    'لقد بكى الإنسان بما يكفي.',
    'فإن كان لا بد أن تُغلق أبواب شيء إلى الأبد، فلتكن أبواب الجحيم، لا أبواب الرحمة.',
    'ليست كل مغادرة نضجًا، وليست كل إقامة شجاعة.',
    'أحيانًا بنخلط بين إننا نقدر نستغنى، وبين إننا لازم نستغنى.',
    'عاوز علاج يساعدك ترجع لحياتك، مش ياخد حياتك كلها.',
    'ما تفسده العلاقات القديمة تصلحه علاقات جديدة طيبة.',
    'لو حسيت إنك بتنسى، ارجع للورقة، ارجع للصفحة، ارجع لنفسك.',
    'أعلم طريقتي في النجاة، وهي مسؤوليتي.',
    'هل نريد له أن يعيش، أم أن يعود إلى الصورة التي نريدها؟',
    'ماذا لو كان التعافي بالنسبة إلى بعض البشر انتقالًا إلى حياة لم يسبق لهم أن عاشوها، وليس عودةً إلى حياة فقدوها؟',
    'ربما كانت أشد صور العودة مأساويةً هي أن يرجع الإنسان إلى من سلبه نفسه، لأنه لا يزال يعتقد أن أحدًا سواه لا يستطيع أن يعيدها إليه.',
    'فقد تكون العودة محاولةً أخيرة لإجبار الماضي على أن يصبح جديرًا بالثمن الذي دفعه الإنسان من أجله.',
    '«لا يمكن أن أكون قد خسرت كل ده علشان مفيش حاجة في الآخر. لازم الحكاية تنتهي بشكل تاني.»',
    'إذا كانت المعاناة هي الشيء الوحيد الذي تعلمنا أن نتقاسمه، فهل نستطيع أن نتعلم كيف نعيش معًا دون أن يحتاج أحدنا إلى أن يتألم؟'
  ]; XQ=QUOTES;
  var stage=el('div','xm-q','<canvas class="xm-q-sparks" aria-hidden="true"></canvas><div class="xm-q-flash" aria-hidden="true"></div>'+
    '<div class="xm-q-card" role="dialog" aria-live="polite" dir="rtl"><div class="xm-q-in">'+
      '<button type="button" class="xm-q-x" aria-label="إغلاق">×</button>'+
      '<div class="xm-q-top">LIFE ARK · 2027</div><div class="xm-q-star" aria-hidden="true">✦</div>'+
      '<p class="xm-q-text"></p>'+
      '<div class="xm-q-by">مايكل جابي</div>'+
      '<div class="xm-q-foot"><span class="xm-q-no"></span><button type="button" class="xm-q-share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5"/></svg><span class="lead-ar">صورة</span><span class="lead-en">Image</span></button></div>'+
    '</div></div>');
  sec.appendChild(stage);
  var qCard=stage.querySelector('.xm-q-card'), qText=stage.querySelector('.xm-q-text'), qNo=stage.querySelector('.xm-q-no'), qFlash=stage.querySelector('.xm-q-flash'), qSp=Sparks(stage.querySelector('.xm-q-sparks'));
  var energy=0, cardOpen=false, lastCard=0, openedAt=0, curQ=-1, order=[], pos=0, popping=false;
  function arNum(n){ return String(n).replace(/\d/g,function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function loadOrder(){ try{ var o=JSON.parse(localStorage.getItem('lifeark-globe-q')||'null'); if(o && o.o && o.o.length===QUOTES.length){ order=o.o; pos=o.p||0; return; } }catch(_){}
    order=QUOTES.map(function(_,i){ return i; }); for(var i=order.length-1;i>0;i--){ var j=Math.floor(R()*(i+1)), t=order[i]; order[i]=order[j]; order[j]=t; } pos=0; }
  function nextQ(){ if(!order.length) loadOrder(); if(pos>=order.length){ var lastI=order[order.length-1]; order=[]; try{ localStorage.removeItem('lifeark-globe-q'); }catch(_){} loadOrder(); if(order[0]===lastI){ order.push(order.shift()); } }
    var q=order[pos++]; try{ localStorage.setItem('lifeark-globe-q',JSON.stringify({o:order,p:pos})); }catch(_){} return q; }
  function showCard(){ curQ=nextQ(); qText.textContent=QUOTES[curQ]; qNo.textContent=arNum(curQ+1)+' / '+arNum(QUOTES.length); qText.classList.toggle('long',QUOTES[curQ].length>62); qText.classList.toggle('xlong',QUOTES[curQ].length>100);
    stage.classList.add('open'); cardOpen=true; popping=false; openedAt=performance.now(); tiltLoop(); }
  function closeCard(){ if(!cardOpen) return; stage.classList.remove('open'); cardOpen=false; lastCard=performance.now(); energy=0; }
  function pop(){ if(popping) return; popping=true; energy=0; shake((R()-.5)*2,-2.2,1); rotv+=(R()<.5?-1:1)*.45; ovy-=60;
    if(reduce){ showCard(); return; }
    qSp.size(); var sr=stage.getBoundingClientRect(), br=box.getBoundingClientRect(), gx=br.left-sr.left+br.width/2, gy=br.top-sr.top+br.width*.48;
    qFlash.style.left=gx+'px'; qFlash.style.top=gy+'px'; qFlash.classList.remove('go'); void qFlash.offsetWidth; qFlash.classList.add('go');
    setTimeout(function(){ qSp.burst(gx,gy,small?46:70,1.25); shake((R()-.5)*2,-1.6,1); },230);
    setTimeout(function(){ if(cardOpen) stage.classList.remove('open'); setTimeout(showCard,cardOpen?260:0); cardOpen=false; },420); }
  function user(p){ if(popping) return; var now=performance.now(); if(cardOpen){ if(p>=.4 && now-openedAt>1400){ energy+=p; if(energy>=1.1) pop(); } return; } if(now-lastCard<900) return; energy+=p; if(energy>=1) pop(); }
  setInterval(function(){ if(energy>0) energy=Math.max(0,energy-.14); },300);
  function tiltLoop(){ if(!cardOpen || reduce) return; requestAnimationFrame(tiltLoop); qCard.style.setProperty('--ry',((pointer.x-.5)*16).toFixed(2)+'deg'); qCard.style.setProperty('--rx',((.5-pointer.y)*12).toFixed(2)+'deg'); }
  stage.addEventListener('click',function(e){ if(!cardOpen) return; if(e.target.closest('.xm-q-share')) return; if(e.target.closest('.xm-q-x') || !e.target.closest('.xm-q-card')) closeCard(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeCard(); });
  function wrapLines(g,text,maxW){ var words=text.split(' '), lines=[], line=''; for(var i=0;i<words.length;i++){ var t=line?line+' '+words[i]:words[i]; if(g.measureText(t).width>maxW && line){ lines.push(line); line=words[i]; } else line=t; } if(line) lines.push(line); return lines; }
  function picture(){ var W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; var g=c.getContext('2d'), fam=getComputedStyle(qText).fontFamily||'serif';
    var bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#040b1c'); bg.addColorStop(.55,'#0c2140'); bg.addColorStop(1,'#061726'); g.fillStyle=bg; g.fillRect(0,0,W,H);
    var mg=g.createRadialGradient(W*.5,H*.2,0,W*.5,H*.2,W*.8); mg.addColorStop(0,'rgba(240,206,142,.20)'); mg.addColorStop(1,'rgba(240,206,142,0)'); g.fillStyle=mg; g.fillRect(0,0,W,H);
    var seed=curQ*97+13; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
    for(var i=0;i<150;i++){ var x=rnd()*W, y=rnd()*H, s=1+rnd()*4; g.globalAlpha=.15+rnd()*.55; g.fillStyle='#fff'; g.beginPath(); g.arc(x,y,s,0,TAU); g.fill(); } g.globalAlpha=1;
    var gold=g.createLinearGradient(0,0,W,H); gold.addColorStop(0,'#F0CE8E'); gold.addColorStop(.45,'#8a6a2c'); gold.addColorStop(.7,'#F0CE8E'); gold.addColorStop(1,'#B6913F');
    g.strokeStyle=gold; g.lineWidth=5; g.strokeRect(54,54,W-108,H-108); g.lineWidth=1.5; g.strokeRect(74,74,W-148,H-148);
    g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#F0CE8E'; g.font='600 34px "Cormorant Garamond",serif'; try{ g.letterSpacing='8px'; }catch(_){} g.fillText('LIFE ARK · 2027',W/2,170); try{ g.letterSpacing='0px'; }catch(_){}
    g.font='52px serif'; g.fillText('✦',W/2,250);
    g.direction='rtl'; var fs=QUOTES[curQ].length>100?52:(QUOTES[curQ].length>62?62:74); g.font='700 '+fs+'px '+fam; var lines=wrapLines(g,QUOTES[curQ],W-260), lh=fs*1.75, y0=H*.5-(lines.length-1)*lh/2+10;
    g.fillStyle='#F7F3E8'; g.shadowColor='rgba(0,0,0,.5)'; g.shadowBlur=18; for(i=0;i<lines.length;i++) g.fillText(lines[i],W/2,y0+i*lh); g.shadowBlur=0;
    g.fillStyle='#F0CE8E'; g.font='600 40px '+fam; g.fillText('مايكل جابي',W/2,H-250);
    g.direction='ltr'; g.fillStyle='rgba(240,206,142,.75)'; g.font='500 30px "Cormorant Garamond",serif'; g.fillText('lifearkdbt.com',W/2,H-150);
    return c; }
  stage.querySelector('.xm-q-share').addEventListener('click',function(){ var c; try{ c=picture(); }catch(_){ return; }
    c.toBlob(function(b){ if(!b) return; var name='lifeark-2027-'+(curQ+1)+'.png', file=null; try{ file=new File([b],name,{type:'image/png'}); }catch(_){}
      if(file && navigator.canShare && navigator.canShare({files:[file]})){ navigator.share({files:[file]}).catch(function(){}); return; }
      var u=URL.createObjectURL(b), a=el('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); },4000); },'image/png'); });
  var first=true; onVisible(sec,function(v){ visible=v; if(v){ size(); wake(); if(first){ first=false; setTimeout(function(){ shake(.4,-1.4,1); rotv+=.25; },350); } } else running=false; },.15);
  document.addEventListener('visibilitychange',function(){ if(document.hidden) running=false; else wake(); });
})();

/* =====================================================================
   7) READING CANDLE — article pages. It burns down as the article is read
   and goes out with a thread of smoke at the end; scroll back and it relights.
   ===================================================================== */
(function(){ var prose=document.querySelector('.article .article-prose'); if(!prose) return;
  var cv=el('canvas','xm-candle'); cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
  var ctx=cv.getContext('2d'), W=small?30:66, H=small?92:200, dpr=Math.min(window.devicePixelRatio||1,2), running=false, last=0, T=0, p=0, pShown=0, lit=true, ember=0, lean=0, leanV=0, SM=[], smokeFor=0, sc=0, ly=scrollY, shown=false;
  cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  var glow=glowSprite(128,[[0,'rgba(255,226,150,.9)'],[.2,'rgba(255,190,90,.4)'],[1,'rgba(255,170,60,0)']]), puff=glowSprite(48,[[0,'rgba(210,220,235,.5)'],[1,'rgba(210,220,235,0)']]);
  addEventListener('scroll',function(){ sc+=scrollY-ly; ly=scrollY; measure(); wake(); },{passive:true});
  function measure(){ var r=prose.getBoundingClientRect(); p=Math.max(0,Math.min(1,(innerHeight*.62-r.top)/Math.max(1,r.height))); var on=r.top<innerHeight*.75 && r.bottom>-innerHeight*.6; if(on!==shown){ shown=on; cv.classList.toggle('on',on); } }
  function draw(){ ctx.clearRect(0,0,W,H); var u=W/66, cx=W/2, base=H-14*u, cw=20*u, full=H-74*u, h=full*(1-.84*pShown)+6*u, topY=base-h;
    // dish
    var dg=ctx.createLinearGradient(cx-26*u,0,cx+26*u,0); dg.addColorStop(0,'#3a2810'); dg.addColorStop(.4,'#e2bd74'); dg.addColorStop(.6,'#a27a3a'); dg.addColorStop(1,'#2a1c0a');
    ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(cx,H-5*u,25*u,4*u,0,0,TAU); ctx.fill();
    ctx.fillStyle=dg; ctx.beginPath(); ctx.ellipse(cx,base+3*u,24*u,6*u,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(30,18,6,.55)'; ctx.beginPath(); ctx.ellipse(cx,base+1.5*u,19*u,4*u,0,0,TAU); ctx.fill();
    // wax pool grows as it melts
    ctx.fillStyle='rgba(246,236,214,.9)'; ctx.beginPath(); ctx.ellipse(cx,base+1.2*u,(11+7*pShown)*u,(2.4+1.2*pShown)*u,0,0,TAU); ctx.fill();
    // body
    var wg=ctx.createLinearGradient(cx-cw/2,0,cx+cw/2,0); wg.addColorStop(0,'#b9a88a'); wg.addColorStop(.3,'#fbf3df'); wg.addColorStop(.62,'#efe2c6'); wg.addColorStop(1,'#9c8a6c'); ctx.fillStyle=wg;
    ctx.beginPath(); ctx.moveTo(cx-cw/2,base); ctx.lineTo(cx-cw/2,topY); ctx.quadraticCurveTo(cx,topY-3*u,cx+cw/2,topY); ctx.lineTo(cx+cw/2,base); ctx.quadraticCurveTo(cx,base+3*u,cx-cw/2,base); ctx.fill();
    if(lit){ var lg=ctx.createLinearGradient(0,topY,0,topY+34*u); lg.addColorStop(0,'rgba(255,196,110,.55)'); lg.addColorStop(1,'rgba(255,196,110,0)'); ctx.fillStyle=lg; ctx.fillRect(cx-cw/2,topY,cw,Math.min(h,34*u)); }
    // drips
    ctx.fillStyle='#f6ecd6'; [[-.34,.55,3.2],[.22,.9,2.6],[.4,.35,2.2]].forEach(function(d){ var dl=Math.min(h-4*u,(6+d[1]*46*pShown)*u), x=cx+cw*d[0]; ctx.beginPath(); ctx.moveTo(x-d[2]*u/2,topY-1); ctx.lineTo(x-d[2]*u/2,topY+dl); ctx.arc(x,topY+dl,d[2]*u/2+.6*u,Math.PI,0,true); ctx.lineTo(x+d[2]*u/2,topY-1); ctx.fill(); });
    ctx.fillStyle='rgba(255,248,230,.95)'; ctx.beginPath(); ctx.ellipse(cx,topY,cw/2,3*u,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(214,190,140,.6)'; ctx.beginPath(); ctx.ellipse(cx,topY+.4*u,cw*.3,1.6*u,0,0,TAU); ctx.fill();
    // wick
    ctx.strokeStyle='#1a1208'; ctx.lineWidth=1.4*u; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(cx,topY); ctx.quadraticCurveTo(cx+lean*3*u,topY-4*u,cx+lean*5*u,topY-7*u); ctx.stroke();
    if(ember>0){ ctx.globalAlpha=ember; ctx.fillStyle='#ff6a2a'; ctx.beginPath(); ctx.arc(cx+lean*5*u,topY-7*u,1.5*u,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
    if(lit){ var fl=1+.08*Math.sin(T*17)+.06*Math.sin(T*31+1)+.05*Math.sin(T*7.3), fh=24*u*fl, fw=7.2*u*(1+.05*Math.sin(T*23)), fx=cx+lean*5*u, fy=topY-6*u, tip=fx+lean*16*u;
      ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.75+.15*Math.sin(T*13); var gs=92*u*fl; ctx.drawImage(glow,fx-gs/2,fy-fh*.5-gs/2,gs,gs); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
      var fg=ctx.createLinearGradient(0,fy,0,fy-fh); fg.addColorStop(0,'rgba(90,150,255,.9)'); fg.addColorStop(.16,'rgba(255,214,120,.98)'); fg.addColorStop(.55,'rgba(255,236,170,1)'); fg.addColorStop(1,'rgba(255,170,60,.85)'); ctx.fillStyle=fg;
      ctx.beginPath(); ctx.moveTo(fx,fy+1.5*u); ctx.bezierCurveTo(fx-fw,fy-fh*.12,fx-fw*.7+lean*4*u,fy-fh*.6,tip,fy-fh); ctx.bezierCurveTo(fx+fw*.7+lean*4*u,fy-fh*.6,fx+fw,fy-fh*.12,fx,fy+1.5*u); ctx.fill();
      ctx.fillStyle='rgba(255,255,244,.9)'; ctx.beginPath(); ctx.ellipse(fx+lean*4*u,fy-fh*.3,fw*.32,fh*.24,lean*.3,0,TAU); ctx.fill(); }
    for(var i=0;i<SM.length;i++){ var s=SM[i], k=s.l/s.m; ctx.globalAlpha=(1-k)*.55; var z=s.s*(1+k*2.4); ctx.drawImage(puff,s.x-z/2,s.y-z/2,z,z); } ctx.globalAlpha=1; }
  function frame(t){ if(!running) return; var dt=Math.min(.05,(t-last)/1000||0); last=t; T+=dt;
    pShown+=(p-pShown)*Math.min(1,dt*5);
    if(lit && p>=.985){ lit=false; ember=1; smokeFor=2.6; } else if(!lit && p<.95){ lit=true; ember=0; }
    var target=Math.max(-1,Math.min(1,-sc*.03)); sc*=Math.pow(.02,dt);
    var r=cv.getBoundingClientRect(), dx=pointer.x*innerWidth-(r.left+W/2), dy=pointer.y*innerHeight-(r.top+H*.3); if(dx*dx+dy*dy<120*120) target+=(dx>0?-1:1)*(1-Math.sqrt(dx*dx+dy*dy)/120)*.9;
    leanV+=((target-lean)*40-leanV*7)*dt; lean+=leanV*dt; lean=Math.max(-1.3,Math.min(1.3,lean));
    ember=Math.max(0,ember-dt*.45); if(smokeFor>0){ smokeFor-=dt; if(R()<dt*26){ var u=W/66, h=(H-74*u)*(1-.84*pShown)+6*u; SM.push({x:W/2+(R()-.5)*2,y:H-14*u-h-8*u,vx:(R()-.5)*6,vy:-(16+R()*14),l:0,m:1.6+R()*1.2,s:5*u+R()*4*u,ph:R()*TAU}); } }
    for(var i=SM.length-1;i>=0;i--){ var s=SM[i]; s.l+=dt; if(s.l>=s.m){ SM.splice(i,1); continue; } s.x+=(s.vx+Math.sin(T*2.2+s.ph)*9)*dt; s.y+=s.vy*dt; }
    draw();
    if(shown && !document.hidden && (lit || SM.length || smokeFor>0 || ember>0 || Math.abs(p-pShown)>.002)) requestAnimationFrame(frame); else running=false; }
  function wake(){ if(reduce){ pShown=p; lit=p<.985; draw(); return; } if(!running && shown && !document.hidden){ running=true; last=performance.now(); requestAnimationFrame(frame); } }
  measure(); pShown=p; draw(); wake();
  addEventListener('resize',function(){ measure(); wake(); }); document.addEventListener('visibilitychange',function(){ if(!document.hidden) wake(); });
})();

/* =====================================================================
   8) LIVE GIFT CARD — in the gift form. The greeting card writes itself
   as the giver types the recipient's name and the dedication.
   ===================================================================== */
function giftCard(g,form){
  var TREE='<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24 3l2.2 5.4 5.8.4-4.5 3.7 1.5 5.6L24 15l-5 3.1 1.5-5.6L16 8.8l5.8-.4z" fill="#F0CE8E"/><path d="M24 16l9 12h-5l8 11h-6l8 11H10l8-11h-6l8-11h-5z" fill="none" stroke="#F0CE8E" stroke-width="1.4" stroke-linejoin="round"/><path d="M24 50v7" stroke="#F0CE8E" stroke-width="2"/></svg>';
  var st=el('div','xm-gcard-stage','<div class="xm-gcard"><i class="gc-rib"></i><div class="gc-in">'+TREE+
    '<div class="gc-row"><small><span class="lead-ar">إلى</span><span class="lead-en">To</span></small><b data-gc="to"></b></div>'+
    '<p class="gc-note" data-gc="note"></p>'+
    '<div class="gc-row gc-from"><small><span class="lead-ar">من</span><span class="lead-en">From</span></small><b data-gc="from"></b></div>'+
    '<div class="gc-book"><span class="lead-ar">سلسلة عن العلاقات · الكتابان</span><span class="lead-en">Relationships Series · Books 1 + 2</span></div>'+
    '</div><canvas class="gc-sparks" aria-hidden="true"></canvas></div>');
  st.setAttribute('aria-hidden','true');
  var gh=g.querySelector('.gh'); g.insertBefore(st, gh?gh.nextSibling:g.firstChild);
  var card=st.querySelector('.xm-gcard'), sp=st.querySelector('.gc-sparks'), sparks=Sparks(sp);
  var map={to:g.querySelector('[name=gift_name]'), note:g.querySelector('[name=gift_note]'), from:form.fullname};
  Object.keys(map).forEach(function(k){ var inp=map[k], out=st.querySelector('[data-gc='+k+']'); if(!inp || !out) return;
    function put(burst){ var v=(inp.value||'').trim(); out.textContent=v||(k==='note'?'':'· · ·'); out.classList.toggle('empty',!v);
      if(burst && v){ sparks.size(); var cr=sp.getBoundingClientRect(), r=out.getBoundingClientRect(); sparks.burst(r.left-cr.left+(document.documentElement.dir==='ltr'?r.width:0)+ (R()-.5)*20, r.top-cr.top+r.height/2, 5, .35); card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); } }
    inp.addEventListener('input',function(){ put(true); }); put(false); });
  if(!reduce){ st.addEventListener('pointermove',function(e){ var r=st.getBoundingClientRect(); card.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*16+'deg'); card.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*12+'deg'); });
    ['pointerleave','pointerup','pointercancel'].forEach(function(ev){ st.addEventListener(ev,function(){ card.style.removeProperty('--ry'); card.style.removeProperty('--rx'); }); }); }
  setTimeout(function(){ card.classList.add('in'); },30);
}

/* =====================================================================
   9) SNOW THAT SETTLES on cards. It builds up slowly along the top edge of
   each card while it is on screen; a hover or a touch knocks it off and it
   falls down the card, then starts to gather again.
   ===================================================================== */
(function(){ var SEL='.world,.svc-card,.art-card,.ep,.prog-card,.pros-card';
  var cards=[].slice.call(document.querySelectorAll(SEL)).filter(function(c){ return !c.closest('.modal,[role=dialog]'); }); if(!cards.length) return;
  var PAD=18, CAPH=32, MAXH=small?10:14, dpr=Math.min(window.devicePixelRatio||1,2), caps=[];
  function pagePos(n){ var x=0,y=0; while(n){ x+=n.offsetLeft; y+=n.offsetTop; n=n.offsetParent; } return {x:x,y:y}; }
  cards.forEach(function(card){ var cv=el('canvas','xm-cap'); cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
    var ctx=cv.getContext('2d'), W=0, g=reduce?1:0, shown=-1, prof=[], vis=false, hold=false, ph=[R()*TAU,R()*TAU,R()*TAU], o={card:card};
    function build(){ var n=Math.ceil(W/5)+1, rad=Math.min(40,parseFloat(getComputedStyle(card).borderTopLeftRadius)||12); prof=[];
      for(var i=0;i<n;i++){ var x=i*5, e=Math.min(1,Math.min(x,W-x)/(rad*1.5+6)); e=e*e*(3-2*e); var nz=.62+.2*Math.sin(x*.045+ph[0])+.12*Math.sin(x*.11+ph[1])+.06*Math.sin(x*.27+ph[2]); prof.push(MAXH*nz*e); } }
    function draw(){ ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,CAPH); shown=g; if(g<=.02 || !prof.length) return; var n=prof.length, k=Math.min(1,g);
      ctx.beginPath(); ctx.moveTo(0,PAD+1); for(var i=0;i<n;i++){ var x=Math.min(W,i*5), y=PAD-prof[i]*k; if(i===0) ctx.lineTo(x,y); else { var px=Math.min(W,(i-1)*5), py=PAD-prof[i-1]*k; ctx.quadraticCurveTo(px,py,(px+x)/2,(py+y)/2); } }
      ctx.lineTo(W,PAD+1); for(i=n-1;i>=0;i--){ x=Math.min(W,i*5); ctx.lineTo(x,PAD+1+Math.max(0,Math.sin(x*.09+ph[1]))*2.2*k*(prof[i]/MAXH)); } ctx.closePath();
      var gr=ctx.createLinearGradient(0,PAD-MAXH,0,PAD+3); gr.addColorStop(0,'rgba(255,255,255,.98)'); gr.addColorStop(.6,'rgba(236,243,252,.96)'); gr.addColorStop(1,'rgba(176,198,226,.9)'); ctx.fillStyle=gr; ctx.shadowColor='rgba(200,225,255,.35)'; ctx.shadowBlur=6; ctx.fill(); ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,.9)'; for(i=3;i<n-3;i+=7){ ctx.fillRect(i*5+((i*13)%4),PAD-prof[i]*k*.6,1,1); } }
    function place(){ var w=card.offsetWidth, h=card.offsetHeight; if(w<60 || h<40 || !card.offsetParent){ cv.style.display='none'; return; } var p=pagePos(card);
      if(p.x<-2 || p.x+w>document.documentElement.clientWidth+2){ cv.style.display='none'; return; }
      cv.style.display=''; cv.style.left=p.x+'px'; cv.style.top=(p.y-PAD)+'px'; if(w!==W){ W=w; cv.style.width=W+'px'; cv.style.height=CAPH+'px'; cv.width=Math.round(W*dpr); cv.height=CAPH*dpr; build(); } draw(); o.x=p.x; o.y=p.y; o.h=h; }
    function fall(){ if(reduce || g<.18 || !prof.length) return; var k=Math.min(1,g), P=[]; for(var i=0;i<prof.length;i++){ var hh=prof[i]*k; if(hh<1.2) continue; var c=1+(hh>6?1:0)+(R()<.3?1:0); for(var j=0;j<c;j++) P.push({x:i*5+(R()-.5)*5,y:PAD-R()*hh,vx:(R()-.5)*46,vy:-R()*40,r:1.2+R()*2.6,d:R()*.22}); }
      g=0; draw(); var FH=Math.min(o.h||200,300)+PAD+10, fc=el('canvas','xm-cap'); fc.style.left=o.x+'px'; fc.style.top=(o.y-PAD)+'px'; fc.style.width=W+'px'; fc.style.height=FH+'px'; fc.width=Math.round(W*dpr); fc.height=Math.round(FH*dpr); document.body.appendChild(fc);
      var fx=fc.getContext('2d'), last=performance.now(), T=0; fx.setTransform(dpr,0,0,dpr,0,0);
      (function step(t){ var dt=Math.min(.05,(t-last)/1000||0); last=t; T+=dt; fx.clearRect(0,0,W,FH); var alive=0; fx.fillStyle='#fff';
        for(var i=0;i<P.length;i++){ var p=P[i]; if(T<p.d) { alive++; fx.globalAlpha=.95; fx.beginPath(); fx.arc(p.x,p.y,p.r,0,TAU); fx.fill(); continue; } p.vy+=620*dt; p.vx*=.99; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.y>FH+4) continue; alive++; fx.globalAlpha=Math.max(0,Math.min(.95,(FH-p.y)/70)); fx.beginPath(); fx.arc(p.x,p.y,p.r,0,TAU); fx.fill(); }
        if(alive && T<3) requestAnimationFrame(step); else fc.remove(); })(last); }
    card.addEventListener('pointerenter',function(e){ if(e.pointerType==='mouse'){ hold=true; fall(); } });
    card.addEventListener('pointerleave',function(){ hold=false; });
    card.addEventListener('touchstart',function(){ fall(); hold=true; setTimeout(function(){ hold=false; },1600); },{passive:true});
    onVisible(card,function(v){ vis=v; if(v) place(); });
    o.place=place; o.tick=function(dt){ if(!vis || hold || g>=1) return; g=Math.min(1,g+dt/15); if(g-shown>.03 || g>=1) draw(); };
    caps.push(o); });
  function placeAll(){ for(var i=0;i<caps.length;i++) caps[i].place(); }
  var rq=0; function later(){ if(rq) return; rq=setTimeout(function(){ rq=0; placeAll(); },120); }
  addEventListener('resize',later); addEventListener('load',later); if(window.ResizeObserver){ try{ new ResizeObserver(later).observe(document.body); }catch(_){} }
  document.addEventListener('click',function(){ setTimeout(later,450); },true);
  placeAll(); if(!reduce) setInterval(function(){ if(document.hidden) return; for(var i=0;i<caps.length;i++) caps[i].tick(.25); },250);
})();

/* =====================================================================
   10) THE FIREPLACE — «في الصالة». A hearth in the corner of the salon:
   living flames, embers, a garland and two stockings on the mantel, and a
   warm flicker over the room. Touch it and it throws sparks.
   ===================================================================== */
(function(){ var hero=document.querySelector('.page-hero'); if(!hero || !document.querySelector('.salon-logo')) return;
  var glowDiv=el('div','xm-fireglow'); glowDiv.setAttribute('aria-hidden','true'); var cv=el('canvas','xm-fire'); cv.setAttribute('aria-hidden','true');
  var media=hero.querySelector('.ph-media'), ref=media?media.nextSibling:hero.firstChild; hero.insertBefore(glowDiv,ref); hero.insertBefore(cv,ref); if(matchMedia('(max-width:900px)').matches){ var hw=hero.querySelector('.wrap'); if(hw) hw.appendChild(cv); }
  var ctx=cv.getContext('2d'), W=0, H=0, u=1, dpr=1, running=false, visible=false, last=0, T=0, FL=[], EM=[], heat=1, acc=0;
  var S_R=glowSprite(64,[[0,'rgba(255,90,20,.55)'],[.5,'rgba(220,50,10,.22)'],[1,'rgba(200,40,0,0)']]), S_O=glowSprite(64,[[0,'rgba(255,170,50,.75)'],[.45,'rgba(255,120,20,.3)'],[1,'rgba(255,100,10,0)']]), S_Y=glowSprite(64,[[0,'rgba(255,248,210,.95)'],[.35,'rgba(255,214,110,.5)'],[1,'rgba(255,190,70,0)']]), S_E=glowSprite(24,[[0,'rgba(255,240,200,1)'],[.4,'rgba(255,160,60,.7)'],[1,'rgba(255,120,30,0)']]);
  var BULB=[[255,72,60],[255,198,88],[66,214,124],[96,164,255]];
  function size(){ var r=cv.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2); W=Math.max(1,r.width); H=Math.max(1,r.height); u=W/300; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  function arch(){ ctx.beginPath(); ctx.moveTo(64*u,252*u); ctx.lineTo(64*u,150*u); ctx.quadraticCurveTo(64*u,98*u,150*u,98*u); ctx.quadraticCurveTo(236*u,98*u,236*u,150*u); ctx.lineTo(236*u,252*u); ctx.closePath(); }
  function stocking(x,y,sw){ ctx.save(); ctx.translate(x*u,y*u); ctx.rotate(sw); ctx.scale(u,u); ctx.strokeStyle='rgba(240,206,142,.8)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(0,0); ctx.stroke();
    var g=ctx.createLinearGradient(-8,0,12,0); g.addColorStop(0,'#c9212a'); g.addColorStop(1,'#7c0f18'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(-7,4); ctx.lineTo(7,4); ctx.lineTo(7,24); ctx.quadraticCurveTo(8,30,16,31); ctx.quadraticCurveTo(22,33,20,39); ctx.quadraticCurveTo(18,43,6,42); ctx.quadraticCurveTo(-7,41,-7,30); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#f4f6fa'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(-9,0,18,8,3):ctx.rect(-9,0,18,8); ctx.fill(); ctx.restore(); }
  function draw(){ ctx.clearRect(0,0,W,H); var fl=.82+.12*Math.sin(T*9.1)+.06*Math.sin(T*23.7);
    // floor glow
    ctx.globalCompositeOperation='lighter'; var fg=ctx.createRadialGradient(150*u,256*u,0,150*u,256*u,170*u); fg.addColorStop(0,'rgba(255,140,50,'+(.30*fl*heat)+')'); fg.addColorStop(1,'rgba(255,120,30,0)'); ctx.fillStyle=fg; ctx.fillRect(0,170*u,W,H-170*u); ctx.globalCompositeOperation='source-over';
    // surround
    var sg=ctx.createLinearGradient(0,70*u,0,260*u); sg.addColorStop(0,'#4a3a33'); sg.addColorStop(1,'#1f1714'); ctx.fillStyle=sg; ctx.fillRect(26*u,72*u,248*u,188*u);
    ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1; for(var row=0;row<8;row++){ var y=(84+row*23)*u; ctx.beginPath(); ctx.moveTo(26*u,y); ctx.lineTo(274*u,y); ctx.stroke(); for(var c=0;c<6;c++){ var x=(26+((row%2)?20:0)+c*46)*u; if(x<274*u){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+23*u); ctx.stroke(); } } }
    ctx.globalCompositeOperation='lighter'; var wg=ctx.createRadialGradient(150*u,200*u,30*u,150*u,200*u,170*u); wg.addColorStop(0,'rgba(255,150,60,'+(.34*fl*heat)+')'); wg.addColorStop(1,'rgba(255,120,40,0)'); ctx.fillStyle=wg; ctx.fillRect(26*u,72*u,248*u,188*u); ctx.globalCompositeOperation='source-over';
    // firebox
    ctx.save(); arch(); ctx.clip(); var bg=ctx.createLinearGradient(0,98*u,0,252*u); bg.addColorStop(0,'#050302'); bg.addColorStop(.7,'#1a0a04'); bg.addColorStop(1,'#3a1406'); ctx.fillStyle=bg; ctx.fillRect(60*u,96*u,180*u,160*u);
    ctx.globalCompositeOperation='lighter';
    for(var i=0;i<FL.length;i++){ var p=FL[i], k=p.l/p.m, s=p.s*(1-k*.72)*u; ctx.globalAlpha=Math.min(1,(1-k)*1.5)*.9; ctx.drawImage(k<.3?S_Y:(k<.62?S_O:S_R),p.x*u-s/2,p.y*u-s/2,s,s*1.25); }
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    // logs
    [[118,238,-.16],[182,238,.18],[150,228,.03]].forEach(function(L,n){ ctx.save(); ctx.translate(L[0]*u,L[1]*u); ctx.rotate(L[2]); var lg=ctx.createLinearGradient(0,-9*u,0,9*u); lg.addColorStop(0,'#6b3f1d'); lg.addColorStop(1,'#1d0e05'); ctx.fillStyle=lg; ctx.beginPath(); ctx.ellipse(0,0,(n==2?44:50)*u,8.5*u,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,120,30,'+(.35+.3*fl)+')'; ctx.beginPath(); ctx.ellipse(0,-3*u,34*u,2.4*u,0,0,TAU); ctx.fill(); ctx.restore(); });
    ctx.restore();
    ctx.strokeStyle='rgba(0,0,0,.6)'; ctx.lineWidth=4*u; arch(); ctx.stroke(); ctx.strokeStyle='rgba(255,170,80,'+(.35*fl)+')'; ctx.lineWidth=1.2*u; arch(); ctx.stroke();
    // mantel shelf
    var mg=ctx.createLinearGradient(0,54*u,0,76*u); mg.addColorStop(0,'#8a5a30'); mg.addColorStop(.5,'#5a3618'); mg.addColorStop(1,'#2a170a'); ctx.fillStyle=mg; ctx.fillRect(10*u,56*u,280*u,18*u); ctx.fillStyle='rgba(255,226,170,.45)'; ctx.fillRect(10*u,56*u,280*u,1.4*u); ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillRect(18*u,74*u,264*u,4*u);
    // garland with lights
    ctx.strokeStyle='#14462c'; ctx.lineWidth=7*u; ctx.lineCap='round'; ctx.beginPath(); for(var sgm=0;sgm<3;sgm++){ var x0=(22+sgm*86)*u, x1=(22+(sgm+1)*86)*u; ctx.moveTo(x0,60*u); ctx.quadraticCurveTo((x0+x1)/2,84*u,x1,60*u); } ctx.stroke();
    ctx.strokeStyle='#1f6a40'; ctx.lineWidth=2.4*u; ctx.setLineDash([3*u,4*u]); ctx.beginPath(); for(sgm=0;sgm<3;sgm++){ x0=(22+sgm*86)*u; x1=(22+(sgm+1)*86)*u; ctx.moveTo(x0,59*u); ctx.quadraticCurveTo((x0+x1)/2,82*u,x1,59*u); } ctx.stroke(); ctx.setLineDash([]);
    ctx.globalCompositeOperation='lighter'; for(i=0;i<12;i++){ var tt=(i+.5)/12, sx=22+tt*258, uu=(tt*3)%1, sy=60+24*2*uu*(1-uu)*1.0+2, col=BULB[i%4], b=.45+.55*Math.pow(.5+.5*Math.sin(T*2.2+i*1.7),2); ctx.fillStyle='rgba('+col.join(',')+','+b+')'; ctx.beginPath(); ctx.arc(sx*u,sy*u,2.2*u,0,TAU); ctx.fill(); ctx.globalAlpha=b*.5; ctx.drawImage(S_E,sx*u-7*u,sy*u-7*u,14*u,14*u); ctx.globalAlpha=1; } ctx.globalCompositeOperation='source-over';
    stocking(92,80,Math.sin(T*1.3)*.05); stocking(208,80,Math.sin(T*1.1+1)*.05);
    // embers in front
    ctx.globalCompositeOperation='lighter'; for(i=0;i<EM.length;i++){ var e=EM[i], ek=e.l/e.m, es=e.s*u*(1-ek*.5); ctx.globalAlpha=1-ek; ctx.drawImage(S_E,e.x*u-es/2,e.y*u-es/2,es,es); } ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    glowDiv.style.opacity=(.55+.35*fl)*Math.min(1.3,heat); }
  function spark(n,pow){ for(var i=0;i<n;i++) EM.push({x:110+R()*80,y:226-R()*16,vx:(R()-.5)*120*pow,vy:-(60+R()*190)*pow,l:0,m:.8+R()*1.4,s:5+R()*7,g:R()<.5}); }
  function frame(t){ if(!running) return; requestAnimationFrame(frame); var dt=Math.min(.05,(t-last)/1000||0); last=t; T+=dt; heat+=(1-heat)*Math.min(1,dt*.8);
    acc+=dt*(small?70:110)*heat; while(acc>1){ acc--; var c=R(); FL.push({x:104+R()*92,y:232-R()*8,vx:(R()-.5)*18,vy:-(60+R()*120)*(.8+.3*heat),l:0,m:.5+R()*.8,s:34+R()*40,ph:R()*TAU}); }
    for(var i=FL.length-1;i>=0;i--){ var p=FL[i]; p.l+=dt; if(p.l>=p.m){ FL.splice(i,1); continue; } p.x+=(p.vx+Math.sin(T*6+p.ph)*16+(150-p.x)*.6)*dt; p.y+=p.vy*dt; }
    if(R()<dt*2.2*heat) spark(1,.7);
    for(i=EM.length-1;i>=0;i--){ var e=EM[i]; e.l+=dt; if(e.l>=e.m){ EM.splice(i,1); continue; } e.vy+=(e.g?120:-10)*dt; e.vx*=.985; e.x+=(e.vx+Math.sin(T*5+i)*10)*dt; e.y+=e.vy*dt; }
    draw(); }
  function wake(){ if(reduce){ for(var i=0;i<40;i++) FL.push({x:104+R()*92,y:232-R()*70,l:R()*.5,m:1,s:30+R()*34}); draw(); return; } if(!running && visible && !document.hidden){ running=true; last=performance.now(); requestAnimationFrame(frame); } }
  function poke(){ heat=Math.min(2,heat+.7); spark(small?16:26,1.15); wake(); }
  cv.addEventListener('pointerdown',poke); cv.addEventListener('pointerenter',function(e){ if(e.pointerType==='mouse') poke(); });
  size(); addEventListener('resize',function(){ size(); if(reduce) draw(); });
  onVisible(hero,function(v){ visible=v; if(v){ size(); wake(); } else running=false; });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) running=false; else wake(); });
})();

/* =====================================================================
   11) FROST ON THE GLASS — every hero. Fern frost grows in from the edges;
   the mouse or a finger wipes it clear, and it slowly freezes over again.
   ===================================================================== */
(function(){ var hosts=[].slice.call(document.querySelectorAll('.hero,.page-hero')); if(!hosts.length) return;
  hosts.forEach(function(host){ var cv=el('canvas','xm-frost'); cv.setAttribute('aria-hidden','true'); host.appendChild(cv);
    var ctx=cv.getContext('2d'), buf=document.createElement('canvas'), mk=document.createElement('canvas'), mctx=mk.getContext('2d'), W=0, H=0, running=false, visible=false, heal=0, lx=null, ly=null, WIPE=glowSprite(128,[[0,'rgba(0,0,0,1)'],[.45,'rgba(0,0,0,.85)'],[1,'rgba(0,0,0,0)']]);
    function fern(g,x,y,a,len,d){ var steps=Math.max(3,Math.round(len/7)), sx=x, sy=y; for(var i=0;i<steps;i++){ a+=(R()-.5)*.3; var nx=sx+Math.cos(a)*7, ny=sy+Math.sin(a)*7; g.globalAlpha=(1-i/steps)*(d?.3:.5); g.lineWidth=d?.45:.75; g.beginPath(); g.moveTo(sx,sy); g.lineTo(nx,ny); g.stroke();
        if(d<2 && i>0 && R()<.62){ var side=(R()<.5?-1:1)*(.75+R()*.5); fern(g,nx,ny,a+side,len*(.42-d*.1)*(1-i/steps+.25),d+1); } sx=nx; sy=ny; } }
    function build(){ var r=host.getBoundingClientRect(); W=Math.max(1,Math.round(r.width)); H=Math.max(1,Math.round(r.height)); cv.width=buf.width=mk.width=W; cv.height=buf.height=mk.height=H; var g=buf.getContext('2d'); g.clearRect(0,0,W,H);
      var band=Math.min(W,H)*(small?.17:.2), hz;
      [[0,0,band,0],[W,0,W-band,0],[0,0,0,band*.8],[0,H,0,H-band*.9]].forEach(function(q){ hz=g.createLinearGradient(q[0],q[1],q[2],q[3]); hz.addColorStop(0,'rgba(226,238,252,.2)'); hz.addColorStop(.45,'rgba(226,238,252,.05)'); hz.addColorStop(1,'rgba(226,238,252,0)'); g.fillStyle=hz; g.fillRect(0,0,W,H); });
      [[0,0],[W,0],[0,H],[W,H]].forEach(function(c){ hz=g.createRadialGradient(c[0],c[1],0,c[0],c[1],band*2.1); hz.addColorStop(0,'rgba(236,244,255,.5)'); hz.addColorStop(.5,'rgba(236,244,255,.14)'); hz.addColorStop(1,'rgba(236,244,255,0)'); g.fillStyle=hz; g.fillRect(0,0,W,H); });
      g.strokeStyle='#f2f8ff'; g.lineCap='round'; var gap=small?20:26, x, y;
      function near(d){ return Math.max(0,1-d/(band*2.4)); } var k;
      for(x=0;x<W;x+=gap*(.5+R()*.7)){ k=near(Math.min(x,W-x)); if(R()<k+.1) fern(g,x,0,Math.PI/2+(R()-.5)*.9,band*(.16+.62*k)*(.6+R()*.5),0); if(R()<k+.06) fern(g,x,H,-Math.PI/2+(R()-.5)*.9,band*(.16+.62*k)*(.6+R()*.5),0); }
      for(y=0;y<H;y+=gap*(.5+R()*.7)){ k=near(Math.min(y,H-y)); if(R()<k+.08) fern(g,0,y,(R()-.5)*.9,band*(.14+.66*k)*(.6+R()*.5),0); if(R()<k+.08) fern(g,W,y,Math.PI+(R()-.5)*.9,band*(.14+.66*k)*(.6+R()*.5),0); }
      g.globalAlpha=1; g.fillStyle='#fff'; for(var i=0;i<(small?70:150);i++){ var e=Math.floor(R()*4), d=Math.pow(R(),2)*band; x=e<2?(e?W-d:d):R()*W; y=e<2?R()*H:(e===2?d:H-d); g.globalAlpha=.25+R()*.6; g.fillRect(x,y,1.2,1.2); } g.globalAlpha=1;
      ctx.clearRect(0,0,W,H); ctx.drawImage(buf,0,0); }
    function render(){ ctx.globalCompositeOperation='source-over'; ctx.clearRect(0,0,W,H); ctx.drawImage(buf,0,0); ctx.globalCompositeOperation='destination-out'; ctx.drawImage(mk,0,0); ctx.globalCompositeOperation='source-over'; }
    function frame(){ if(!running) return; if(heal<=0 || !visible){ running=false; return; } requestAnimationFrame(frame); heal--; if(heal<=0) mctx.clearRect(0,0,W,H); else if(heal<300){ mctx.globalCompositeOperation='destination-out'; mctx.fillStyle='rgba(0,0,0,.03)'; mctx.fillRect(0,0,W,H); mctx.globalCompositeOperation='source-over'; } render(); }
    function wipe(cx,cy){ if(root.classList.contains('xm-nosnow')) return; var r=host.getBoundingClientRect(), x=cx-r.left, y=cy-r.top; if(x<-60 || y<-60 || x>W+60 || y>H+60){ lx=null; return; } var rad=small?54:70;
      var n=1; if(lx!=null){ n=Math.max(1,Math.ceil(Math.hypot(x-lx,y-ly)/(rad*.35))); } for(var i=1;i<=n;i++){ var px=lx==null?x:lx+(x-lx)*i/n, py=lx==null?y:ly+(y-ly)*i/n; mctx.drawImage(WIPE,px-rad,py-rad,rad*2,rad*2); } lx=x; ly=y;
      if(reduce){ render(); return; } heal=420; if(!running){ running=true; requestAnimationFrame(frame); } }
    host.addEventListener('pointermove',function(e){ if(e.pointerType==='mouse') wipe(e.clientX,e.clientY); },{passive:true});
    host.addEventListener('pointerleave',function(){ lx=null; });
    host.addEventListener('touchstart',function(e){ lx=null; var t=e.touches[0]; if(t) wipe(t.clientX,t.clientY); },{passive:true});
    host.addEventListener('touchmove',function(e){ var t=e.touches[0]; if(t) wipe(t.clientX,t.clientY); },{passive:true});
    var rz=0; addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ var r=host.getBoundingClientRect(); if(Math.round(r.width)!==W || Math.abs(Math.round(r.height)-H)>80) build(); },200); });
    var built=false; onVisible(host,function(v){ visible=v; if(v && !built){ built=true; build(); requestAnimationFrame(function(){ cv.classList.add('on'); }); } if(v && heal>0 && !running){ running=true; requestAnimationFrame(frame); } }); });
})();

/* =====================================================================
   12) SNOW over the sea-story scroll scene on the homepage, and a little
   Santa hat on the floating WhatsApp button.
   ===================================================================== */
(function(){ var st=document.querySelector('.seastory .ss-stage'); if(st && !reduce){ try{ Snow(st,{}); }catch(_){} }
  var wa=document.querySelector('.wa-float'); if(!wa) return;
  var hat=el('div','xm-wahat','<svg viewBox="0 0 66 58" aria-hidden="true"><path d="M9 41C13 15 33 2 50 9c9 4 11 15 9 22-6-9-12-11-18-9 8 6 12 14 12 20z" fill="#cf2630"/><path d="M41 22c8 6 12 14 12 20l-9 .5C44 34 41 27 36 24z" fill="#8f1420" opacity=".55"/><rect x="3" y="39" width="54" height="14" rx="7" fill="#f6f9fd"/><rect x="3" y="46" width="54" height="7" rx="3.5" fill="#cfdcec" opacity=".6"/><circle cx="58.5" cy="31.5" r="6.5" fill="#f6f9fd"/></svg>'); hat.setAttribute('aria-hidden','true'); document.body.appendChild(hat);
  function sync(){ var r=wa.getBoundingClientRect(), cs=getComputedStyle(wa), ok=r.width>0 && cs.visibility!=='hidden' && parseFloat(cs.opacity)>.5 && r.top<innerHeight && r.bottom>0; hat.style.opacity=ok?'1':'0'; if(ok){ hat.style.left=(r.left+4)+'px'; hat.style.top=(r.top-17)+'px'; } }
  sync(); setInterval(sync,500); addEventListener('resize',sync); wa.addEventListener('pointerenter',function(){ hat.classList.add('wig'); setTimeout(function(){ hat.classList.remove('wig'); },700); });
})();

/* =====================================================================
   13) FIREWORKS over the hero — one calm rocket every several seconds all
   season; the full show on New Year's night (31 Dec 20:00 → end of 1 Jan,
   Cairo) and on 7 Jan. ?fw=1 previews the full show.
   ===================================================================== */
(function(){ if(reduce) return; var host=document.querySelector('.hero,.page-hero'); if(!host) return;
  var c=new Date(Date.now()+2*3600e3), mo=c.getUTCMonth(), d=c.getUTCDate(), h=c.getUTCHours();
  var big=(mo===11 && d===31 && h>=20) || (mo===0 && (d===1 || d===7)); if(/[?&]fw=1/.test(location.search)) big=true;
  var cv=el('canvas','xm-fw'); cv.setAttribute('aria-hidden','true'); host.appendChild(cv);
  var ctx=cv.getContext('2d'), W=0, H=0, dpr=1, P=[], Rk=[], running=false, visible=false, last=0, next=big?600:2600;
  var PAL=[[255,214,120],[255,244,214],[255,96,84],[110,226,150],[120,178,255]], SP=PAL.map(function(p){ var q=p.join(','); return glowSprite(32,[[0,'rgba(255,255,255,1)'],[.25,'rgba('+q+',.9)'],[1,'rgba('+q+',0)']]); });
  function size(){ var r=host.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,small?1.5:2); W=r.width; H=Math.min(r.height,innerHeight); cv.width=W*dpr; cv.height=H*dpr; cv.style.height=H+'px'; ctx.setTransform(dpr,0,0,dpr,0,0); }
  function launch(){ var x=W*(.14+R()*.72), ty=H*(.14+R()*.3); Rk.push({x:x,y:H+6,ty:ty,vx:(R()-.5)*40,vy:-(H-ty)*1.5-140,k:Math.floor(R()*PAL.length)}); }
  function burst(x,y,k){ var n=small?46:78, ring=R()<.4, k2=R()<.5?k:Math.floor(R()*PAL.length); for(var i=0;i<n;i++){ var a=ring?i/n*TAU:R()*TAU, v=(ring?170:60+R()*190)*(small?.72:1); P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:1.1+R()*.9,s:4+R()*7,k:i%3?k:k2,ph:R()*TAU}); } }
  function frame(t){ if(!running) return; if(!visible || document.hidden){ running=false; return; } requestAnimationFrame(frame); var dt=Math.min(.05,(t-last)/1000||0), i, p; last=t;
    next-=dt*1000; if(next<=0){ launch(); if(big && R()<.35) setTimeout(launch,220); next=big?1500+R()*2400:6500+R()*6500; }
    ctx.globalCompositeOperation='destination-out'; ctx.fillStyle='rgba(0,0,0,.2)'; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation='lighter';
    for(i=Rk.length-1;i>=0;i--){ p=Rk[i]; p.vy+=260*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; ctx.globalAlpha=.9; ctx.drawImage(SP[1],p.x-3,p.y-3,6,6); if(p.vy>-40 || p.y<=p.ty){ burst(p.x,p.y,p.k); Rk.splice(i,1); } }
    for(i=P.length-1;i>=0;i--){ p=P[i]; p.life+=dt; if(p.life>=p.max){ P.splice(i,1); continue; } p.vx*=.972; p.vy=p.vy*.972+70*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; var q=1-p.life/p.max, z=p.s*(.45+q*.7); ctx.globalAlpha=q*(.65+.35*Math.sin(p.life*26+p.ph)); ctx.drawImage(SP[p.k],p.x-z/2,p.y-z/2,z,z); }
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; }
  function wake(){ if(!running && visible && !document.hidden){ running=true; last=performance.now(); requestAnimationFrame(frame); } }
  size(); addEventListener('resize',size); document.addEventListener('visibilitychange',wake);
  onVisible(host,function(v){ visible=v; if(v) wake(); });
})();
/* =====================================================================
   14) SNOWDRIFT settled along the top edge of the footer, with glints;
   and a few gold sparks under every click or tap, on every page.
   ===================================================================== */
(function(){ var ft=document.querySelector('footer');
  if(ft){ if(getComputedStyle(ft).position==='static') ft.style.position='relative';
    var cv=el('canvas','xm-drift'); cv.setAttribute('aria-hidden','true'); ft.appendChild(cv);
    var ctx=cv.getContext('2d'), base=document.createElement('canvas'), W=0, H=small?34:46, dpr=1, G=[], vis=false, run=false;
    var build=function(){ dpr=Math.min(window.devicePixelRatio||1,2); W=Math.max(1,ft.getBoundingClientRect().width); cv.width=base.width=W*dpr; cv.height=base.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); var g=base.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
      var a1=R()*9, a2=R()*9, a3=R()*9, top=function(x){ return H-6-(H*.3)*(.5+.5*Math.sin(x*.011+a1))-(H*.22)*(.5+.5*Math.sin(x*.027+a2))-(H*.1)*(.5+.5*Math.sin(x*.071+a3)); }, x;
      g.beginPath(); g.moveTo(0,H); for(x=0;x<=W;x+=3) g.lineTo(x,top(x)); g.lineTo(W,H); g.closePath();
      var lg=g.createLinearGradient(0,0,0,H); lg.addColorStop(0,'#ffffff'); lg.addColorStop(.45,'#e4ecf7'); lg.addColorStop(1,'#9fb3cf'); g.fillStyle=lg; g.shadowColor='rgba(170,200,240,.35)'; g.shadowBlur=10; g.shadowOffsetY=-2; g.fill(); g.shadowColor='transparent';
      g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=1.2; g.beginPath(); for(x=0;x<=W;x+=3){ if(x) g.lineTo(x,top(x)+.6); else g.moveTo(x,top(x)+.6); } g.stroke();
      G=[]; for(var i=0;i<(small?14:34);i++){ x=R()*W; G.push({x:x,y:top(x)+3+R()*(H-top(x)-6),ph:R()*TAU,sp:1.2+R()*2.4,s:3+R()*4}); } paint(performance.now()); };
    var SPK=glowSprite(24,[[0,'rgba(255,255,255,1)'],[.3,'rgba(220,236,255,.7)'],[1,'rgba(220,236,255,0)']]);
    var paint=function(t){ ctx.clearRect(0,0,W,H); ctx.drawImage(base,0,0,W,H); if(reduce) return; var T=t/1000; ctx.globalCompositeOperation='lighter'; for(var i=0;i<G.length;i++){ var p=G[i], k=Math.pow(.5+.5*Math.sin(T*p.sp+p.ph),6); if(k<.04) continue; ctx.globalAlpha=k; ctx.drawImage(SPK,p.x-p.s,p.y-p.s,p.s*2,p.s*2); } ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; };
    var loop=function(t){ if(!vis || document.hidden || reduce){ run=false; return; } requestAnimationFrame(loop); paint(t); };
    var wake=function(){ if(!run && vis && !document.hidden && !reduce){ run=true; requestAnimationFrame(loop); } };
    build(); var rz=0; addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ if(Math.abs(ft.getBoundingClientRect().width-W)>2) build(); },200); });
    document.addEventListener('visibilitychange',wake); onVisible(ft,function(v){ vis=v; wake(); },0); }
  if(reduce) return;
  var tc=el('canvas','xm-tap'); tc.setAttribute('aria-hidden','true'); document.body.appendChild(tc); var sp=Sparks(tc);
  addEventListener('pointerdown',function(e){ if(e.button) return; sp.burst(e.clientX,e.clientY,small?7:9,.42); },{passive:true});
})();
/* =====================================================================
   15) THE DAYS — homepage, under the snow globe. One small door a day from
   18 Dec to 7 Jan; a day's door opens on one line of Michael's own writing
   (the shortest of the globe's lines, verbatim). Days still to come stay
   shut. ?adv=all opens every day for a preview.
   ===================================================================== */
(function(){ var gs=document.querySelector('.xm-globe-sec'); if(!gs || !XQ) return;
  var START=Date.UTC(2026,11,18), N=21, c=new Date(Date.now()+2*3600e3), today=Math.floor((Date.UTC(c.getUTCFullYear(),c.getUTCMonth(),c.getUTCDate())-START)/864e5), i;
  if(/[?&]adv=all/.test(location.search)) today=N-1;
  var idx=XQ.map(function(q,n){ return n; }).sort(function(a,b){ return XQ[a].length-XQ[b].length || a-b; }).slice(0,N), order=[]; for(i=0;i<N;i++) order.push(idx[(i*8+5)%N]);
  var AR='٠١٢٣٤٥٦٧٨٩', ar=function(n){ return String(n).replace(/\d/g,function(d){ return AR[d]; }); };
  var seen={}; try{ seen=JSON.parse(localStorage.getItem('lifeark-days')||'{}')||{}; }catch(_){}
  var sec=el('section','xm-adv-sec','<div class="wrap"><p class="xm-adv-eye" aria-hidden="true">18 · 12 — 07 · 01</p><div class="xm-adv-grid"></div><div class="xm-adv-line" aria-live="polite"><span class="xm-adv-star" aria-hidden="true">✦</span><p class="xm-adv-text"></p><p class="xm-adv-by"><span class="lead-ar">مايكل جابي</span><span class="lead-en">Michael Gaby</span></p></div></div>');
  gs.parentNode.insertBefore(sec,gs.nextSibling);
  var grid=sec.querySelector('.xm-adv-grid'), line=sec.querySelector('.xm-adv-line'), text=sec.querySelector('.xm-adv-text'), doors=[];
  function show(n,scroll){ doors.forEach(function(d,k){ d.classList.toggle('sel',k===n); }); line.classList.remove('show');
    setTimeout(function(){ var q=XQ[order[n]]; text.textContent=q; text.classList.toggle('long',q.length>62); line.classList.add('show'); if(scroll && small){ try{ line.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'}); }catch(_){} } },line.classList.contains('was')?260:30); line.classList.add('was'); }
  for(i=0;i<N;i++){ (function(n){ var dt=new Date(START+n*864e5), dd=dt.getUTCDate(), mm=dt.getUTCMonth()+1, b=el('button','xm-door'+(n>today?' locked':'')+(n===today?' today':'')+(seen[n] && n<=today?' open':''),'<span class="in" aria-hidden="true">✦</span><span class="fr"><b>'+ar(dd)+'</b><i>'+ar(mm<10?'0'+mm:mm)+'</i></span>');
      b.type='button'; b.setAttribute('aria-label',dd+' / '+mm); if(n>today) b.setAttribute('aria-disabled','true');
      b.addEventListener('click',function(){ if(n>today){ b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } b.classList.add('open'); seen[n]=1; try{ localStorage.setItem('lifeark-days',JSON.stringify(seen)); }catch(_){} show(n,true); });
      grid.appendChild(b); doors.push(b); })(i); }
  if(today>=0 && today<N && seen[today]) show(today,false);
})();

/* =====================================================================
   16) WINTER SOUND — a quiet toggle (off by default) on the homepage, on
   «في الصالة» and on articles: wind, a low fire with crackles and far
   bells, all synthesised in the browser (no audio file).
   ===================================================================== */
(function(){ var art=/article-/.test(location.pathname); if(!art && !home && !document.querySelector('.salon-logo')) return; if(!(window.AudioContext||window.webkitAudioContext)) return;
  var b=el('button','seabtn xm-winbtn'+(art?' up':''),'<span class="wv"><i></i><i></i><i></i><i></i></span><span class="sblbl"></span>'); b.type='button'; b.setAttribute('aria-pressed','false'); b.title='صوت الشتا';
  var lbl=b.querySelector('.sblbl'), OFF='<span class="lead-ar">صوت الشتا</span><span class="lead-en">Winter sound</span>', ON='<span class="lead-ar">الشتا شغّال</span><span class="lead-en">Winter on</span>'; lbl.innerHTML=OFF; document.body.appendChild(b);
  var AC=null, master=null, on=false, timers=[];
  function noise(sec){ var n=AC.sampleRate*sec, buf=AC.createBuffer(1,n,AC.sampleRate), d=buf.getChannelData(0); for(var i=0;i<n;i++) d[i]=R()*2-1; return buf; }
  function build(){ AC=new (window.AudioContext||window.webkitAudioContext)(); master=AC.createGain(); master.gain.value=0; master.connect(AC.destination);
    var nb=noise(3), w=AC.createBufferSource(); w.buffer=nb; w.loop=true; var bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=430; bp.Q.value=.7; var wg=AC.createGain(); wg.gain.value=.085; w.connect(bp); bp.connect(wg); wg.connect(master); w.start();
    var l1=AC.createOscillator(), l1g=AC.createGain(); l1.frequency.value=.07; l1g.gain.value=.05; l1.connect(l1g); l1g.connect(wg.gain); l1.start();
    var l2=AC.createOscillator(), l2g=AC.createGain(); l2.frequency.value=.043; l2g.gain.value=170; l2.connect(l2g); l2g.connect(bp.frequency); l2.start();
    var f=AC.createBufferSource(); f.buffer=nb; f.loop=true; f.playbackRate.value=.6; var lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=170; var fg=AC.createGain(); fg.gain.value=.16; f.connect(lp); lp.connect(fg); fg.connect(master); f.start(); }
  var CB=null;
  function crackle(){ if(!on) return; var t=AC.currentTime, src=AC.createBufferSource(); CB=CB||noise(.08); src.buffer=CB; var hp=AC.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=1500+R()*2500; var g=AC.createGain(), v=.03+R()*R()*.16; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.02+R()*.05); src.connect(hp); hp.connect(g); g.connect(master); src.start(t); src.stop(t+.09); timers.push(setTimeout(crackle,40+R()*R()*900)); }
  var BN=[1318.5,1568,1760,2093,1174.7];
  function bell(){ if(!on) return; var t=AC.currentTime, f0=BN[Math.floor(R()*BN.length)]; [1,2.01,3.02].forEach(function(m,k){ var o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.value=f0*m; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.016/(k*1.8+1),t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+2.6-k*.6); o.connect(g); g.connect(master); o.start(t); o.stop(t+2.7); }); timers.push(setTimeout(bell,7000+R()*11000)); }
  function start(){ if(!AC) build(); if(AC.state==='suspended') AC.resume(); on=true; master.gain.cancelScheduledValues(AC.currentTime); master.gain.setTargetAtTime(.9,AC.currentTime,.8); crackle(); timers.push(setTimeout(bell,2500)); b.classList.add('on'); b.setAttribute('aria-pressed','true'); lbl.innerHTML=ON; }
  function stop(){ on=false; timers.forEach(clearTimeout); timers=[]; if(AC){ master.gain.cancelScheduledValues(AC.currentTime); master.gain.setTargetAtTime(0,AC.currentTime,.25); setTimeout(function(){ if(!on && AC) AC.suspend(); },1200); } b.classList.remove('on'); b.setAttribute('aria-pressed','false'); lbl.innerHTML=OFF; }
  b.addEventListener('click',function(){ try{ if(on) stop(); else start(); }catch(_){} });
  document.addEventListener('visibilitychange',function(){ if(document.hidden && on) stop(); });
})();
})();
