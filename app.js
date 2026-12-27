(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const getPref = () => { try { return localStorage.getItem('skd-theme'); } catch { return null; } };
  function applyTheme(mode) {
    root.dataset.theme = mode;
    themeBtn.setAttribute('aria-label', 'Switch to ' + (mode === 'dark' ? 'light' : 'dark') + ' mode');
    themeColor.setAttribute('content', mode === 'dark' ? '#081720' : '#F4F8FB');
  }
  applyTheme(getPref() === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', () => {
    const mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(mode);
    try { localStorage.setItem('skd-theme', mode); } catch {}
  });
  const menu = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Open navigation'); }
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  // Reusable document preview. Plain links still lead to the PDFs without JS.
  const viewer = document.getElementById('viewer');
  const paper=viewer.querySelector('.paper'), page=paper.querySelector('img');
  let zoom=1;
  function rescale(step){
    zoom=step ? Math.max(1,Math.min(4,zoom+step*.5)) : 1;
    page.style.width=(zoom*100)+'%';
    viewer.querySelector('[data-zoom="0"]').textContent=(zoom*100)+'%';
    viewer.querySelector('[data-zoom="-1"]').disabled=zoom===1;
    viewer.querySelector('[data-zoom="1"]').disabled=zoom===4;
  }
  document.querySelectorAll('[data-doc]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!viewer.showModal)return;
    e.preventDefault();
    const cv=a.dataset.doc==='cv';
    page.alt=cv?'Sujoy Kumar Das — Academic CV':'HG-Omics — Introduction to Bioinformatics certificate';
    page.src=cv?'assets/cv-preview.jpg':'assets/credentials/hg-omics-certificate.webp';
    document.getElementById('viewer-title').textContent=cv?'Academic CV':'HG-Omics certificate';
    viewer.querySelectorAll('a').forEach(link=>link.href=a.href);
    rescale(0);
    viewer.showModal();
    paper.scrollTo(0,0);
    viewer.querySelector('[data-close]').focus();
  }));
  viewer.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>rescale(Number(b.dataset.zoom)));
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  document.querySelector('[data-share]').onclick=()=>document.getElementById('share').showModal();
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  }));
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=async()=>{
    const feedback=btn.parentElement.nextElementSibling;
    try{await navigator.clipboard.writeText(btn.dataset.copy);feedback.textContent='Copied.'}
    catch{feedback.textContent=btn.dataset.copy;const range=document.createRange();range.selectNodeContents(feedback);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);}
    clearTimeout(btn.timer);
    if(feedback.textContent==='Copied.')btn.timer=setTimeout(()=>feedback.textContent='',5000);
  });
  // A sticky header remains visible while scrolling, so scroll directly to the document origin.
  document.querySelectorAll('a[href="#top"]').forEach(link=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();
    closeMenu();
    if(location.hash && location.hash!=='#top'){
      try{history.replaceState(null,'',location.pathname+location.search+'#top')}catch{}
    }
    window.scrollTo({top:0,left:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
  const art=document.querySelector('.hero-visual');
  if(art){
    const motion=matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
    art.addEventListener('pointermove',e=>{
      if(!motion.matches)return;
      const r=art.getBoundingClientRect();
      art.style.setProperty('--px', ((e.clientX-r.x)/r.width-.5)*12+'px');
      art.style.setProperty('--py', ((e.clientY-r.y)/r.height-.5)*8+'px');
    });
    art.addEventListener('pointerleave',()=>{art.style.removeProperty('--px');art.style.removeProperty('--py')});
  }
  // Interest data is loaded before interaction.
  const nodes = [...document.querySelectorAll('[data-interest]')];
  function choose(node) {
    const f = window.PORTFOLIO_INTERESTS[node.dataset.interest];
    nodes.forEach(n => { const on = n === node; n.classList.toggle('active',on); n.setAttribute('aria-pressed',String(on)); });

    document.getElementById('interest-title').textContent = f.title;
    document.getElementById('interest-desc').textContent = f.desc;
    const tags = document.getElementById('interest-tags'); tags.replaceChildren(...f.tags.map(t=>{const s=document.createElement('span');s.textContent=t;return s;}));
  }
  nodes.forEach(n => n.addEventListener('click', () => choose(n)));
  document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
    const target=btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b=>{const on=b===btn;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
    document.querySelectorAll('.role-card').forEach(card=>{card.hidden=target!=='all'&&card.dataset.status!==target;});
    document.querySelectorAll('.role-group').forEach(g=>g.hidden=!g.querySelector('.role-card:not([hidden])'));
  }));
  document.addEventListener('pointerdown', e => { if(!e.target.closest('.nav-wrap')) closeMenu(); });
  document.addEventListener('focusin',e=>{if(!e.target.closest('.nav-wrap'))closeMenu()});
  menu.addEventListener('click',()=>{if(nav.classList.contains('open'))nav.querySelector('a').focus()});
  window.addEventListener('pageshow', () => {closeMenu();applyTheme(getPref()==='light'?'light':'dark')});
  const meter=document.querySelector('.scroll-meter');
  const home=!!document.querySelector('#hero-title');
  const links=[...nav.querySelectorAll('a[href^="#"]')];
  const sections=links.map(a=>document.querySelector(a.hash));
  let pending=false;
  const update=()=>{
    pending=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    meter.style.transform='scaleX('+Math.min(1,Math.max(0,max>0?scrollY/max:0))+')';
    if(!home)return;
    let current=-1;
    sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=Math.max(120,innerHeight*.28))current=i;});
    if(scrollY>=max-2)current=sections.length-1;
    links.forEach((a,i)=>{a.classList.toggle('active',current===i);if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  };
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',update);update();
  if(home){
    const aliases={journey:'experience.html#journey',leadership:'experience.html#leadership',tools:'credentials.html#tools',training:'credentials.html#training',skills:'credentials.html#skills',advisors:'#about','hg-omics-intro':'credentials.html#hg-omics-intro','biopc-internship':'credentials.html#biopc-internship'};
    const redirect=()=>{const id=location.hash.slice(1);if(Object.hasOwn(aliases,id))location.replace(aliases[id]);};
    redirect(); addEventListener('hashchange',redirect);
  }
})();
