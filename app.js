(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const getPref = () => { try { return localStorage.getItem('skd-theme'); } catch { return null; } };
  function applyTheme(mode) {
    root.dataset.theme = mode;
    themeBtn.setAttribute('aria-label', 'Switch to ' + (mode === 'dark' ? 'light' : 'dark') + ' mode');
    themeColor.setAttribute('content', mode === 'dark' ? '#091720' : '#f8fbfb');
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
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  const fields = window.PORTFOLIO_INTERESTS;
  const nodes = [...document.querySelectorAll('[data-interest]')];
  function choose(node) {
    const f = fields[node.dataset.interest];
    nodes.forEach(n => { const on = n === node; n.classList.toggle('active',on); n.setAttribute('aria-pressed',String(on)); });
    document.querySelector('.map-detail .eyebrow').textContent = 'FIELD ' + f.n + ' / DEVELOPING INTEREST';
    document.getElementById('interest-title').textContent = f.title;
    document.getElementById('interest-desc').textContent = f.desc;
    const tags = document.getElementById('interest-tags'); tags.replaceChildren(...f.tags.map(t=>{const s=document.createElement('span');s.textContent=t;return s;}));
  }
  nodes.forEach(n => n.addEventListener('click', () => choose(n)));
  document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
    const target=btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b=>{const on=b===btn;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
    document.querySelectorAll('.role-card').forEach(card=>{card.hidden=target!=='all'&&card.dataset.status!==target;});
  }));
  document.getElementById('copy-email').addEventListener('click',async()=>{
    const email='sujoykumar226@gmail.com', feedback=document.getElementById('copy-feedback');
    try { await navigator.clipboard.writeText(email); feedback.textContent='Email address copied.'; }
    catch { const ta=document.createElement('textarea');ta.value=email;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();feedback.textContent=ok?'Email address copied.':email; }
  });
  const rungs=document.getElementById('rungs');
  for(let i=0;i<21;i++){const y=22+i*25.4;const x=76*Math.sin(y/254*Math.PI);const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',125-x);line.setAttribute('x2',125+x);line.setAttribute('y1',y);line.setAttribute('y2',y);rungs.append(line);}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    if (!reduced) {
      const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}}),{threshold:.09});
      document.querySelectorAll('.section-heading,.timeline-item,.research-card,.training-card,.skills-grid article').forEach(el=>{if(el.getBoundingClientRect().top>window.innerHeight){el.classList.add('reveal-ready');obs.observe(el);}});
    }
    const links=[...nav.querySelectorAll('a')];
    const active=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){links.forEach(a=>{const on=a.hash==='#'+e.target.id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}});},{rootMargin:'-25% 0px -55% 0px'});
    ['about','tools','research','publications','journey','leadership','training','skills','advisors','gallery','contact'].forEach(id=>active.observe(document.getElementById(id)));
  }
  const meter=document.querySelector('.scroll-meter');
  const scroll=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;meter.style.transform='scaleX('+Math.min(1,Math.max(0,max>0?window.scrollY/max:0))+')';};
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);scroll();
})();
