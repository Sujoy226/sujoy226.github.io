/* Procedural DNA and pore schematics, plus chain-A alpha-carbon traces from public PDB structures. */
(() => {
'use strict';
const TAU=2*Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const themes=()=>document.documentElement.dataset.theme==='light';
const palette=()=>themes()?{cyan:'#0f8d92',blue:'#4376c7',white:'#e8ffff',line:'#4c8998'}:{cyan:'#86f3de',blue:'#76aaff',white:'#d8ffff',line:'#8fe7e3'};
const vec=(x,y,z)=>({x,y,z});
function rot(v,yaw,pitch=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),q=Math.cos(pitch),p=Math.sin(pitch);
  const x=v.x*c+v.z*s,z=-v.x*s+v.z*c;
  return vec(x,v.y*q-z*p,v.y*p+z*q);
}
function camera(w,h,yaw,pitch,scale,cx=w/2,cy=h/2,distance=15){
  return v=>{const a=rot(v,yaw,pitch),f=distance/(distance-a.z);return {x:cx+a.x*scale*f,y:cy-a.y*scale*f,z:a.z,f};};
}
function shade(ctx,x,y,r,color,highlight,shadow,alpha=1){
  if(r<=0)return;
  ctx.save();ctx.globalAlpha=alpha;
  const g=ctx.createRadialGradient(x-r*.35,y-r*.38,r*.02,x,y,r);
  g.addColorStop(0,highlight);g.addColorStop(.3,color);g.addColorStop(1,shadow);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore();
}
function segment(ctx,a,b,color,width,alpha=1,glow=0){
  ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';if(glow){ctx.shadowBlur=glow;ctx.shadowColor=color;}
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();
}
function ellipse(ctx,x,y,rx,ry,angle,fill,stroke,alpha=1,width=1){
  ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}ctx.restore();
}
function seed(i){return ((Math.sin(i*117.37+9.71)*43758.5453)%1+1)%1;}
const scenes={};
class Scene{
  constructor(id,render,options={}){
    this.id=id;this.zoom=1;this.canvas=document.getElementById(id+'-canvas');if(!this.canvas)return;
    this.ctx=this.canvas.getContext('2d');if(!this.ctx)return;
    this.render=render;this.angle=options.angle??.52;this.initialAngle=this.angle;this.speed=options.speed??.18;this.auto=options.auto??true;this.paused=reduced.matches||!this.auto;this.width=0;this.height=0;this.visible=true;this.dragging=false;this.raf=0;this.last=0;this.time=0;this.selected=options.selected??null;this.beads=true;this.options=options;
    this.rotateButton=document.querySelector('[data-scene-rotate="'+id+'"]')||(id==='dna'?document.getElementById('rotate-dna'):null);
    this.pauseButton=document.querySelector('[data-scene-pause="'+id+'"]')||(id==='dna'?document.getElementById('pause-dna'):null);
    this.resize=()=>{const r=this.canvas.getBoundingClientRect();this.width=r.width;this.height=r.height;const d=Math.min(devicePixelRatio||1,1.75);this.canvas.width=Math.max(1,Math.round(r.width*d));this.canvas.height=Math.max(1,Math.round(r.height*d));this.ctx.setTransform(d,0,0,d,0,0);this.draw();};
    if(this.pauseButton)this.pauseButton.addEventListener('click',()=>{this.paused=!this.paused;this.syncPause();if(this.paused)this.stop();else this.run();});
    if(this.rotateButton)this.rotateButton.addEventListener('click',()=>{this.angle+=options.rotateStep??Math.PI/5;this.draw();});
    this.canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch' && id==='constellation')return;this.dragging=true;this.startX=e.clientX;this.startAngle=this.angle;this.stop();this.canvas.setPointerCapture(e.pointerId);});
    this.canvas.addEventListener('pointermove',e=>{if(this.dragging){this.angle=this.startAngle+(e.clientX-this.startX)*.013;this.draw();}});
    const end=()=>{if(this.dragging){this.dragging=false;this.run();}};
    this.canvas.addEventListener('pointerup',end);this.canvas.addEventListener('pointercancel',end);
    if('ResizeObserver' in window)new ResizeObserver(this.resize).observe(this.canvas);else addEventListener('resize',this.resize);
    if('IntersectionObserver' in window)new IntersectionObserver(e=>{this.visible=e[0].isIntersecting;if(this.visible)this.run();else this.stop();},{threshold:.01}).observe(this.canvas);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stop();else this.run();});window.addEventListener('focus',()=>this.run());
    new MutationObserver(()=>this.draw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    if(reduced.addEventListener)reduced.addEventListener('change',e=>{if(e.matches){this.paused=true;this.syncPause();this.stop();}});
    this.canvas.closest('.hero-visual,.science-figure,.constellation-scene')?.classList.add('has-3d');
    this.syncPause();this.resize();this.run();scenes[id]=this;
  }
  syncPause(){if(!this.pauseButton)return;this.canvas.dataset.playback=this.paused?'paused':'playing';this.pauseButton.removeAttribute('aria-pressed');this.pauseButton.setAttribute('aria-label',(this.paused?'Play ':'Pause ')+(this.id==='dna'?'DNA':this.id)+' animation');const span=this.pauseButton.querySelector('span');if(span)span.textContent=this.paused?'Play':'Pause';else if(this.id!=='dna')this.pauseButton.textContent=this.paused?'Play':'Pause';if(this.id==='dna'){const svg=this.pauseButton.querySelector('svg');if(svg)svg.innerHTML=this.paused?'<path d="M8 5l12 7-12 7Z"/>':'<path d="M9 4v16M15 4v16"/>';}}
  draw(){if(!this.width||!this.height)return;this.ctx.clearRect(0,0,this.width,this.height);this.ctx.save();
    this.ctx.translate(this.width/2,this.height/2);
    this.ctx.scale(this.zoom,this.zoom);
    if(this.id==='dna')this.ctx.rotate(.15);
    this.ctx.translate(-this.width/2,-this.height/2);
    this.render(this);this.ctx.restore();this.canvas.dataset.rotation=(this.angle%TAU).toFixed(3);}
  run(){if(this.raf||!this.visible||this.paused||document.hidden||this.dragging)return;this.last=0;const tick=(t)=>{this.raf=0;if(!this.visible||this.paused||document.hidden||this.dragging)return;const dt=this.last?Math.max(0,Math.min((t-this.last)/1000,.25)):0;this.last=t;this.time+=dt;this.angle+=dt*this.speed;if(!this.options.frameInterval||!this.lastDraw||t-this.lastDraw>=this.options.frameInterval){this.lastDraw=t;this.draw();}this.raf=requestAnimationFrame(tick);};this.raf=requestAnimationFrame(tick);}
  stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;}
  select(v){this.selected=v;this.draw();}
}
function dna(scene){
  const {ctx,width:w,height:h,angle,time}=scene,light=themes(),pal=palette();
  const n=28,rise=.34,diameter=2.0,total=(n-1)*rise,scale=h*.82/total;
  const project=camera(w,h,angle,.19,scale,w*.50,h*.5,14);
  const sequence='ATGCGTACGATCTGGCATCGATGACTGA';
  const complement={A:'T',T:'A',G:'C',C:'G'};
  const bases={A:light?'#a58127':'#eccf7e',T:light?'#b16881':'#f0a3b4',G:light?'#415fa8':'#8fb8ff',C:light?'#258a80':'#72e2c9'};
  // a sparse, slow-moving atmospheric layer
  for(let i=0;i<13;i++){
    const x=w*(.035+.43*seed(i+1)) + Math.sin(time*.14+i)*4;
    const y=h*(.06+.87*seed(i+31)) + Math.cos(time*.17+i)*4;
    const r=.65+seed(i+51)*1.2;
    shade(ctx,x,y,r,pal.cyan,pal.white,pal.blue,light?.26:.36);
  }
  const p=[[],[]],shapes=[];
  for(let i=0;i<n;i++){
    const y=(i-(n-1)/2)*rise; const t=i*TAU/10.5; // right-handed about +y; approximate B-DNA pitch
    for(let s=0;s<2;s++){
      const a=t+s*2.56; // unequal groove angles are intentional, approximate
      const a0=vec(diameter*.5*Math.cos(a),y,-diameter*.5*Math.sin(a));
      const q=project(a0);p[s].push({v:a0,q});
      shapes.push({z:q.z,kind:'bead',q,s});
      if(i>0){const prv=p[s][i-1].q;shapes.push({z:(prv.z+q.z)/2,kind:'backbone',a:prv,b:q,s});}
    }
    const a=p[0][i].v,b=p[1][i].v;
    const interp=f=>project(vec(a.x+(b.x-a.x)*f,y,a.z+(b.z-a.z)*f));
    const base=sequence[i%sequence.length],mate=complement[base];const dim=scene.pair&&!scene.pair.includes(base);
    const p1=interp(.12),p2=interp(.44),p3=interp(.56),p4=interp(.88);
    shapes.push({z:(p1.z+p2.z)/2,kind:'base',a:p1,b:p2,color:dim?pal.line+"33":bases[base]});
    shapes.push({z:(p3.z+p4.z)/2,kind:'base',a:p3,b:p4,color:dim?pal.line+"33":bases[mate]});
    shapes.push({z:(p2.z+p3.z)/2,kind:'hydrogen',a:p2,b:p3,count:base==='A'||base==='T'?2:3});
    shapes.push({z:(p[0][i].q.z+p1.z)/2,kind:'base',a:p[0][i].q,b:p1,color:pal.cyan});
    shapes.push({z:(p[1][i].q.z+p4.z)/2,kind:'base',a:p4,b:p[1][i].q,color:pal.blue});
  }
  shapes.sort((a,b)=>a.z-b.z);
  for(const s of shapes){
    const color=s.s===0?pal.cyan:pal.blue;
    if(s.kind==='bead'){
      const r=clamp(scale*.096*s.q.f,2.6,5.6);
      ctx.save();ctx.shadowBlur=light?2:8;ctx.shadowColor=color;
      shade(ctx,s.q.x,s.q.y,r,color,pal.white,light?'#285468':'#1e5368',clamp(.78+s.q.z*.1,.55,1));ctx.restore();
    }else if(s.kind==='backbone'){
      segment(ctx,s.a,s.b,color,clamp(scale*.08,1.7,4)*(s.a.f+s.b.f)/2,.86,light?0:7);
      segment(ctx,s.a,s.b,pal.white,Math.max(.65,scale*.025),.42);
    }else if(s.kind==='base'){
      segment(ctx,s.a,s.b,s.color,clamp(scale*.06,1.65,3.1)*s.a.f,.86,light?0:3);
    }else{
      const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,len=Math.hypot(dx,dy)||1;const nx=-dy/len,ny=dx/len;
      for(let i=0;i<s.count;i++){const off=(i-(s.count-1)/2)*1.25;segment(ctx,{x:s.a.x+nx*off,y:s.a.y+ny*off},{x:s.b.x+nx*off,y:s.b.y+ny*off},pal.white,.6,.52);}
    }
  }
  ctx.save();ctx.strokeStyle=light?'#0b78892a':'#92f0e836';ctx.setLineDash([2,5]);ctx.beginPath();ctx.ellipse(w*.5,h*.965,w*.22,h*.025,0,0,TAU);ctx.stroke();ctx.restore();
}
const channelInfo={
 sodium:['Naᵥ1.4 · Sodium channel','SCN4A encodes the principal skeletal-muscle voltage-gated sodium channel. The four homologous domains surround a central pore.'],
 calcium:['Caᵥ1.1 · Calcium channel','CACNA1S encodes the pore-forming α1S subunit of the skeletal-muscle L-type voltage-gated calcium channel. Four homologous domains form its pore and voltage-sensing architecture.']
};
function experimentalChannel(scene,data){
  const {ctx,width:w,height:h,angle}=scene,light=themes(),pal=palette();
  const S=Math.min(w,h)*(scene.id==="featured"?.199:.18),P=camera(w,h,angle,.13,S,w/2,h*.52,12);
  const points=data.coords.map(a=>({p:P(vec(a[0],a[1],a[2])),helix:a[3],join:a[4]}));
  const seg=[];
  for(let i=1;i<points.length;i++)if(points[i].join)seg.push({a:points[i-1].p,b:points[i].p,helix:points[i].helix,z:(points[i-1].p.z+points[i].p.z)/2});
  seg.sort((a,b)=>a.z-b.z);
  const helixColors=light?['#067d85','#3e5c9c','#1e7991','#6c61a4']:['#89e7da','#76a9eb','#6ec5d9','#c2aff0'];
  ctx.save();
  // faint orientation rings, not a fabricated membrane placement
  const ring=Math.min(w,h)*.38;
  ctx.setLineDash([2,6]);ellipse(ctx,w/2,h*.52,ring,ring*.90,-.16,null,pal.line,.23,1);ctx.setLineDash([]);
  for(const l of seg){
    const depth=clamp((l.z+2.5)/5,.0,1),color=l.helix?helixColors[l.helix%4]:(light?'#8295aa':'#5d809e');
    const width=(l.helix?3.2:1.35)*(l.a.f+l.b.f)/2;
    segment(ctx,l.a,l.b,light?'#263d4e':'#102a3c',width+1.15,.6);
    segment(ctx,l.a,l.b,color,width,.51+depth*.42);
    if(l.helix&&depth>.53)segment(ctx,l.a,l.b,light?'#e9ffff':'#d7fff3',width*.28,.30+depth*.22);
  }
  ctx.restore();
}
function channel(scene){
  const {ctx,width:w,height:h,angle,time}=scene,light=themes(),pal=palette(),sel=scene.selected??'sodium';
  if(scene.view!=='concept'&&window.CHANNEL_STRUCTURES?.[sel]){experimentalChannel(scene,window.CHANNEL_STRUCTURES[sel]);return;}
  const scale=Math.min(w/5.4,h/4.5),project=camera(w,h,angle,.47,scale,w*.5,h*.51,12),shapes=[];
  const addball=(v,r,color,shadow,alpha=1)=>{const p=project(v);shapes.push({p,z:p.z,type:'ball',r:r*scale*p.f,color,shadow,alpha});};
  const addline=(v1,v2,color,width,alpha=1)=>{const a=project(v1),b=project(v2);shapes.push({a,b,z:(a.z+b.z)/2,type:'line',color,width:width*scale*(a.f+b.f)/2,alpha});};
  // A simplified phospholipid bilayer: hydrophilic heads and two hydrophobic tails.
  for(let x=-2.00;x<=2.02;x+=.40)for(let z=-1.55;z<=1.56;z+=.42){
    if(Math.hypot(x,z)<1.20)continue;
    for(let y of [-.52,.52]){
      const sign=Math.sign(y);addball(vec(x,y,z),.095,light?'#68aeb8':'#70c9d2','#1b5060',.79);
      addline(vec(x-.035,y,z),vec(x-.065,y-sign*.41,z-.06),light?'#46838c':'#629aaa',.022,.52);
      addline(vec(x+.035,y,z),vec(x+.065,y-sign*.41,z+.07),light?'#46838c':'#629aaa',.022,.52);
    }
  }
  // Four homologous domains of a generic voltage-gated cation channel.
  const colors=light?['#338888','#4766a7','#3f8fa6','#7362a2']:['#7de1cd','#719eef','#6bc8e5','#b5a5f2'];
  for(let d=0;d<4;d++){
    const t=d*Math.PI/2+Math.PI/4;
    // Six schematic transmembrane helices in each homologous domain.
    for(let hix=0;hix<6;hix++){
      const row=hix<4?0:1, k=hix<4?hix:hix-4;
      const r=row===0?1.03:.57, theta=t+(row===0?(k-1.5)*.22:(k-.5)*.26);
      const x=Math.cos(theta)*r,z=Math.sin(theta)*r;
      const y0=-.88+(hix%2)*.06,y1=.88-(hix%2)*.06;
      addline(vec(x,y0,z),vec(x,y1,z),colors[d],.19,.91);
      for(let k2=0;k2<6;k2++)addball(vec(x,y0+(y1-y0)*k2/5,z),.093,colors[d],light?'#294b68':'#23486a',.92);
    }
  }
  // Moving ions illustrate a generic open pore only, not channel kinetics or a disease simulation.
  const ionColor=sel==='sodium'?(light?'#bf7830':'#ffd18a'):(light?'#8060ad':'#c7a4ff');
  for(let i=0;i<4;i++){const y=1.45-((time*.44+i*.76)%2.9);addball(vec(0,y,0),sel==='sodium'?.09:.11,ionColor,'#503c64',.98);}
  shapes.sort((a,b)=>a.z-b.z);
  for(const it of shapes){if(it.type==='line'){segment(ctx,it.a,it.b,it.color,it.width,it.alpha,0);}else{shade(ctx,it.p.x,it.p.y,it.r,it.color,pal.white,it.shadow,it.alpha);}}
  const center=project(vec(0,1.28,0));
  const endpoint={x:w*.76,y:h*.24};
  segment(ctx,center,endpoint,pal.cyan,1.2);
  ctx.fillStyle=light?'#194468':'#d6faf4';ctx.font='bold 13px Inter, sans-serif';
  ctx.fillText(sel==='sodium'?'Na⁺':'Ca²⁺',endpoint.x+3,endpoint.y);

}
function constellation(scene){
  const {ctx,width:w,height:h,angle}=scene,pal=palette(),light=themes(),nodes=[...document.querySelectorAll('.constellation-scene [data-interest]')];
  const cx=w/2,cy=h/2,rX=w*.31,rY=h*.39,theta=angle;
  // A shallow orbital cage: labels stay in six distinct sectors and move only on deliberate rotate/drag.
  const points=nodes.map((n,i)=>{const a=Math.PI/2-i*TAU/nodes.length;const depth=Math.sin(a+theta)*.16;const x=cx+rX*Math.cos(a)*(1+depth*.28)+Math.cos(theta)*depth*w*.06;const y=cy-rY*Math.sin(a)*(1+depth*.14);return {x:clamp(x,n.offsetWidth/2+5,w-n.offsetWidth/2-5),y:clamp(y,n.offsetHeight/2+5,h-n.offsetHeight/2-5),z:depth,n};});
  const sphere=Math.min(w,h)*.17;
  for(let k=0;k<3;k++){
    const tilt=theta*.75+k*Math.PI/3,rg=ctx.createLinearGradient(cx-sphere,cy-sphere,cx+sphere,cy+sphere);
    rg.addColorStop(0,light?'#19747c55':'#87e7cf7c');rg.addColorStop(.6,light?'#799bbc35':'#76b4e65a');rg.addColorStop(1,light?'#487baf55':'#55c5d256');
    ellipse(ctx,cx,cy,sphere*1.12,sphere*.39,tilt,null,rg,.8,1.1);
  }
  for(const p of points.sort((a,b)=>a.z-b.z)){
    const selected=p.n.classList.contains('active');segment(ctx,{x:cx,y:cy},p,selected?pal.cyan:pal.line,selected?1.5:.9,selected?.76:.28,selected&&!light?7:0);
    p.n.style.left=p.x+'px';p.n.style.top=p.y+'px';
  }
  ellipse(ctx,cx,cy,sphere*1.45,sphere*1.45,0,null,pal.line,.16,1);
  for(let k=0;k<6;k++){const t=k*TAU/6+theta;shade(ctx,cx+sphere*Math.cos(t),cy+sphere*.45*Math.sin(t),2.5,pal.cyan,pal.white,pal.blue,.67);}
}
if(window.CHANNEL_STRUCTURES?.sodium)new Scene('featured',scene=>experimentalChannel(scene,window.CHANNEL_STRUCTURES.sodium),{angle:1.2,auto:false});
new Scene('dna',dna,{angle:.6,speed:.44,frameInterval:42,rotateStep:Math.PI/4});
new Scene('channel',channel,{angle:.62,speed:.28,selected:'sodium',frameInterval:50});
new Scene('constellation',constellation,{angle:.2,auto:false,rotateStep:Math.PI/4});
document.querySelectorAll('[data-channel]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.channel;const text=channelInfo[key];document.querySelectorAll('[data-channel]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});document.getElementById('channel-title').textContent=text[0];const info=document.getElementById('channel-info');
const [gene,...rest]=text[1].split(' '),name=document.createElement('i');name.textContent=gene;info.replaceChildren(name,' '+rest.join(' '));scenes.channel?.select(key);updateStructureNote(key);}));
function updateStructureNote(key){
 const d=window.CHANNEL_STRUCTURES?.[key],note=document.getElementById('channel-structure-note');if(!d||!note)return;
 const mode=scenes.channel?.view||'structure';
 note.hidden=mode==='concept';
 document.querySelector('.schematic-key').hidden=mode!=='concept';
 document.getElementById('structure-pdb').textContent='PDB '+d.id+' · '+d.resolution;
 document.getElementById('structure-species').textContent=d.species+' · chain A · Cα trace';
 document.getElementById('structure-source').setAttribute('href',d.source);
 document.getElementById('channel-mode-label').textContent=mode==='concept'?'GENERIC FOUR-DOMAIN α-SUBUNIT':'EXPERIMENTAL STRUCTURE · Cα TRACE';
}
document.querySelectorAll('[data-channel-view]').forEach(b=>b.addEventListener('click',()=>{if(!scenes.channel)return;scenes.channel.view=b.dataset.channelView;document.querySelectorAll('[data-channel-view]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});scenes.channel.draw();updateStructureNote(scenes.channel.selected||'sodium');}));
updateStructureNote('sodium');
document.querySelectorAll('[data-interest]').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(()=>scenes.constellation?.draw())));
document.getElementById('constellation-reset')?.addEventListener('click',()=>{if(scenes.constellation){scenes.constellation.angle=scenes.constellation.initialAngle;scenes.constellation.draw();}});

document.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>{
 const scene=scenes[b.dataset.scale];if(!scene)return;
 const max=scene.id==='dna'?1.6:2.4;
 scene.zoom=clamp(scene.zoom+Number(b.dataset.step),.7,max);
 scene.draw();
 document.querySelectorAll('[data-scale="'+scene.id+'"]').forEach(x=>x.disabled=Number(x.dataset.step)>0?scene.zoom>=max-.001:scene.zoom<=.701);
});
document.querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>{
 const scene=scenes.dna;if(!scene)return;
 scene.pair=scene.pair===b.dataset.pair?null:b.dataset.pair;
 document.querySelectorAll('[data-pair]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.pair===scene.pair)));
 document.getElementById('pair-status').textContent=scene.pair?(scene.pair==='AT'?'Adenine + thymine':'Guanine + cytosine')+' · '+(scene.pair==='AT'?'2':'3')+' hydrogen bonds':'';
 scene.draw();
});
const model=document.getElementById('structure');
if(model){
 const modal=document.getElementById('expanded'),parent=model.parentNode,expand=document.getElementById('expand-channel');
 document.getElementById('reset-channel').onclick=()=>{
   const s=scenes.channel;if(!s)return;
   s.zoom=1;s.angle=s.initialAngle;s.time=0;s.draw();
   model.querySelectorAll('[data-scale]').forEach(x=>x.disabled=false);
 };
 expand.onclick=()=>{
   if(modal.open){modal.close();return}
   parent.style.minHeight=model.offsetHeight+'px';
   modal.append(model);expand.textContent='Exit full screen';modal.showModal();expand.focus();scenes.channel?.resize();
 };
 modal.addEventListener('close',()=>{
   parent.append(model);parent.style.minHeight='';expand.textContent='Full screen';expand.focus({preventScroll:true});scenes.channel?.resize();
 });
}
})();
