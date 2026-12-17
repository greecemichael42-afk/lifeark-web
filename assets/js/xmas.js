/* =====================================================================
   Life Ark — seasonal layer (Christmas 2026 → 7 Jan 2027)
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
var END=Date.UTC(2027,0,7,21,59,59);           // 7 Jan 2027, 23:59:59 Cairo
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

// 4) the relationships bundle — books.html only
(function(){ var first=document.getElementById('relations-2'); if(!first || !document.getElementById('orderModal')) return;
  var CHECK='<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
  var GIFT='<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2 9h20M12 9v12M12 9c-2.5 0-5-1-5-3.2S10 3 12 9zM12 9c2.5 0 5-1 5-3.2S14 3 12 9z"/></svg>';
  var NAME='باندل العيد — سلسلة عن العلاقات: الكتاب الأول + الكتاب الثاني — Christmas Bundle (Relationships Series, Books 1 + 2)';
  var sec=el('section','svc xm-bundle-sec'); sec.id='bundle';
  sec.innerHTML='<div class="wrap"><div class="xm-bundle">'+
    '<div class="xb-stage" aria-hidden="true"><div class="xb-glow"></div><canvas class="xm-tree xb-tree"></canvas><div class="xb-floor"></div>'+
      '<div class="xb-books">'+
        '<span class="xb-bk b1"><span class="bk"></span><i class="sp"></i><i class="pg"></i><img src="assets/img/relations-1-cover.jpg" alt="" /><i class="xm-sheen"></i></span>'+
        '<span class="xb-bk b2"><span class="bk"></span><i class="sp"></i><i class="pg"></i><img src="assets/img/relations-2-cover.jpg" alt="" /><i class="xm-sheen"></i></span>'+
        '<span class="xb-tie"><i class="v"></i><i class="h"></i><i class="bow"></i><i class="knot"></i></span>'+
      '</div><canvas class="xb-spark"></canvas></div>'+
    '<div class="xb-info">'+
      '<div class="pt">'+GIFT.replace('<svg','<svg')+'<span class="lead-ar">عرض العيد · حتى ٧ يناير</span><span class="lead-en">Christmas offer · until 7 January</span></div>'+
      '<h3><span class="lead-ar">سلسلة عن العلاقات · الكتابان معًا</span><span class="lead-en">The Relationships Series · Both Books Together</span></h3>'+
      '<p class="sub"><span class="lead-ar">في البدء كانت علاقة — الكتاب الأول + الكتاب الثاني: له الحق في ألا يختارني</span><span class="lead-en">In the Beginning Was a Relationship — Book One + Book Two: He Has the Right Not to Choose Me</span></p>'+
      '<ul>'+
        '<li>'+CHECK+'<span><span class="lead-ar">٢٢ فصلًا — ٩١١ صفحة</span><span class="lead-en">22 chapters — 911 pages</span></span></li>'+
        '<li>'+CHECK+'<span><span class="lead-ar">نسختان PDF تصلان على إيميلك بعد تأكيد الدفع</span><span class="lead-en">Two PDFs emailed to you once payment is confirmed</span></span></li>'+
        (GIFT_WIRED?'<li>'+CHECK+'<span><span class="lead-ar">ويمكن إرسالهما هدية باسمك إلى إيميل شخص آخر</span><span class="lead-en">Or send them as a gift, in your name, to someone else&rsquo;s email</span></span></li>':'')+
      '</ul>'+
      '<div class="xb-price"><s><span class="lead-ar">600 ج.م</span><span class="lead-en">600 EGP</span></s><b><span class="lead-ar">500 ج.م</span><span class="lead-en">500 EGP</span></b><span class="xb-usd xb-sep">/</span><span class="xb-usd">$50</span></div>'+
      '<div class="xb-count" id="xbCount"></div>'+
      '<p class="xb-until"><span class="lead-ar">ينتهي العرض مع نهاية يوم ٧ يناير</span><span class="lead-en">The offer ends at the close of 7 January</span></p>'+
      '<div class="xb-buy"><button type="button" class="btn btn-gold" data-xb="buy"><span class="lead-ar">اطلب الكتابين</span><span class="lead-en">Order Both Books</span></button>'+
      (GIFT_WIRED?'<button type="button" class="btn btn-ghost" data-xb="gift">'+GIFT+'<span class="lead-ar">أرسلهما هدية</span><span class="lead-en">Send as a Gift</span></button>':'')+'</div>'+
    '</div></div></div>';
  first.parentNode.insertBefore(sec,first);
  var nav=document.querySelector('.subnav .wrap'); if(nav){ var pill=el('a','xm-pill','<span class="lead-ar">عرض العيد</span><span class="lead-en">Christmas Offer</span>'); pill.href='#bundle'; nav.insertBefore(pill,nav.firstChild); }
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
  var units=[['d','يوم','days'],['h','ساعة','hours'],['m','دقيقة','min'],['s','ثانية','sec']], cards={}, cnt=document.getElementById('xbCount');
  units.forEach(function(u,n){ var f=el('div','fc','<div class="fc-card"><span class="t"></span><span class="b"></span><span class="ft"></span><span class="fb"></span></div><em><span class="lead-ar">'+u[1]+'</span><span class="lead-en">'+u[2]+'</span></em>'); cnt.appendChild(f); cards[u[0]]={c:f.firstChild,v:null}; if(n<3) cnt.appendChild(el('span','fc-sep',':')); });
  function setCard(o,v){ v=(v<10?'0':'')+v; if(o.v===v) return; var c=o.c, q=function(s){ return c.querySelector(s); }, old=o.v; o.v=v;
    if(old===null||reduce){ ['.t','.b','.ft','.fb'].forEach(function(s){ q(s).textContent=v; }); return; }
    q('.t').textContent=v; q('.ft').textContent=old; q('.b').textContent=old; q('.fb').textContent=v; c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
    clearTimeout(o.tm); o.tm=setTimeout(function(){ q('.b').textContent=v; q('.ft').textContent=v; c.classList.remove('flip'); },640); }
  function tick(){ var ms=Math.max(0,END-Date.now()), s=Math.floor(ms/1000); setCard(cards.d,Math.floor(s/86400)); setCard(cards.h,Math.floor(s%86400/3600)); setCard(cards.m,Math.floor(s%3600/60)); setCard(cards.s,s%60); }
  tick(); setInterval(tick,1000);

  // order / gift — rides the existing order modal without touching its code
  var modal=document.getElementById('orderModal'), form=document.getElementById('orderForm'), prod=document.getElementById('orderProduct'), feeAr=document.getElementById('orderFeeAr'), feeEn=document.getElementById('orderFeeEn'), mode='';
  function clean(){ mode=''; var g=form.querySelector('.xm-giftfields'); if(g) g.remove(); var n=form.querySelector('.xm-preview-note'); if(n) n.remove(); }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-order]'); if(b && !b.hasAttribute('data-xb-proxy')) clean(); },true);
  function open(kind){ var any=document.querySelector('[data-order]'); if(!any) return; any.setAttribute('data-xb-proxy',''); any.click(); any.removeAttribute('data-xb-proxy'); clean(); mode=kind;
    prod.value=NAME+(kind==='gift'?' · هدية / Gift':'');
    if(feeAr) feeAr.textContent='حوّل قيمة الكتابين (500 ج.م / $50) إلى:'; if(feeEn) feeEn.textContent='Transfer the price of both books (500 EGP / $50) to:';
    if(kind==='gift'){ var g=el('div','xm-giftfields',
        '<div class="gh"><span class="lead-ar">بيانات الهدية</span><span class="lead-en">Gift details</span></div>'+
        '<div><label><span class="lead-ar">اسم من تُهدى إليه</span><span class="lead-en">Recipient&rsquo;s name</span></label><input type="text" name="gift_name" /></div>'+
        '<div><label><span class="lead-ar">بريده الإلكتروني</span><span class="lead-en">Recipient&rsquo;s email</span></label><input type="email" name="gift_email" placeholder="example@email.com" /></div>'+
        '<div><label><span class="lead-ar">كلمة إهداء (اختياري)</span><span class="lead-en">A dedication (optional)</span></label><textarea name="gift_note"></textarea></div>');
      var notes=form.querySelector('textarea[name="notes"]'); var slot=notes?notes.closest('div'):null; form.insertBefore(g,slot||form.lastElementChild); }
    var card=modal.querySelector('.modal-card'); if(card) card.scrollTop=0; }
  sec.addEventListener('click',function(e){ var b=e.target.closest('[data-xb]'); if(b) open(b.getAttribute('data-xb')); });
  // The bundle goes through the existing delivery backend as two orders (book one + book two), each with the
  // same receipt, so Michael approves both and each book is emailed as usual. Nothing in the backend changes.
  document.addEventListener('submit',function(e){ if(e.target!==form || !mode) return; e.preventDefault(); e.stopImmediatePropagation();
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
    var send=function(b64){ ['relations-1','relations-2'].forEach(function(key,n){
        var payload={ name:gift?gift.name:name, email:gift?gift.email:email, whatsapp:wa, book:key, method:f.method.value, reference:ref+' · باندل العيد (500 ج.م / $50 للكتابين) — '+(n+1)+' من 2', receipt:b64?{ name:file.name, type:file.type, dataBase64:b64 }:null };
        if(gift){ payload.giftFrom=name; payload.giverEmail=email; payload.giftNote=gift.note; payload.reference+=' · هدية'; }
        try{ fetch(ORDER_ENDPOINT,{method:'POST',body:JSON.stringify(payload),mode:'no-cors'}).catch(function(){}); }catch(_){} });
      var v=document.getElementById('orderView'), d=document.getElementById('orderDone'); if(v) v.style.display='none'; if(d) d.style.display='block'; var c=modal.querySelector('.modal-card'); if(c) c.scrollTop=0; clean(); };
    var r=new FileReader(); r.onload=function(){ send(String(r.result).split(',')[1]||''); }; r.onerror=function(){ send(''); }; r.readAsDataURL(file);
  },true);
})();
})();
