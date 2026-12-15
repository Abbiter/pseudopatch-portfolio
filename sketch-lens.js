(() => {
 if (!window.Path2D || !window.DOMPoint || !window.matchMedia) return;
 const hero = document.getElementById('home');
 const svg = document.querySelector('.reference-art');
 const mask = document.getElementById('lens-aperture');
 const overlay = document.getElementById('lens-overlay');
 const desktop = matchMedia('(min-width:951px) and (hover:hover) and (pointer:fine)');
 const reduce = matchMedia('(prefers-reduced-motion:reduce)');
 const shape = new Path2D('M535 711 L697 705V517L749 519L861 543V200Q928 141 994 125V254L1402 131L1461 160V534L1597 569V765L1035 777L749 780L535 774Z M1035 568V477C1036 409 1072 369 1101 375C1128 373 1142 385 1147 390C1213 461 1232 538 1195 596Z');
 const probe = document.createElement('canvas').getContext('2d');
 if (!hero || !svg || !mask || !overlay || !probe) return;
 let target = null, raf = 0, x = 0, y = 0, wx = 0, wy = 0, light = 0, scale = 1;
 let phase = 0, last = 0;
 const n = 32;
 const turns = Array.from({length:n}, (_,i)=> i * Math.PI * 2 / n);
 const pair = p => p.map(v=>v.toFixed(2)).join(' ');
 const midpoint = (a,b) => [(a[0]+b[0])/2,(a[1]+b[1])/2];
 function frame(now){
  raf=0;
  const dt = last ? Math.min(36, now-last) : 16.7;
  last=now;
  const calm=reduce.matches, wants=target?1:0;
  const ease=ms=>calm?1:1-Math.exp(-dt/ms);
  light+=(wants-light)*ease(target?68:120);
  if(!target&&light<.004){overlay.style.opacity=0;last=0;return;}
  if(target){x+=(target.x-x)*ease(47);y+=(target.y-y)*ease(47);}
  wx+=(x-wx)*ease(110);wy+=(y-wy)*ease(110);
  const vx=x-wx,vy=y-wy;
  const flow=calm?0:Math.min(1,Math.hypot(vx,vy)*scale/65);
  const dir=Math.atan2(vy,vx);
  phase+=dt*.004*flow;
  const radius=(calm?70:72*(.67+.33*Math.sqrt(light)))/scale;
  const points=turns.map(t=>{
   const along=Math.cos(t-dir);
   const tail=Math.pow(Math.max(0,-along),2.2);
   const flank=Math.sin(t-dir);
   const ripple = .042*Math.sin(3*t-.5) +
    flow*(.09*Math.sin(3*t-dir+phase)+.055*Math.sin(5*t+phase*.8));
   const r=radius*(1+ripple+flow*(.92*tail+.13*Math.max(0,along)-.13*flank*flank));
   return [x+r*Math.cos(t),y+r*Math.sin(t)];
  });
  const start=midpoint(points[n-1],points[0]);
  const d='M'+pair(start)+points.map((p,i)=>'Q'+pair(p)+' '+pair(midpoint(p,points[(i+1)%n]))).join('')+'Z';
  mask.setAttribute('d',d);
  overlay.style.opacity=light;
  if(Math.abs(wants-light)>.004||flow>.006||
    (target&&Math.hypot(x-target.x,y-target.y)>.07)) queue();
  else last=0;
 }
 function queue(){if(!raf)raf=requestAnimationFrame(frame)}
 function reset(){if(target){target=null;queue();}}
 function clear(){
  target=null;light=0;last=0;
  if(raf)cancelAnimationFrame(raf);
  raf=0;overlay.style.opacity=0;
 }
 function move(e){
  if(!desktop.matches||e.pointerType==='touch'||document.body.dataset.route!=='home'||
    document.body.hasAttribute('data-intro')||document.documentElement.hasAttribute('data-site-loading')) { reset(); return; }
  const m=svg.getScreenCTM();if(!m||!m.a||!m.d){clear();return;}
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
  if(!probe.isPointInPath(shape,p.x,p.y,'evenodd')){reset();return;}
  scale=m.a;
  if(light<.025){x=wx=p.x;y=wy=p.y;}
  target=p;
  queue();
 }
 overlay.style.opacity=0;
 hero.addEventListener('pointermove',move,{passive:true});
 hero.addEventListener('pointerleave',reset);
 window.addEventListener('blur',clear);
 window.addEventListener('pointercancel',clear);
 window.addEventListener('resize',clear,{passive:true});
 desktop.addEventListener?.('change',clear);
 reduce.addEventListener?.('change',clear);
 new MutationObserver(clear).observe(document.body,{
  attributes:true,attributeFilter:['data-route','data-intro']
 });
})();
