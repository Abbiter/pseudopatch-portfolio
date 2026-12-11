(() => {
 'use strict';

 const work = document.querySelector('#home .site-actions a[href="#work"]');
 const creator = document.querySelector('#home .site-actions a[href="#about"]');
 if (!work || !creator) return;

 const body = document.body;
 const root = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 // Ephemeral interface state only. Never read cookies or send events off the page.
 const storageKey = 'pseudopatch-home-guidance-v1';
 const keys = ['homePresented','workChosen','workReached','aboutSeen','creatorShown'];
 let stored;
 try { stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null'); } catch {}
 const state = Object.fromEntries(keys.map(key => [key, stored?.[key] === true]));
 let timer = 0, active = null;

 function remember(key) {
  if (state[key]) return;
  state[key] = true;
  try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
 }
 function stop() {
  clearTimeout(timer);
  timer = 0;
  active?.remove();
  active = null;
 }
 function homeIsReady() {
  return body.dataset.route === 'home' &&
   !body.hasAttribute('data-intro') &&
   !root.hasAttribute('data-site-loading') &&
   !document.hidden && !reduced.matches;
 }
 function drawCue(anchor, laps) {
  const bounds = anchor.getBoundingClientRect();
  if (bounds.height <= 0 || bounds.width <= 0 || bounds.bottom < 0 ||
      bounds.top > innerHeight) return false;
  const ns = 'http://www.w3.org/2000/svg';
  const outline = document.createElementNS(ns, 'svg');
  const stroke = document.createElementNS(ns, 'rect');
  outline.classList.add('cta-guidance');
  outline.setAttribute('viewBox', '0 0 ' + (bounds.width + 10) + ' ' + (bounds.height + 10));
  outline.setAttribute('aria-hidden', 'true');
  outline.setAttribute('focusable', 'false');
  outline.style.setProperty('--cue-laps', String(laps));
  stroke.setAttribute('x', '1.75');
  stroke.setAttribute('y', '1.75');
  stroke.setAttribute('width', String(bounds.width + 6.5));
  stroke.setAttribute('height', String(bounds.height + 6.5));
  stroke.setAttribute('rx', String((bounds.height + 6.5) / 2));
  stroke.setAttribute('pathLength', '1');
  outline.append(stroke);
  stroke.addEventListener('animationend', () => {
   outline.remove();
   if (active === outline) active = null;
  }, { once:true });
  active = outline;
  anchor.append(outline);
  return true;
 }
 function sync() {
  const firstHome = !state.homePresented;
  if (body.dataset.route === 'work' && state.workChosen) remember('workReached');
  if (body.dataset.route === 'about') remember('aboutSeen');
  if (!homeIsReady()) { stop(); return; }
  if (timer || active) return;
  const forCreator = state.workReached && !state.aboutSeen && !state.creatorShown;
  if (!firstHome && !forCreator) return;
  remember('homePresented');
  if (!forCreator && state.workChosen) return;
  timer = setTimeout(() => {
   timer = 0;
   if (!homeIsReady()) return;
   if (forCreator) {
    if (!state.aboutSeen && !state.creatorShown && drawCue(creator, 1)) remember('creatorShown');
   } else if (!state.workChosen) {
    drawCue(work, 2);
   }
  }, 360);
 }
 work.addEventListener('click', event => {
  if (!event.defaultPrevented && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
   remember('workChosen');
   stop();
  }
 });
 creator.addEventListener('click', stop);
 const changes = new MutationObserver(sync);
 changes.observe(body, {attributes:true, attributeFilter:['data-route','data-intro']});
 changes.observe(root, {attributes:true, attributeFilter:['data-site-loading']});
 reduced.addEventListener?.('change', sync);
 document.addEventListener('visibilitychange', sync);
 window.addEventListener('resize', () => { if (active) stop(); }, {passive:true});
 sync();
})();
