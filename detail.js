(() => {
  const root=document.documentElement, button=document.getElementById('theme-toggle'), menu=document.getElementById('menu-toggle'), nav=document.getElementById('main-nav');
  const meta=document.querySelector('meta[name=theme-color]');
  function setMode(mode){root.dataset.theme=mode;button.setAttribute('aria-label','Switch to '+(mode==='dark'?'light':'dark')+' mode');meta.content=mode==='dark'?'#07141d':'#f7fbfc';}
  let saved='dark';try{saved=localStorage.getItem('skd-theme')||'dark';}catch{}setMode(saved==='light'?'light':'dark');
  button.addEventListener('click',()=>{const mode=root.dataset.theme==='dark'?'light':'dark';setMode(mode);try{localStorage.setItem('skd-theme',mode);}catch{}});
  const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');};
  menu.addEventListener('click',()=>{const on=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'Close navigation':'Open navigation');});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  const meter=document.querySelector('.scroll-meter');const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;meter.style.transform='scaleX('+Math.min(1,Math.max(0,max?scrollY/max:0))+')';};
  window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
})();
