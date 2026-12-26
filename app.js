(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const getPref = () => { try { return localStorage.getItem('skd-theme'); } catch { return null; } };
  function applyTheme(mode) {
    root.dataset.theme = mode;
    themeBtn.setAttribute('aria-label', 'Switch to ' + (mode === 'dark' ? 'light' : 'dark') + ' mode');
    themeColor.setAttribute('content', mode === 'dark' ? '#091822' : '#F4F8FB');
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
  }));
  document.getElementById('copy-email')?.addEventListener('click',async()=>{
    const email='sujoykumar226@gmail.com', feedback=document.getElementById('copy-feedback');
    try { await navigator.clipboard.writeText(email); feedback.textContent='Email address copied.'; }
    catch { const ta=document.createElement('textarea');ta.value=email;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();feedback.textContent=ok?'Email address copied.':email; }
  });
  const rungs=document.getElementById('rungs');
  if(rungs)for(let i=0;i<21;i++){const y=22+i*25.4;const x=76*Math.sin(y/254*Math.PI);const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',125-x);line.setAttribute('x2',125+x);line.setAttribute('y1',y);line.setAttribute('y2',y);rungs.append(line);}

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
    const aliases={journey:'experience.html#journey',leadership:'experience.html#leadership',tools:'credentials.html#tools',training:'credentials.html#training',skills:'credentials.html#skills',publications:'#research',advisors:'#about',gallery:'#about','hg-omics-intro':'credentials.html#hg-omics-intro','biopc-internship':'credentials.html#biopc-internship'};
    const redirect=()=>{const id=location.hash.slice(1);if(Object.hasOwn(aliases,id))location.replace(aliases[id]);};
    redirect(); addEventListener('hashchange',redirect);
  }
})();
