/* Google Analytics 4 (gtag.js) — Life Ark website, property "Life Ark - lifearkdbt.com" (542278641), stream G-EH6L70RWR9.
   Loaded once here so every page (and any future page that includes site.js) is tracked. */
(function(){
  var GA_ID='G-EH6L70RWR9';
  var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
  (document.head||document.documentElement).appendChild(s);
  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments);}
  window.gtag=gtag;
  gtag('js', new Date());
  gtag('config', GA_ID);
})();

/* Seasonal layer — Christmas 2026. Loads assets/css/xmas.css + assets/js/xmas.js until the end of 31 Jan 2027 (Cairo),
   then loads nothing and the site is exactly as before. ?xmas=0 / ?xmas=1 force it off / on for testing. */
(function(){ var V='2026122701', on=Date.now()<Date.UTC(2027,0,31,22,0,0), q=location.search;
  if(/[?&]xmas=0/.test(q)) on=false; if(/[?&]xmas=1/.test(q)) on=true; if(!on) return;
  var l=document.createElement('link'); l.rel='stylesheet'; l.href='assets/css/xmas.css?v='+V; document.head.appendChild(l);
  var s=document.createElement('script'); s.src='assets/js/xmas.js?v='+V; s.defer=true; document.head.appendChild(s);
})();

const hdr=document.getElementById('hdr');
  if(hdr) addEventListener('scroll',()=>hdr.classList.toggle('scrolled',scrollY>40),{passive:true});
  addEventListener('load',()=>document.querySelector('.hero')?.classList.add('in'));
  document.querySelector('.hero')?.classList.add('in');
  // sub-page hero: staggered entrance + an injected animated wave divider (brand water motion)
  (function(){ const ph=document.querySelector('.page-hero'); if(!ph) return;
    if(!ph.querySelector('.wave-divider')){ const wd=document.createElement('div'); wd.className='wave-divider bottom'; wd.setAttribute('aria-hidden','true'); wd.innerHTML='<div class="wband w1"></div><div class="wband w2"></div>'; ph.appendChild(wd); }
    ph.classList.add('in');
  })();
  // Background videos (homepage hero, sub-page heroes, cinematic section backdrops)
  // autoplay on every device — phone and desktop alike. Each <video> carries data-src
  // (no inline <source>), so the mp4 is fetched by JS after the page parses (non-blocking)
  // and then played; if JS is unavailable it falls back to the poster image.
  (function(){
    document.querySelectorAll('video[data-src]').forEach(v=>{
      const s=document.createElement('source'); s.src=v.dataset.src; s.type='video/mp4'; v.appendChild(s);
      const go=()=>{ v.classList.add('ready'); const p=v.play(); if(p&&p.catch) p.catch(()=>{}); };
      v.load();
      if(v.readyState>=3) go(); else v.addEventListener('canplay',go,{once:true});
    });
  })();
  const io=new IntersectionObserver((es)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  // Books hero fan: on touch, the first tap on the series stack spreads its covers; the next tap opens a book.
  (function(){ const s=document.querySelector('.hero-media.fan .fan-series'); if(!s) return;
    s.addEventListener('click',e=>{ if(!s.classList.contains('spread') && window.matchMedia('(hover:none)').matches){ e.preventDefault(); s.classList.add('spread'); } });
    document.addEventListener('click',e=>{ if(!s.contains(e.target)) s.classList.remove('spread'); });
    // Touch: sliding a finger across the fan lifts the card under it, like hover on a laptop (vertical drags still scroll the page).
    const fan=s.closest('.fan'); let cur=null;
    const lift=c=>{ if(c===cur) return; if(cur) cur.classList.remove('lift'); if(c!==s) s.classList.remove('spread'); cur=c; if(c) c.classList.add('lift'); };
    const at=e=>{ const t=e.touches[0]; if(!t) return; const el=document.elementFromPoint(t.clientX,t.clientY); const c=el&&el.closest?el.closest('.fan-card'):null; if(c&&fan.contains(c)) lift(c); };
    fan.addEventListener('touchmove',at,{passive:true});
    document.addEventListener('touchstart',e=>{ if(!fan.contains(e.target)) lift(null); },{passive:true});
  })();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Cinematic stagger — cascade the reveal of cards that sit in a grid/flex row.
  // Skips prose (block-flow parents) and any element that already carries a manual .d1–.d6 delay.
  if(!reduce){
    const groups=new Map();
    document.querySelectorAll('.reveal').forEach(el=>{ const p=el.parentElement; if(!p) return; let a=groups.get(p); if(!a){a=[];groups.set(p,a);} a.push(el); });
    groups.forEach((els,p)=>{
      if(els.length<2) return;
      const disp=getComputedStyle(p).display;
      if(disp.indexOf('flex')<0 && disp.indexOf('grid')<0) return;
      let i=0;
      els.forEach(el=>{ if(/\bd[1-6]\b/.test(el.className)) return; el.style.transitionDelay=(Math.min(i,6)*0.07).toFixed(2)+'s'; i++; });
    });
  }
  const motes=document.getElementById('motes');
  if(motes && !reduce){
    for(let i=0;i<26;i++){
      const m=document.createElement('span');m.className='mote';
      const size=2+Math.random()*4;
      m.style.width=size+'px';m.style.height=size+'px';
      m.style.left=(Math.random()*100).toFixed(2)+'%';
      m.style.animationDuration=(14+Math.random()*16).toFixed(1)+'s';
      m.style.animationDelay=(-Math.random()*20).toFixed(1)+'s';
      motes.appendChild(m);
    }
  }
  if(!reduce){
    const amb=document.querySelector('.ambient');
    addEventListener('scroll',()=>{const y=scrollY;if(amb) amb.style.transform='translateY('+(y*0.12)+'px)';},{passive:true});
  }
  const body=document.body, langBtn=document.getElementById('langBtn');
  // Persist the visitor's language across pages (localStorage) and keep <html> +
  // <body> lang/dir in sync — so screen readers and RTL/LTR stay correct, and an
  // English visitor doesn't get reset to Arabic on every page navigation.
  const applyLang=(lang)=>{
    const en=lang==='en';
    document.documentElement.lang=en?'en':'ar';
    document.documentElement.dir=en?'ltr':'rtl';
    body.dataset.lang=en?'en':'ar'; body.dir=en?'ltr':'rtl'; body.lang=en?'en':'ar';
    if(langBtn){ langBtn.textContent=en?'AR':'EN'; langBtn.lang=en?'ar':'en'; langBtn.setAttribute('aria-label', en?'التبديل إلى العربية':'Switch to English'); }
    // swap placeholders + <select> option labels that carry per-language data attributes
    document.querySelectorAll('[data-ph-ar]').forEach(el=>{ const v=en?el.getAttribute('data-ph-en'):el.getAttribute('data-ph-ar'); if(v!=null) el.setAttribute('placeholder',v); });
    document.querySelectorAll('option[data-ar]').forEach(o=>{ const v=en?o.getAttribute('data-en'):o.getAttribute('data-ar'); if(v!=null) o.textContent=v; });
  };
  let savedLang='ar';
  try{ savedLang=localStorage.getItem('lifeark-lang')||'ar'; }catch(_){}
  applyLang(savedLang);
  if(langBtn) langBtn.addEventListener('click',()=>{
    const next=body.dataset.lang==='en'?'ar':'en';
    applyLang(next);
    try{ localStorage.setItem('lifeark-lang',next); }catch(_){}
  });
  const mobBtn=document.getElementById('mob');
  if(mobBtn){
    const nav=document.querySelector('.nav-links');
    if(nav && !nav.id) nav.id='primaryNav';
    mobBtn.setAttribute('aria-label','القائمة');
    mobBtn.setAttribute('aria-expanded','false');
    if(nav) mobBtn.setAttribute('aria-controls',nav.id);
    mobBtn.addEventListener('click',()=>{
      const open=nav.style.display==='flex';
      nav.style.cssText=open?'':'display:flex;position:absolute;top:88px;right:0;left:0;flex-direction:column;background:rgba(7,14,26,.96);padding:24px 28px;gap:16px;border-bottom:1px solid var(--line);backdrop-filter:blur(18px)';
      mobBtn.setAttribute('aria-expanded',open?'false':'true');
    });
    // close the open mobile menu when a link inside it is tapped (e.g. same-page #anchors)
    nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
      if(nav.style.display==='flex'){ nav.style.cssText=''; mobBtn.setAttribute('aria-expanded','false'); }
    }));
  }

  // ===== creative motion polish =====
  (function(){
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(pointer:fine)').matches;

    // 1) scroll progress bar
    const prog=document.getElementById('scrollProg');
    if(prog && !reduce){
      const onScroll=()=>{ const h=document.documentElement; const max=h.scrollHeight-h.clientHeight; prog.style.width=(max>0?(h.scrollTop/max*100):0)+'%'; };
      addEventListener('scroll',onScroll,{passive:true}); onScroll();
    }

    // 2) count-up numbers (auto-detect numeric stats)
    const parse=(t)=>{ const m=t.match(/^(\D*)([\d,]+)(.*)$/); if(!m) return null; const n=parseInt(m[2].replace(/,/g,''),10); return isNaN(n)?null:{pre:m[1],num:n,suf:m[3]}; };
    const fmt=(n)=>n.toLocaleString('en-US');
    // skip counters that live inside a modal — they're shown on demand (the
    // scroll-into-view observer can't reach a display:none modal, which would
    // otherwise freeze them at "0"); the modal shows their real values directly.
    const counters=[...document.querySelectorAll('.cred > b, .hero-stats .st b')].filter(el=>!el.closest('.modal')).map(el=>{ const p=parse(el.textContent.trim()); return p?{el,p,done:false}:null; }).filter(Boolean);
    if(counters.length && !reduce){
      const run=(o)=>{ const dur=1500, s=performance.now(); const step=(now)=>{ let t=Math.min(1,(now-s)/dur); t=1-Math.pow(1-t,3); o.el.textContent=o.p.pre+fmt(Math.round(o.p.num*t))+o.p.suf; if(t<1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
      const io=new IntersectionObserver((es)=>{ es.forEach(e=>{ if(e.isIntersecting){ const o=counters.find(c=>c.el===e.target); if(o && !o.done){ o.done=true; run(o); } io.unobserve(e.target); } }); },{threshold:.6});
      counters.forEach(o=>{ o.el.textContent=o.p.pre+'0'+o.p.suf; io.observe(o.el); });
    }
    // count-up for on-demand containers (e.g. the About modal — hidden until opened, so the
    // scroll observer above can't reach it). Call this when such a container becomes visible.
    window.lifeArkCountUp=(root)=>{ if(reduce||!root) return; [...root.querySelectorAll('.cred > b')].forEach(el=>{ const p=parse(el.textContent.trim()); if(!p) return; const dur=1500, s=performance.now(); const step=(now)=>{ let t=Math.min(1,(now-s)/dur); t=1-Math.pow(1-t,3); el.textContent=p.pre+fmt(Math.round(p.num*t))+p.suf; if(t<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }); };

    // 3) magnetic gold buttons (desktop only)
    if(fine && !reduce){
      document.querySelectorAll('.btn-gold').forEach(b=>{
        b.addEventListener('pointermove',e=>{ const r=b.getBoundingClientRect(); const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2; b.style.transform='translate('+(x*.16).toFixed(1)+'px,'+(y*.26).toFixed(1)+'px)'; });
        b.addEventListener('pointerleave',()=>{ b.style.transform=''; });
      });
    }

    // 4) cursor-follow glow on cards
    if(fine && !reduce){
      document.querySelectorAll('.qa,.world').forEach(c=>{
        c.addEventListener('pointermove',e=>{ const r=c.getBoundingClientRect(); c.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%'); c.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%'); });
      });
    }

    // 5) cinematic hero departure — content lifts + fades as you scroll past, for camera-like depth
    const hero=document.querySelector('.hero');
    const hInner=hero&&hero.querySelector('.hero-inner');
    const hCue=hero&&hero.querySelector('.scroll-cue');
    if(hero && hInner && !reduce){
      let ticking=false;
      const upd=()=>{ ticking=false;
        const h=hero.offsetHeight||innerHeight;
        const y=Math.min(scrollY,h), p=y/h;
        hInner.style.transform='translateY('+(y*0.42).toFixed(1)+'px) scale('+(1-p*0.06).toFixed(3)+')';
        hInner.style.opacity=Math.max(0,1-p*1.35).toFixed(3);
        if(hCue) hCue.style.opacity=Math.max(0,0.7*(1-p*2.6)).toFixed(3);
      };
      addEventListener('scroll',()=>{ if(!ticking){ ticking=true; requestAnimationFrame(upd); } },{passive:true});
      upd();
    }

    // 6) 3D tilt on the world cards — they lean toward the cursor for tactile depth
    if(fine && !reduce){
      document.querySelectorAll('.world').forEach(c=>{
        c.addEventListener('pointerenter',()=>{ c.style.transition='transform .12s linear,border-color .5s,box-shadow .5s'; });
        c.addEventListener('pointermove',e=>{ const r=c.getBoundingClientRect();
          const rx=((0.5-(e.clientY-r.top)/r.height)*11).toFixed(2), ry=(((e.clientX-r.left)/r.width-0.5)*11).toFixed(2);
          c.style.transform='perspective(850px) rotateX('+rx+'deg) rotateY('+ry+'deg) translateY(-10px) scale(1.02)';
        });
        c.addEventListener('pointerleave',()=>{ c.style.transition=''; c.style.transform=''; });
      });
    }
  })();

  // ===== subscribe / lead capture =====
  // To collect emails into a real list, set ENDPOINT to your MailerLite/Mailchimp/Formspree
  // POST URL (e.g. "https://formspree.io/f/xxxxxxx"). Until then it falls back to WhatsApp
  // so leads still reach Life Ark.
  // 📧 NEWSLETTER LIST — to build a real mailing list: create a FREE form at formspree.io
  // (or MailerLite / Mailchimp), then paste its endpoint URL between the quotes below,
  // e.g. "https://formspree.io/f/xxxxxxx". Until then, subscribers reach you via WhatsApp.
  const SUBSCRIBE_ENDPOINT = "https://formsubmit.co/ajax/Life.ark.psych@gmail.com"; // Formsubmit → emails subscriptions to Life Ark
  // _cc on every Formsubmit payload (2026-11-05, Michael's OK): a copy of each form reaches greecemichael42@gmail.com too,
  // because Life.ark.psych is not readable from the sessions that answer leads. Booking + workshop forms untouched.
  // «قايمة المركب»: every lead also goes to the Apps Script (same /exec as book orders) → Google Sheet + welcome email.
  const LIST_ENDPOINT = "https://script.google.com/macros/s/AKfycbw9g6PGoRBuyK1nep1U45EoSBAI0ZUKjI2wXaTdV7Iv-7HWHz-tJNj_yWPSWD4ZBElg/exec";
  const toList=(o)=>{ try{ fetch(LIST_ENDPOINT,{method:"POST",body:JSON.stringify(Object.assign({action:"subscribe",source:(location.pathname.split("/").pop()||"index.html")},o)),mode:"no-cors"}).catch(()=>{}); }catch(_){ } };
  window.lifeArkToList=toList;   // used by the group lantern + the article write-box
  const subForm=document.getElementById('subForm');
  if(subForm){
    subForm.addEventListener('submit',async (e)=>{
      e.preventDefault();
      const name=(subForm.elements.name.value||'').trim();
      const email=(subForm.email.value||'').trim();
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ subForm.email.focus(); subForm.email.style.borderColor='#e0894f'; return; }
      const done=()=>{ subForm.style.display='none'; const d=document.getElementById('subDone'); if(d) d.style.display='block'; };
      if(SUBSCRIBE_ENDPOINT){
        fetch(SUBSCRIBE_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({name:name||'-',email,_replyto:email,_subject:'اشتراك جديد — ابقَ على المركب (Life Ark)',_template:'table',_captcha:'false',_cc:'greecemichael42@gmail.com'})}).catch(()=>{});
        toList({name:name,email:email});
        done();
      } else {
        // interim: deliver the lead to Life Ark via WhatsApp
        const msg=encodeURIComponent('أرغب في الاشتراك في نشرة Life Ark.\nالاسم: '+(name||'-')+'\nالبريد الإلكتروني: '+email);
        window.open('https://wa.me/201124239057?text='+msg,'_blank');
        done();
      }
    });
  }

  // ===== professionals enrollment modal — "Enrollment Open" (Formsubmit -> email) =====
  const enrollModal=document.getElementById('enrollModal');
  if(enrollModal){
    const ef=document.getElementById('enrollForm');
    const eView=document.getElementById('enrollView');
    const eDone=document.getElementById('enrollDone');
    const openE=()=>{ Array.from(ef.elements).forEach(el=>{ el.style.borderColor=''; }); eView.style.display='block'; eDone.style.display='none'; enrollModal.classList.add('open'); document.body.style.overflow='hidden'; const c=enrollModal.querySelector('.modal-card'); if(c) c.scrollTop=0; };
    const closeE=()=>{ enrollModal.classList.remove('open'); document.body.style.overflow=''; };
    document.querySelectorAll('[data-enroll]').forEach(b=>{ b.addEventListener('click',e=>{ e.preventDefault(); openE(); }); });
    document.getElementById('enrollClose').addEventListener('click',closeE);
    enrollModal.addEventListener('click',e=>{ if(e.target===enrollModal) closeE(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && enrollModal.classList.contains('open')) closeE(); });
    Array.from(ef.elements).forEach(el=>{ const clr=()=>{ el.style.borderColor=''; }; el.addEventListener('input',clr); el.addEventListener('change',clr); });
    ef.addEventListener('submit',async (e)=>{
      e.preventDefault();
      const name=(ef.fullname.value||'').trim();
      const email=(ef.email.value||'').trim();
      const wa=(ef.whatsapp.value||'').trim();
      const bad=(el)=>{ el.focus(); el.style.borderColor='#e0894f'; };
      if(!name){ bad(ef.fullname); return; }
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ bad(ef.email); return; }
      if(!wa){ bad(ef.whatsapp); return; }
      fetch("https://formsubmit.co/ajax/Life.ark.psych@gmail.com",{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({
        name, email, whatsapp:wa,
        profession:ef.profession.value, experience:ef.experience.value, dbt_experience:ef.dbt_level.value, format:ef.format.value,
        goal:(ef.goal.value||'').trim()||'-',
        _replyto:email, _subject:'تسجيل اهتمام — تدريب DBT للمتخصصين (Life Ark)', _template:'table', _captcha:'false',_cc:'greecemichael42@gmail.com'
      })}).catch(()=>{});
      toList({name:name,email:email,welcome:false,source:'professionals'});
      eView.style.display='none'; eDone.style.display='block'; const c=enrollModal.querySelector('.modal-card'); if(c) c.scrollTop=0;
    });
  }

  // ===== program details modal — 3 cards (overview) + full-detail views =====
  const programsModal=document.getElementById('programsModal');
  if(programsModal){
    const overview=document.getElementById('programsOverview');
    const detail=document.getElementById('programsDetail');
    const fulls=programsModal.querySelectorAll('.prog-full');
    const card=programsModal.querySelector('.modal-card');
    const showOverview=()=>{ detail.style.display='none'; overview.style.display='block'; if(card) card.scrollTop=0; };
    const showDetail=(key)=>{ overview.style.display='none'; detail.style.display='block'; fulls.forEach(f=>{ f.style.display=(f.getAttribute('data-prog')===key)?'block':'none'; }); if(card) card.scrollTop=0; };
    const openP=()=>{ showOverview(); programsModal.classList.add('open'); document.body.style.overflow='hidden'; };
    const closeP=()=>{ programsModal.classList.remove('open'); document.body.style.overflow=''; };
    document.querySelectorAll('[data-programs]').forEach(b=>{ b.addEventListener('click',e=>{ e.preventDefault(); openP(); }); });
    programsModal.querySelectorAll('[data-prog-detail]').forEach(b=>{ b.addEventListener('click',()=>showDetail(b.getAttribute('data-prog-detail'))); });
    programsModal.querySelectorAll('[data-prog-back]').forEach(b=>{ b.addEventListener('click',showOverview); });
    document.getElementById('programsClose').addEventListener('click',closeP);
    programsModal.addEventListener('click',e=>{ if(e.target===programsModal) closeP(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && programsModal.classList.contains('open')) closeP(); });
    // any register button (in a card or a detail view) -> hide this modal; the global [data-enroll] handler opens the enrollment modal
    programsModal.querySelectorAll('[data-enroll]').forEach(b=>{ b.addEventListener('click',()=>programsModal.classList.remove('open')); });
  }

  // ===== Order modal (manual payment — v1) =====
  const orderModal=document.getElementById('orderModal');
  if(orderModal){
    const orderForm=document.getElementById('orderForm');
    const orderView=document.getElementById('orderView');
    const orderDone=document.getElementById('orderDone');
    const orderProduct=document.getElementById('orderProduct');
    const WA='201124239057';
    // Book delivery backend (Google Apps Script). The order POSTs here with the receipt; after
    // Michael approves from his email, the book is emailed to the buyer automatically.
    // See book-delivery/Code.gs. Leave '' to fall back to the old WhatsApp flow.
    const BOOK_ORDER_ENDPOINT='https://script.google.com/macros/s/AKfycbw9g6PGoRBuyK1nep1U45EoSBAI0ZUKjI2wXaTdV7Iv-7HWHz-tJNj_yWPSWD4ZBElg/exec';
    const BOOK_KEYS=[{k:'رُكوب الموج',key:'rokoub'},{k:'العقل الصافي',key:'clear-mind'},{k:'المِيزان',key:'mizan'},{k:'اليقظة الذهنية',key:'hurriya'},{k:'عادت إلى الجحيم',key:'marsha'},{k:'حضرة العدم',key:'adam'},{k:'الكتاب الخامس',key:'relations-5'},{k:'الكتاب الرابع',key:'relations-4'},{k:'العالم الذي تخاف منه',key:'relations-3'},{k:'الحق في ألا يختارني',key:'relations-2'},{k:'البدء كانت علاقة',key:'relations-1'}];
    const bookKeyFor=(product)=>{ const m=BOOK_KEYS.find(b=>(product||'').indexOf(b.k)>=0); return m?m.key:''; };
    // price shown in the modal pay-box, matched by a substring of the product name
    const ORDER_PRICES=[
      {k:'رُكوب الموج', ar:'حوّل قيمة الكتاب (1000 ج.م / $100) إلى:', en:'Transfer the book price (1000 EGP / $100) to:'},
      {k:'العقل الصافي', ar:'حوّل قيمة الكتاب (800 ج.م / $50) إلى:', en:'Transfer the book price (800 EGP / $50) to:'},
      {k:'المِيزان', ar:'حوّل قيمة الكتاب (450 ج.م / $30) إلى:', en:'Transfer the book price (450 EGP / $30) to:'},
      {k:'اليقظة الذهنية', ar:'حوّل قيمة الكتاب (1000 ج.م / $50) إلى:', en:'Transfer the book price (1000 EGP / $50) to:'},
      {k:'عادت إلى الجحيم', ar:'حوّل قيمة الكتاب (500 ج.م / $50) إلى:', en:'Transfer the book price (500 EGP / $50) to:'},
      {k:'حضرة العدم', ar:'حوّل قيمة الكتاب (850 ج.م / $50) إلى:', en:'Transfer the book price (850 EGP / $50) to:'},
      {k:'الكتاب الخامس', ar:'حوّل قيمة الكتاب (300 ج.م / $50) إلى:', en:'Transfer the book price (300 EGP / $50) to:'},
      {k:'الكتاب الرابع', ar:'حوّل قيمة الكتاب (300 ج.م / $50) إلى:', en:'Transfer the book price (300 EGP / $50) to:'},
      {k:'العالم الذي تخاف منه', ar:'حوّل قيمة الكتاب (400 ج.م / $50) إلى:', en:'Transfer the book price (400 EGP / $50) to:'},
      {k:'الحق في ألا يختارني', ar:'حوّل قيمة الكتاب (300 ج.م / $50) إلى:', en:'Transfer the book price (300 EGP / $50) to:'},
      {k:'البدء كانت علاقة', ar:'حوّل قيمة الكتاب (300 ج.م / $50) إلى:', en:'Transfer the book price (300 EGP / $50) to:'}
    ];
    const orderFeeAr=document.getElementById('orderFeeAr'), orderFeeEn=document.getElementById('orderFeeEn');
    const updateOrderFee=(product)=>{ const m=ORDER_PRICES.find(p=>(product||'').indexOf(p.k)>=0);
      if(orderFeeAr) orderFeeAr.textContent=m?m.ar:'حوّل قيمة الكتاب إلى:';
      if(orderFeeEn) orderFeeEn.textContent=m?m.en:'Transfer the book price to:'; };
    const clearBorders=(form)=>{ Array.from(form.elements).forEach(el=>{ el.style.borderColor=''; }); };
    const openModal=(product)=>{
      if(product && orderProduct) orderProduct.value=product;
      updateOrderFee(product);
      clearBorders(orderForm);
      orderView.style.display='block'; orderDone.style.display='none';
      orderModal.classList.add('open'); document.body.style.overflow='hidden';
    };
    Array.from(orderForm.elements).forEach(el=>{ el.addEventListener('input',()=>{ el.style.borderColor=''; }); });
    const closeModal=()=>{ orderModal.classList.remove('open'); document.body.style.overflow=''; };
    document.querySelectorAll('[data-order]').forEach(b=>{
      b.addEventListener('click',()=>openModal(b.getAttribute('data-order')));
    });
    document.getElementById('orderClose').addEventListener('click',closeModal);
    orderModal.addEventListener('click',e=>{ if(e.target===orderModal) closeModal(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && orderModal.classList.contains('open')) closeModal(); });
    orderForm.addEventListener('submit',e=>{
      e.preventDefault();
      const f=orderForm;
      const name=(f.fullname.value||'').trim();
      const wa=(f.whatsapp.value||'').trim();
      const email=(f.email.value||'').trim();
      const bad=(el)=>{ el.focus(); el.style.borderColor='#e0894f'; };
      if(!name){ bad(f.fullname); return; }
      if(!wa){ bad(f.whatsapp); return; }
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ bad(f.email); return; }
      const receipt=f.querySelector('input[type=file][name="payment_receipt"]');
      if(!receipt || !receipt.files || !receipt.files.length){ if(receipt){ bad(receipt); receipt.scrollIntoView({block:'center'}); } return; }
      const file=receipt.files[0];
      const done=()=>{ orderView.style.display='none'; orderDone.style.display='block'; const c=orderModal.querySelector('.modal-card'); if(c) c.scrollTop=0; };
      // POST the order + receipt (base64) to the Apps Script backend; it emails Michael an
      // "approve" button, and on approval emails the book to the buyer. Fire-and-forget (no-cors).
      const send=(dataBase64)=>{
        const payload={ name:name, email:email, whatsapp:wa, book:bookKeyFor(f.product.value),
          method:f.method.value, reference:(f.reference.value||'').trim()||'—',
          receipt: dataBase64?{ name:file.name, type:file.type, dataBase64:dataBase64 }:null };
        if(BOOK_ORDER_ENDPOINT){ try{ fetch(BOOK_ORDER_ENDPOINT,{method:'POST',body:JSON.stringify(payload),mode:'no-cors'}).catch(function(){}); }catch(_){ } }
        else { window.open('https://wa.me/'+WA+'?text='+encodeURIComponent('🌊 طلب كتاب — '+f.product.value+'\nالاسم: '+name+'\nواتساب: '+wa+'\nالإيميل: '+email),'_blank'); }
        done();
      };
      const r=new FileReader();
      r.onload=function(){ send((String(r.result).split(',')[1]||'')); };
      r.onerror=function(){ send(''); };
      r.readAsDataURL(file);
    });
  }

  // ===== Session booking modal (manual payment — v1) =====
  // Single source of truth: the modal markup lives here and is injected once into
  // each page, so it no longer has to be duplicated in every page's HTML.
  if(!document.getElementById('sessionModal')){
    document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="sessionModal" role="dialog" aria-modal="true" aria-labelledby="sessionTitle">
  <div class="modal-card">
    <button type="button" class="modal-close" id="sessionClose" aria-label="إغلاق">&times;</button>

    <div id="sessionView">
      <h3 id="sessionTitle"><span class="lead-ar">طلب حجز جلسة</span><span class="lead-en">Session Booking Request</span></h3>
      <p class="msub"><span class="lead-ar">اختَر نوع الجلسة ومواعيدك المفضّلة، حوّل القيمة، ثم أرسل الطلب — ونؤكّد الموعد بعد مراجعة الدفع.</span><span class="lead-en">Pick your session type and preferred times, transfer the fee, then submit — we confirm your slot after reviewing payment.</span></p>

      <div class="pay-box">
        <div class="pt"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><span class="lead-ar" id="sessFeeAr">قيمة الجلسة: 1000 ج.م / $50 — تُدفع قبل بدايتها إلى:</span><span class="lead-en" id="sessFeeEn">Session fee: 1000 EGP / $50 — paid before it starts, to:</span></div>
        <div class="prow"><b>InstaPay</b><span>01207533644</span></div>
        <div class="prow"><b><span class="lead-ar">اتصالات كاش</span><span class="lead-en">Etisalat Cash</span></b><span>01124239057</span></div>
        <div class="prow"><b><span class="lead-ar">تحويل بنكي</span><span class="lead-en">Bank transfer</span></b><span><span class="lead-ar">تُرسَل عند الطلب</span><span class="lead-en">sent upon request</span></span></div>
        <p class="pnote ar-only">حوّل قيمة الجلسة، وارفع صورة الإيصال في الفورم تحت — الحجز ما يكمّلش من غيرها. ونؤكّد الموعد بعد مراجعة الدفع.</p>
        <p class="pnote lead-en">Transfer the fee and upload your receipt in the form below — booking can't proceed without it. We confirm the slot after reviewing payment.</p>
      </div>

      <form class="order-form" id="sessionForm" novalidate>
        <div><label><span class="lead-ar">الاسم بالكامل</span><span class="lead-en">Full name</span></label>
          <input type="text" name="fullname" required autocomplete="name" placeholder="الاسم بالكامل" data-ph-ar="الاسم بالكامل" data-ph-en="Full name" /></div>
        <div><label><span class="lead-ar">رقم واتساب</span><span class="lead-en">WhatsApp number</span></label>
          <input type="tel" name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="+20 1XX XXX XXXX" /></div>
        <div><label><span class="lead-ar">البريد الإلكتروني</span><span class="lead-en">Email</span></label>
          <input type="email" name="email" required autocomplete="email" placeholder="example@email.com" /></div>
        <div><label><span class="lead-ar">نوع الجلسة</span><span class="lead-en">Session type</span></label>
          <select name="stype" required>
            <option value="الجلسة الفردية / Individual Session" data-ar="الجلسة الفردية" data-en="Individual Session">الجلسة الفردية</option>
            <option value="مجموعة مهارات DBT / DBT Skills Group" data-ar="مجموعة مهارات DBT" data-en="DBT Skills Group">مجموعة مهارات DBT</option>
            <option value="الورش المكثّفة / Intensive Workshop" data-ar="الورش المكثّفة" data-en="Intensive Workshop">الورش المكثّفة</option>
            <option value="برنامج DBT-SUD / DBT-SUD Program" data-ar="برنامج DBT-SUD" data-en="DBT-SUD Program">برنامج DBT-SUD</option>
            <option value="لست متأكدًا / Not sure" data-ar="لست متأكدًا" data-en="Not sure">لست متأكدًا</option>
          </select></div>
        <div><label><span class="lead-ar">شكل الجلسة</span><span class="lead-en">Format</span></label>
          <select name="format" required>
            <option value="أونلاين / Online" data-ar="أونلاين" data-en="Online">أونلاين</option>
            <option value="حضوري / In-person" data-ar="حضوري" data-en="In-person">حضوري</option>
            <option value="لست متأكدًا / Not sure" data-ar="لست متأكدًا" data-en="Not sure">لست متأكدًا</option>
          </select></div>
        <div><label><span class="lead-ar">سبب الحجز باختصار</span><span class="lead-en">Brief reason for booking</span></label>
          <textarea name="reason" placeholder="سطر أو سطرين يكفّوا" data-ph-ar="سطر أو سطرين يكفّوا" data-ph-en="A line or two is enough"></textarea></div>
        <div class="pay-upload"><label><span class="lead-ar">صورة إيصال الدفع (مطلوبة)</span><span class="lead-en">Payment receipt (required)</span></label>
          <input type="file" name="payment_receipt" accept="image/*,.pdf" required />
          <p class="req-hint ar-only" style="margin-top:6px">ارفع سكرين التحويل (إنستاباي / اتصالات كاش) — الحجز ما يكمّلش من غيرها.</p>
          <p class="req-hint lead-en" style="margin-top:6px">Upload your transfer screenshot — booking can't proceed without it.</p></div>
        <div class="sp-sat"><span class="lead-ar">📅 بعد ما تكمّل بياناتك وتضغط «اختر ميعادك واحجز»، هيفتحلك الكاليندر تختار منه اليوم والساعة وتأكّد الحجز — وبياناتك هتكون متعبّاة تلقائيًا.</span><span class="lead-en">📅 After filling your details and clicking "Pick your time & book", a calendar opens to choose the day & time and confirm — your details are prefilled automatically.</span></div>
        <div class="sp-sat" style="margin-top:8px"><span class="lead-ar">السبت مخصّص للجلسات الحضورية بالعيادة — للحجز الحضوري كلّمنا على واتساب.</span><span class="lead-en">Saturdays are reserved for in-person sessions at the clinic — message us on WhatsApp to book in person.</span></div>

        <label class="check"><input type="checkbox" name="emergency" required /><span class="ar-only">أُقِرّ بأن جلسات العلاج النفسي ليست بديلًا عن خدمات الطوارئ، وأنه في حالات الخطر العاجل أو الأفكار الانتحارية النشطة سأتواصل فورًا مع الطوارئ أو أقرب مستشفى.</span><span class="lead-en">I acknowledge that therapy is not a substitute for emergency services, and in cases of immediate danger or active suicidal thoughts I will contact emergency services or the nearest hospital immediately.</span></label>

        <div class="protect-note"><svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span class="ar-only">كل ما يُقال أثناء الجلسات سرّي وخاص، ولا يُكشف إلا في الحالات التي ينص عليها القانون والأخلاقيات المهنية.</span><span class="lead-en">Everything shared in sessions is private and confidential, disclosed only in cases required by law and professional ethics.</span></div>

        <button class="btn btn-gold" type="submit"><span class="lead-ar">اختر ميعادك واحجز</span><span class="lead-en">Pick your time &amp; book</span></button>
        <p class="req-hint ar-only">بعد ما ترفع الإيصال، هيفتحلك الكاليندر تختار الميعاد وتأكّد الحجز — وبنراجع الدفع ونأكّد حجزك.</p>
        <p class="req-hint lead-en">After uploading your receipt, a calendar opens to pick your time and confirm — we review payment and confirm your booking.</p>
      </form>
    </div>

    <div class="order-done" id="sessionDone">
      <div class="ok"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
      <h3><span class="lead-ar">تم استلام طلب الحجز</span><span class="lead-en">Booking request received</span></h3>
      <p class="ar-only">الحجز لا يُعد مؤكدًا إلا بعد مراجعة الدفع وتأكيد الموعد من فريق Life Ark.</p>
      <p class="lead-en">Your booking is not confirmed until payment is reviewed and the appointment is confirmed by the Life Ark team.</p>

      <div class="sp-sat" style="margin-top:16px;text-align:center"><span class="lead-ar">📅 فضل خطوة واحدة: اختر ميعادك في الكاليندر عشان نأكّد الحجز.</span><span class="lead-en">📅 One step left: pick your time in the calendar so we can confirm.</span></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px">
        <button type="button" class="btn btn-gold" id="sessionPickTime"><span class="lead-ar">اختر ميعادك واحجز</span><span class="lead-en">Pick your time &amp; book</span></button>
      </div>

      <div class="pay-box" style="text-align:right;margin-top:18px">
        <div class="pt"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg><span class="lead-ar">خطوة أخيرة — اختيارية لكنها بتوفّر وقت أول جلسة</span><span class="lead-en">Last step — optional, saves time at your first session</span></div>
        <p class="pnote ar-only">حمّل «استمارة التعريف بالعميل»، ووقّعها (أو املأها في أول جلسة)، وأرسلها على واتساب أو البريد الإلكتروني قبل موعدك.</p>
        <p class="pnote lead-en">Download the intake form, sign it (or fill it at your first session), and send it on WhatsApp or email before your appointment.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:13px">
          <a class="btn btn-gold" href="assets/life-ark-intake-form.pdf" download="استمارة التعريف بالعميل - Life Ark.pdf"><span class="lead-ar">حمّل الاستمارة</span><span class="lead-en">Download Form</span></a>
          <a class="btn btn-wa" href="https://wa.me/201124239057" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.5A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.9.9-2.8-.2-.3A8 8 0 1112 20zm4.6-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.3 7.3 0 01-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4c0-.1-.5-1.3-.7-1.8s-.4-.4-.5-.4h-.5a1 1 0 00-.7.3A2.8 2.8 0 006 9.3c0 1.6 1.2 3.2 1.4 3.4s2.3 3.6 5.6 4.9c2.1.9 2.6.7 3.1.6a2.5 2.5 0 001.7-1.2 2 2 0 00.1-1.2c0-.1-.2-.2-.4-.3z"/></svg><span class="lead-ar">ابعتها على واتساب</span><span class="lead-en">Send on WhatsApp</span></a>
        </div>
        <p class="pnote ar-only" style="margin-top:9px;text-align:center">أو على البريد الإلكتروني: <a href="mailto:Life.ark.psych@gmail.com?subject=Life%20Ark%20-%20Intake%20Form" style="direction:ltr;unicode-bidi:plaintext;color:var(--gold-bright);font-weight:700;text-decoration:none">Life.ark.psych@gmail.com</a></p>
      </div>

      <p class="ar-only" style="color:var(--ink-mute);font-size:.85rem;margin-top:12px">لو ما فُتحش واتساب تلقائيًا، تواصل معنا على +20 112 423 9057.</p>
    </div>
  </div>
</div>`);
  }
  // ===== Skills-group application modal — injected once, like the session modal =====
  // The group is a FIXED weekly cohort (Sunday / Monday), not a Cal.com slot — so joining is an
  // application, not a time-slot booking. No payment up front (the subscription is collected after
  // the assessment/acceptance). Applicants not referred by a therapist are handed off to the
  // individual-session booking to schedule the assessment interview.
  if(!document.getElementById('groupApplyModal')){
    document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="groupApplyModal" role="dialog" aria-modal="true" aria-labelledby="groupApplyTitle">
  <div class="modal-card">
    <button type="button" class="modal-close" id="groupApplyClose" aria-label="إغلاق">&times;</button>

    <div id="groupApplyView">
      <h3 id="groupApplyTitle"><span class="lead-ar">طلب انضمام لجروب المهارات</span><span class="lead-en">Skills Group Application</span></h3>
      <p class="msub"><span class="lead-ar">الجروب مجموعة ثابتة بتتقابل أسبوعيًا — جروب الأحد أو جروب الاثنين. دي مش حجز ميعاد، دي طلب انضمام: بنراجعه ونأكّد مجموعتك وموعد البداية على واتساب (ومقابلة تقييم قصيرة لو لسه مش محوّل من معالج).</span><span class="lead-en">The group is a fixed weekly cohort — the Sunday group or the Monday group. This isn't a time-slot booking; it's an application. We review it and confirm your group and start date on WhatsApp (with a short assessment if you weren't referred by a therapist).</span></p>

      <div class="pay-box">
        <div class="pt"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><span class="lead-ar">اشتراك الجروب: 3000 ج.م / $200 شهريًا — لمدة 10 أشهر</span><span class="lead-en">Group subscription: EGP 3000 / $200 per month — for 10 months</span></div>
        <p class="pnote ar-only">الاشتراك بيتحصّل بعد المقابلة وتأكيد انضمامك.</p>
        <p class="pnote lead-en">The subscription is collected after the interview and your place is confirmed.</p>
      </div>

      <form class="order-form" id="groupApplyForm" novalidate>
        <div><label><span class="lead-ar">الاسم بالكامل</span><span class="lead-en">Full name</span></label>
          <input type="text" name="fullname" required autocomplete="name" placeholder="الاسم بالكامل" data-ph-ar="الاسم بالكامل" data-ph-en="Full name" /></div>
        <div><label><span class="lead-ar">رقم واتساب</span><span class="lead-en">WhatsApp number</span></label>
          <input type="tel" name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="+20 1XX XXX XXXX" /></div>
        <div><label><span class="lead-ar">البريد الإلكتروني</span><span class="lead-en">Email</span></label>
          <input type="email" name="email" required autocomplete="email" placeholder="example@email.com" /></div>
        <div><label><span class="lead-ar">السن</span><span class="lead-en">Age</span></label>
          <input type="number" name="age" required min="12" max="99" inputmode="numeric" placeholder="السن" data-ph-ar="السن" data-ph-en="Age" /></div>
        <div><label><span class="lead-ar">النوع</span><span class="lead-en">Gender</span></label>
          <select name="gender" required>
            <option value="" disabled selected data-ar="اختر" data-en="Select">اختر</option>
            <option value="ذكر / Male" data-ar="ذكر" data-en="Male">ذكر</option>
            <option value="أنثى / Female" data-ar="أنثى" data-en="Female">أنثى</option>
            <option value="أخرى / Other" data-ar="أخرى" data-en="Other">أخرى</option>
          </select></div>
        <div><label><span class="lead-ar">العنوان</span><span class="lead-en">Address</span></label>
          <input type="text" name="address" required placeholder="المدينة / المنطقة" data-ph-ar="المدينة / المنطقة" data-ph-en="City / area" /></div>
        <div><label><span class="lead-ar">عرفتنا منين؟</span><span class="lead-en">Where did you hear about us?</span></label>
          <select name="heard" required>
            <option value="" disabled selected data-ar="اختر" data-en="Select">اختر</option>
            <option value="معالجي / My therapist" data-ar="معالجي" data-en="My therapist">معالجي</option>
            <option value="سوشيال ميديا / Social media" data-ar="سوشيال ميديا" data-en="Social media">سوشيال ميديا</option>
            <option value="واتساب / WhatsApp" data-ar="واتساب" data-en="WhatsApp">واتساب</option>
            <option value="صديق / Friend" data-ar="صديق" data-en="Friend">صديق</option>
            <option value="أخرى / Other" data-ar="أخرى" data-en="Other">أخرى</option>
          </select></div>
        <div><label><span class="lead-ar">محوّل للجروب من معالج معيّن؟</span><span class="lead-en">Referred by a specific therapist?</span></label>
          <select name="referred" required>
            <option value="" disabled selected data-ar="اختر" data-en="Select">اختر</option>
            <option value="نعم، محوّل من معالج / Yes, referred by a therapist" data-ar="نعم، محوّل من معالج" data-en="Yes, referred by a therapist">نعم، محوّل من معالج</option>
            <option value="لا / No, not referred" data-ar="لا، مش محوّل" data-en="No, not referred">لا، مش محوّل</option>
          </select></div>
        <div id="gaTherapistWrap" style="display:none"><label><span class="lead-ar">اسم المعالج المحوِّل</span><span class="lead-en">Referring therapist's name</span></label>
          <input type="text" name="therapist_name" placeholder="اسم المعالج" data-ph-ar="اسم المعالج" data-ph-en="Therapist's name" /></div>
        <div class="sp-sat" id="gaAssessNote" style="display:none"><span class="lead-ar">🗓️ مفيش مشكلة — بما إنك لسه مش محوّل، هنرتّبلك مقابلة تقييم قصيرة مع أحد مشرفي الجروب الأول، وبعدها نأكّد انضمامك.</span><span class="lead-en">🗓️ No problem — since you weren't referred, we'll arrange a short assessment with one of the group supervisors first, then confirm your place.</span></div>
        <div><label><span class="lead-ar">اليوم المفضّل للجروب</span><span class="lead-en">Preferred group day</span></label>
          <select name="preferred_day" required>
            <option value="" disabled selected data-ar="اختر" data-en="Select">اختر</option>
            <option value="جروب الأحد / Sunday group" data-ar="جروب الأحد" data-en="Sunday group">جروب الأحد</option>
            <option value="جروب الاثنين / Monday group" data-ar="جروب الاثنين" data-en="Monday group">جروب الاثنين</option>
            <option value="مرن — أي مجموعة / Flexible — either group" data-ar="مرن — أي مجموعة" data-en="Flexible — either group">مرن — أي مجموعة</option>
          </select>
          <p class="req-hint ar-only" style="margin-top:6px">اختيارك مبدئي — بيتأكّد نهائيًا بعد المقابلة مع المعالج.</p>
          <p class="req-hint lead-en" style="margin-top:6px">Your choice is preliminary — it's confirmed after the interview with the therapist.</p></div>
        <div><label><span class="lead-ar">سبب الانضمام (اختياري)</span><span class="lead-en">Reason for joining (optional)</span></label>
          <textarea name="reason" placeholder="سطر أو سطرين يكفّوا" data-ph-ar="سطر أو سطرين يكفّوا" data-ph-en="A line or two is enough"></textarea></div>

        <label class="check"><input type="checkbox" name="emergency" required /><span class="ar-only">أُقِرّ بأن مجموعة المهارات ليست بديلًا عن خدمات الطوارئ، وأنه في حالات الخطر العاجل أو الأفكار الانتحارية النشطة سأتواصل فورًا مع الطوارئ أو أقرب مستشفى.</span><span class="lead-en">I acknowledge that the skills group is not a substitute for emergency services, and in cases of immediate danger or active suicidal thoughts I will contact emergency services or the nearest hospital immediately.</span></label>

        <div class="protect-note"><svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span class="ar-only">كل بياناتك سرّية، ولا تُكشف إلا في الحالات التي ينص عليها القانون والأخلاقيات المهنية.</span><span class="lead-en">All your information is confidential, disclosed only in cases required by law and professional ethics.</span></div>

        <button class="btn btn-gold" type="submit"><span class="lead-ar">أرسل طلب الانضمام</span><span class="lead-en">Submit application</span></button>
        <p class="req-hint ar-only">مفيش دفع دلوقتي — الاشتراك بيتحصّل بعد المقابلة وتأكيد انضمامك.</p>
        <p class="req-hint lead-en">No payment now — the subscription is collected after the interview and your place is confirmed.</p>
      </form>
    </div>

    <div class="order-done" id="groupApplyDone">
      <div class="ok"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
      <h3><span class="lead-ar">وصلنا طلب انضمامك</span><span class="lead-en">Your application is in</span></h3>

      <div id="gaDoneReferred">
        <p class="ar-only">هنراجع طلبك ونتواصل معاك على واتساب لتأكيد مجموعتك (الأحد أو الاثنين) وموعد أول جلسة.</p>
        <p class="lead-en">We'll review your application and reach out on WhatsApp to confirm your group (Sunday or Monday) and your first session date.</p>
      </div>

      <div id="gaDoneAssessment" style="display:none">
        <p class="ar-only">الخطوة الجاية: مقابلة تقييم قصيرة مع أحد مشرفي الجروب — بنفهم احتياجك ونتأكّد إن الجروب مناسب ليك، وبعدها نثبّت مجموعتك وموعد البداية.</p>
        <p class="lead-en">Next step: a short assessment with one of the group supervisors — we understand your needs and make sure the group fits you, then confirm your group and start date.</p>
        <div class="sp-sat" style="margin-top:16px;text-align:center"><span class="lead-ar">📅 تحب نحجز مقابلة التقييم دلوقتي؟</span><span class="lead-en">📅 Want to book the assessment now?</span></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px">
          <button type="button" class="btn btn-gold" id="gaBookAssessment"><span class="lead-ar">احجز مقابلة التقييم</span><span class="lead-en">Book the assessment</span></button>
        </div>
      </div>

      <p class="ar-only" style="color:var(--ink-mute);font-size:.85rem;margin-top:16px">أو تواصل معانا على واتساب +20 112 423 9057.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">
        <a class="btn btn-wa" href="https://wa.me/201124239057" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.5A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.9.9-2.8-.2-.3A8 8 0 1112 20zm4.6-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.3 7.3 0 01-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4c0-.1-.5-1.3-.7-1.8s-.4-.4-.5-.4h-.5a1 1 0 00-.7.3A2.8 2.8 0 006 9.3c0 1.6 1.2 3.2 1.4 3.4s2.3 3.6 5.6 4.9c2.1.9 2.6.7 3.1.6a2.5 2.5 0 001.7-1.2 2 2 0 00.1-1.2c0-.1-.2-.2-.4-.3z"/></svg><span class="lead-ar">تواصل على واتساب</span><span class="lead-en">Chat on WhatsApp</span></a>
      </div>
    </div>
  </div>
</div>`);
  }
  // ===== Academy interest (waitlist) modal — injected once, like the group modal =====
  if(!document.getElementById('academyInterestModal')){
    document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="academyInterestModal" role="dialog" aria-modal="true" aria-labelledby="academyInterestTitle">
  <div class="modal-card">
    <button type="button" class="modal-close" id="academyInterestClose" aria-label="إغلاق">&times;</button>
    <div id="academyInterestView">
      <div class="ai-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg></div>
      <h3 id="academyInterestTitle"><span class="lead-ar">سجّل اهتمامك بالأكاديمية</span><span class="lead-en">Join the Academy Waitlist</span></h3>
      <p class="msub"><span class="lead-ar">الأكاديمية تُطلَق قريبًا — سيب بياناتك ونبعتلك أول ما الدورات تنزل، وتكون من أوائل اللي يبدأوا. 🌊</span><span class="lead-en">The Academy launches soon — leave your details and we'll notify you the moment the courses go live, so you're among the first to start. 🌊</span></p>
      <form class="order-form" id="academyInterestForm" novalidate>
        <div><label><span class="lead-ar">الاسم</span><span class="lead-en">Name</span></label>
          <input type="text" name="fullname" required autocomplete="name" placeholder="اسمك" data-ph-ar="اسمك" data-ph-en="Your name" /></div>
        <div><label><span class="lead-ar">رقم واتساب</span><span class="lead-en">WhatsApp number</span></label>
          <input type="tel" name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="+20 1XX XXX XXXX" /></div>
        <div><label><span class="lead-ar">البريد الإلكتروني <span class="opt">(اختياري)</span></span><span class="lead-en">Email <span class="opt">(optional)</span></span></label>
          <input type="email" name="email" autocomplete="email" placeholder="example@email.com" /></div>
        <div><label><span class="lead-ar">الدورة اللي تهمّك</span><span class="lead-en">Which course interests you?</span></label>
          <div class="ai-chips" id="aiChips" role="group" aria-label="اختر الدورة">
            <button type="button" class="ai-chip sel" data-course="كل الدورات / All courses"><span class="lead-ar">كل الدورات</span><span class="lead-en">All courses</span></button>
            <button type="button" class="ai-chip" data-course="اليقظة الذهنية / Mindfulness"><span class="lead-ar">اليقظة الذهنية</span><span class="lead-en">Mindfulness</span></button>
            <button type="button" class="ai-chip" data-course="تنظيم المشاعر / Emotion Regulation"><span class="lead-ar">تنظيم المشاعر</span><span class="lead-en">Emotion Regulation</span></button>
            <button type="button" class="ai-chip" data-course="تحمّل الضيق / Distress Tolerance"><span class="lead-ar">تحمّل الضيق</span><span class="lead-en">Distress Tolerance</span></button>
            <button type="button" class="ai-chip" data-course="العلاقات الفعّالة / Interpersonal Effectiveness"><span class="lead-ar">العلاقات الفعّالة</span><span class="lead-en">Interpersonal Effectiveness</span></button>
          </div>
          <input type="hidden" name="course" value="كل الدورات / All courses" /></div>
        <div><label><span class="lead-ar">رسالة <span class="opt">(اختياري)</span></span><span class="lead-en">Message <span class="opt">(optional)</span></span></label>
          <textarea name="message" placeholder="أي حاجة حابب تقولها" data-ph-ar="أي حاجة حابب تقولها" data-ph-en="Anything you'd like to add"></textarea></div>
        <button class="btn btn-gold" type="submit"><span class="lead-ar">سجّل اهتمامك</span><span class="lead-en">Join the waitlist</span></button>
        <p class="req-hint ar-only">مفيش أي التزام — بس نعرف إنك مهتم ونبلّغك بموعد الإطلاق.</p>
        <p class="req-hint lead-en">No commitment — we just note your interest and tell you when we launch.</p>
      </form>
    </div>
    <div class="order-done" id="academyInterestDone">
      <div class="ok"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
      <h3><span class="lead-ar">تم تسجيل اهتمامك 🌊</span><span class="lead-en">You're on the list 🌊</span></h3>
      <p class="ar-only">هنبعتلك أول ما الدورات تنزل — وتكون من أوائل اللي يبدأوا. لو حابب تتواصل دلوقتي، إحنا هنا.</p>
      <p class="lead-en">We'll notify you the moment the courses go live — so you're among the first to start. Reach out anytime if you'd like.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:16px">
        <a class="btn btn-wa" href="https://wa.me/201124239057" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.5A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.9.9-2.8-.2-.3A8 8 0 1112 20zm4.6-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.3 7.3 0 01-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4c0-.1-.5-1.3-.7-1.8s-.4-.4-.5-.4h-.5a1 1 0 00-.7.3A2.8 2.8 0 006 9.3c0 1.6 1.2 3.2 1.4 3.4s2.3 3.6 5.6 4.9c2.1.9 2.6.7 3.1.6a2.5 2.5 0 001.7-1.2 2 2 0 00.1-1.2c0-.1-.2-.2-.4-.3z"/></svg><span class="lead-ar">تواصل على واتساب</span><span class="lead-en">Chat on WhatsApp</span></a>
        <button type="button" class="btn btn-ghost" id="academyInterestCloseDone"><span class="lead-ar">تمام</span><span class="lead-en">Done</span></button>
      </div>
    </div>
  </div>
</div>`);
  }
  // the booking modal is injected AFTER the initial applyLang() ran — re-apply the current
  // language so its placeholders + <select> option labels swap correctly on first load.
  applyLang(body.dataset.lang||savedLang||'ar');
  const sessModal=document.getElementById('sessionModal');
  if(sessModal){
    const sf=document.getElementById('sessionForm');
    const sView=document.getElementById('sessionView');
    const sDone=document.getElementById('sessionDone');
    const WA='201124239057';
    const FEES={
      'الجلسة الفردية':['قيمة الجلسة: 1000 ج.م / $50 — تُدفع قبل بدايتها إلى:','Session fee: 1000 EGP / $50 — paid before it starts, to:'],
      'مجموعة مهارات DBT':['اشتراك المجموعة: 3000 ج.م / $200 شهريًا (لمدة 10 أشهر) — يُدفع إلى:','Group fee: EGP 3000 / $200 per month (for 10 months) — paid to:'],
      'الورش المكثّفة':['قيمة الورشة تُحدَّد حسب الورشة — للتفاصيل تواصل معنا، والدفع إلى:','Workshop fee varies by workshop — contact us for details, and pay to:'],
      'برنامج DBT-SUD':['قيمة البرنامج تُحدَّد بعد التقييم — والدفع إلى:','Program fee is set after assessment — and paid to:']
    };
    const feeAr=document.getElementById('sessFeeAr'), feeEn=document.getElementById('sessFeeEn');
    const updateFee=()=>{ const v=(sf.stype.value||''); const k=Object.keys(FEES).find(x=>v.indexOf(x)===0);
      const f=k?FEES[k]:['تُحدَّد القيمة حسب الخدمة — والدفع إلى:','The fee depends on the service — and is paid to:'];
      if(feeAr) feeAr.textContent=f[0]; if(feeEn) feeEn.textContent=f[1]; };

    // Scheduling (availability, slot-locking, calendar) is handled by Cal.com (see #calTrigger).
    const openS=(stype)=>{
      if(stype){ const sel=sf.stype; for(const o of sel.options){ if(o.value.indexOf(stype)===0){ sel.value=o.value; break; } } }
      updateFee();
      Array.from(sf.elements).forEach(el=>{ el.style.borderColor=''; });
      sView.style.display='block'; sDone.style.display='none';
      sessModal.classList.add('open'); document.body.style.overflow='hidden';
    };
    sf.stype.addEventListener('change',updateFee);
    Array.from(sf.elements).forEach(el=>{ el.addEventListener('input',()=>{ el.style.borderColor=''; }); });
    // Booking flow: this modal (form + payment + acknowledgment) shows FIRST,
    // then openCal() opens the Cal.com calendar — prefilled with the visitor's details — to pick the time.
    const openCal=(prefill)=>{ const t=document.getElementById('calTrigger'); if(!t) return;
      try{ t.setAttribute('data-cal-config', JSON.stringify(Object.assign({layout:'month_view'}, prefill||{}))); }catch(_){ }
      t.click(); };
    window.lifeArkBook=openS;
    const closeS=()=>{ sessModal.classList.remove('open'); document.body.style.overflow=''; };
    document.querySelectorAll('[data-session]').forEach(b=>{
      b.addEventListener('click',e=>{ e.preventDefault(); openS(b.getAttribute('data-session')); });
    });
    document.getElementById('sessionClose').addEventListener('click',closeS);
    sessModal.addEventListener('click',e=>{ if(e.target===sessModal) closeS(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && sessModal.classList.contains('open')) closeS(); });
    sf.addEventListener('submit',e=>{
      e.preventDefault();
      const name=(sf.fullname.value||'').trim();
      const wa=(sf.whatsapp.value||'').trim();
      const email=(sf.email.value||'').trim();
      const bad=(el)=>{ el.focus(); el.style.borderColor='#e0894f'; };
      if(!name){ bad(sf.fullname); return; }
      if(!wa){ bad(sf.whatsapp); return; }
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ bad(sf.email); return; }
      const receipt=sf.querySelector('input[type=file][name="payment_receipt"]');
      if(!receipt || !receipt.files || !receipt.files.length){ if(receipt){ receipt.focus(); receipt.style.borderColor='#e0894f'; receipt.scrollIntoView({block:'center'}); } return; }
      if(!sf.emergency.checked){ sf.emergency.focus(); sf.emergency.scrollIntoView({block:'center'}); return; }
      const notes='واتساب: '+wa+' | نوع الجلسة: '+sf.stype.value+' | الشكل: '+sf.format.value+((sf.reason.value||'').trim()?(' | السبب: '+sf.reason.value.trim()):'');
      // email the booking details + the payment receipt to Life Ark (Formsubmit, multipart so the file attaches)
      try{
        const fd=new FormData(sf);
        fd.append('_subject','طلب حجز جلسة + إيصال دفع — Life Ark');
        fd.append('_captcha','false');
        fd.append('_template','table');
        fetch('https://formsubmit.co/Life.ark.psych@gmail.com',{method:'POST',body:fd,mode:'no-cors'}).catch(function(){});
      }catch(_){}
      // Show the confirmation screen (it carries the intake-form download) instead of jumping
      // straight to Cal; its "اختر ميعادك واحجز" button opens the calendar, prefilled.
      const pickBtn=document.getElementById('sessionPickTime');
      if(pickBtn) pickBtn.onclick=function(){ openCal({ name:name, email:email, notes:notes }); };
      sView.style.display='none'; sDone.style.display='block';
      const dcard=sessModal.querySelector('.modal-card'); if(dcard) dcard.scrollTop=0;
    });
  }

  // ===== Skills-group application modal — wiring (intake → email; no payment up front) =====
  const groupApplyModal=document.getElementById('groupApplyModal');
  if(groupApplyModal){
    const gf=document.getElementById('groupApplyForm');
    const gView=document.getElementById('groupApplyView');
    const gDone=document.getElementById('groupApplyDone');
    const gReferredBox=document.getElementById('gaDoneReferred');
    const gAssessBox=document.getElementById('gaDoneAssessment');
    const therapistWrap=document.getElementById('gaTherapistWrap');
    const assessNote=document.getElementById('gaAssessNote');
    const isReferred=()=>(gf.referred.value||'').indexOf('نعم')===0;
    // show the therapist-name field only when referred; show the assessment heads-up only when NOT
    const syncReferral=()=>{ const yes=isReferred(), chosen=!!gf.referred.value;
      therapistWrap.style.display=yes?'block':'none';
      assessNote.style.display=(chosen && !yes)?'block':'none'; };
    const openGroupApply=()=>{
      Array.from(gf.elements).forEach(el=>{ el.style.borderColor=''; });
      syncReferral();
      gView.style.display='block'; gDone.style.display='none';
      groupApplyModal.classList.add('open'); document.body.style.overflow='hidden';
      const c=groupApplyModal.querySelector('.modal-card'); if(c) c.scrollTop=0;
    };
    const closeGroupApply=()=>{ groupApplyModal.classList.remove('open'); document.body.style.overflow=''; };
    window.lifeArkGroupApply=openGroupApply;
    gf.referred.addEventListener('change',syncReferral);
    Array.from(gf.elements).forEach(el=>{ el.addEventListener('input',()=>{ el.style.borderColor=''; }); el.addEventListener('change',()=>{ el.style.borderColor=''; }); });
    document.querySelectorAll('[data-group-apply]').forEach(b=>{ b.addEventListener('click',e=>{ e.preventDefault(); openGroupApply(); }); });
    document.getElementById('groupApplyClose').addEventListener('click',closeGroupApply);
    groupApplyModal.addEventListener('click',e=>{ if(e.target===groupApplyModal) closeGroupApply(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && groupApplyModal.classList.contains('open')) closeGroupApply(); });

    // not-referred applicant → hand off to the individual-session booking (the assessment is a 1:1)
    const gaBook=document.getElementById('gaBookAssessment');
    if(gaBook) gaBook.addEventListener('click',function(){ closeGroupApply(); if(typeof window.lifeArkBook==='function') window.lifeArkBook('الجلسة الفردية'); });

    gf.addEventListener('submit',e=>{
      e.preventDefault();
      const bad=(el)=>{ el.focus(); el.style.borderColor='#e0894f'; if(el.scrollIntoView) el.scrollIntoView({block:'center'}); };
      const name=(gf.fullname.value||'').trim();
      const wa=(gf.whatsapp.value||'').trim();
      const email=(gf.email.value||'').trim();
      const age=(gf.age.value||'').trim();
      const address=(gf.address.value||'').trim();
      if(!name){ bad(gf.fullname); return; }
      if(!wa){ bad(gf.whatsapp); return; }
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ bad(gf.email); return; }
      if(!age){ bad(gf.age); return; }
      if(!gf.gender.value){ bad(gf.gender); return; }
      if(!address){ bad(gf.address); return; }
      if(!gf.heard.value){ bad(gf.heard); return; }
      if(!gf.referred.value){ bad(gf.referred); return; }
      if(isReferred() && !(gf.therapist_name.value||'').trim()){ bad(gf.therapist_name); return; }
      if(!gf.preferred_day.value){ bad(gf.preferred_day); return; }
      if(!gf.emergency.checked){ gf.emergency.focus(); gf.emergency.scrollIntoView({block:'center'}); return; }
      // email the application to Life Ark (Formsubmit AJAX — no file attachment, so JSON is fine)
      try{
        fetch('https://formsubmit.co/ajax/Life.ark.psych@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({
          name:name, whatsapp:wa, email:email, age:age, gender:gf.gender.value, address:address,
          heard_about:gf.heard.value, referred:gf.referred.value,
          therapist_name:isReferred()?((gf.therapist_name.value||'').trim()||'-'):'—',
          preferred_day:gf.preferred_day.value, reason:(gf.reason.value||'').trim()||'-',
          _replyto:email, _subject:'طلب انضمام لجروب المهارات — Life Ark', _template:'table', _captcha:'false',_cc:'greecemichael42@gmail.com'
        })}).catch(function(){});
      }catch(_){}
      toList({name:name,email:email,welcome:false,source:'group-apply'});
      // confirmation screen — branch on referral status (referred → we contact you; not → book assessment)
      const referred=isReferred();
      if(gReferredBox) gReferredBox.style.display=referred?'block':'none';
      if(gAssessBox) gAssessBox.style.display=referred?'none':'block';
      gView.style.display='none'; gDone.style.display='block';
      const c=groupApplyModal.querySelector('.modal-card'); if(c) c.scrollTop=0;
    });

    // if someone reaches the group via the SESSION modal's dropdown, route them here instead
    const sessForm=document.getElementById('sessionForm');
    if(sessForm && sessForm.stype){
      sessForm.stype.addEventListener('change',function(){
        if((sessForm.stype.value||'').indexOf('مجموعة مهارات')===0){
          const sm=document.getElementById('sessionModal'); if(sm) sm.classList.remove('open');
          sessForm.stype.selectedIndex=0;
          openGroupApply();
        }
      });
    }
  }

  // ===== Academy interest (waitlist) form — opens from every [data-academy] trigger; emails Life Ark via Formsubmit AJAX =====
  const aiModal=document.getElementById('academyInterestModal');
  if(aiModal){
    const aif=document.getElementById('academyInterestForm');
    const aiView=document.getElementById('academyInterestView');
    const aiDone=document.getElementById('academyInterestDone');
    const aiChips=document.getElementById('aiChips');
    const setChip=(want)=>{ let matched=false; aiChips.querySelectorAll('.ai-chip').forEach(c=>{ const on=c.dataset.course===want; c.classList.toggle('sel',on); if(on) matched=true; }); const def=aiChips.querySelector('.ai-chip'); if(!matched && def) def.classList.add('sel'); aif.course.value=matched?want:(def?def.dataset.course:''); };
    const openAi=(course)=>{
      aif.reset();
      Array.from(aif.elements).forEach(el=>{ el.style.borderColor=''; });
      setChip(course||'');
      aiView.style.display='block'; aiDone.style.display='none';
      aiModal.classList.add('open'); document.body.style.overflow='hidden';
      const c=aiModal.querySelector('.modal-card'); if(c) c.scrollTop=0;
    };
    const closeAi=()=>{ aiModal.classList.remove('open'); document.body.style.overflow=''; };
    window.lifeArkAcademy=openAi;
    aiChips.addEventListener('click',e=>{ const chip=e.target.closest('.ai-chip'); if(!chip) return; aiChips.querySelectorAll('.ai-chip').forEach(c=>c.classList.remove('sel')); chip.classList.add('sel'); aif.course.value=chip.dataset.course; });
    Array.from(aif.elements).forEach(el=>{ el.addEventListener('input',()=>{ el.style.borderColor=''; }); });
    document.querySelectorAll('[data-academy]').forEach(b=>{ b.addEventListener('click',e=>{ e.preventDefault(); openAi(b.getAttribute('data-academy')||''); }); });
    document.getElementById('academyInterestClose').addEventListener('click',closeAi);
    const aiDoneBtn=document.getElementById('academyInterestCloseDone'); if(aiDoneBtn) aiDoneBtn.addEventListener('click',closeAi);
    aiModal.addEventListener('click',e=>{ if(e.target===aiModal) closeAi(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && aiModal.classList.contains('open')) closeAi(); });
    aif.addEventListener('submit',e=>{
      e.preventDefault();
      const bad=(el)=>{ el.focus(); el.style.borderColor='#e0894f'; if(el.scrollIntoView) el.scrollIntoView({block:'center'}); };
      const name=(aif.fullname.value||'').trim();
      const wa=(aif.whatsapp.value||'').trim();
      const email=(aif.email.value||'').trim();
      if(!name){ bad(aif.fullname); return; }
      if(!wa){ bad(aif.whatsapp); return; }
      if(email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ bad(aif.email); return; }
      try{
        fetch('https://formsubmit.co/ajax/Life.ark.psych@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({
          name:name, whatsapp:wa, email:email||'-', course:(aif.course.value||'كل الدورات / All courses'), message:(aif.message.value||'').trim()||'-',
          _replyto:(email||undefined), _subject:'تسجيل اهتمام بالأكاديمية — Life Ark', _template:'table', _captcha:'false',_cc:'greecemichael42@gmail.com'
        })}).catch(function(){});
      }catch(_){}
      if(email) toList({name:name,email:email,welcome:false,source:'academy'});
      aiView.style.display='none'; aiDone.style.display='block';
      const c=aiModal.querySelector('.modal-card'); if(c) c.scrollTop=0;
    });
  }

  // ===== Workshop registration modal — «المعنى وإيجاده» =====
  // Same proven flow as the session booking: the details + the payment receipt reach Life Ark
  // by email (Formsubmit multipart, so the screenshot attaches), and Formsubmit's _autoresponse
  // instantly emails the registrant a confirmation carrying every workshop detail.
  if(!document.getElementById('workshopModal') && document.querySelector('[data-workshop]')){
    document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="workshopModal" role="dialog" aria-modal="true" aria-labelledby="workshopTitle">
  <div class="modal-card">
    <button type="button" class="modal-close" id="workshopClose" aria-label="إغلاق">&times;</button>

    <div id="workshopView">
      <h3 id="workshopTitle"><span class="lead-ar">حجز ورشة «المعنى وإيجاده»</span><span class="lead-en">Register — "Meaning, and How to Find It"</span></h3>
      <p class="msub"><span class="lead-ar">الجمعة ٢٨ أغسطس ٢٠٢٦ · تبدأ ٧:٠٠ مساءً بتوقيت القاهرة · ٣ ساعات · أونلاين مباشر على Zoom.</span><span class="lead-en">Friday 28 August 2026 · starts 7:00 PM Cairo time · 3 hours · live online on Zoom.</span></p>

      <div class="pay-box">
        <div class="pt"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><span class="lead-ar" id="wsFeeAr">الاشتراك: ٥٠٠ جنيه — يُحوَّل قبل الورشة إلى:</span><span class="lead-en" id="wsFeeEn">Fee: 500 EGP — transferred before the workshop, to:</span></div>
        <div class="prow"><b>InstaPay</b><span>01207533644</span></div>
        <div class="prow"><b><span class="lead-ar">اتصالات كاش</span><span class="lead-en">Etisalat Cash</span></b><span>01124239057</span></div>
        <div class="prow"><b><span class="lead-ar">تحويل بنكي</span><span class="lead-en">Bank transfer</span></b><span><span class="lead-ar">تُرسَل عند الطلب</span><span class="lead-en">sent upon request</span></span></div>
        <p class="pnote ar-only">اِملا بياناتك الأول واحجز، وحوّل قيمة الاشتراك وابعت سكرين التحويل — على واتساب أو ارفعه في الفورم تحت. الحجز بيتأكّد بعد وصول التحويل.</p>
        <p class="pnote lead-en">Fill in your details and register first, then transfer the fee and send the screenshot — on WhatsApp or uploaded in the form below. Your place is confirmed once the transfer arrives.</p>
      </div>

      <form class="order-form" id="workshopForm" novalidate>
        <input type="hidden" name="workshop" value="المعنى وإيجاده — الجمعة ٢٨ أغسطس ٢٠٢٦" />
        <div><label><span class="lead-ar">الاسم بالكامل</span><span class="lead-en">Full name</span></label>
          <input type="text" name="fullname" required autocomplete="name" placeholder="الاسم بالكامل" data-ph-ar="الاسم بالكامل" data-ph-en="Full name" /></div>
        <div><label><span class="lead-ar">رقم واتساب</span><span class="lead-en">WhatsApp number</span></label>
          <input type="tel" name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="+20 1XX XXX XXXX" /></div>
        <div><label><span class="lead-ar">البريد الإلكتروني</span><span class="lead-en">Email</span></label>
          <input type="email" name="email" required autocomplete="email" placeholder="example@email.com" /></div>
        <div><label><span class="lead-ar">بتحضر من فين؟</span><span class="lead-en">Where are you joining from?</span></label>
          <select name="location" required>
            <option value="من داخل مصر / Inside Egypt" data-ar="من داخل مصر — ٥٠٠ جنيه" data-en="Inside Egypt — 500 EGP">من داخل مصر — ٥٠٠ جنيه</option>
            <option value="من خارج مصر / Outside Egypt" data-ar="من خارج مصر — ٥٠ دولار" data-en="Outside Egypt — $50">من خارج مصر — ٥٠ دولار</option>
          </select></div>
        <div><label><span class="lead-ar">عرفت عن الورشة منين؟</span><span class="lead-en">How did you hear about it?</span></label>
          <select name="heard">
            <option value="">— اختياري —</option>
            <option value="إنستجرام">إنستجرام</option>
            <option value="فيسبوك">فيسبوك</option>
            <option value="موقع Life Ark">موقع Life Ark</option>
            <option value="واتساب / جروب">واتساب / جروب</option>
            <option value="صديق رشّحها">صديق رشّحها</option>
            <option value="يوتيوب — في الصالة">يوتيوب — في الصالة</option>
          </select></div>
        <div><label><span class="lead-ar">سؤال نفسك يتجاوب عليه في الورشة؟</span><span class="lead-en">A question you'd like answered?</span></label>
          <textarea name="question" placeholder="اختياري — بس بيساعد مايكل يجهّز الأمثلة" data-ph-ar="اختياري — بس بيساعد مايكل يجهّز الأمثلة" data-ph-en="Optional — it helps Michael prepare"></textarea></div>
        <div class="pay-upload"><label><span class="lead-ar">صورة إيصال الدفع (لو حوّلت بالفعل)</span><span class="lead-en">Payment receipt (if you've already transferred)</span></label>
          <input type="file" name="payment_receipt" accept="image/*,.pdf" />
          <p class="req-hint ar-only" style="margin-top:6px">تقدر تسجّل الأول وتحوّل بعدين — لو حوّلت بالفعل ارفع السكرين هنا وتوفّر خطوة. ولو لسه، هنبعتلك التفاصيل في ميل التأكيد وتبعت السكرين على واتساب.</p>
          <p class="req-hint lead-en" style="margin-top:6px">You can register first and transfer after. If you've already paid, upload the screenshot here; otherwise the confirmation email carries the details and you send it on WhatsApp.</p></div>

        <div class="sp-sat"><span class="lead-ar">📄 أوراق العمل بتوصلك مع لينك الزوم — هتشتغل عليها معانا في الساعة التالتة. والورشة مباشرة ومن غير تسجيل، فحاول تحضر من مكان هادي ومعاك ورقة وقلم.</span><span class="lead-en">📄 The worksheets arrive with your Zoom link — we work on them together in the third hour. The workshop is live with no recording, so join from a quiet place with pen and paper.</span></div>

        <label class="check"><input type="checkbox" name="ack" required /><span class="ar-only">أُقِرّ بأن الورشة تعليميّة وتدريبيّة، وليست بديلًا عن العلاج النفسيّ ولا عن جلسة فرديّة، وأنها مباشرة من غير تسجيل.</span><span class="lead-en">I acknowledge the workshop is educational and training-based — not a substitute for therapy or an individual session — and that it is live with no recording.</span></label>

        <button class="btn btn-gold" type="submit"><span class="lead-ar">أكّد حجزي</span><span class="lead-en">Confirm my place</span></button>
        <p class="req-hint ar-only">بنراجع الدفع ونبعتلك تأكيد الحجز ولينك الزوم قبل الورشة.</p>
        <p class="req-hint lead-en">We review the payment and send your confirmation and Zoom link before the workshop.</p>
      </form>
    </div>

    <div class="order-done" id="workshopDone">
      <div class="ok"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
      <h3><span class="lead-ar">تمّ استلام حجزك</span><span class="lead-en">Your registration is in</span></h3>
      <p class="ar-only">وصلك ميل بتأكيد الحجز فيه كل تفاصيل الورشة وبيانات التحويل. فاضل خطوة واحدة: حوّل قيمة الاشتراك وابعت سكرين التحويل على واتساب — وبنبعتلك لينك الزوم وأوراق العمل قبل الورشة.</p>
      <p class="lead-en">A confirmation email with the full workshop details and transfer info is on its way. One step left: transfer the fee and send the screenshot on WhatsApp — then we send your Zoom link and worksheets before the workshop.</p>

      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:18px">
        <a class="btn btn-wa" href="https://wa.me/201124239057?text=%D8%A3%D9%87%D9%84%D8%A7%D9%8B%D8%8C%20%D8%B3%D8%AC%D9%91%D9%84%D8%AA%20%D9%81%D9%8A%20%D9%88%D8%B1%D8%B4%D8%A9%20%C2%AB%D8%A7%D9%84%D9%85%D8%B9%D9%86%D9%89%20%D9%88%D8%A5%D9%8A%D8%AC%D8%A7%D8%AF%D9%87%C2%BB" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.5A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.9.9-2.8-.2-.3A8 8 0 1112 20zm4.6-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.3 7.3 0 01-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4c0-.1-.5-1.3-.7-1.8s-.4-.4-.5-.4h-.5a1 1 0 00-.7.3A2.8 2.8 0 006 9.3c0 1.6 1.2 3.2 1.4 3.4s2.3 3.6 5.6 4.9c2.1.9 2.6.7 3.1.6a2.5 2.5 0 001.7-1.2 2 2 0 00.1-1.2c0-.1-.2-.2-.4-.3z"/></svg><span class="lead-ar">كلّمنا على واتساب</span><span class="lead-en">Message us on WhatsApp</span></a>
        <a class="btn btn-ghost" href="books.html"><span class="lead-ar">كتاب «رُكوب الموج»</span><span class="lead-en">The "Riding the Wave" book</span></a>
      </div>

      <p class="ar-only" style="color:var(--ink-mute);font-size:.85rem;margin-top:14px">لو ما وصلكش الميل خلال دقائق، بُصّ في الـSpam أو كلّمنا على +20 112 423 9057.</p>
      <p class="lead-en" style="color:var(--ink-mute);font-size:.85rem;margin-top:14px">If the email doesn't arrive within minutes, check your spam folder or message us on +20 112 423 9057.</p>
    </div>
  </div>
</div>`);
  }
  const wsModal=document.getElementById('workshopModal');
  if(wsModal){
    const wf=document.getElementById('workshopForm');
    const wView=document.getElementById('workshopView');
    const wDone=document.getElementById('workshopDone');
    const feeAr=document.getElementById('wsFeeAr');
    const feeEn=document.getElementById('wsFeeEn');
    // the fee line follows the "joining from" answer (Egypt vs abroad)
    const syncFee=()=>{ const out=(wf.location.value||'').indexOf('خارج')>-1;
      feeAr.textContent=out?'الاشتراك: ٥٠ دولار — يُحوَّل قبل الورشة إلى:':'الاشتراك: ٥٠٠ جنيه — يُحوَّل قبل الورشة إلى:';
      feeEn.textContent=out?'Fee: $50 — transferred before the workshop, to:':'Fee: 500 EGP — transferred before the workshop, to:'; };
    const openW=()=>{ Array.from(wf.elements).forEach(el=>{ el.style.borderColor=''; }); syncFee();
      wView.style.display='block'; wDone.style.display='none';
      wsModal.classList.add('open'); document.body.style.overflow='hidden';
      const c=wsModal.querySelector('.modal-card'); if(c) c.scrollTop=0; };
    const closeW=()=>{ wsModal.classList.remove('open'); document.body.style.overflow=''; };
    window.lifeArkWorkshop=openW;
    wf.location.addEventListener('change',syncFee);
    Array.from(wf.elements).forEach(el=>{ const clr=()=>{ el.style.borderColor=''; }; el.addEventListener('input',clr); el.addEventListener('change',clr); });
    // triggers include the poster and the status badge (role="button" divs), so keyboard users
    // get Enter/Space on them too — a plain click listener would leave those unreachable.
    document.querySelectorAll('[data-workshop]').forEach(b=>{
      b.addEventListener('click',e=>{ e.preventDefault(); openW(); });
      if(b.getAttribute('role')==='button'){ b.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openW(); } }); }
    });
    document.getElementById('workshopClose').addEventListener('click',closeW);
    wsModal.addEventListener('click',e=>{ if(e.target===wsModal) closeW(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && wsModal.classList.contains('open')) closeW(); });

    wf.addEventListener('submit',e=>{
      e.preventDefault();
      const bad=(el)=>{ el.focus(); el.style.borderColor='#e0894f'; if(el.scrollIntoView) el.scrollIntoView({block:'center'}); };
      const name=(wf.fullname.value||'').trim();
      const wa=(wf.whatsapp.value||'').trim();
      const email=(wf.email.value||'').trim();
      if(!name){ bad(wf.fullname); return; }
      if(!wa){ bad(wf.whatsapp); return; }
      if(!email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)===false){ bad(wf.email); return; }
      if(!wf.ack.checked){ wf.ack.focus(); wf.ack.scrollIntoView({block:'center'}); return; }
      const out=(wf.location.value||'').indexOf('خارج')>-1;
      // Formsubmit multipart so the receipt attaches; _autoresponse emails the registrant instantly.
      try{
        const fd=new FormData(wf);
        fd.append('_subject','حجز ورشة «المعنى وإيجاده» + إيصال دفع — Life Ark');
        fd.append('_captcha','false');
        fd.append('_template','table');
        fd.append('_replyto',email);
        fd.append('fee', out?'50 USD':'500 EGP');
        fd.append('_autoresponse',
          'تمّ استلام حجزك في ورشة «المعنى وإيجاده» 🌊\n\n'+
          'الجمعة ٢٨ أغسطس ٢٠٢٦\n'+
          'تبدأ ٧:٠٠ مساءً بتوقيت القاهرة — ٣ ساعات\n'+
          'أونلاين مباشر على Zoom\n\n'+
          'الاشتراك: ٥٠٠ جنيه من داخل مصر · ٥٠ دولار من خارجها.\n'+
          'التحويل على إنستاباي: 01207533644 — أو اتصالات كاش: 01124239057\n'+
          'وابعت سكرين التحويل على واتساب: https://wa.me/201124239057\n\n'+
          'اللي جاي:\n'+
          '• أول ما يوصل التحويل بنأكّد مكانك، وبنبعتلك لينك الزوم على الإيميل ده وعلى الواتساب قبل الورشة.\n'+
          '• أوراق العمل بتوصلك مع اللينك — هتشتغل عليها معانا في الساعة التالتة، فجهّز ورقة وقلم.\n'+
          '• الورشة مباشرة ومن غير تسجيل، فحاول تحضر من مكان هادي.\n\n'+
          'ولو حابب تتوسّع في مهارات تنظيم المشاعر، كتاب «رُكوب الموج» بيغطّيها بالتفصيل: https://lifearkdbt.com/books.html\n\n'+
          'تفاصيل الورشة كاملة: https://lifearkdbt.com/academy.html#live\n\n'+
          '— فريق Life Ark\nhttps://lifearkdbt.com');
        fetch('https://formsubmit.co/Life.ark.psych@gmail.com',{method:'POST',body:fd,mode:'no-cors'}).catch(function(){});
      }catch(_){}
      wView.style.display='none'; wDone.style.display='block';
      const c=wsModal.querySelector('.modal-card'); if(c) c.scrollTop=0;
    });
  }

  // ===== About Michael modal =====
  const aboutModal=document.getElementById('aboutModal');
  const aboutBtn=document.getElementById('aboutBtn');
  if(aboutModal && aboutBtn){
    const openA=()=>{ aboutModal.classList.add('open'); document.body.style.overflow='hidden';
      // reveal-on-scroll can't observe a display:none modal, so make its content
      // visible the moment it opens (fixes both the numbers and the qualifications).
      aboutModal.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
      if(window.lifeArkCountUp) window.lifeArkCountUp(aboutModal); // animate the stat numbers up on open
      aboutModal.querySelector('.modal-card').scrollTop=0; };
    const closeA=()=>{ aboutModal.classList.remove('open'); document.body.style.overflow=''; };
    aboutBtn.addEventListener('click',openA);
    document.getElementById('aboutClose').addEventListener('click',closeA);
    aboutModal.addEventListener('click',e=>{ if(e.target===aboutModal) closeA(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && aboutModal.classList.contains('open')) closeA(); });
  }

  // ===== back-to-top + scroll-spy =====
  (function(){
    const toTop=document.getElementById('toTop');
    if(toTop){
      addEventListener('scroll',()=>{ toTop.classList.toggle('show', scrollY>600); },{passive:true});
      toTop.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
    }
    const navMap={};
    document.querySelectorAll('.nav-links a[href^="#"]').forEach(a=>{ navMap[a.getAttribute('href').slice(1)]=a; });
    const secs=Object.keys(navMap).map(id=>document.getElementById(id)).filter(Boolean);
    if(secs.length){
      const spy=new IntersectionObserver((es)=>{ es.forEach(e=>{ if(e.isIntersecting){ Object.values(navMap).forEach(a=>a.classList.remove('active')); const a=navMap[e.target.id]; if(a) a.classList.add('active'); } }); },{rootMargin:'-45% 0px -50% 0px',threshold:0});
      secs.forEach(s=>spy.observe(s));
    }
  })();

  // ===== Article auto-TOC — a sticky .subnav pill bar generated from the article's <h2>, with scroll-spy =====
  // Pure progressive enhancement: only runs on long-form article pages; no HTML edits needed, both
  // article pages inherit it. Pills carry the heading's bilingual lead-ar/lead-en spans (CSS-driven swap).
  (function(){
    const prose=document.querySelector('.article-prose'); if(!prose) return;
    const heads=Array.from(prose.querySelectorAll('h2')); if(heads.length<3) return;
    const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const subnav=document.createElement('nav'); subnav.className='subnav'; subnav.setAttribute('aria-label','محتويات المقال');
    const wrap=document.createElement('div'); wrap.className='wrap'; subnav.appendChild(wrap);
    const links=[];
    heads.forEach((h,i)=>{
      if(!h.id) h.id='sec-'+(i+1);
      h.classList.add('toc-h');
      const a=document.createElement('a'); a.href='#'+h.id; a.innerHTML=h.innerHTML;
      a.addEventListener('click',e=>{ e.preventDefault();
        const y=h.getBoundingClientRect().top+scrollY-138;
        scrollTo({top:y,behavior:reduceM?'auto':'smooth'});
        history.replaceState(null,'','#'+h.id);
      });
      wrap.appendChild(a); links.push(a);
    });
    const art=document.querySelector('.article'); if(!art||!art.parentNode) return;
    art.parentNode.insertBefore(subnav,art);
    const map={}; links.forEach((a,i)=>{ map[heads[i].id]=a; });
    const setActive=(a)=>{ links.forEach(x=>{ x.classList.remove('active'); x.removeAttribute('aria-current'); });
      if(!a) return; a.classList.add('active'); a.setAttribute('aria-current','true');
      const r=a.getBoundingClientRect(), wr=wrap.getBoundingClientRect();
      const delta=(r.left+r.width/2)-(wr.left+wr.width/2);
      if(Math.abs(delta)>4) wrap.scrollBy({left:delta,behavior:reduceM?'auto':'smooth'});
    };
    const spy=new IntersectionObserver((es)=>{ es.forEach(e=>{ if(e.isIntersecting){ const a=map[e.target.id]; if(a) setActive(a); } }); },{rootMargin:'-138px 0px -62% 0px',threshold:0});
    heads.forEach(h=>spy.observe(h));
  })();

  // ===== academy waitlist — [data-academy] now opens the interest-form modal (wired in the academy block above) =====

  // ===== DBT Pathway Quiz (9 dimensions → 8 pathways, risk-first logic) =====
  (function(){
    const card=document.getElementById('quizCard'); if(!card) return;
    const $=id=>document.getElementById(id);
    const intro=$('quizIntro'), qScr=$('quizQ'), mScr=$('quizMulti'), rScr=$('quizRes');
    const bar=$('quizBar'), labelEl=$('quizLabel'), textEl=$('quizText'), optsEl=$('quizOpts');
    const bi=(ar,en)=>'<span class="lead-ar">'+ar+'</span><span class="lead-en">'+en+'</span>';
    const EN=['Rarely or never','Sometimes, but manageable','Often, with clear pain or problems','Severe — with risk or major losses'];
    const Q=[
      {lab:['الخوف من الهجر أو الترك','Fear of abandonment'],ar:'عندما تشعر أن شخصًا مهمًا قد يبتعد عنك، يتأخّر في الردّ، يرفضك، أو يتغيّر عليك… ماذا يحدث غالبًا؟',en:'When someone important might pull away, delays replying, rejects you, or changes toward you — what usually happens?',opts:['أتضايق بشكل طبيعي، لكن لا يسيطر ذلك عليّ.','أقلق أو أتعلّق قليلًا، لكن أستطيع تهدئة نفسي.','أشعر بخوف شديد من الفقد، وقد أبدأ في المطاردة أو اللوم أو الاختبار أو التعلّق أو الانسحاب.','يتحوّل الأمر إلى أزمة كبيرة: انهيار، تهديد، اندفاع، تعلّق شديد، قطع علاقة مفاجئ، أو تصرّفات مؤذية.']},
      {lab:['العلاقات الشديدة وغير المستقرّة','Unstable, intense relationships'],ar:'هل علاقاتك القريبة تمرّ بدورات متكرّرة من القرب الشديد ثم الخيبة أو الغضب أو الانسحاب أو القطع؟',en:'Do your close relationships cycle between intense closeness and disappointment, anger, withdrawal, or cut-off?',opts:['لا، علاقاتي مستقرّة نسبيًا.','يحدث توتر أحيانًا، لكنه لا يقلب العلاقة بالكامل.','نعم، علاقاتي غالبًا شديدة ومؤلمة، وتتأرجح بين التعلّق والغضب أو القرب والبعد.','نعم، تتحوّل بسرعة إلى أزمات كبيرة: قطع متكرّر، رجوع متكرّر، اتهامات، انهيارات، أو صراعات شديدة.']},
      {lab:['عدم ثبات الإحساس بالذات','Identity instability'],ar:'إلى أي درجة تشعر أن إحساسك بنفسك، قيمتك، أهدافك، أو صورتك عن نفسك يتغيّر بشدّة؟',en:'How much does your sense of self, worth, goals, or self-image change drastically?',opts:['لديّ إحساس واضح نسبيًا بنفسي، حتى لو تغيّرت مع الوقت.','أحيانًا أشكّ في نفسي أو أتأثّر برأي الآخرين، لكن لا أفقد إحساسي بذاتي.','كثيرًا أشعر أنني لا أعرف من أنا، أو تتغيّر صورتي عن نفسي بسرعة حسب العلاقة أو الموقف.','أشعر بفراغ أو تشتّت شديد في هويّتي، وقد أتبنّى أدوارًا أو قرارات أو علاقات ثم أنقلب عليها تمامًا.']},
      {lab:['الاندفاع والسلوكيات المؤذية','Impulsivity & self-damaging behavior'],ar:'تحت الضغط أو المشاعر الشديدة، هل تدخل في تصرّفات اندفاعية قد تؤذيك (إنفاق متهوّر، سلوك جنسي عالي الخطورة، تعاطي، قيادة متهوّرة، أكل قهري، قرارات مفاجئة مدمّرة)؟',en:'Under pressure or strong emotions, do you act impulsively in ways that could harm you (reckless spending, high-risk sex, substance use, reckless driving, binge eating, sudden destructive decisions)?',opts:['لا، أو يحدث نادرًا جدًا.','يحدث أحيانًا في مجال واحد، لكن دون خسائر كبيرة.','يحدث بشكل متكرّر أو في أكثر من مجال، ويسبّب مشاكل واضحة.','يحدث بشدّة، مع فقدان سيطرة أو عواقب كبيرة: صحية، مالية، قانونية، أسرية، أو متعلّقة بالتعاطي.']},
      {lab:['إيذاء النفس أو الأفكار الانتحارية','Self-harm or suicidal thoughts'],ar:'خلال آخر شهر، هل راودتك أفكار عن إيذاء نفسك أو إنهاء حياتك، أو حدث سلوك إيذاء نفس؟',en:'In the last month, have you had thoughts of harming yourself or ending your life, or any self-harm behavior?',opts:['لا.','أفكار عابرة مثل «نفسي أختفي» أو «مش قادر أكمّل»، دون نيّة أو خطة أو إيذاء.','أفكار متكرّرة أو قوية عن إيذاء النفس أو الموت، أو إيذاء نفس سابق، لكن دون خطة حالية واضحة.','لديّ نيّة أو خطة، أو حدث إيذاء نفس مؤخرًا، أو محاولة، أو أشعر أنني قد لا أستطيع منع نفسي.']},
      {lab:['شدّة تقلّب المشاعر','Emotional instability'],ar:'عند مواقف يومية (تأخّر ردّ، نقد، رفض، خيبة، ضغط، خلاف)… كيف تتغيّر مشاعرك؟',en:'In everyday situations (a late reply, criticism, rejection, letdown, stress, conflict) — how do your emotions shift?',opts:['أتأثّر، لكن مشاعري تظلّ في نطاق يمكن احتماله.','مشاعري ترتفع، لكنني أهدأ مع الوقت.','مشاعري تتقلّب بسرعة وبشدّة، وقد أظلّ عالقًا فيها لساعات.','مشاعري تسيطر عليّ تمامًا، وتقود قراراتي وسلوكي وعلاقاتي.']},
      {lab:['الشعور المزمن بالفراغ','Chronic emptiness'],ar:'هل تشعر بفراغ داخلي متكرّر، أو إحساس بأن الحياة بلا معنى أو أنك غير موجود من الداخل؟',en:'Do you feel a recurring inner emptiness, or that life is meaningless or that you are not really there inside?',opts:['لا، أو يحدث نادرًا.','يحدث أحيانًا في فترات الضغط أو الوحدة.','يحدث كثيرًا، وأحاول الهروب منه بالنوم أو العلاقات أو الأكل أو الشاشات أو الانشغال.','الفراغ شديد ومزمن، وقد يدفعني لتصرّفات مؤذية أو تعلّق شديد أو تعاطي أو رغبة في الاختفاء.']},
      {lab:['الغضب الشديد','Intense anger'],ar:'عندما تغضب، ماذا يحدث غالبًا؟',en:'When you get angry, what usually happens?',opts:['أغضب لكن أستطيع التعبير أو الانسحاب بشكل مناسب.','أرفع صوتي أو أتوتّر، لكن أرجع بسرعة نسبيًا.','غضبي شديد، وقد أقول كلامًا جارحًا، أو أهدّد، أو أقطع العلاقة، أو أفقد السيطرة.','غضبي يتحوّل إلى نوبات شديدة: تكسير، اعتداء، تهديد، إيذاء نفس، أو خسائر كبيرة في العلاقات.']},
      {lab:['الانفصال عن الواقع أو الشكّ الشديد','Dissociation or paranoid thinking'],ar:'تحت الضغط الشديد، هل تشعر أنك منفصل عن نفسك أو جسمك أو العالم، أو تشكّ بشدّة في نوايا الآخرين؟',en:'Under heavy stress, do you feel detached from yourself, your body, or the world, or strongly suspect others’ intentions?',opts:['لا، أو نادرًا جدًا.','يحدث أحيانًا بشكل خفيف (سرحان أو إحساس بعدم الواقعية)، ثم يزول.','يحدث بوضوح وقت الضغط: أشعر أنني منفصل أو مخدّر أو غير موجود، أو أشكّ أن الناس ضدّي.','يحدث بشدّة لدرجة أنني أفقد إحساسي بالواقع أو أتصرّف بناءً على شكوك قوية أو انفصال شديد.']}
    ];
    const AREAS=[{ar:'إنفاق متهوّر',en:'Reckless spending'},{ar:'علاقات أو سلوك جنسي عالي الخطورة',en:'High-risk sexual behavior'},{ar:'استخدام مواد أو تعاطي',en:'Substance use'},{ar:'قيادة متهوّرة',en:'Reckless driving'},{ar:'أكل قهري',en:'Binge eating'},{ar:'غضب أو شجار أو تكسير',en:'Anger, fights, or breaking things'},{ar:'قرارات مفاجئة مؤذية',en:'Sudden harmful decisions'},{ar:'أخرى',en:'Other'}];
    const SUBSTANCE_IDX=2;
    const closing=['هذه النتيجة مبدئية وليست تشخيصًا. المقابلة الإكلينيكية تساعدنا على فهم الصورة كاملة واختيار المسار الأكثر أمانًا وفعالية لك.','This result is preliminary and not a diagnosis. A clinical interview helps us see the full picture and choose the safest, most effective path for you.'];
    const RES={
      safety:{t:['الأولوية الآن: الأمان والتقييم الفردي','Priority now: safety and an individual assessment'],b:['إجاباتك تشير إلى أن الأولوية الآن هي الأمان والتقييم الفردي قبل اختيار أي ورشة أو جروب. قد يكون من المهم أن تبدأ بجلسة تقييم قريبة لوضع خطة أمان وفهم مستوى الخطر وتحديد الدعم المناسب.','Your answers suggest the priority right now is safety and an individual assessment before any workshop or group. It may help to start with an early assessment session to build a safety plan, gauge the level of risk, and arrange the right support.'],p:['المسار المقترح: تقييم أمان عاجل + جلسة فردية + خطة أمان.','Suggested path: urgent safety assessment + an individual session + a safety plan.'],type:'الجلسة الفردية'},
      sud:{t:['قد يكون المسار الأقرب هو DBT-SUD','The closest path may be DBT-SUD'],b:['إجاباتك تشير إلى أن استخدام المواد أو السلوك الإدماني قد يكون مرتبطًا بمشاعر شديدة أو اندفاع أو محاولة الهروب من ألمٍ داخلي. قد يكون المسار الأقرب هو DBT-SUD، وهو تطبيق متخصص من DBT لمن يعانون من اضطرابات استخدام المواد مع صعوبات تنظيم المشاعر.','Your answers suggest substance use or addictive behavior may be tied to intense emotions, impulsivity, or escaping inner pain. The closest path may be DBT-SUD — a specialized DBT application for substance-use difficulties alongside emotion dysregulation.'],p:['المسار المقترح: DBT-SUD — جلسات فردية + مهارات DBT + متابعة الرغبة الشديدة + خطة للزلّات والانتكاسات.','Suggested path: DBT-SUD — individual sessions + DBT skills + craving monitoring + a relapse plan.'],type:'برنامج DBT-SUD',note:['إذا كان هناك استخدام يومي أو أعراض انسحاب أو اعتماد جسدي، فقد تحتاج إلى تقييم طبي بالتوازي.','If there is daily use, withdrawal symptoms, or physical dependence, a parallel medical assessment may be needed.']},
      comprehensive:{t:['قد يكون الأنسب هو DBT الشامل','Comprehensive DBT may fit best'],b:['إجاباتك تشير إلى أن الصعوبة ليست في مهارة واحدة فقط، بل في نمط متكرّر يؤثّر على المشاعر والعلاقات والاندفاع وجودة الحياة. قد يكون الأنسب هو العلاج الجدلي السلوكي الشامل، لأنه يجمع بين الجلسات الفردية وجروب المهارات وخطة تطبيق مستمرة.','Your answers suggest the difficulty is not a single skill but a recurring pattern affecting emotions, relationships, impulsivity, and quality of life. Comprehensive DBT may fit best — it combines individual sessions, the skills group, and an ongoing practice plan.'],p:['المسار المقترح: DBT شامل — جلسات فردية + جروب مهارات + متابعة تطبيق المهارات.','Suggested path: comprehensive DBT — individual sessions + skills group + practice follow-up.'],type:'الجلسة الفردية'},
      individual:{t:['قد تحتاج إلى جلسات فردية كبداية','Individual sessions may be a good start'],b:['إجاباتك تشير إلى أنك قد تحتاج إلى مساحة فردية تساعدك على فهم أنماطك الخاصة، وتفكيك المواقف المتكرّرة، وتطبيق مهارات DBT على حياتك أنت تحديدًا.','Your answers suggest you may need an individual space to understand your own patterns, unpack recurring situations, and apply DBT skills to your specific life.'],p:['المسار المقترح: جلسات فردية DBT كبداية، مع إمكانية إضافة جروب المهارات لاحقًا حسب التقييم.','Suggested path: individual DBT sessions to start, with the skills group added later based on assessment.'],type:'الجلسة الفردية'},
      group:{t:['قد تستفيد من جروب مهارات DBT','A DBT skills group may suit you'],b:['إجاباتك تشير إلى أنك قد تستفيد من تعلّم مهارات عملية للتعامل مع المشاعر والأزمات والاندفاع والعلاقات. جروب مهارات DBT مناسب لمن يحتاج تدريبًا أسبوعيًا واضحًا على أدوات تساعده في الحياة اليومية، لا مساحة كلام أو فضفضة فقط.','Your answers suggest you may benefit from learning practical skills for emotions, crises, impulsivity, and relationships. A DBT skills group suits those who need clear weekly training in real-life tools — not just a space to vent.'],p:['المسار المقترح: جروب مهارات DBT — اليقظة الذهنية، تحمّل الضيق، تنظيم المشاعر، وفعالية العلاقات.','Suggested path: DBT skills group — mindfulness, distress tolerance, emotion regulation, interpersonal effectiveness.'],type:'مجموعة مهارات DBT'},
      emotion_ws:{t:['قد تناسبك ورشة تنظيم المشاعر','An emotion-regulation workshop may fit'],b:['إجاباتك تشير إلى أن التحدّي الأساسي قد يكون في فهم المشاعر وتهدئتها وتقليل شدّتها قبل أن تقودك لتصرّفات لا تريدها. قد لا تحتاج في البداية إلى برنامج شامل، لكنك قد تستفيد من ورشة مركّزة في تنظيم المشاعر.','Your answers suggest your main challenge may be understanding, soothing, and lowering the intensity of emotions before they drive unwanted actions. You may not need a full program yet, but a focused emotion-regulation workshop could help.'],p:['المسار المقترح: ورشة تنظيم المشاعر.','Suggested path: an emotion-regulation workshop.'],type:'الورش المكثّفة'},
      rel_ws:{t:['قد تناسبك ورشة مهارات العلاقات','A relationship-skills workshop may fit'],b:['إجاباتك تشير إلى أن أكثر منطقة تحتاج تدريبًا قد تكون العلاقات: الخوف من الفقد، الطلب، الرفض، الحدود، أو الحفاظ على احترام الذات داخل العلاقة.','Your answers suggest the area most needing practice may be relationships: fear of loss, asking, refusing, boundaries, or keeping self-respect within a relationship.'],p:['المسار المقترح: ورشة مهارات العلاقات الفعّالة.','Suggested path: an interpersonal-effectiveness workshop.'],type:'الورش المكثّفة'},
      general:{t:['جلسة تقييم أوّلية قد تكون كافية','An initial assessment may be enough'],b:['إجاباتك لا تشير إلى احتياج واضح لمسار مكثّف في هذه المرحلة، لكن جلسة تقييم أوّلية قد تساعدك على فهم ما تحتاجه بدقة واختيار الخدمة الأنسب لك.','Your answers do not point to a clear need for an intensive path right now, but an initial assessment session can help you understand exactly what you need and choose the best service.'],p:['المسار المقترح: جلسة تقييم أوّلية أو ورشة تعريفية.','Suggested path: an initial assessment session or an intro workshop.'],type:'الجلسة الفردية'}
    };
    const N=Q.length;
    let i=0, scores=[], areas=[];
    const show=el=>{ [intro,qScr,mScr,rScr].forEach(s=>s.style.display='none'); el.style.display='block'; };
    const renderQ=()=>{
      const q=Q[i];
      bar.style.width=(i/N*100)+'%';
      $('quizCount').innerHTML=bi('سؤال '+(i+1)+' من '+N,'Question '+(i+1)+' of '+N);
      labelEl.innerHTML=bi(q.lab[0],q.lab[1]);
      textEl.innerHTML=bi(q.ar,q.en);
      optsEl.innerHTML='';
      q.opts.forEach((o,k)=>{ const b=document.createElement('button'); b.className='quiz-opt'; b.type='button'; b.innerHTML=bi(o,EN[k]); b.addEventListener('click',()=>pick(k)); optsEl.appendChild(b); });
      show(qScr);
    };
    const pick=v=>{ scores[i]=v; if(i===3 && v>=1){ renderMulti(); return; } next(); };
    const next=()=>{ i++; if(i<N) renderQ(); else result(); };
    const renderMulti=()=>{
      bar.style.width=(3.5/N*100)+'%';
      $('quizMultiCount').innerHTML=bi('سؤال 4 — تفصيل','Question 4 — detail');
      const box=$('quizMultiOpts'); box.innerHTML=''; areas=[];
      AREAS.forEach((a,k)=>{ const b=document.createElement('button'); b.className='quiz-mopt'; b.type='button'; b.innerHTML='<span class="box"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></span>'+bi(a.ar,a.en); b.addEventListener('click',()=>{ b.classList.toggle('sel'); if(b.classList.contains('sel')){ if(areas.indexOf(k)<0) areas.push(k); } else { areas=areas.filter(x=>x!==k); } }); box.appendChild(b); });
      show(mScr);
    };
    $('quizMultiNext').addEventListener('click',next);
    function route(s,sub,pc,sev,t,cl){
      const Q1=s[0],Q2=s[1],Q3=s[2],Q4=s[3],Q5=s[4],Q6=s[5],Q7=s[6],Q8=s[7],Q9=s[8];
      if(Q5===3 || (Q5===2 && (Q4===3||Q6===3||Q8===3))) return {key:'safety'};
      if(sub && Q4>=2) return {key:'sud', withSafety:Q5>=2};
      if(pc>=5 || t>=15 || sev>=3 || (Q4===3 && (Q1>=2||Q2>=2||Q6>=2||Q8>=2)) || (Q1>=2 && Q2>=2 && (Q6>=2||Q8>=2||Q5>=2))) return {key:'comprehensive'};
      if(Q3===3 || Q9>=2) return {key:'individual'};
      if(Q5===2 && t<15) return {key:'individual'};
      if(pc>=3 && pc<=4 && Q5<2 && !sub && t>=8 && t<=14) return {key:'group'};
      const mx=Math.max(cl.rel,cl.idc,cl.beh,cl.emo);
      if(cl.emo===mx && (Q6>=2||Q7>=2||Q8>=2) && Q1<2 && Q2<2 && Q4<2 && Q5<=1 && pc<=3 && t<10) return {key:'emotion_ws'};
      if(cl.rel===mx && (Q1>=2||Q2>=2) && Q5<=1 && Q4<2 && t<11) return {key:'rel_ws'};
      if(pc<2 && t<7) return {key:'general'};
      return {key: pc>=3 ? 'group' : 'individual'};
    }
    const result=()=>{
      bar.style.width='100%';
      const s=[]; for(let k=0;k<N;k++) s[k]=scores[k]||0;
      const t=s.reduce((a,b)=>a+b,0);
      const pc=s.filter(x=>x>=2).length, sev=s.filter(x=>x===3).length;
      const sub=areas.indexOf(SUBSTANCE_IDX)>=0 && s[3]>=2;
      const cl={rel:s[0]+s[1], idc:s[2]+s[8], beh:s[3]+s[4], emo:s[5]+s[6]+s[7]};
      const r=route(s,sub,pc,sev,t,cl), R=RES[r.key];
      $('quizResIc').innerHTML = (r.key==='safety')
        ? '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
      $('quizResT').innerHTML=bi(R.t[0],R.t[1]);
      $('quizResB').innerHTML=bi(R.b[0],R.b[1]);
      $('quizResPath').innerHTML=bi(R.p[0],R.p[1]);
      let nAr=closing[0], nEn=closing[1];
      if(R.note){ nAr=R.note[0]+' '+nAr; nEn=R.note[1]+' '+nEn; }
      if(r.key==='safety' || r.withSafety){ nAr='في حال وجود خطر عاجل أو نيّة لإيذاء النفس، تواصل فورًا مع 16328 أو أقرب طوارئ. '+nAr; nEn='In urgent danger or intent to self-harm, contact 16328 or your nearest emergency service now. '+nEn; }
      $('quizNote').innerHTML=bi(nAr,nEn);
      const cta=$('quizResCta');
      cta.innerHTML='<button type="button" class="btn btn-gold" id="quizBook">'+bi(r.key==='safety'?'احجز جلسة تقييم':'احجز الآن', r.key==='safety'?'Book an assessment':'Book now')+'</button>';
      $('quizBook').addEventListener('click',()=>{ if(window.lifeArkBook) window.lifeArkBook(R.type); });
      show(rScr);
    };
    $('quizStart').addEventListener('click',()=>{ i=0; scores=[]; areas=[]; renderQ(); });
    $('quizRestart').addEventListener('click',()=>{ i=0; scores=[]; areas=[]; show(intro); });
  })();

  // ===== FAQ accordion =====
  document.querySelectorAll('.faq-item .faq-q').forEach(q=>{
    q.setAttribute('aria-expanded','false');
    q.addEventListener('click',()=>{
      const item=q.closest('.faq-item');
      const wasOpen=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i=>{ i.classList.remove('open'); const b=i.querySelector('.faq-q'); if(b) b.setAttribute('aria-expanded','false'); });
      if(!wasOpen){ item.classList.add('open'); q.setAttribute('aria-expanded','true'); }
    });
  });

  // ===== service accordion (therapy page — long sections folded into cards that open in place) =====
  (function(){
    const cards=[...document.querySelectorAll('.svc-card')];
    if(!cards.length) return;
    const HEAD_OFFSET=110;
    const openCard=(card,scroll)=>{
      if(!card) return;
      card.classList.add('open');
      const h=card.querySelector('.svc-card-head'); if(h) h.setAttribute('aria-expanded','true');
      card.querySelectorAll('.reveal').forEach(el=>el.classList.add('in')); // ensure folded content is visible
      if(scroll){ const y=card.getBoundingClientRect().top+scrollY-HEAD_OFFSET; scrollTo({top:y,behavior:'smooth'}); }
    };
    const closeCard=(card)=>{ if(!card) return; card.classList.remove('open'); const h=card.querySelector('.svc-card-head'); if(h) h.setAttribute('aria-expanded','false'); };
    cards.forEach(card=>{
      const head=card.querySelector('.svc-card-head'); if(!head) return;
      head.addEventListener('click',()=>{ card.classList.contains('open')?closeCard(card):openCard(card,false); });
    });
    // sticky sub-nav + hero "browse the paths" links open and scroll to the matching card
    document.querySelectorAll('a[href^="#"]').forEach(a=>{
      const card=document.getElementById(a.getAttribute('href').slice(1));
      if(card && card.classList.contains('svc-card')){
        a.addEventListener('click',e=>{ e.preventDefault(); openCard(card,true); if(history.replaceState) history.replaceState(null,'','#'+card.id); });
      }
    });
    // deep-link: open the card named in the URL hash on load
    if(location.hash.length>1){ const c=document.getElementById(location.hash.slice(1)); if(c && c.classList.contains('svc-card')) openCard(c,true); }
  })();

  // ===== back button: return to the previous same-site page, else home =====
  document.querySelectorAll('a[data-back]').forEach(a=>{
    a.addEventListener('click',e=>{
      let sameSite=false;
      try{ const ref=document.referrer?new URL(document.referrer):null;
        sameSite = !!ref && ref.origin===location.origin && ref.pathname!==location.pathname; }catch(_){}
      if(sameSite){ e.preventDefault(); history.back(); }
      // otherwise the anchor's href="index.html" navigates home
    });
  });

  // ===== modal accessibility: trap Tab inside an open modal, restore focus on close =====
  // Honors the aria-modal="true" contract on every .modal (including the booking modal
  // injected earlier): when one opens, focus moves into it and Tab/Shift+Tab cycle only
  // within it; when it closes, focus returns to whatever opened it. Driven by the `open`
  // class, so it needs no change to each modal's own open/close handlers. Escape-to-close
  // is already wired per modal above.
  (function(){
    const FOCUSABLE='a[href],area[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
    // only controls that are actually rendered (skips hidden sub-views like *Done panels)
    const items=(modal)=>[...modal.querySelectorAll(FOCUSABLE)].filter(el=>el.offsetWidth>0||el.offsetHeight>0||el===document.activeElement);
    document.querySelectorAll('.modal').forEach(modal=>{
      let trigger=null;
      new MutationObserver(()=>{
        if(modal.classList.contains('open')){
          if(!modal.contains(document.activeElement)) trigger=(document.activeElement instanceof HTMLElement)?document.activeElement:null;
          // .modal.open is display:flex the moment the class lands, so focus directly —
          // no requestAnimationFrame (it gets throttled when the tab isn't visible).
          const f=items(modal), close=modal.querySelector('.modal-close');
          try{ (close||f[0]||modal).focus(); }catch(_){}
        } else if(trigger){
          try{ trigger.focus(); }catch(_){}
          trigger=null;
        }
      }).observe(modal,{attributes:true,attributeFilter:['class']});
    });
    document.addEventListener('keydown',e=>{
      if(e.key!=='Tab') return;
      const modal=document.querySelector('.modal.open'); if(!modal) return;
      const f=items(modal); if(!f.length){ e.preventDefault(); return; }
      const first=f[0], last=f[f.length-1], a=document.activeElement;
      if(!modal.contains(a)){ e.preventDefault(); first.focus(); }
      else if(e.shiftKey && a===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && a===last){ e.preventDefault(); first.focus(); }
    });
  })();

  /* ═══════════ Motion port (design-enhancements): نقل الموشن من المعمل ═══════════ */
  (function(){
    var reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

    /* sea story: scroll-scrubbed storm→dawn — بيشتغل على كل الأجهزة؛ الموبايل بياخد نسخة 480p أخف */
    var isTouch = matchMedia('(hover:none)').matches || window.innerWidth <= 820;
    var ssWrap = document.getElementById('seastory'), ssVid = document.getElementById('ssVid');
    if (ssWrap && ssVid && !reduced){
      if (isTouch) ssVid.src = 'assets/img/motionlab-scrub-480.mp4';
      var ssBar = document.getElementById('ssBar'), ssPhs = ssWrap.querySelectorAll('.ss-ph');
      var ssCur = 0, ssReady = false, ssRunning = false, ssLoaded = false;
      ssVid.addEventListener('loadedmetadata', function(){ ssReady = true; });
      function ssTick(){
        if (!ssRunning) return;                 /* اللوب بيقف تمامًا لما السيكشن بعيد عن الشاشة */
        var r = ssWrap.getBoundingClientRect();
        var total = r.height - window.innerHeight;
        var t = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        ssCur += (t - ssCur) * 0.18;
        if (ssReady && ssVid.duration && !ssVid.seeking){
          var target = ssCur * (ssVid.duration - 0.05);
          if (Math.abs(ssVid.currentTime - target) > 0.033) ssVid.currentTime = target;
        }
        if (ssBar) ssBar.style.width = (t * 100) + '%';
        var ph = t < 0.36 ? 0 : t < 0.72 ? 1 : 2;
        ssPhs.forEach(function(p, i){ p.classList.toggle('on', i === ph); });
        requestAnimationFrame(ssTick);
      }
      var ssObs = new IntersectionObserver(function(entries){
        if (entries[0].isIntersecting){
          if (!ssLoaded){ ssLoaded = true; ssVid.preload = 'auto'; ssVid.load(); }  /* الفيديو بيتحمّل بس لما المستخدم يقرّب منه */
          if (!ssRunning){ ssRunning = true; requestAnimationFrame(ssTick); }
        } else { ssRunning = false; }
      }, { rootMargin: '150% 0px' });
      ssObs.observe(ssWrap);
    } else if (ssWrap){
      var ssFirst = ssWrap.querySelector('.ss-ph');
      if (ssFirst) ssFirst.classList.add('on');
    }

    /* living worlds cards: hover على الماوس — وعلى اللمس بتلعب تلقائيًا وهي داخل الشاشة */
    if (!reduced){
      document.querySelectorAll('.world--live[data-cardvid], .art-link[data-cardvid]').forEach(function(card){
        var media = card.querySelector('.wmedia, .acmedia');
        if (!media) return;
        var v = document.createElement('video');
        v.src = card.dataset.cardvid; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        media.appendChild(v);
        if (isTouch){
          var cardObs = new IntersectionObserver(function(es){
            if (es[0].intersectionRatio >= 0.55){ v.play().catch(function(){}); v.style.opacity = '1'; }
            else { v.pause(); v.style.opacity = '0'; }
          }, { threshold: [0, 0.55] });
          cardObs.observe(card);
        } else {
          card.addEventListener('mouseenter', function(){ v.play().catch(function(){}); v.style.opacity = '1'; });
          card.addEventListener('mouseleave', function(){ v.pause(); v.style.opacity = '0'; });
        }
      });
    }

    /* sea ambience toggle on article pages */
    if (/article-/.test(location.pathname)){
      var sb = document.createElement('button');
      sb.className = 'seabtn'; sb.type = 'button'; sb.setAttribute('aria-pressed','false'); sb.title = 'صوت البحر';
      sb.innerHTML = '<span class="wv"><i></i><i></i><i></i><i></i></span><span class="sblbl">صوت البحر</span>';
      var sAud = document.createElement('audio');
      sAud.src = 'assets/img/motionlab-sea.mp3'; sAud.loop = true; sAud.preload = 'none';
      document.body.appendChild(sb); document.body.appendChild(sAud);
      sb.addEventListener('click', function(){
        var lbl = sb.querySelector('.sblbl');
        if (sAud.paused){ sAud.volume = 0.55; sAud.play().catch(function(){}); sb.classList.add('on'); sb.setAttribute('aria-pressed','true'); lbl.textContent = 'البحر شغّال'; }
        else { sAud.pause(); sb.classList.remove('on'); sb.setAttribute('aria-pressed','false'); lbl.textContent = 'صوت البحر'; }
      });
      document.addEventListener('visibilitychange', function(){ if (document.hidden && !sAud.paused) sb.click(); });
    }
  })();

  // ===== Group lantern — homepage-only popup (staging sample 2026-10-16) =====
  // Lights by itself ~7s after the home page opens (or once the visitor scrolls past the hero),
  // plays its story (the pieces arrive one after another, like the 9:16 ad), dims by itself after 11s
  // unless the visitor touches it, and leaves a glowing dot that re-opens it.
  // Three actions inside: (1) free assessment interview → mini-form (name/email/WhatsApp) emailed to
  // Life Ark via Formsubmit, the secretary calls back; (2) gift chapter from «ركوب الموج» → mini-form
  // (name/email), Formsubmit's _autoresponse emails the visitor the chapter link instantly; (3) gold CTA
  // «حجز الجروب وتفاصيله» → the existing skills-group application modal.
  // Auto-open happens once per 7 days (localStorage); the dot is always there.
  (function(){
    var path = location.pathname.replace(/index\.html$/, '');
    if (!/\/$/.test(path)) return;                                  // home page only
    if (document.getElementById('glCard')) return;
    var KEY = 'lifeark-gl-seen', WEEK = 7 * 24 * 3600 * 1000, STAY = 11000, seen = 0;
    var FS = 'https://formsubmit.co/ajax/Life.ark.psych@gmail.com';
    var CHAPTER = 'https://drive.google.com/file/d/1dNSAoYz32OV38ELdxePwoN3POuQ1RSB6/view';
    try { seen = +localStorage.getItem(KEY) || 0; } catch (_) {}
    var ar = function (a, e) { return '<span class="lead-ar">' + a + '</span><span class="lead-en">' + e + '</span>'; };
    document.body.insertAdjacentHTML('beforeend',
      '<aside class="gl-card" id="glCard" role="dialog" aria-label="جروب مهارات DBT أونلاين" aria-hidden="true">' +
        '<button type="button" class="gl-close" id="glClose" aria-label="إغلاق">&times;</button>' +
        '<div class="gl-media"><span class="gl-flare"></span>' +
          '<div class="gl-head gl-seq">' +
            '<div class="gl-eyebrow">LIFE ARK · DBT Skills Group</div>' +
            '<h4>' + ar('جروب مهارات DBT أونلاين', 'Online DBT Skills Group') + '</h4>' +
          '</div>' +
        '</div>' +
        '<div class="gl-body">' +
          // ---- main view
          '<div class="gl-view on" id="glMain">' +
            '<p class="gl-when gl-seq">' + ar('كل أحد ٨–١١ مساءً أو كل اثنين ٧–١٠ مساءً · لمدة ١٠ شهور · مع أ. مايكل جابي', 'Sundays 8–11 pm or Mondays 7–10 pm · 10 months · with Michael Gaby') + '</p>' +
            '<div class="gl-pills">' +
              '<button type="button" class="gl-pill gl-seq" id="glPillInterview"><i>✓</i><em>' + ar('مقابلة تقييم مجانية مع أ. مايكل جابي', 'A free assessment interview with Michael Gaby') + '</em><b>‹</b></button>' +
              '<button type="button" class="gl-pill gl-seq" id="glPillChapter"><i>+</i><em>' + ar('فصل من كتاب «ركوب الموج» هدية', 'A gift chapter from the book «Riding the Wave»') + '</em><b>‹</b></button>' +
            '</div>' +
            '<div class="gl-actions gl-seq"><button type="button" class="btn btn-gold" id="glCta">' + ar('حجز الجروب وتفاصيله', 'Book the group & details') + '</button></div>' +
          '</div>' +
          // ---- interview mini-form
          '<div class="gl-view" id="glInterview">' +
            '<div class="gl-h5">' + ar('مقابلة تقييم مجانية', 'Free assessment interview') + '</div>' +
            '<p class="gl-note">' + ar('سيب بياناتك، والسكرتيرة هتكلمك على واتساب لتحديد ميعاد المقابلة.', 'Leave your details and our secretary will message you on WhatsApp to set the interview time.') + '</p>' +
            '<form class="gl-form" id="glInterviewForm" novalidate>' +
              '<input type="text" name="name" required autocomplete="name" placeholder="الاسم" data-ph-ar="الاسم" data-ph-en="Name" />' +
              '<input type="email" name="email" required autocomplete="email" placeholder="البريد الإلكتروني" data-ph-ar="البريد الإلكتروني" data-ph-en="Email" />' +
              '<input type="tel" name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="رقم واتساب" data-ph-ar="رقم واتساب" data-ph-en="WhatsApp number" />' +
              '<button type="submit" class="btn btn-gold">' + ar('سجّل', 'Register') + '</button>' +
            '</form>' +
            '<button type="button" class="gl-back" data-gl-back>' + ar('‹ رجوع', '‹ Back') + '</button>' +
          '</div>' +
          // ---- chapter mini-form
          '<div class="gl-view" id="glChapter">' +
            '<div class="gl-h5">' + ar('فصل من كتاب «ركوب الموج» هدية', 'A gift chapter from «Riding the Wave»') + '</div>' +
            '<p class="gl-note">' + ar('اكتب إيميلك والفصل هيوصلك عليه حالًا.', 'Enter your email and the chapter is sent to you right away.') + '</p>' +
            '<form class="gl-form" id="glChapterForm" novalidate>' +
              '<input type="text" name="name" required autocomplete="name" placeholder="الاسم" data-ph-ar="الاسم" data-ph-en="Name" />' +
              '<input type="email" name="email" required autocomplete="email" placeholder="البريد الإلكتروني" data-ph-ar="البريد الإلكتروني" data-ph-en="Email" />' +
              '<button type="submit" class="btn btn-gold">' + ar('ابعتلي الفصل', 'Send me the chapter') + '</button>' +
            '</form>' +
            '<button type="button" class="gl-back" data-gl-back>' + ar('‹ رجوع', '‹ Back') + '</button>' +
          '</div>' +
          // ---- done view
          '<div class="gl-view" id="glDone"><div class="gl-done"><div class="ok">✓</div>' +
            '<p id="glDoneInterview">' + ar('تم. السكرتيرة هتكلمك على واتساب لتحديد ميعاد المقابلة.', 'Done. Our secretary will message you on WhatsApp to set the interview time.') + '</p>' +
            '<p id="glDoneChapter">' + ar('الفصل اتبعت على إيميلك. لو متأخر، بص في الـ Spam.', 'The chapter was sent to your email. If it is late, check your spam folder.') + '</p>' +
            '<a class="btn btn-gold" id="glDoneLink" href="' + CHAPTER + '" target="_blank" rel="noopener">' + ar('افتح الفصل دلوقتي', 'Open the chapter now') + '</a>' +
            '<button type="button" class="gl-back" data-gl-back>' + ar('‹ رجوع', '‹ Back') + '</button>' +
          '</div></div>' +
        '</div>' +
        '<span class="gl-timer" aria-hidden="true"></span>' +
      '</aside>' +
      '<button type="button" class="gl-dot" id="glDot" aria-label="جروب مهارات DBT" aria-controls="glCard" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c2.2 3 5 5.2 5 9a5 5 0 0 1-10 0c0-2 .9-3.2 2-4.3.1 1.8.9 2.8 2 3.1 0-2.6-.2-5 1-7.8z"/></svg>' +
      '</button>');
    var card = document.getElementById('glCard'), dot = document.getElementById('glDot');
    var closeT = null, fired = false;
    var ev = function (n) { if (typeof window.gtag === 'function') window.gtag('event', n, { event_category: 'group_popup' }); };
    var isOpen = function () { return card.classList.contains('open'); };
    var show = function (id) {
      card.querySelectorAll('.gl-view').forEach(function (v) { v.classList.toggle('on', v.id === id); });
      card.scrollTop = 0;
    };
    // the visitor touched it -> it stays (no more auto-dim)
    var hold = function () { if (card.classList.contains('auto')) { card.classList.remove('auto'); clearTimeout(closeT); } };
    var close = function (why) {
      if (!isOpen()) return;
      clearTimeout(closeT);
      card.classList.remove('open', 'auto'); card.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('gl-open');
      dot.setAttribute('aria-expanded', 'false');
      ev(why === 'auto' ? 'group_popup_autoclose' : 'group_popup_close');
      setTimeout(function () { if (!isOpen()) show('glMain'); }, 800);
    };
    var open = function (auto) {
      if (isOpen()) return;
      if (document.querySelector('.modal.open')) return;              // never on top of a form
      show('glMain');
      card.classList.add('open'); card.classList.toggle('auto', !!auto); card.setAttribute('aria-hidden', 'false');
      document.body.classList.add('gl-open');
      dot.classList.add('show'); dot.setAttribute('aria-expanded', 'true');
      try { localStorage.setItem(KEY, String(Date.now())); } catch (_) {}
      ev(auto ? 'group_popup_show' : 'group_popup_open');
      if (auto) { clearTimeout(closeT); closeT = setTimeout(function () { close('auto'); }, STAY); }
    };
    card.addEventListener('mouseenter', hold); card.addEventListener('touchstart', hold, { passive: true }); card.addEventListener('focusin', hold);
    dot.addEventListener('click', function () { if (isOpen()) close('user'); else open(false); });
    document.getElementById('glClose').addEventListener('click', function () { close('user'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) close('user'); });
    // (3) gold CTA -> the existing group application
    document.getElementById('glCta').addEventListener('click', function () {
      ev('group_popup_cta'); close('user');
      if (typeof window.lifeArkGroupApply === 'function') window.lifeArkGroupApply();
    });
    // (1)(2) pills -> mini-forms; back links -> main
    document.getElementById('glPillInterview').addEventListener('click', function () { hold(); show('glInterview'); ev('group_popup_interview_open'); var f = document.getElementById('glInterviewForm'); setTimeout(function () { f.name.focus(); }, 300); });
    document.getElementById('glPillChapter').addEventListener('click', function () { hold(); show('glChapter'); ev('group_popup_chapter_open'); var f = document.getElementById('glChapterForm'); setTimeout(function () { f.name.focus(); }, 300); });
    card.querySelectorAll('[data-gl-back]').forEach(function (b) { b.addEventListener('click', function () { show('glMain'); }); });
    var bad = function (el) { el.focus(); el.style.borderColor = '#e0894f'; };
    var okEmail = function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); };
    card.querySelectorAll('.gl-form input').forEach(function (el) { el.addEventListener('input', function () { el.style.borderColor = ''; }); });
    var post = function (payload) {
      try { fetch(FS, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) }).catch(function () {}); } catch (_) {}
    };
    var done = function (kind) {
      document.getElementById('glDoneInterview').style.display = kind === 'interview' ? 'block' : 'none';
      document.getElementById('glDoneChapter').style.display = kind === 'chapter' ? 'block' : 'none';
      document.getElementById('glDoneLink').style.display = kind === 'chapter' ? 'inline-flex' : 'none';
      show('glDone');
    };
    document.getElementById('glInterviewForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, name = (f.name.value || '').trim(), email = (f.email.value || '').trim(), wa = (f.whatsapp.value || '').trim();
      if (!name) { bad(f.name); return; }
      if (!okEmail(email)) { bad(f.email); return; }
      if (wa.replace(/\D/g, '').length < 8) { bad(f.whatsapp); return; }
      post({
        'الطلب': 'مقابلة تقييم مجانية — جروب المهارات', 'الاسم': name, 'الإيميل': email, 'واتساب': wa,
        'المصدر': 'بوب-أب الهوم (فانوس الجروب)', 'الصفحة': location.href,
        email: email, _replyto: email, _subject: 'طلب مقابلة تقييم مجانية — جروب المهارات (من الموقع)', _template: 'table', _captcha: 'false', _cc: 'greecemichael42@gmail.com',
        _autoresponse:
          'أهلًا ' + name + '،\n\n' +
          'وصلنا طلبك لمقابلة التقييم المجانية الخاصة بجروب مهارات DBT أونلاين.\n' +
          'السكرتيرة هتكلمك على واتساب (' + wa + ') لتحديد ميعاد المقابلة.\n\n' +
          'مواعيد الجروب: كل أحد ٨–١١ مساءً أو كل اثنين ٧–١٠ مساءً، لمدة ١٠ شهور، مع أ. مايكل جابي.\n\n' +
          '— فريق Life Ark\nhttps://lifearkdbt.com'
      });
      if (typeof window.lifeArkToList === 'function') window.lifeArkToList({ name: name, email: email, welcome: false, source: 'popup:interview' });
      ev('group_popup_interview_submit'); done('interview'); f.reset();
    });
    document.getElementById('glChapterForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, name = (f.name.value || '').trim(), email = (f.email.value || '').trim();
      if (!name) { bad(f.name); return; }
      if (!okEmail(email)) { bad(f.email); return; }
      post({
        'الطلب': 'فصل «ركوب الموج» الهدية', 'الاسم': name, 'الإيميل': email,
        'المصدر': 'بوب-أب الهوم (فانوس الجروب)', 'الصفحة': location.href,
        email: email, _replyto: email, _subject: 'طلب فصل «ركوب الموج» الهدية (من الموقع)', _template: 'table', _captcha: 'false', _cc: 'greecemichael42@gmail.com',
        _autoresponse:
          'أهلًا ' + name + '،\n\n' +
          'ده الفصل الهدية من كتاب «رُكوب الموج» — فصل حل المشكلة:\n' + CHAPTER + '\n\n' +
          'ولو حابب تتعلّم المهارات دي عمليًا، جروب مهارات DBT أونلاين بيبدأ بمقابلة تقييم مجانية مع أ. مايكل جابي:\n' +
          'كل أحد ٨–١١ مساءً أو كل اثنين ٧–١٠ مساءً، لمدة ١٠ شهور.\n' +
          'سجّل من هنا: https://lifearkdbt.com\n\n' +
          '— فريق Life Ark\nhttps://lifearkdbt.com'
      });
      if (typeof window.lifeArkToList === 'function') window.lifeArkToList({ name: name, email: email, welcome: false, source: 'popup:chapter' });
      ev('group_popup_chapter_submit'); done('chapter'); f.reset();
    });
    // the dot appears softly after the hero settles
    setTimeout(function () { dot.classList.add('show'); }, 2500);
    // first visit this week -> it lights by itself: after 7s, or once the hero has been scrolled past
    if (Date.now() - seen > WEEK) {
      var fire = function () { if (fired) return; fired = true; open(true); };
      setTimeout(fire, 7000);
      window.addEventListener('scroll', function () { if (!fired && window.scrollY > window.innerHeight * 0.6) fire(); }, { passive: true });
    }
  })();

  // ===== Article write-box — a PRIVATE message to the Life Ark team under every article (staging sample 2026-10-16) =====
  // Why not public comments: Michael's goal is to reach readers afterwards. A private box with an explicit
  // «موافق إن مايكل يكلمني بعدين» checkbox gives him permission + a way to reach them; a public comment gives neither.
  // The message goes by email (Formsubmit → Life.ark.psych@gmail.com) with the article name; if the reader left an
  // email AND ticked the box, they are also logged in «قايمة المركب» (Apps Script Sheet) as a lead (no welcome email).
  // Appended at the end of <article> on article pages only (the old «ابقَ على المركب» card was removed from the
  // articles 2026-10-16 — the subscribe checkbox here replaces it; the homepage keeps its own subscribe section).
  (function(){
    var art = document.querySelector('main article') || document.querySelector('article');
    if (!art || !/^article-/.test(location.pathname.split('/').pop() || '') || document.getElementById('wrBox')) return;
    var en = document.body.dataset.lang === 'en';
    var ar = function (a, e) { return '<span class="lead-ar">' + a + '</span><span class="lead-en">' + e + '</span>'; };
    var ph = function (a, e) { return 'placeholder="' + (en ? e : a) + '" data-ph-ar="' + a + '" data-ph-en="' + e + '"'; };
    var h1 = document.querySelector('article h1') || document.querySelector('h1');
    var title = (h1 ? ((h1.querySelector(en ? '.lead-en' : '.lead-ar') || h1).textContent) : document.title) || document.title;
    title = title.replace(/\s+/g, ' ').trim().slice(0, 120);
    var slug = (location.pathname.split('/').pop() || 'article').replace(/\.html$/, '');
    art.insertAdjacentHTML('beforeend',
      '<div class="article-write" id="wrBox"><div class="ac-box">' +
        '<div class="kicker">Write to Life Ark</div>' +
        '<h3>' + ar('المقال ده لمس حاجة جواك؟ قولنا.', 'Did this article touch something in you? Tell us.') + '</h3>' +
        '<p>' + ar('اكتب اللي حصل معاك. الكلام ده بيوصل لفريق Life Ark بس، ومحدش غيرهم بيقراه.', 'Write what happened with you. This reaches the Life Ark team only; nobody else reads it.') + '</p>' +
        '<form class="wr-form" id="wrForm" novalidate>' +
          '<textarea name="message" required rows="4" ' + ph('اكتب هنا..', 'Write here..') + ' aria-label="الرسالة"></textarea>' +
          '<div class="wr-row">' +
            '<input type="text" name="name" autocomplete="name" ' + ph('اسمك', 'Your name') + ' aria-label="الاسم" />' +
            '<input type="text" name="contact" autocomplete="email" ' + ph('بريدك أو رقم الواتساب (لو عايز رد)', 'Email or WhatsApp (if you want a reply)') + ' aria-label="وسيلة التواصل" />' +
          '</div>' +
          '<div class="wr-checks">' +
          '<label class="wr-consent"><input type="checkbox" name="consent" value="yes" /><span>' + ar('موافق إن فريق Life Ark يتواصل معايا بعدين', 'I agree that the Life Ark team may contact me later') + '</span></label>' +
          '<label class="wr-consent"><input type="checkbox" name="subscribe" value="yes" /><span>' + ar('عايز رسالة كل أسبوع والفصول المجانية على بريدي', 'Send me one email a week and the free chapters') + '</span></label>' +
          '</div>' +
          '<button class="btn btn-gold" type="submit">' + ar('قول', 'Send') + '</button>' +
        '</form>' +
        '<p class="wr-done" id="wrDone">' + ar('وصلت. الفريق هيقراها، ولو قولت موافق هيتواصل معاك.', 'Received. The team will read it, and if you said yes they will contact you.') + ' <span id="wrDoneSub" style="display:none">' + ar('والفصول المجانية هتوصلك على بريدك.', 'The free chapters are on their way to your email.') + '</span></p>' +
        '<p class="wr-note ar-only">الرسالة دي مش بديل عن العلاج. لو في خطر على حياتك دلوقتي، كلّم الطوارئ أو أقرب مستشفى.</p>' +
        '<p class="wr-note lead-en">This message is not a substitute for therapy. If your life is in danger right now, call emergency services or go to the nearest hospital.</p>' +
      '</div></div>');
    var f = document.getElementById('wrForm'), done = document.getElementById('wrDone');
    var bad = function (el) { el.focus(); el.style.borderColor = '#e0894f'; if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); };
    Array.prototype.forEach.call(f.querySelectorAll('textarea,input'), function (el) { el.addEventListener('input', function () { el.style.borderColor = ''; }); });
    var isEmail = function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = (f.message.value || '').trim(), name = (f.elements.name.value || '').trim(), contact = (f.contact.value || '').trim(), consent = !!f.consent.checked, subscribe = !!f.subscribe.checked;
      if (msg.length < 5) { bad(f.message); return; }
      if (consent && !contact) { bad(f.contact); return; }
      var email = isEmail(contact) ? contact : '';
      if (subscribe && !email) { bad(f.contact); return; }          // the weekly email needs an email address
      var payload = {
        'الرسالة': msg, 'الاسم': name || '-', 'التواصل': contact || '-', 'موافق على التواصل': consent ? 'نعم' : 'لا', 'اشتراك في الرسالة الأسبوعية': subscribe ? 'نعم' : 'لا',
        'المقال': title, 'الرابط': location.href,
        _subject: 'رسالة من قارئ — ' + title, _template: 'table', _captcha: 'false', _cc: 'greecemichael42@gmail.com'
      };
      if (email) payload._replyto = email;
      try { fetch('https://formsubmit.co/ajax/Life.ark.psych@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) }).catch(function () {}); } catch (_) {}
      // subscribe → full subscription (welcome + free chapters); consent only → silent lead
      if (email && (consent || subscribe) && typeof window.lifeArkToList === 'function') window.lifeArkToList({ name: name, email: email, welcome: subscribe, source: 'article:' + slug });
      if (typeof window.gtag === 'function') window.gtag('event', 'article_message_submit', { event_category: 'article', event_label: slug, consent: consent ? 'yes' : 'no' });
      f.style.display = 'none'; done.style.display = 'block';
      if (subscribe) document.getElementById('wrDoneSub').style.display = 'inline';
      if (done.scrollIntoView) done.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  })();

  // ===== Article extras (2026-11-05): share bar · «ابعته لي على الإيميل» · «اقرأ أيضًا» =====
  // Why from site.js: the 17 article pages share one template, so one block here means zero HTML edits per article.
  // 1) Share: WhatsApp first (the audience's channel), then the device's own share sheet on phones / copy-link on desktop.
  // 2) Mail-me: GA4 shows readers opening 10–16-minute articles from Facebook and leaving in ~10 s. The box offers the
  //    article by email — Formsubmit's _autoresponse carries the link — and logs the address in «قايمة المركب» as a lead.
  //    Long articles only (≥ 8 minutes on the meta line).
  // 3) Related: two hand-picked neighbours per article, after the «قولنا» box, so the last thing on the page is a next read.
  (function () {
    var file = location.pathname.split('/').pop() || '';
    if (!/^article-/.test(file)) return;
    var slug = file.replace(/\.html$/, '');
    var en = document.body.dataset.lang === 'en';
    var ar = function (a, e) { return '<span class="lead-ar">' + a + '</span><span class="lead-en">' + e + '</span>'; };
    var ph = function (a, e) { return 'placeholder="' + (en ? e : a) + '" data-ph-ar="' + a + '" data-ph-en="' + e + '"'; };
    var h1 = document.querySelector('.article-hero h1') || document.querySelector('h1');
    var tOf = function (lang) { return h1 ? ((h1.querySelector(lang === 'en' ? '.lead-en' : '.lead-ar') || h1).textContent.replace(/\s+/g, ' ').trim()) : document.title; };
    var url = 'https://lifearkdbt.com/' + file;
    var ev = function (n, extra) { if (typeof window.gtag === 'function') window.gtag('event', n, Object.assign({ event_category: 'article', event_label: slug }, extra || {})); };
    var arDigits = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };

    // ---- 1) share bar under the hero meta line
    var meta = document.querySelector('.article-hero .article-meta');
    if (meta && !document.getElementById('artShare')) {
      var canNative = !!navigator.share;
      meta.insertAdjacentHTML('afterend',
        '<div class="art-share" id="artShare">' +
          '<a class="sh-btn sh-wa" id="shWa" target="_blank" rel="noopener" href="https://wa.me/"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.5A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.9.9-2.8-.2-.3A8 8 0 1112 20zm4.6-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.3 7.3 0 01-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4c0-.1-.5-1.3-.7-1.8s-.4-.4-.5-.4h-.5a1 1 0 00-.7.3A2.8 2.8 0 006 9.3c0 1.6 1.2 3.2 1.4 3.4s2.3 3.6 5.6 4.9c2.1.9 2.6.7 3.1.6a2.5 2.5 0 001.7-1.2 2 2 0 00.1-1.2c0-.1-.2-.2-.4-.3z"/></svg>' + ar('شارك على واتساب', 'Share on WhatsApp') + '</a>' +
          '<button type="button" class="sh-btn" id="shMore"><svg viewBox="0 0 24 24">' + (canNative ? '<path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M12 15V3m0 0L8 7m4-4l4 4"/>' : '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>') + '</svg>' + (canNative ? ar('مشاركة', 'Share') : ar('نسخ الرابط', 'Copy link')) + '</button>' +
          '<span class="sh-done" id="shDone">' + ar('اتنسخ الرابط', 'Link copied') + '</span>' +
        '</div>');
      var wa = document.getElementById('shWa');
      wa.addEventListener('click', function () {
        wa.href = 'https://wa.me/?text=' + encodeURIComponent(tOf(document.body.dataset.lang) + '\n' + url);
        ev('article_share', { method: 'whatsapp' });
      });
      document.getElementById('shMore').addEventListener('click', function () {
        var t = tOf(document.body.dataset.lang);
        if (canNative) { navigator.share({ title: t, text: t, url: url }).then(function () { ev('article_share', { method: 'native' }); }).catch(function () {}); return; }
        var ok = function () { var d = document.getElementById('shDone'); d.classList.add('on'); setTimeout(function () { d.classList.remove('on'); }, 1800); ev('article_share', { method: 'copy' }); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { window.prompt('', url); });
        else window.prompt('', url);
      });
    }

    // ---- 2) «ابعته لي على الإيميل» — after the lead paragraph, long articles only
    var mins = 0, mi = document.querySelector('.article-meta .am-i .lead-ar');
    if (mi) { var digits = mi.textContent.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); mins = parseInt((digits.match(/\d+/) || [0])[0], 10) || 0; }
    var prose = document.querySelector('.article-prose');
    var anchor = prose && (prose.querySelector('.article-lead') || prose.querySelector('p'));
    if (prose && anchor && mins >= 8 && !document.getElementById('artMail')) {
      anchor.insertAdjacentHTML('afterend',
        '<aside class="art-mail" id="artMail">' +
          '<div class="am-txt"><b>' + ar('مش فاضي دلوقتي؟', 'No time right now?') + '</b> ' + ar('المقال ' + arDigits(mins) + ' دقيقة. سيب بريدك وهيوصلك تقراه براحتك.', 'This is a ' + mins + '-minute read. Leave your email and it will be waiting for you.') + '</div>' +
          '<form class="am-form" id="artMailForm" novalidate>' +
            '<input type="email" name="email" autocomplete="email" inputmode="email" ' + ph('بريدك الإلكتروني', 'Your email') + ' aria-label="البريد الإلكتروني" />' +
            '<button type="submit" class="btn btn-gold btn-sm">' + ar('ابعته لي', 'Send it to me') + '</button>' +
          '</form>' +
          '<p class="am-done" id="artMailDone">' + ar('اتبعت. بص في بريدك، ولو ما لقيتوش بص في الرسائل غير المرغوبة.', 'Sent. Check your inbox, and the spam folder if it is not there.') + '</p>' +
        '</aside>');
      var mf = document.getElementById('artMailForm'), md = document.getElementById('artMailDone');
      mf.email.addEventListener('input', function () { mf.email.style.borderColor = ''; });
      mf.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = (mf.email.value || '').trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { mf.email.focus(); mf.email.style.borderColor = '#e0894f'; return; }
        var tAr = tOf('ar');
        var payload = {
          'الطلب': 'إرسال المقال على البريد', 'الإيميل': email, 'المقال': tAr, 'الرابط': url,
          email: email, _replyto: email, _subject: 'طلب مقال على البريد — ' + tAr, _template: 'table', _captcha: 'false', _cc: 'greecemichael42@gmail.com',
          _autoresponse:
            'أهلًا،\n\n' +
            'ده المقال اللي طلبته من موقع Life Ark:\n«' + tAr + '»\n' + url + '\n\n' +
            'اقراه براحتك. ولو لمس حاجة جواك، في آخره صندوق «قولنا» بيوصل لفريق Life Ark مباشرة.\n\n' +
            '— فريق Life Ark\nhttps://lifearkdbt.com'
        };
        try { fetch('https://formsubmit.co/ajax/Life.ark.psych@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) }).catch(function () {}); } catch (_) {}
        if (typeof window.lifeArkToList === 'function') window.lifeArkToList({ name: '-', email: email, welcome: false, source: 'article-mail:' + slug });
        ev('article_mail_submit');
        mf.style.display = 'none'; md.style.display = 'block';
      });
    }

    // ---- 3) «اقرأ أيضًا» — two neighbours, after the write-box (the last thing on the page is a next read)
    var A = {
      'article-mounir-2': ['أنا حتى وأنا بتعرّى بتجمّل', 'Even Stripping Bare, I Pretty Myself Up', 'الفقد ومحبة النفس', 'Loss &amp; Self-Love'],
      'article-mounir': ['هو ده منير اللي بحبّه', 'That\'s the Mounir I Love', 'الفقد ومحبة النفس', 'Loss &amp; Self-Love'],
      'article-self-harm': ['جسدٌ يُكتب عليه ما عجز صاحبه عن قوله', 'A Body Written On With What Its Owner Could Not Say', 'إيذاء الذات', 'Self-Harm'],
      'article-emptiness': ['الفراغ الذي لن يمتلئ', 'The Emptiness That Will Not Be Filled', 'الفراغ والقبول', 'Emptiness &amp; Acceptance'],
      'article-avoid-pain': ['أن تتألم كي لا تتألم', 'To Hurt So As Not to Hurt', 'المعاناة والتجنب', 'Suffering &amp; Avoidance'],
      'article-rescued': ['الذين لم يتعلّموا كيف يُنقَذون', 'Those Who Never Learned How to Be Rescued', 'الاحتياج والرحمة', 'Need &amp; Compassion'],
      'article-hope': ['ومن يعيد إليَّ أنا الأمل؟', 'And Who Will Give Hope Back to Me?', 'العلاج و حدوده', 'Therapy &amp; Its Limits'],
      'article-forgive-all': ['سيغفر الرب للجميع', 'The Lord Will Forgive Everyone', 'الرحمة والرجاء', 'Mercy &amp; Hope'],
      'article-crushed-dreams': ['أحلام مطحونة في علب حلوى على شكل قلب', 'Crushed Dreams in Heart-Shaped Candy Boxes', 'الحب والوحدة', 'Love &amp; Loneliness'],
      'article-self-forgiveness': ['لا طريق إلى السماء دون المرور بالجحيم', 'No Road to Heaven Without Passing Through Hell', 'الذنب ومغفرة النفس', 'Guilt &amp; Self-Forgiveness'],
      'article-grief': ['حين يصبح التعافي خيانة', 'When Recovery Becomes Betrayal', 'الحزن والفقد', 'Grief &amp; Loss'],
      'article-trauma-lens': ['حين تتحوّل الصدمة النفسية إلى تفسير لكل شيء!', 'When Trauma Becomes the Explanation for Everything', 'التشخيص و الصدمات', 'Diagnosis &amp; Trauma'],
      'article-survivor': ['لا تنزع سلاح الناجي', 'Do Not Disarm the Survivor', 'علاج الصدمات', 'Trauma Therapy'],
      'article-utopia': ['محدش طلب منك تكون حكيم المدينة', 'Nobody Asked You to Be the Sage of the City', 'العلاج و حدوده', 'Therapy &amp; Its Limits'],
      'article-amina-trauma': ['دقيقة واحدة و ربع قرن .. أمينة و التروما', 'One Minute and a Quarter Century: Amina and Trauma', 'الصدمات و ذاكرة الجسد', 'Trauma &amp; Body Memory'],
      'article-abandonment': ['وجود مؤذي مقابل غياب مرعب', 'A Harmful Presence Against a Terrifying Absence', 'العلاقات والخوف من التخلي', 'Relationships &amp; Abandonment'],
      'article-healing': ['طب و أنا من غير الحتة دي أبقى مين؟', 'And Who Am I Without This Piece of Me?', 'الحزن والفقد', 'Grief &amp; Loss'],
      'article-dbt': ['إنت كويس زي ما إنت… ولازم تتغيّر', 'You Are Fine As You Are — And You Must Change', 'العلاج الجدلي السلوكي', 'DBT'],
      'article-pain': ['مش كل وجع مرض… ومش كل وجع دلع', 'Not Every Pain Is an Illness… and Not Every Pain Is Weakness', 'الألم والتشخيص', 'Pain &amp; Diagnosis'],
      'article-divorce': ['الجنازات الستّ', 'The Six Funerals', 'الطلاق والفقد', 'Divorce &amp; Loss'],
      'article-covid': ['العالم عاد، ونحن لم نَعُدْ', 'The World Came Back, and We Did Not', 'ما بعد كوفيد', 'After COVID'],
      'article-values': ['ما الذي يستحقّ كلّ هذا الألم؟', 'What Is Worth All This Pain?', 'قيم ومعنى', 'Values &amp; Meaning'],
      'article-supernova': ['سوبر نوفا', 'Supernova', 'مقال ثقافي', 'Cultural Essay'],
      'article-procrustes': ['سرير بروكروستيس', 'The Bed of Procrustes', 'مقال أدبي نفسي', 'Literary Essay'],
      'article-eden': ['خارج البيت الكبير', 'Outside the Great House', 'مقال أدبي نفسي', 'Literary Essay'],
      'article-basira': ['بصيرةٌ بلا فعل', 'Insight Without Action', 'مقال أدبي نفسي', 'Literary Essay'],
      'article-bpd': ['اضطراب الشخصية الحدية: ما وراء الوصمة', 'Borderline Personality Disorder: Beyond the Stigma', 'الشخصية الحدية', 'Borderline Personality'],
      'article-adhd': ['ADHD: ما وراء الصورة الشائعة', 'ADHD: Beyond the Common Picture', 'فرط الحركة وتشتت الانتباه', 'ADHD']
    };
    var R = {
      'article-mounir-2': ['article-mounir', 'article-self-forgiveness'],
      'article-mounir': ['article-mounir-2', 'article-self-forgiveness'],
      'article-self-harm': ['article-emptiness', 'article-bpd'],
      'article-emptiness': ['article-self-harm', 'article-avoid-pain'],
      'article-avoid-pain': ['article-emptiness', 'article-rescued'],
      'article-rescued': ['article-avoid-pain', 'article-survivor'],
      'article-hope': ['article-utopia', 'article-pain'],
      'article-forgive-all': ['article-self-forgiveness', 'article-eden'],
      'article-crushed-dreams': ['article-abandonment', 'article-self-forgiveness'],
      'article-self-forgiveness': ['article-mounir', 'article-forgive-all'],
      'article-grief': ['article-self-forgiveness', 'article-healing'],
      'article-trauma-lens': ['article-survivor', 'article-amina-trauma'],
      'article-survivor': ['article-rescued', 'article-trauma-lens'],
      'article-utopia': ['article-hope', 'article-dbt'],
      'article-amina-trauma': ['article-survivor', 'article-trauma-lens'],
      'article-abandonment': ['article-crushed-dreams', 'article-healing'],
      'article-healing': ['article-grief', 'article-abandonment'],
      'article-dbt': ['article-utopia', 'article-pain'],
      'article-pain': ['article-dbt', 'article-utopia'],
      'article-divorce': ['article-grief', 'article-healing'],
      'article-covid': ['article-values', 'article-eden'],
      'article-values': ['article-covid', 'article-divorce'],
      'article-supernova': ['article-procrustes', 'article-eden'],
      'article-procrustes': ['article-utopia', 'article-basira'],
      'article-eden': ['article-basira', 'article-covid'],
      'article-basira': ['article-eden', 'article-procrustes'],
      'article-bpd': ['article-abandonment', 'article-dbt'],
      'article-adhd': ['article-bpd', 'article-pain']
    };
    var art = document.querySelector('main article') || document.querySelector('article');
    var rel = R[slug];
    if (art && rel && !document.getElementById('artRelated')) {
      var card = function (s) {
        var a = A[s]; if (!a) return '';
        return '<a href="' + s + '.html" class="art-card art-link"><div class="art-cap"><svg viewBox="0 0 24 24"><path d="M4 19V5a1 1 0 011-1h5a2 2 0 012 2v13M20 19V5a1 1 0 00-1-1h-5a2 2 0 00-2 2v13M4 19h16"/></svg><span class="tag">' + ar(a[2], a[3]) + '</span></div>' +
          '<div class="art-body"><h3>' + ar(a[0], a[1]) + '</h3><div class="art-foot"><span class="art-status">' + ar('اقرأ المقال ←', 'Read →') + '</span></div></div></a>';
      };
      art.insertAdjacentHTML('beforeend',
        '<section class="art-related" id="artRelated"><div class="ar-head">' + ar('اقرأ أيضًا', 'Read also') + '</div><div class="ar-grid">' + card(rel[0]) + card(rel[1]) + '</div></section>');
      Array.prototype.forEach.call(document.querySelectorAll('#artRelated a'), function (a) { a.addEventListener('click', function () { ev('article_related_click', { to: a.getAttribute('href') }); }); });
    }
  })();
