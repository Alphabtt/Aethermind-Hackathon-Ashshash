// Runs inside the story frame (index.html?embed=1). The parent story page posts one
// "apply" message per step; this controller loads that step's ledger, signs in the
// right account, opens any drawer, plays the scripted UI actions and moves a spotlight.
// It avoids tearing the screen down when only the data changes, so scrolling stays smooth.
import { useEffect } from 'react';
import { accountById, getDemo, replaceDemo, signInAccount, signOutAccount } from '../demo.js';
import { setLang } from '../i18n.js';

export const STORY_SOURCE = 'ashshash-story';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Find an element: { sel } or { sel, text } (smallest matching element containing the text). */
export function findTarget(spec, root = document) {
  if (!spec) return null;
  const scope = spec.inDialog ? (root.querySelector('dialog[open]') ?? root) : root;
  if (!spec.text) return scope.querySelector(spec.sel);
  const needle = spec.text.toLowerCase();
  let best = null;
  for (const el of scope.querySelectorAll(spec.sel ?? '*')) {
    const text = (el.textContent ?? '').toLowerCase();
    if (!text.includes(needle)) continue;
    if (!best || text.length < (best.textContent ?? '').length) best = el;
  }
  return best;
}

async function waitFor(spec, timeout = 2500) {
  const start = performance.now();
  while (performance.now() - start < timeout) {
    const el = findTarget(spec);
    if (el) return el;
    await wait(60);
  }
  return null;
}

// scrollIntoView() inside an iframe also scrolls the parent page, so scroll only within this document.
function centerInView(el) {
  const behavior = calm() ? 'auto' : 'smooth';
  let scrolledY = false;
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    const rect = el.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    const left = /(auto|scroll)/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 2
      ? node.scrollLeft + rect.left - box.left - Math.max(0, (node.clientWidth - rect.width) / 2) : null;
    const top = !scrolledY && /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 2
      ? node.scrollTop + rect.top - box.top - Math.max(0, (node.clientHeight - rect.height) / 2) : null;
    if (left !== null || top !== null) {
      node.scrollTo({ left: left ?? node.scrollLeft, top: top ?? node.scrollTop, behavior });
      if (top !== null) scrolledY = true;
    }
  }
  if (scrolledY || el.closest('dialog[open]')) return;
  const rect = el.getBoundingClientRect();
  window.scrollTo({ top: Math.max(0, scrollY + rect.top - Math.max(80, (innerHeight - rect.height) / 2)), behavior });
}

function setNativeValue(el, value) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

// ---- Spotlight: one ring that glides from target to target ----
let spot = null;
let spotTarget = null;
let spotLoop = 0;
let spotUntil = 0; // keep following the target until this time, then idle

function wakeSpot(ms = 1200) {
  spotUntil = Math.max(spotUntil, performance.now() + ms);
  if (spot && spotTarget && !spotLoop) spotLoop = requestAnimationFrame(spot.tick);
}

function hideSpot() {
  spot?.classList.remove('is-on');
  spotTarget = null;
  cancelAnimationFrame(spotLoop);
  spotLoop = 0;
}

function removeSpot() {
  cancelAnimationFrame(spotLoop);
  spotLoop = 0;
  spot?.remove();
  spot = null;
  spotTarget = null;
}

function showSpot(el, label) {
  const host = el.closest('dialog[open]') ?? document.body;
  if (!spot || spot.parentElement !== host) {
    removeSpot();
    spot = document.createElement('div');
    spot.className = 'story-spot';
    spot.innerHTML = '<div class="story-spot__ring"></div><button type="button" class="story-spot__badge" title="More detail"></button>';
    spot.lastChild.addEventListener('click', () => parent.postMessage({ source: STORY_SOURCE, type: 'detail' }, '*'));
    host.appendChild(spot);
    const ring = spot.firstChild;
    const badge = spot.lastChild;
    const tick = () => {
      if (!spot) return;
      if (spotTarget?.isConnected) {
        const r = spotTarget.getBoundingClientRect();
        const pad = 6;
        ring.style.transform = `translate(${r.left - pad}px, ${r.top - pad}px)`;
        ring.style.width = `${r.width + pad * 2}px`;
        ring.style.height = `${r.height + pad * 2}px`;
        badge.style.transform = `translate(${Math.max(4, r.left - pad - 4)}px, ${Math.max(4, r.top - pad - 30)}px)`;
      } else {
        hideSpot();
        return;
      }
      spotLoop = performance.now() < spotUntil ? requestAnimationFrame(tick) : 0;
    };
    spot.tick = tick;
  }
  spotTarget = el;
  wakeSpot(1500);
  spot.lastChild.textContent = label;
  requestAnimationFrame(() => spot?.classList.add('is-on'));
}

async function typeInto(el, value, token) {
  el.focus({ preventScroll: true });
  setNativeValue(el, '');
  for (let i = 1; i <= value.length; i += 1) {
    if (token !== current) return;
    setNativeValue(el, value.slice(0, i));
    await wait(45);
  }
}

let current = 0;
let shown = { accountId: undefined, route: undefined, overlayKey: null };
let forwardWheel = true;

function resolveOverlay(overlay, state) {
  if (!overlay) return null;
  if (overlay.receiptId) {
    const receipt = state.transactions.find((t) => t.id === overlay.receiptId);
    return receipt ? { ...overlay, receipt } : null;
  }
  return overlay;
}

function fade(from, to, duration) {
  if (calm()) return Promise.resolve();
  return document.documentElement.animate([{ opacity: from }, { opacity: to }], { duration, easing: 'ease', fill: 'forwards' }).finished.catch(() => {});
}

async function apply(msg, setOverlay) {
  current += 1;
  const token = current;
  forwardWheel = msg.forwardWheel !== false;

  const sameScreen = msg.accountId === shown.accountId && msg.route === shown.route;
  const overlay = resolveOverlay(msg.overlay, msg.state);
  const overlayKey = overlay ? `${overlay.type}:${overlay.id ?? ''}:${overlay.receiptId ?? ''}` : null;
  // Re-open a drawer only if it changed, or if this step replays actions inside it.
  const reopen = overlayKey !== shown.overlayKey || Boolean(overlay && msg.ops?.length);

  if (!sameScreen) {
    hideSpot();
    await fade(1, 0.15, 140);
    if (token !== current) { void fade(0.15, 1, 1); return; }
  }
  if (reopen && shown.overlayKey) setOverlay(null);

  if (msg.theme) document.documentElement.dataset.theme = msg.theme;
  if (msg.lang) setLang(msg.lang);
  replaceDemo(msg.state);

  if (!sameScreen) {
    const route = `#/${msg.route ?? ''}`;
    if (msg.accountId) {
      if (location.hash !== route) history.replaceState(null, '', route);
      signInAccount(accountById(msg.accountId, getDemo()));
    } else {
      signOutAccount();
      history.replaceState(null, '', route);
    }
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    shown = { accountId: msg.accountId, route: msg.route, overlayKey: null };
    await frames();
    window.scrollTo(0, 0);
  }

  const opening = Boolean(overlay) && (reopen || !sameScreen);
  if (opening) {
    await frames();
    if (token !== current) return;
    setOverlay(overlay);
  } else if (!overlay && shown.overlayKey) {
    setOverlay(null);
  }
  shown.overlayKey = overlayKey;

  if (!sameScreen) void fade(0.15, 1, 260);
  await wait(opening ? 360 : 60);
  if (token !== current) return;

  for (const op of msg.ops ?? []) {
    if (token !== current) return;
    const el = await waitFor(op.target);
    if (!el) continue;
    centerInView(el);
    await wait(200);
    if (op.do === 'type') await typeInto(el, String(op.value), token);
    else if (op.do === 'click') { el.click(); await frames(); }
    await wait(op.pause ?? 240);
  }

  if (token !== current) return;
  // Hand keyboard focus back to the story page so arrow keys keep stepping.
  if (forwardWheel && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  if (forwardWheel) try { parent.focus(); } catch { /* cross-origin parent */ }
  if (!msg.highlight) { hideSpot(); return; }
  const target = await waitFor(msg.highlight);
  if (token !== current) return;
  if (!target) { hideSpot(); return; }
  centerInView(target);
  showSpot(target, msg.badge ?? 'ⓘ');
}

export function StoryEmbed({ setOverlay }) {
  useEffect(() => {
    document.documentElement.classList.add('is-story-embed');
    // Phone story pager: no bottom tab bar, every pixel goes to the screen being explained.
    if (new URLSearchParams(location.search).has('bare')) document.documentElement.classList.add('is-story-bare');
    function onMessage(event) {
      // Safari doesn't always report event.source as `parent` inside this frame, so accept
      // same-origin messages too (the story page and this frame share an origin).
      if (event.data?.source !== STORY_SOURCE || (event.source !== parent && event.origin !== location.origin)) return;
      if (event.data.type === 'apply') void apply(event.data, setOverlay);
    }
    function onKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(event.key)) return;
      event.preventDefault();
      parent.postMessage({ source: STORY_SOURCE, type: 'key', dir: ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey) ? -1 : 1 }, '*');
    }
    const onScrollOrResize = () => wakeSpot(400);
    // Safari scrolls the story page a moment after focus moves in here (to "reveal" the frame).
    // Tell the story page, so it can undo that jump.
    const onFocusIn = () => parent.postMessage({ source: STORY_SOURCE, type: 'focus' }, '*');
    window.addEventListener('focusin', onFocusIn);
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true });
    window.addEventListener('resize', onScrollOrResize);
    parent.postMessage({ source: STORY_SOURCE, type: 'ready' }, '*');
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [setOverlay]);
  return null;
}
