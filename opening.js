
const $=id=>document.getElementById(id), clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>{v=clamp(v);return v*v*(3-2*v)}, lerp=(a,b,t)=>a+(b-a)*t;
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=preference.matches, inIntro=false;
let assetsReady;
function preloadReel(){
 if(assetsReady)return assetsReady;
 const sheet=$('demo-views');
 sheet.src=sheet.dataset.src;
 assetsReady=sheet.decode().then(async()=>{
  const tile=document.createElement('canvas');tile.width=620;tile.height=410;
  tile.getContext('2d').drawImage(sheet,0,0,620,410,0,0,620,410);
  const screen=$('demo-screen');screen.src=tile.toDataURL('image/webp',.94);
  await screen.decode().catch(()=>{});
 }).catch(()=>{document.body.setAttribute('data-demo-assets-unavailable','')});
 return assetsReady;
}
const shots=[['reel',0,3.12],['sketch',2.67,6.02],['build',5.57,9.88],['review',9.43,12.95]];
const end=17.23;let t=0,playing=false,last,hover=false,pointerCard=null;
function put(e,prop,v){e.style.setProperty(prop,v)}
function move(id,x,y){const e=$(id); e.style.left=x+'%'; e.style.top=y+'%'}
const nav=$('nav-mark');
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
 const alpha=inIntro?ease((t-15.43)/.29):0;
 beat.style.visibility=alpha>0?'visible':'hidden';
 beat.style.opacity=alpha;
 if(!alpha)return;
 const draw=ease((t-15.62)/.50);
 const calm=ease((t-15.53)/.72);
 $('success-center').style.transform='translateY('+((1-calm)*6)+'px) scale('+(.944+.056*calm)+')';
 $('success-stroke').style.strokeDashoffset=String(1-draw);
 $('success-text').style.opacity=ease((t-15.95)/.27);
}
function render(x){t=x;let best=0,active='';
 const isReference=routeName()==='home'&&!inIntro;
 if(document.body.hasAttribute('data-reference-home')!==isReference){
  document.body.toggleAttribute('data-reference-home',isReference);
 }
 for(const [id,a,b] of shots){
  const p=inIntro?ease((t-a)/(id==='reel'?1.12:.45))*(1-ease((t-(b-.48))/.48)):0;
  const e=$(id);e.style.opacity=p;e.style.visibility=p>0?'visible':'hidden';put(e,'--up',reduced?'0px':(1-ease((t-a)/.7))*16+'px');
  if(p>best){best=p;active=id}
 }
 for(const [id] of shots){$(id).classList.toggle('live',active===id);$(id).setAttribute('aria-hidden',String(active!==id))}
 const home=$('home');home.style.opacity=inIntro?'0':'1';home.style.visibility=inIntro?'hidden':'visible';
 home.classList.toggle('live',!inIntro);home.setAttribute('aria-hidden',String(inIntro));
 drawBridge(t);drawBuildSuccess(t);
 put(nav,'--line-draw',inIntro?ease((t-5.82)/.62):1);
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
 put($('home'),'--underline',inIntro?'0%':'100%');
 put(document.documentElement,'--progress',t/end*100+'%');
 $('status').textContent=(t>=15.43?'05 / Build succeeded':t>=12.82?'04 / Local build preview':null)||({reel:'00 / Interface studies',sketch:'01 / Sketch',build:'02 / Build',review:'03 / Test'})[active]||'Opening study 02';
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
const desktopScene = matchMedia('(min-width:951px)');
const phoneScene = matchMedia('(max-width:650px)');
const phoneRoom = document.createElement('div');
phoneRoom.id='phone-interior-scene';
phoneRoom.setAttribute('aria-hidden','true');
const phoneGlass = document.createElement('div');
phoneGlass.className='phone-shared-glass';
phoneRoom.append(phoneGlass);
function syncPhoneScene(){
 const active=phoneScene.matches&&!inIntro&&['work','about'].includes(document.body.dataset.route);
 if(active&&!phoneRoom.isConnected)$('main').before(phoneRoom);
 else if(!active&&phoneRoom.isConnected)phoneRoom.remove();
 document.body.toggleAttribute('data-phone-interior',active);
}
phoneScene.addEventListener('change',syncPhoneScene);
const sceneHome = $('home');
const sceneArt = sceneHome.querySelector('.reference-art');
const sceneLamp = sceneHome.querySelector('.home-lamp');
const sceneAnchor = document.createComment('desktop artwork returns here for compact layouts and intro');
sceneArt.before(sceneAnchor);
const fixedScene = document.createElement('div');
fixedScene.id='portfolio-scene';
fixedScene.setAttribute('aria-hidden','true');
const desktopFrost = document.createElement('div');
desktopFrost.className='desktop-inner-frost';
fixedScene.append(desktopFrost);
const fixedEntrances = new Set();
function syncFixedScene(){
 const active=desktopScene.matches&&!inIntro;
 if(active && !fixedScene.isConnected){
  $('main').before(fixedScene);
  fixedScene.append(sceneArt,sceneLamp);
 }else if(!active && fixedScene.isConnected){
  sceneAnchor.after(sceneArt,sceneLamp);
  fixedScene.remove();
 }
 document.body.toggleAttribute('data-fixed-scene',active);
}
desktopScene.addEventListener('change',()=>{
 for(const animation of fixedEntrances)animation.cancel();
 syncFixedScene();
});
function displayPage({focus=false}={}){
 const id=routeName();
 document.body.dataset.route=id;
 syncFixedScene();
 syncPhoneScene();
 queueAboutReveal();
 if(!inIntro)document.body.toggleAttribute('data-reference-home',id==='home');
 $('stage').hidden=id!=='home';
 $('work').hidden=id!=='work';
 $('about').hidden=id!=='about';
 document.querySelectorAll('.portfolio-links a[href^="#"]').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(focus){ $(({home:'hero-heading',work:'work-heading',about:'about-heading'})[id]).focus({preventScroll:true});window.scrollTo(0,0); }
}
let successExit=null;
function finish({focus=false,natural=false}={}){
 if(natural&&inIntro&&!reduced){
  const beat=$('build-success-beat'),rect=beat.getBoundingClientRect(),cover=beat.cloneNode(true);
  cover.removeAttribute('id');
  if(document.body.dataset.introTheme==='dark')cover.dataset.introTheme='dark';
  cover.querySelectorAll('[id]').forEach(node=>{if(node.id!=='success-face')node.removeAttribute('id')});
  const grad=cover.querySelector('#success-face');
  if(grad){grad.id='success-exit-face';cover.querySelector('circle[fill]').setAttribute('fill','url(#success-exit-face)')}
  cover.querySelector('.success-emblem path').style.strokeDashoffset='0';
  Object.assign(cover.style,{position:'fixed',inset:'auto',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',visibility:'visible',opacity:'1',zIndex:'41'});
  document.body.append(cover);successExit=cover;
  const exit=cover.animate([{opacity:1},{opacity:0}],{duration:360,easing:'cubic-bezier(.33,0,.33,1)'});
  const clean=()=>{cover.remove();if(successExit===cover)successExit=null};
  exit.finished.then(clean,clean);
 }
 inIntro=false;playing=false;
 document.body.removeAttribute('data-intro');
 delete document.body.dataset.introTheme;
 displayPage({focus:false});
 render(end);sync();
 if(focus)displayPage({focus:true});
}
function start(){
 if(reduced)return;
 if(successExit){successExit.remove();successExit=null}
 if(routeName()!=='home')history.pushState(null,'','#home');
 inIntro=true;playing=true;
 document.body.dataset.introTheme=$('light-switch').getAttribute('aria-checked')==='true'?'dark':'light';
 document.body.setAttribute('data-intro','');
 displayPage();render(0);sync();preloadReel();
}
function loop(ts){
 if(inIntro&&playing){const dt=last?Math.min(.2,(ts-last)/1000):0;
  if(t+dt>=end)finish({focus:true,natural:true});else render(t+dt);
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
 for(const animation of fixedEntrances)animation.cancel();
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
 // Desktop navigation changes only foreground layers. The artwork is
 // neither hidden nor part of any route animation, even in dark mode.
 if(desktopScene.matches){
  go(false);
  if(reduced||document.hidden)return;
  const selector={
   home:'.reference-copy,.home-capabilities',
   work:'.work-mobile-glass,.work-phone-image,.work-reference-copy',
   about:'.about-pin-glass'
  }[target];
  // Work's glass, mascot, and copy travel together; About already has
  // one wrapper. The fixed scene is not a target of either animation.
  const card=target!=='home';
  const side=toward>0?'calc(100vw + 24px)':'calc(-100vw - 24px)';
  const frames=card
   ? [{translate:side+' 0'},{translate:'none'}]
   : [{opacity:.28,translate:'0 5px'},{opacity:1,translate:'none'}];
  const timing=card
   ? {duration:620,easing:'cubic-bezier(.22,.75,.24,1)'}
   : {duration:280,easing:'cubic-bezier(.22,.63,.3,1)'};
  next.querySelectorAll(selector).forEach(node=>{
   const entrance=node.animate(frames,timing);
   fixedEntrances.add(entrance);
   entrance.finished.then(()=>fixedEntrances.delete(entrance),()=>fixedEntrances.delete(entrance));
  });
  return;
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
