(() => {
 const root=document.documentElement;
 const button=document.getElementById('light-switch');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 // Each footprint stays on the ground while its shadow projects away from the shared lamp.
 const solids={
  brick:{foot:[[535,772],[755,780],[1027,770]],height:87},
  arch:{foot:[[1030,767],[1402,772],[1461,769]],height:285},
  rear:{foot:[[1459,769],[1597,763]],height:108}
 };
 const castPaths=[...document.querySelectorAll('[data-ground-shadow]')];
 const castPoints=(shape,p)=>{
  const {foot,height}=shape;
  const length=height*(.33+1.38*Math.pow(p,1.28));
  const dx=length*(.92+.08*p);
  const dy=length*(.49-.34*p);
  const far=foot.slice().reverse().map(([x,y],i)=>[x+dx*(1-.055*i),y+dy+(i===0?5:7)]);
  return 'M'+foot.concat(far).map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L')+'Z';
 };

 const stones=document.querySelectorAll('#stone-direction,#stone-direction-compact');
 const stoneChannels=document.querySelectorAll('.home-stone-tone-channel');
 const grainCurve=[0,.091,.168,.279,.413,.553,.708,.868,1];
 function preserveGrain(p){
  const strength=Math.min(1,p*1.22);
  root.toggleAttribute('data-stone-graded',strength>.003);
  if(strength<=.003)return;
  const table=grainCurve.map((y,i)=>(i/8+(y-i/8)*strength).toFixed(4)).join(' ');
  stoneChannels.forEach(channel=>channel.setAttribute('tableValues',table));
 }

 const sheens=document.querySelectorAll('#sheen-at-source,#sheen-at-source-compact');
 const golds=['rear-gold-glint','rear-gold-glint-compact'].map(id=>document.getElementById(id));
 const work=document.getElementById('cat-warm-to-shadow');
 const workPhone=document.getElementById('cat-warm-to-shadow-phone');
 const workRimLamp=document.getElementById('work-original-warm-rim');
 const themeKey='pseudopatch-light-v1';
 const themeColors=[...document.querySelectorAll('meta[name="theme-color"]')];
 const dayColors=['#f3e8df','#f3e8df'];
 let current=0, goal=0, raf=0;
 const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
 function draw(p){
  current=p;
  const a=root.style, v=(k,x)=>a.setProperty(k,x);
  const ramp=Math.pow(p,1.1);
  const pass=Math.pow(Math.sin(Math.PI*p),.85);
  const lampY=11+81*p, lampX=5+8*Math.sin(Math.PI*p);
  v('--dusk',(p*100).toFixed(2)+'%');
  v('--lamp-y',lampY.toFixed(2)+'%');
  v('--lamp-x',lampX.toFixed(2)+'%');
  v('--wall-shadow',(.71*ramp).toFixed(4));
  v('--material-shadow',(.35*ramp+.20*pass).toFixed(4));
  v('--marble-sheen',(.15*p+.97*pass).toFixed(4));
  v('--gold-replacement',clamp(p*5).toFixed(4));
  v('--gold-specular-strength',(1-.84*Math.pow(p,1.9)).toFixed(4));
  v('--engraving-power',(.54*pass+.96*Math.pow(p,1.35)).toFixed(4));
  for(const gold of golds){
   gold.setAttribute('cy',(320+285*p).toFixed(2));
   gold.setAttribute('cx',(861+12*pass).toFixed(2));
   gold.setAttribute('ry',(112-32*p).toFixed(2));
  }

  v('--front-shadow',(.56*ramp+.13*pass).toFixed(4));
  v('--side-shadow',(.34*ramp+.44*pass).toFixed(4));
  v('--inner-shadow',(.32*ramp+.28*pass).toFixed(4));
  v('--spill',(.075*p+.99*pass).toFixed(4));
  v('--face-light',(.075*p+.92*pass).toFixed(4));
  v('--emitter',(.95*Math.sqrt(p)).toFixed(4));
  const takeover=clamp((p-.23)/.77), bluePower=takeover*takeover*(3-2*takeover);
  v('--laptop-blue',(.86*bluePower + .09*pass).toFixed(4));
  v('--headset-blue',(.92*Math.pow(bluePower,.84)+.07*pass).toFixed(4));
  v('--work-room-shade',(.81*ramp).toFixed(4));
  v('--work-fur-shade',(.49*ramp+.20*pass).toFixed(4));
  v('--cast-opacity',(.49*pass+.37*ramp).toFixed(4));
  v('--cast-ink',(.35+.28*pass-.12*p).toFixed(4));
  v('--cast-core',(.17+.13*pass-.04*p).toFixed(4));
  v('--ground-cobalt',(.44+.35*p).toFixed(4));
  if(document.body.hasAttribute('data-fixed-scene')||document.body.dataset.route==='home'||!document.body.dataset.route){
   preserveGrain(p);
   const vectors=Object.fromEntries(Object.entries(solids).map(([key,shape])=>[key,castPoints(shape,p)]));
   for(const path of castPaths)path.setAttribute('d',vectors[path.dataset.groundShadow]);
  }

  v('--shadow-angle',(11-13.5*p).toFixed(2)+'deg');
  v('--shadow-span',(1+.83*p+pass*.22).toFixed(3));
  v('--shadow-shift',(24*p).toFixed(2)+'px');
  v('--shadow-ground',(12-10*p).toFixed(2)+'px');
  v('--card-shadow-x',(3+31*p).toFixed(2)+'px');
  v('--card-shadow-y',(26-17*p).toFixed(2)+'px');
  v('--card-shadow-blur',(48+22*p).toFixed(2)+'px');
  v('--glass-highlight-x',(1+2*p).toFixed(2)+'px');
  v('--glass-highlight-y',(1-2*p).toFixed(2)+'px');
  v('--shade-level',(.81*p).toFixed(4));
  v('--portrait-angle',(115+76*p).toFixed(2)+'deg');
  v('--portrait-shadow',(.54*ramp+.17*pass).toFixed(4));
  v('--portrait-sheen',(.76*pass).toFixed(4));
  v('--about-rim',(.73*Math.pow(p,1.7)).toFixed(4));
  v('--about-warm',(1-Math.pow(p,1.15)).toFixed(4));
  v('--portrait-rim-y',(27+41*p).toFixed(2)+'%');
  for(const sheen of sheens){
   sheen.setAttribute('cy',(13+80*p).toFixed(2)+'%');
   sheen.setAttribute('cx',(9+9*pass).toFixed(2)+'%');
  }
  for(const stone of stones){
   stone.setAttribute('y1',(13+82*p).toFixed(2)+'%');
   stone.setAttribute('y2',(92-80*p).toFixed(2)+'%');
  }
  for(const shade of [work,workPhone]){shade.setAttribute('y1',p.toFixed(3));shade.setAttribute('y2',(1-p).toFixed(3));}
  if(workRimLamp)workRimLamp.setAttribute('cy',(132+690*p).toFixed(2));
  const night=p>.66;
  if(root.hasAttribute('data-lamp-night')!==night){
   root.toggleAttribute('data-lamp-night',night);
   themeColors.forEach((meta,i)=>meta.content=night?'#151517':dayColors[i]);
  }
 }
 function aim(next){
  goal=next;
  button.setAttribute('aria-checked',next?'true':'false');
  try{localStorage.setItem(themeKey,next?'dark':'light')}catch{}
  cancelAnimationFrame(raf);
  if(reduced.matches){draw(goal);return}
  const from=current,to=goal,start=performance.now(),duration=1320*Math.max(.35,Math.abs(to-from));
  function tick(now){
   const t=clamp((now-start)/duration), ease=t*t*(3-2*t);
   draw(from+(to-from)*ease);
   if(t<1)raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
 }
 goal=root.hasAttribute('data-lamp-saved')?1:0;
 draw(goal);
 root.removeAttribute('data-lamp-saved');
 button.setAttribute('aria-checked',goal?'true':'false');
 button.hidden=false;
 new MutationObserver(()=>{if(document.body.hasAttribute('data-fixed-scene')||document.body.dataset.route==='home')draw(current)}).observe(document.body,{
  attributes:true,attributeFilter:['data-route','data-fixed-scene']
 });
 button.addEventListener('click',()=>aim(goal?0:1));
 reduced.addEventListener?.('change',()=>{if(reduced.matches){cancelAnimationFrame(raf);draw(goal)}});
})();
