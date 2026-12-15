(() => {
 'use strict';

 const work = document.querySelector('#home .site-actions a[href="#work"]');
 const creator = document.querySelector('#home .site-actions a[href="#about"]');
 if (!work || !creator) return;
 const tabs = document.querySelector('#about .about-pin-steps');
 const nextTab = tabs?.querySelector('[data-about-step="1"]');

 const body = document.body;
 const root = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 // Ephemeral interface state only. Never read cookies or send events off the page.
 const storageKey = 'pseudopatch-home-guidance-v2';
 const keys = ['homePresented','workReached','aboutSeen','creatorShown','aboutTabsHinted'];
 const routes = ['home','work','about'];
 const state = {};
 let lastRoute, timer = 0, active = null, tabsVisible = !('IntersectionObserver' in window);

 function hydrate() {
  let stored;
  try { stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null'); } catch {}
  if (!stored) return;
  for (const key of keys) state[key] = state[key] || stored[key] === true;
  if (routes.includes(stored.lastRoute)) lastRoute = stored.lastRoute;
 }
 function save() {
  try { sessionStorage.setItem(storageKey, JSON.stringify({ ...state, lastRoute })); } catch {}
 }
 function remember(key) {
  if (!state[key]) { state[key] = true; save(); }
 }
 hydrate();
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
  const thread = document.createElementNS(ns, 'rect');
  const pin = document.createElementNS(ns, 'path');
  const arrow = document.createElementNS(ns, 'path');
  outline.classList.add('cta-guidance');
  const reference = anchor === creator ? work.getBoundingClientRect() : bounds;
  const forTab = anchor === nextTab;
  const pad = forTab ? 2 : 5;
  const width = reference.width + pad * 2, height = reference.height + pad * 2;
  if (forTab) outline.classList.add('tab-guidance');
  if (anchor === creator) {
   // Match the Work cue in CSS pixels, even if this text link has a different hit box.
   const label = document.createRange();
   label.selectNodeContents(anchor);
   const text = label.getBoundingClientRect();
   const centerX = text.width ? (text.left + text.right) / 2 : (bounds.left + bounds.right) / 2;
   const maxLeft = Math.max(1, innerWidth - width - 1);
   const nearWork = Math.min(maxLeft, reference.right + 2);
   const left = Math.min(maxLeft, Math.max(nearWork, centerX - width / 2));
   outline.style.inset = ((bounds.height - height) / 2) + 'px auto auto ' + (left - bounds.left) + 'px';
   outline.style.width = width + 'px';
   outline.style.height = height + 'px';
  }
  outline.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  outline.setAttribute('aria-hidden', 'true');
  outline.setAttribute('focusable', 'false');
  outline.style.setProperty('--cue-laps', String(laps));
  outline.style.setProperty('--cue-finish', ((laps - 1) * 1.48 + .84) + 's');
  thread.classList.add('cue-thread');
  thread.setAttribute('x', '1.75');
  thread.setAttribute('y', '1.75');
  thread.setAttribute('width', String(width - 3.5));
  thread.setAttribute('height', String(height - 3.5));
  thread.setAttribute('rx', String(forTab ? 10 : (height - 3.5) / 2));
  thread.setAttribute('pathLength', '1');

  function clearOutline() {
   outline.remove();
   if (active === outline) active = null;
  }
  if (forTab) {
   outline.append(thread);
   thread.addEventListener('animationend', clearOutline, { once:true });
   active = outline;
   anchor.append(outline);
   return true;
  }

  // A drafting stroke curls back toward the action, not the adjacent link.
  const x = Math.round(width * .67), y = height + 12;
  pin.classList.add('cue-datum');
  pin.setAttribute('d', 'M'+(x-26)+' '+y+'h3');
  arrow.classList.add('cue-arrow');
  arrow.setAttribute('d','M'+(x-18)+' '+y+'h9q9 0 9-9v-2m-4 4l4-4 4 4');
  arrow.setAttribute('pathLength','1');
  outline.append(thread, pin, arrow);
  arrow.addEventListener('animationend', clearOutline, { once:true });
  active = outline;
  anchor.append(outline);
  return true;
 }
 function aboutIsReady() {
  return nextTab && tabsVisible && body.dataset.route === 'about' &&
   !body.hasAttribute('data-intro') && !root.hasAttribute('data-site-loading') &&
   !document.hidden && !reduced.matches &&
   tabs.querySelector('[aria-current="step"]')?.dataset.aboutStep === '0';
 }
 function nudgeAbout() {
  if (!aboutIsReady()) { stop(); return; }
  if (timer || active || state.aboutTabsHinted) return;
  timer = setTimeout(() => {
   timer = 0;
   if (aboutIsReady() && !state.aboutTabsHinted && drawCue(nextTab, 2)) remember('aboutTabsHinted');
  }, 560);
 }
 function sync() {
  const firstHome = !state.homePresented;
  const route = body.dataset.route;
  if (routes.includes(route) && route !== lastRoute) {
   stop();
   if (lastRoute === 'home' && route === 'work') state.workReached = true;
   if (route === 'about') state.aboutSeen = true;
   lastRoute = route;
   save();
  }
  if (route === 'about') { nudgeAbout(); return; }
  if (!homeIsReady()) { stop(); return; }
  if (timer || active) return;
  const forCreator = state.workReached && !state.aboutSeen && !state.creatorShown;
  if (!firstHome && !forCreator) return;
  remember('homePresented');

  timer = setTimeout(() => {
   timer = 0;
   if (!homeIsReady()) return;
   if (forCreator) {
    if (!state.aboutSeen && !state.creatorShown && drawCue(creator, 1)) remember('creatorShown');
   } else {
    drawCue(work, 2);
   }
  }, 360);
 }
 if (tabs && nextTab) {
  const considered = () => {
   if (body.dataset.route !== 'about') return;
   remember('aboutTabsHinted');
   stop();
  };
  tabs.addEventListener('pointerdown', considered, {passive:true});
  tabs.addEventListener('focusin', considered);
  new MutationObserver(() => {
   const pane = tabs.querySelector('[aria-current="step"]');
   if (pane && pane.dataset.aboutStep !== '0') considered();
  }).observe(tabs, {attributes:true, subtree:true, attributeFilter:['aria-current']});
  if ('IntersectionObserver' in window) {
   new IntersectionObserver(([entry]) => {
    tabsVisible = entry.isIntersecting && entry.intersectionRatio >= .75;
    if (body.dataset.route === 'about') sync();
   }, {threshold:.75}).observe(nextTab);
  }
 }
 work.addEventListener('click', stop);
 creator.addEventListener('click', stop);
 window.addEventListener('pageshow', event => { if (event.persisted) { hydrate(); sync(); } });
 const changes = new MutationObserver(sync);
 changes.observe(body, {attributes:true, attributeFilter:['data-route','data-intro']});
 changes.observe(root, {attributes:true, attributeFilter:['data-site-loading']});
 reduced.addEventListener?.('change', sync);
 document.addEventListener('visibilitychange', sync);
 window.addEventListener('resize', () => { if (active) stop(); }, {passive:true});
 sync();
})();
