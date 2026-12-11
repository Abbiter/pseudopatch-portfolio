
const $=id=>document.getElementById(id), clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>{v=clamp(v);return v*v*(3-2*v)}, lerp=(a,b,t)=>a+(b-a)*t;
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=preference.matches, inIntro=false;
let assetsReady;
function preloadReel(){
 if(assetsReady)return assetsReady;
 const atlas=$('demo-gallery'),sheet=$('demo-views');
 const ready=(image)=>{image.src=image.dataset.src;return image.decode()};
 assetsReady=Promise.all([ready(atlas),ready(sheet)]).then(async()=>{
  const tile=document.createElement('canvas');tile.width=620;tile.height=410;
  const c=tile.getContext('2d');
  for(let i=0;i<front.length;i++){
   c.clearRect(0,0,620,410);
   c.drawImage(sheet,(i%3)*620,Math.floor(i/3)*410,620,410,0,0,620,410);
   front[i].src=tile.toDataURL('image/webp',.94);
  }
  $('demo-screen').src=front[0].src;
  await Promise.all([...front,$('demo-screen')].map(img=>img.decode().catch(()=>{})));
 }).catch(()=>{document.body.setAttribute('data-demo-assets-unavailable','')});
 return assetsReady;
}
const shots=[['reel',0,3.12],['sketch',2.67,6.02],['build',5.57,9.88],['review',9.43,12.95],['home',22.87,27.05]];
const end=25.90;let t=0,playing=false,last,hover=false,pointerCard=null;
function put(e,prop,v){e.style.setProperty(prop,v)}
function move(id,x,y){const e=$(id); e.style.left=x+'%'; e.style.top=y+'%'}
const flight=$('brand-flight'), nav=$('nav-mark'), cascade=$('cascade'), stack=[...cascade.querySelectorAll('.cut-card')];
let geo;
function measure(){
 const area=document.querySelector('.intro').getBoundingClientRect(), navBox=nav.getBoundingClientRect();
 geo={w:area.width,h:area.height,y:area.top,nx:navBox.left,ny:navBox.top,nw:navBox.width,nh:navBox.height,cw:stack[0].offsetWidth,ch:stack[0].offsetHeight};
}
measure();addEventListener('resize',()=>{measure();render(t)});
document.fonts.ready.then(()=>{measure();render(t)});


const wave=$('screenshot-wave'), ctx=wave.getContext('2d',{alpha:true}), atlasImage=$('demo-gallery');
const front=stack.map(card=>{
 const image=card.querySelector('img').cloneNode();
 image.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;pointer-events:none;display:none';
 cascade.appendChild(image);return image;
});
const nrand=n=>{const z=Math.sin(n*78.233+19.3)*43758.5453;return z-Math.floor(z)};
const bits=Array.from({length:256},(_,i)=>({i, phase:nrand(i), side:nrand(i+110)<.5?-1:1, yaw:(nrand(i+140)-.5)*Math.PI*1.75, target:nrand(i+175), cross:nrand(i+936), pitch:nrand(i+340), roll:nrand(i+111), size:nrand(i+498)}));
function project(x,y,z,w,h){
 const k=h*1.38/Math.max(2,z);
 return [w*.5+x*k,h*.115+(3.44-y)*k];
}
function poly(points){
 ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();
}
function localQuad(wide,tall,pitch,roll,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch),rc=Math.cos(roll),rs=Math.sin(roll);
 return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z])=>{
   x*=wide*.5;z*=tall*.5;const u=x*rc,v=x*rs*a+z*b,d=z*a-x*rs*b;
   return [u*c-d*s,v,u*s+d*c];
 });
}
function textureTriangle(im,src,dst){
 const [u0,v0]=src[0],[u1,v1]=src[1],[u2,v2]=src[2];
 const [x0,y0]=dst[0],[x1,y1]=dst[1],[x2,y2]=dst[2];
 const de=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0);
 const a=((x1-x0)*(v2-v0)-(x2-x0)*(v1-v0))/de, c=((u1-u0)*(x2-x0)-(u2-u0)*(x1-x0))/de;
 const b=((y1-y0)*(v2-v0)-(y2-y0)*(v1-v0))/de, d=((u1-u0)*(y2-y0)-(u2-u0)*(y1-y0))/de;
 const cx=(x0+x1+x2)/3,cy=(y0+y1+y2)/3;
 const padded=dst.map(([x,y])=>{const k=.68/Math.max(1,Math.hypot(x-cx,y-cy));return [x+(x-cx)*k,y+(y-cy)*k]});
 ctx.save();poly(padded);ctx.clip();ctx.transform(a,b,c,d,x0-a*u0-c*v0,y0-b*u0-d*v0);ctx.drawImage(im,0,0);ctx.restore();
}
function physicalFrame(time,w,h){
 const pixel=Math.min(devicePixelRatio||1,1.3), pw=Math.round(w*pixel),ph=Math.round(h*pixel);
 if(wave.width!==pw||wave.height!==ph){wave.width=pw;wave.height=ph}
 ctx.setTransform(pixel,0,0,pixel,0,0);ctx.clearRect(0,0,w,h);
 const mobile=w<681;
 const total=[];
 function make(spec,hero){
  const {i,phase,side,yaw,target,cross,pitch,roll,size}=spec;
  const zEnd=hero?(mobile?[10.85,11.55,7.40,8.63,7.23][i]:[8.75,10.75,6.16,8.0,6.9][i]):6.05+Math.pow(target,.85)*21;
  const xFraction=hero?(mobile?[.24,.76,.24,.51,.80][i]:[.132,.87,.27,.51,.756][i]):.02+cross*.96+(nrand(i+61)-.5)*.14;
  const xEnd=(xFraction-.5)*w*zEnd/(h*1.38);
  const gravityStart=hero?12.97+i*.16:12.05+phase*.70;
  const dropTime=hero?.68+size*.19:.66+size*.52;
  const u=(time-gravityStart)/dropTime;
  if(u<=0)return;
  const flight=clamp(u),post=Math.max(0,(u-1)*dropTime);
  const fall=(1-flight*flight);
  const friction=1-Math.exp(-post*10);
  const damp=post<.47?Math.exp(-post*13):0;
  const bounce=post>.005&&post<.25 ? Math.max(0,Math.sin(post/.25*Math.PI*2))*.065*damp:0;
  const z=lerp(8.65+size*.42,zEnd,1-(1-flight)**1.94) + (size-.5)*(1-friction)*.20;
  const travel=hero?(mobile?2.0:3.75):(1.75+size*4.8);
  const burst=1-(1-flight)**2.4;
  const x=lerp((cross-.5)*(hero?2.75:4.7),xEnd,burst)+side*.68*Math.sin(Math.PI*flight) - side*(hero?.20:.12)*(1-friction);
  const a=lerp(.63+pitch*1.25,(pitch-.5)*.86,ease(flight))*(u>1?damp:1);
  const b=lerp((roll-.5)*2.2,(roll-.5)*1.12,ease(flight))*(u>1?damp:1);
  const rock=post>.45?0:Math.sin(post*29)*damp*.07;
  const turn=yaw+side*.78*(1-ease(flight))+side*.13*(1-friction);
  const ww=hero?(mobile?1.55:2.36)*(.94+.16*size):.48+.53*size;
  const hh=ww*(hero?.68:.61);
  const corners=localQuad(ww,hh,a+rock,b-rock,turn);
  const minHeight=Math.min(...corners.map(c=>c[1]));
  const launch=(1.12+.37*phase)*fall;
  const arc=(hero?1.45:2.1)*Math.sin(Math.PI*flight)*(.7+.3*phase);
  const lift=launch+arc+bounce;
  const glassDepth=hero?.066:lerp(.017,.029,size);
  const y=.015-minHeight+lift;
  const low=corners.map(([a,b,c])=>project(x+a,y+b,z+c,w,h));
  const screen=corners.map(([a,b,c])=>project(x+a,y+b+glassDepth,z+c,w,h));
  if(screen.every(([x])=>x<-25)||screen.every(([x])=>x>w+25)||screen.every(([,y])=>y<-25)||screen.every(([,y])=>y>h+25))return;
  const shadowPlane=localQuad(ww*1.02,hh*1.02,0,0,turn);
  const sh=shadowPlane.map(([a,_,c])=>project(x+a+lift*.28,0,z+c+lift*.17,w,h));
  const fade=1-ease((time-(hero?15.27:15.01+phase*.18))/.51);
  if(fade>0)total.push({i,hero,z,screen,low,depths:corners.map(c=>c[2]+z),sh,lift,alpha:Math.min(1,u*6)*fade,mid:y});
 }
 bits.forEach(c=>make(c,false));
 for(let i=0;i<front.length;i++)make({...bits[i*17+4],i,side:i%2?1:-1,yaw:[-.62,.31,.19,-.22,.52][i]},true);
 total.sort((a,b)=>b.z-a.z);
 // Shadows are projected onto the same flat surface, not attached to the card.
 for(const c of total){
  ctx.globalAlpha=c.alpha*(c.hero?.23:.125)/(1+c.lift*.95);
  ctx.fillStyle='#56422c';ctx.shadowColor='#49311f88';
  ctx.shadowBlur=c.hero?1.6+c.lift*5:1.2+c.lift*2.8;
  poly(c.sh);ctx.fill();
 }
 ctx.shadowBlur=0;
 front.forEach(im=>im.style.display='none');
 let order=2;
 for(const c of total){
  ctx.globalAlpha=c.alpha;
  const a=c.screen,k=c.low;
  for(const [j,m] of [[0,1],[1,2],[2,3],[3,0]]){
   const face=[a[j],a[m],k[m],k[j]];
   const g=ctx.createLinearGradient(a[j][0],a[j][1],k[j][0],k[j][1]+.001);
   g.addColorStop(0,'#fffaf0ed');g.addColorStop(.25,'#eceffbc4');g.addColorStop(.75,'#c1cbe0ac');g.addColorStop(1,'#8596bda9');
   poly(face);ctx.fillStyle=g;ctx.fill();
  }
  ctx.beginPath();ctx.moveTo(...k[3]);ctx.lineTo(...k[2]);ctx.strokeStyle='#52618a5c';ctx.lineWidth=c.hero?1:.53;ctx.stroke();
  if(!c.hero){poly(a);ctx.fillStyle='#fff8ec';ctx.fill()}
  if(c.hero){
   const im=front[c.i];
   if(im.complete&&im.naturalWidth){
    const ww=im.naturalWidth,hh=im.naturalHeight;
    const zx=c.depths[1]/c.depths[0],zy=c.depths[3]/c.depths[0];
    const [[x0,y0],[x1,y1],_,[x3,y3]]=a;
    const m=[(x1*zx-x0)/ww,(y1*zx-y0)/ww,0,(zx-1)/ww,(x3*zy-x0)/hh,(y3*zy-y0)/hh,0,(zy-1)/hh,0,0,1,0,x0,y0,0,1];
    im.style.display='block';im.style.width=ww+'px';im.style.height=hh+'px';im.style.opacity=c.alpha;im.style.zIndex=order++;
    im.style.transform='matrix3d('+m.join(',')+')';
    im.style.border='3px solid #fffdf9a9';im.style.borderRadius='10px';
   }
  }else{
   const im=atlasImage;if(!im.complete||!im.naturalWidth)continue;
   const j=c.i,sx=(j%16)*128,sy=(j>>4)*80;
   const [x,y]=a[0];
   ctx.save();ctx.transform((a[1][0]-x)/128,(a[1][1]-y)/128,(a[3][0]-x)/80,(a[3][1]-y)/80,x,y);
   ctx.drawImage(im,sx,sy,128,80,0,0,128,80);ctx.restore();
  }
 }
 ctx.globalAlpha=1;
}
function drawBridge(t){
 const bridge=$('build-bridge');
 const alpha=ease((t-12.27)/.42)*(1-ease((t-15.46)/.54));
 bridge.style.opacity=alpha;bridge.style.visibility=alpha>0?'visible':'hidden';
 if(alpha<=0)return;
 const cmd='npm run build';
 $('build-command').textContent=cmd.slice(0,Math.floor(clamp((t-12.6)/.54)*cmd.length+.001));
 $('build-caret').style.opacity=t<13.2?1:0;
 document.querySelectorAll('[data-build-line]').forEach(line=>{line.style.opacity=ease((t-Number(line.dataset.buildLine))/.16)});
 const toBrowser=ease((t-14.15)/.28),loaded=ease((t-14.58)/.31),out=ease((t-15.35)/.62);
 $('build-browser').style.opacity=toBrowser;
 $('build-shell').style.opacity=1-toBrowser;
 $('demo-screen').style.opacity=loaded;
 $('build-loader').style.opacity=1-loaded;
 $('build-loader').style.setProperty('--load',ease((t-14.22)/.38)*100+'%');
 $('bridge-window').style.transform='perspective(900px) translateY('+out*40+'px) scale('+(1-out*.18)+') rotateX('+out*27+'deg) rotateY('+out*(-11)+'deg)';
 $('window-sheen').style.opacity=Math.sin(out*Math.PI)*.66;
}
function drawBuildSuccess(t){
 const beat=$('build-success-beat');
 const alpha=ease((t-15.43)/.29)*(1-ease((t-17.12)/.36));
 beat.style.visibility=alpha>0?'visible':'hidden';
 beat.style.opacity=alpha;
 if(!alpha)return;
 const draw=ease((t-15.62)/.50);
 const calm=ease((t-15.53)/.72);
 $('success-center').style.transform='translateY('+((1-calm)*6)+'px) scale('+(.944+.056*calm)+')';
 $('success-stroke').style.strokeDashoffset=String(1-draw);
 $('success-text').style.opacity=ease((t-15.95)/.27);
}
function renderHandoff(time){
 const {w,h,y,nx,ny,nw,nh}=geo, mobile=w<=680;
 drawBridge(time);
 const realTime=time;drawBuildSuccess(realTime);time-=5.65;
 const stage=ease((realTime-17.52)/.46)*(1-ease((time-15.32)/.48));
 cascade.style.opacity=stage;cascade.style.visibility=stage>0?'visible':'hidden';
 if(stage>0)physicalFrame(time,w,h);
 const appear=ease((time-15.74)/.23),p=ease((time-17.17)/1.00),dock=ease((time-18.02)/.20);
 const typed=$('word-typed'), writer='PseudoPatch';
 const taps=[15.86,15.925,16.004,16.081,16.148,16.235,16.321,16.390,16.463,16.520,16.585];
 const printed=taps.filter(at=>time>=at).length;
 const label=writer.slice(0,printed);
 if(typed.textContent!==label)typed.textContent=label;
 put(flight,'--caret',time>=15.76 && time<16.69?(time>16.58?.25:1):0);
 const trace=ease((time-16.56)/.49),relax=Math.sin(p*Math.PI)*.105;
 put(flight,'--line-draw',trace*(1+relax));
 put(flight,'--shine',100*ease((time-16.64)/.75)+'%');
 put(nav,'--line-draw',dock>0?1:ease((time-.17)/.62));
 put(nav,'--shine',100*ease((time-18.08)/.78)+'%');
 const scale=mobile?2.05:3.47;
 const markWidth=flight.offsetWidth||nw,markHeight=flight.offsetHeight||nh;
 const startX=(w-markWidth*scale)/2,startY=y+(h-markHeight*scale)/2;
 const alpha=appear*(1-dock);
 flight.style.visibility=alpha>0?'visible':'hidden'; flight.style.opacity=alpha;
 flight.style.transform='translate3d('+lerp(startX,nx,p)+'px,'+lerp(startY,ny,p)+'px,0) scale('+lerp(scale,1,p)+')';
 nav.style.opacity=1-ease((time-12.43)/.53)+dock;
}
function render(x){t=x;let best=0,active='';
 const isReference=routeName()==='home'&&(!inIntro||t>=22.87);
 if(document.body.hasAttribute('data-reference-home')!==isReference){
  document.body.toggleAttribute('data-reference-home',isReference);
  if(inIntro)measure();
 }
 for(const [id,a,b] of shots){
  const p=id==='home'?ease((t-a)/.9):ease((t-a)/(id==='reel'?1.12:.45))*(1-ease((t-(b-.48))/.48));
  const e=$(id);e.style.opacity=p;e.style.visibility=p>0?'visible':'hidden';put(e,'--up',reduced?'0px':(1-ease((t-a)/.7))*16+'px');
  if(p>best){best=p;active=id}
 }
 for(const [id] of shots){$(id).classList.toggle('live',active===id);$(id).setAttribute('aria-hidden',String(active!==id))}
 renderHandoff(t);
 const gl=[...$('reel').querySelectorAll('.tile')];const arrival=ease(t/1.7), glide=1-(1-clamp(t/2.7))**3;
 gl.forEach((el,i)=>{el.style.marginLeft=((-19-14*i)*(1-glide))+'%';el.style.marginTop=((1-arrival)*(19-14*i))+'px'});
 const sketch=ease((t-3.02)/1.75);put($('sketch'),'--sketch',1-sketch);
 move('pen',lerp(21,66,sketch),35+24*Math.abs(Math.sin(sketch*Math.PI*2.2)));
 const create=ease((t-5.95)/.56), arrive=ease((t-6.81)/1.15);
 move('agent',lerp(65,13,create)+arrive*52,lerp(83,48,create)+arrive*16);
 $('create').style.transform='scale('+(1-.10*Math.max(0,1-Math.abs(t-6.5)*7))+')';
 $('layers').style.opacity=ease((t-6.56)/.62);$('prototype').style.opacity=ease((t-6.74)/.83);
 $('prototype').style.marginTop=(1-arrive)*24+'px';
 const review=ease((t-9.86)/.9), fix=ease((t-11.08)/.44), added=ease((t-11.92)/.32);move('tester',lerp(24,64,review)-fix*12,lerp(67,53,review)-fix*17);
 $('input').style.marginRight=-32*(1-fix)+'px';
 $('bug').style.opacity=1-fix;$('fixed').style.opacity=fix;$('saved').style.opacity=added;
 document.querySelector('.thread').style.opacity=.67*(1-ease((t-12.3)/.63));
 $('threadPath').style.strokeDashoffset=1-ease(t/10);
 put($('home'),'--underline',ease((t-23.68)/.85)*100+'%');put(document.documentElement,'--progress',t/end*100+'%');
 $('status').textContent=(t>12.82&&t<15.54?'04 / Local build preview':t>=15.54&&t<17.52?'05 / Build succeeded':t>=17.52&&t<21.27?'06 / Build gallery':t>=21.27&&t<22.87?'07 / PseudoPatch':null)||({reel:'00 / Interface studies',sketch:'01 / Sketch',build:'02 / Build',review:'03 / Test',home:'04 / Home'})[active]||(t>=12.5?'Interface studies / Home':'Opening study 02');
 if(!hover&&!reduced){
   const card=active==='reel'?gl[2]:active==='build'?$('prototype'):null;
   if(card){let a=active==='reel'?ease((t-1.54)/.75):ease((t-7.38)/1.4), wave=Math.sin(a*Math.PI);
   put(card,'--rx',3+wave*8+'deg');put(card,'--ry',-5-wave*10+'deg');put(card,'--lift',-9*wave+'px');put(card,'--hx',35+a*42+'%');put(card,'--hy',22+a*32+'%');}
 }
}
document.querySelectorAll('[data-tilt]').forEach(card=>{
 card.addEventListener('pointermove',e=>{if(reduced||e.pointerType==='touch')return;hover=true;pointerCard=card;const r=card.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);put(card,'--rx',(0.5-y)*17+'deg');put(card,'--ry',(x-.5)*21+'deg');put(card,'--hx',x*100+'%');put(card,'--hy',y*100+'%');put(card,'--lift','-7px')});
 card.addEventListener('pointerleave',()=>{if(pointerCard===card){hover=false;pointerCard=null;}for(const p of ['--rx','--ry','--hx','--hy','--lift'])card.style.removeProperty(p)});
});

const aboutStory=$('about');
const aboutTrack=aboutStory.querySelector('.about-pin-track');
const aboutStage=aboutStory.querySelector('.about-pin-stage');
const aboutPanes=[...aboutStory.querySelectorAll('[data-about-pane]')];
const aboutSteps=[...aboutStory.querySelectorAll('[data-about-step]')];
const socialToggle=$('about-contact-toggle'),socials=$('about-socials');
let aboutFrame=0,currentAbout=0;
function setSocials(open){
 socialToggle.setAttribute('aria-expanded',String(open));
 socials.setAttribute('aria-hidden',String(!open));
 socials.classList.toggle('is-open',open);
}
socialToggle.onclick=()=>setSocials(socialToggle.getAttribute('aria-expanded')!=='true');
socialToggle.addEventListener('keydown',e=>{if(e.key==='Escape'&&socialToggle.getAttribute('aria-expanded')==='true'){e.stopPropagation();setSocials(false)}});
function queueAboutReveal(){
 if(!aboutFrame)aboutFrame=requestAnimationFrame(updateAboutReveal);
}
function aboutGeometry(){
 const start=aboutTrack.getBoundingClientRect().top+window.scrollY;
 return {start,span:Math.max(1,aboutTrack.offsetHeight-aboutStage.offsetHeight)};
}
function updateAboutReveal(){
 aboutFrame=0;if(routeName()!=='about'||aboutStory.hidden)return;
 const {start,span}=aboutGeometry(),n=aboutPanes.length-1;
 const progress=clamp((window.scrollY-start)/span)*n,current=Math.round(progress);
 if(current!==currentAbout){
  if(aboutPanes[currentAbout].contains(document.activeElement))aboutSteps[current].focus({preventScroll:true});
  currentAbout=current;
 }
 for(const [i,pane] of aboutPanes.entries()){
  const active=i===current,delta=i-progress;
  const alpha=reduced?(active?1:0):1-ease((Math.abs(delta)-.23)/.285);
  pane.style.setProperty('--pane-alpha',alpha.toFixed(3));
  pane.style.setProperty('--pane-nudge',reduced?'0px':(Math.max(-.5,Math.min(.5,delta))*19).toFixed(1)+'px');
  pane.classList.toggle('is-current',active);
  if(pane.inert===active)pane.inert=!active;
  if(active)pane.removeAttribute('aria-hidden');else pane.setAttribute('aria-hidden','true');
  if(active)aboutSteps[i].setAttribute('aria-current','step');else aboutSteps[i].removeAttribute('aria-current');
 }
}
aboutSteps.forEach((button,i)=>button.addEventListener('click',()=>{
 const {start,span}=aboutGeometry();
 window.scrollTo({top:start+span*i/(aboutSteps.length-1),behavior:reduced?'instant':'smooth'});
}));
addEventListener('scroll',()=>{if(routeName()==='about')queueAboutReveal()},{passive:true});
addEventListener('resize',queueAboutReveal,{passive:true});

function sync(){
 document.body.toggleAttribute('data-no-motion',reduced);
 queueAboutReveal();
 $('play').textContent=playing?'Pause':'Play';
 $('home').inert=inIntro;
 $('replay').hidden=reduced;
 $('phone-replay').hidden=reduced;
}
function routeName(){
 const k=location.hash.slice(1);
 return ['work','about'].includes(k)?k:'home';
}
function displayPage({focus=false}={}){
 const id=routeName();
 document.body.dataset.route=id;
 queueAboutReveal();
 if(!inIntro)document.body.toggleAttribute('data-reference-home',id==='home');
 $('stage').hidden=id!=='home';
 $('work').hidden=id!=='work';
 $('about').hidden=id!=='about';
 document.querySelectorAll('.portfolio-links a[href^="#"]').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(focus){ $(({home:'hero-heading',work:'work-heading',about:'about-heading'})[id]).focus({preventScroll:true});window.scrollTo(0,0); }
}
function finish({focus=false}={}){
 inIntro=false;playing=false;
 document.body.removeAttribute('data-intro');
 displayPage({focus:false});
 if(!$('stage').hidden)measure();
 render(end);sync();
 if(focus)displayPage({focus:true});
}
function start(){
 if(reduced)return;
 if(routeName()!=='home')history.pushState(null,'','#home');
 inIntro=true;playing=true;
 document.body.setAttribute('data-intro','');
 displayPage();measure();render(0);sync();preloadReel();
}
function loop(ts){
 if(inIntro&&playing){const dt=last?Math.min(.2,(ts-last)/1000):0;
  if(t+dt>=end)finish();else render(t+dt);
 }
 last=ts;requestAnimationFrame(loop);
}
$('skip').onclick=()=>finish({focus:true});
$('play').onclick=()=>{playing=!playing;sync()};
function replayIntro(){
 if(reduced)return;
 window.scrollTo({top:0,behavior:'instant'});
 start();$('skip').focus({preventScroll:true});
}
$('replay').onclick=$('phone-replay').onclick=replayIntro;
preference.addEventListener('change',()=>{reduced=preference.matches;if(inIntro&&reduced)finish();else sync()});
let pageMotion=null;
let navSerial=0;
const pageOrder=['home','work','about'];
const homeCrop=$('home').querySelector('.mobile-art');
const homeWide=new Image();
homeWide.src=$('home').querySelector('.hero-sculpture-image').getAttribute('href');
const homeArtReady=new Map();
function warmHomeArt(image){
 if(!homeArtReady.has(image)){
  const entry={done:false};
  entry.ready=image.decode().catch(()=>{}).then(()=>{entry.done=true});
  homeArtReady.set(image,entry);
 }
 return homeArtReady.get(image);
}
const homeArtQuery=matchMedia('(max-width:950px)');
const activeHomeArt=()=>homeArtQuery.matches?homeCrop:homeWide;
warmHomeArt(activeHomeArt());
homeArtQuery.addEventListener('change',()=>warmHomeArt(activeHomeArt()));
function motionSurface(route){
 return route==='home'?$('home'):route==='about'?$('about').querySelector('.about-pin-stage'):$('work');
}
function animatePage(target,push=false){
 const previous=document.body.dataset.route||'home';
 if(inIntro){
  if(push&&location.hash!=='#'+target)history.pushState(null,'','#'+target);
  finish({focus:true});
  return;
 }
 const serial=++navSerial;
 if(pageMotion){pageMotion.cancel();pageMotion=null;}
 if(previous===target){
  if(push&&location.hash!=='#'+target)history.pushState(null,'','#'+target);
  if(target==='about')displayPage({focus:true});
  return;
 }
 const current=motionSurface(previous);
 const next=motionSurface(target);
 const toward=pageOrder.indexOf(target)>pageOrder.indexOf(previous)?1:-1;
 const samePane = previous !== 'home' && target !== 'home';
 function go(animate){
  if(serial!==navSerial)return;
  if(push&&location.hash!=='#'+target)history.pushState(null,'','#'+target);
  displayPage({focus:true});
  if(animate&&next?.animate){
   const frames=(samePane||matchMedia('(max-width:650px)').matches)?[{opacity:.28},{opacity:1}]:[{opacity:.28,transform:'translateX('+toward*8+'px)'},{opacity:1,transform:'none'}];
   const entering=next.animate(frames,{duration:235,easing:'cubic-bezier(.22,.63,.3,1)'});
   pageMotion=entering;
   entering.finished.catch(()=>{}).finally(()=>{if(pageMotion===entering)pageMotion=null});
  }
 }
 if(reduced||document.hidden||!current?.animate){go(false);return;}
 if(target==='home'){
  // Keep the room and stone fully opaque. A scene-wide fade briefly exposed
  // the backing color, which looked like the lights flashed on.
  const reveal=()=>{
   if(serial!==navSerial)return;
   go(false);
   next.querySelectorAll('#hero-heading,.reference-lede,.site-actions').forEach(el=>{
    el.animate([{translate:'0 4px'},{translate:'0 0'}],{
     duration:240,easing:'cubic-bezier(.22,.63,.3,1)'
    });
   });
  };
  const art=warmHomeArt(activeHomeArt());
  if(art.done)reveal();
  else Promise.race([art.ready,new Promise(resolve=>setTimeout(resolve,220))]).then(reveal);
  return;
 }
 const lampInMotionToNight=$('light-switch').getAttribute('aria-checked')==='true';
 if(previous==='home'&&(document.documentElement.hasAttribute('data-lamp-night')||lampInMotionToNight)){
  // Fading the whole Home surface exposes the pale intro stage behind it.
  // Switch dark rooms at full opacity; only the destination heading moves.
  go(false);
  next.querySelector(target==='work'?'#work-heading':'#about-heading')?.animate(
   [{translate:'0 4px'},{translate:'0 0'}],{duration:235,easing:'cubic-bezier(.22,.63,.3,1)'});
  return;
 }
 const leaving=current.animate([{opacity:1},{opacity:.27}],{duration:110,easing:'ease-in',fill:'forwards'});
 pageMotion=leaving;
 leaving.finished.then(()=>{go(true);leaving.cancel();}).catch(()=>{});
}
document.addEventListener('click',event=>{
 const a=event.target instanceof Element?event.target.closest('a[href^="#"]'):null;
 if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.hasAttribute('target'))return;
 const target=a.hash.slice(1);
 if(!pageOrder.includes(target))return;
 event.preventDefault();
 animatePage(target,true);
});
addEventListener('hashchange',()=>animatePage(routeName()));
addEventListener('keydown',e=>{if(e.key==='Escape'&&inIntro)finish({focus:true})});
// The film starts only from a Play intro button.
finish();
if(routeName()!=='home')addEventListener('load',()=>requestAnimationFrame(()=>{
 window.scrollTo(0,0);queueAboutReveal();
}),{once:true});
requestAnimationFrame(loop);
