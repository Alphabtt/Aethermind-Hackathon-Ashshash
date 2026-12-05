import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Button, Icon, IconButton } from '../ui.jsx';
import { branchSummary, buildState, ngoTotals, primary, statement } from '../demo.js';
import { bnDigits, fmtMoney } from '../i18n.js';
import { STORY_SOURCE } from './embed.jsx';
import { STORIES, stepActions, storyById } from './stories.js';

const VIEWPORTS = { phone: { w: 390, h: 800 }, laptop: { w: 1280, h: 820 } };
const ROLE_ACCOUNT = {
  borrower: { id: 'MF-1042', route: 'borrower', initials: 'AA', tone: 'blue', label: { bn: 'ঋণগ্রহীতা', en: 'Borrower' } },
  officer: { id: 'FO-201', route: 'officer', initials: 'JH', tone: 'terra', label: { bn: 'মাঠকর্মী', en: 'Field officer' } },
  manager: { id: 'BM-101', route: 'manager/handover', initials: 'FR', tone: 'blue', label: { bn: 'শাখা ম্যানেজার', en: 'Branch manager' } },
  ngo_admin: { id: 'NGO-001', route: 'ngo-admin', initials: 'SY', tone: 'terra', label: { bn: 'হেড অফিস', en: 'Head office' } },
};
const SHORT_NAME = {
  borrower: { bn: 'আমিনার', en: 'Amina’s' },
  officer: { bn: 'জামালের', en: 'Jamal’s' },
  manager: { bn: 'ফারহানার', en: 'Farhana’s' },
  ngo: { bn: 'হেড অফিসের', en: 'Head office’s' },
};
const PEOPLE = {
  amina: { initials: 'AA', tone: 'blue' },
  jamal: { initials: 'JH', tone: 'terra' },
  farhana: { initials: 'FR', tone: 'blue' },
  office: { initials: 'SY', tone: 'terra' },
  rafiqul: { initials: 'RI', tone: 'sage' },
};
const bnNum = (n) => bnDigits(n);
const BN_LETTERS = ['ক', 'খ', 'গ'];
const EN_LETTERS = ['a', 'b', 'c'];

function useMedia(query) {
  const [match, setMatch] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const onChange = () => setMatch(list.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return match;
}

/** Main steps are numbered 1..n; side paths take the previous number plus a letter (3a, 3b). */
function numberSteps(steps) {
  let main = 0;
  let side = 0;
  return steps.map((step) => {
    if (!step.branch) { main += 1; side = 0; return { main, en: String(main), bn: bnNum(main) }; }
    const label = { main, branch: true, en: `${main}${EN_LETTERS[side]}`, bn: `${bnNum(main)}${BN_LETTERS[side]}` };
    side += 1;
    return label;
  });
}

/** What each user's screen shows at this moment: a taka figure plus what it means, like the app's own summary cards. */
function othersNow(state) {
  const amina = statement(state, primary);
  const central = branchSummary(state, 'central');
  const totals = ngoTotals(state);
  const cashReceipt = amina.receipts.find((r) => r.method === 'Cash' && !r.reversedBy);
  const pendingDraft = amina.draft && amina.draft.status === 'pendingConfirm';
  const tk = (n) => fmtMoney(n, 'en');
  const bn = (n) => fmtMoney(n, 'bn');

  const borrower = amina.remaining > 0
    ? { tone: amina.paid > 0 ? 'info' : 'warn', figure: tk(amina.remaining), bn: 'আমিনার বাকি', en: 'Amina still owes' }
    : { tone: 'good', figure: tk(0), bn: `কিস্তি শোধ${cashReceipt ? ` · ${cashReceipt.id}` : ''}`, en: 'Paid in full' };

  const officer = pendingDraft
    ? { tone: 'warn', figure: tk(amina.draft.amount), bn: 'আমিনার কোডের অপেক্ষায়', en: 'Waiting for Amina’s code' }
    : amina.remaining === 0
      ? { tone: 'good', figure: tk(central.cash), bn: 'হাতে নগদ, আমিনার কাছে যেতে হবে না', en: 'Cash collected, no visit needed' }
      : { tone: 'info', figure: tk(amina.remaining), bn: 'আমিনার কাছ থেকে নিতে হবে', en: 'To collect from Amina' };

  const manager = central.closing
    ? { tone: 'good', figure: tk(central.handed ?? 0), bn: 'গোনা শেষ, দিন বন্ধ', en: 'Counted and closed' }
    : central.handed === null
      ? central.cash > 0
        ? { tone: 'info', figure: tk(central.cash), bn: 'নগদ আসার কথা', en: 'Cash expected' }
        : { tone: '', figure: tk(0), bn: 'এখনো নগদ আসেনি', en: 'No cash in yet' }
      : central.variance < 0
        ? { tone: 'warn', figure: `−${tk(Math.abs(central.variance))}`, bn: `গোনা ${bn(central.handed)}, কম পড়েছে`, en: `Counted ${tk(central.handed)}, short` }
        : { tone: 'good', figure: tk(central.handed), bn: 'গোনা টাকা মিলেছে', en: 'Count matched' };

  const ngo = {
    tone: totals.closedCount === totals.totalBranches ? 'good' : '',
    figure: tk(totals.confirmedTotal),
    bn: `মোট আদায় · ${bnNum(totals.closedCount)}/${bnNum(totals.totalBranches)} শাখা বন্ধ`,
    en: `Collected · ${totals.closedCount}/${totals.totalBranches} branches closed`,
  };
  return { borrower, officer, manager, ngo_admin: ngo };
}

function DeviceFrame({ device, route, children }) {
  return <div className={`device device--${device}`}>
    {device === 'laptop' && <div key="bar" className="device__bar">
      <span className="device__dots"><i /><i /><i /></span>
      <span className="device__url">ashshash.app/#/{route}</span>
    </div>}
    {children}
  </div>;
}

export function StoryPage({ storyId, theme, toggleTheme, onExit }) {
  const story = storyById(storyId) ?? STORIES[0];
  const isMobile = useMedia('(max-width: 900px)');
  const reduceMotion = useMedia('(prefers-reduced-motion: reduce)');
  const device = isMobile ? 'phone' : story.device;
  const view = VIEWPORTS[device];
  // The page scrolls natively everywhere (wheel, trackpad, touch), so it behaves the same in Safari,
  // Chrome and on phones. Arrow keys, Page Up/Down and Space move one step at a time.
  useEffect(() => {
    if (isMobile) return undefined;
    let lastStep = -Infinity;
    const step = (dir) => {
      const now = performance.now();
      if (now - lastStep < 350) return;
      lastStep = now;
      // The end card isn't a step, so when it is on screen we are "past" the last step.
      const endTop = document.querySelector('.story-end')?.getBoundingClientRect().top ?? Infinity;
      const current = endTop < innerHeight * 0.5 ? story.steps.length : activeRef.current;
      goToRef.current(Math.max(0, Math.min(story.steps.length, current + dir)));
    };
    function onKey(event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, button, a, [contenteditable]')) return;
      const forward = ['ArrowDown', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey);
      const back = ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey);
      if (!forward && !back) return;
      event.preventDefault();
      step(forward ? 1 : -1);
    }
    window.addEventListener('keydown', onKey);
    stepApi.current = step;
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobile, story]);

  const labels = useMemo(() => numberSteps(story.steps), [story]);
  const mainTotal = labels.filter((l) => !l.branch).length;
  const states = useMemo(
    () => story.steps.map((_, index) => buildState(story.scenario, stepActions(story, index))),
    [story],
  );
  // The ledger once the step has finished (includes commits the frame performs by clicking).
  const afterStates = useMemo(
    () => story.steps.map((_, index) => buildState(story.scenario, stepActions(story, index, true))),
    [story],
  );

  const [activeFor, setActiveFor] = useState({ id: story.id, index: 0 });
  const active = activeFor.id === story.id ? Math.min(activeFor.index, story.steps.length - 1) : 0;
  const setActive = (index) => setActiveFor({ id: story.id, index });
  const [openDetail, setOpenDetail] = useState(() => new Set());
  const [peek, setPeek] = useState(null);
  const [ready, setReady] = useState(0); // increments each time the frame (re)loads
  const [auto, setAuto] = useState(false);
  const [scale, setScale] = useState(0.5);
  const [endOpen, setEndOpen] = useState(false); // phones: the end card replaces the last step
  const [fit, setFit] = useState({ w: 351, h: 360 }); // phones: the app at real size, in the space left
  const mStageRef = useRef(null);
  useEffect(() => { setEndOpen(false); }, [story.id]);
  const swipe = useRef(null);
  const holdScroll = useRef(0); // until when to undo scroll jumps Safari makes after focus moves inside the frame
  const ownScroll = useRef(0); // until when a scroll is the story's own (step buttons, keys, auto-play)

  const frameRef = useRef(null);
  const stageRef = useRef(null);
  const stepRefs = useRef([]);
  const endRef = useRef(null);
  const activeRef = useRef(0);
  activeRef.current = active;
  const goToRef = useRef(() => {});
  const stepApi = useRef(() => {});

  const step = story.steps[active];
  const label = labels[active];
  const others = othersNow(afterStates[active]);
  const shownBefore = useRef(null);
  const changed = (role) => Boolean(shownBefore.current && (shownBefore.current[role].figure !== others[role].figure || shownBefore.current[role].bn !== others[role].bn));
  useEffect(() => { shownBefore.current = others; });
  const otherStories = STORIES.filter((s) => s.id !== story.id);
  const who = SHORT_NAME[story.id];
  const bezel = device === 'phone' ? { x: 24, y: 24 } : { x: 2, y: 38 };
  const fullW = view.w + bezel.x;
  const fullH = view.h + bezel.y;

  useEffect(() => {
    document.title = `${story.name.en} story — Ashshash (আশ্বাস)`;
    window.scrollTo(0, 0);
    setActive(0);
    setPeek(null);
    setOpenDetail(new Set());
  }, [story]);

  // Messages from the embedded app.
  useEffect(() => {
    function onMessage(event) {
      if (event.source !== frameRef.current?.contentWindow || event.data?.source !== STORY_SOURCE) return;
      if (event.data.type === 'ready') setReady((n) => n + 1);
      if (event.data.type === 'focus') holdScroll.current = performance.now() + 700;
      if (event.data.type === 'key') stepApi.current(event.data.dir);
      if (event.data.type === 'detail') {
        setAuto(false);
        setOpenDetail((prev) => new Set(prev).add(activeRef.current));
        goToRef.current(activeRef.current);
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [story]);

  // Drive the embedded app for the active step (or a peek at another role).
  useEffect(() => {
    if (!ready) return;
    const win = frameRef.current?.contentWindow;
    if (!win) return;
    const base = { source: STORY_SOURCE, type: 'apply', theme, lang: 'bi', forwardWheel: !peek };
    const message = peek
      ? { ...base, state: afterStates[active], accountId: ROLE_ACCOUNT[peek].id, route: ROLE_ACCOUNT[peek].route }
      : {
          ...base,
          state: states[active],
          accountId: step.account,
          route: step.route,
          overlay: step.overlay ?? null,
          ops: (step.ops ?? []).map((op) => (typeof op.value === 'function' ? { ...op, value: op.value(states[active]) } : op)),
          highlight: step.highlight ?? null,
          badge: step.badge ? `${label.bn} · ${step.badge.bn}` : `${label.bn} · কেন?`,
        };
    // Wait for scrolling to settle so fast scrolling doesn't replay every step in between.
    const timer = setTimeout(() => win.postMessage(message, '*'), 200);
    return () => clearTimeout(timer);
  }, [ready, active, peek, theme, device, states, afterStates, step, label]);

  useEffect(() => { setPeek(null); }, [active]);

  // Which step is under the reading line.
  useEffect(() => {
    const margin = isMobile ? '-68% 0px -28% 0px' : '-46% 0px -52% 0px';
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
      }
    }, { rootMargin: margin, threshold: 0 });
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [isMobile, story]);

  // Fit the device to the stage.
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => setScale(Math.max(0.2, Math.min(el.clientWidth / fullW, el.clientHeight / fullH, 1)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullW, fullH]);

  // Phones: the app runs at real size (no scaling, so it stays sharp and Safari paints it reliably)
  // in exactly the space left, and scrolls the highlighted part into view on its own.
  useLayoutEffect(() => {
    if (!isMobile) return undefined;
    const el = mStageRef.current;
    if (!el) return undefined;
    const measure = () => {
      const style = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setFit({ w: Math.floor(Math.min(w, 480)), h: Math.floor(el.clientHeight) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile]);

  // Safari: undo the page jump it makes after focus moves inside the frame. Only right after such a focus,
  // only when the story didn't move the page itself, and only a jump no hand scroll makes in one frame.
  useEffect(() => {
    let lastY = scrollY;
    let lastInput = 0;
    const input = () => { lastInput = performance.now(); };
    const onScroll = () => {
      const now = performance.now();
      const jump = scrollY - lastY;
      if (now < holdScroll.current && now > ownScroll.current && (Math.abs(jump) > 250 || (Math.abs(jump) > 120 && now - lastInput > 150))) {
        window.scrollTo({ top: lastY, behavior: 'instant' });
        return;
      }
      lastY = scrollY;
    };
    const opts = { passive: true };
    window.addEventListener('scroll', onScroll, opts);
    for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) window.addEventListener(t, input, opts);
    return () => {
      window.removeEventListener('scroll', onScroll);
      for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) window.removeEventListener(t, input);
    };
  }, []);

  // Auto-scroll for hands-free viewing or screen recording.
  useEffect(() => {
    if (!auto) return;
    const stop = (event) => { if (!event.isTrusted || event.target.closest?.('.mstory-auto')) return; setAuto(false); };
    const timer = setInterval(() => {
      const next = activeRef.current + 1;
      goToRef.current(next);
      if (next >= story.steps.length) setAuto(false);
    }, 4000);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    return () => {
      clearInterval(timer);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [auto, story]);

  // Bring a step's card onto the reading line (below the pinned frame on phones).
  function goTo(index) {
    if (isMobile) {
      if (index >= story.steps.length) { setEndOpen(true); return; }
      setEndOpen(false);
      setActive(Math.max(0, index));
      return;
    }
    const el = index >= story.steps.length ? endRef.current : stepRefs.current[index];
    const card = el?.querySelector('.story-card');
    if (!card) return;
    const behavior = reduceMotion ? 'auto' : 'smooth';
    ownScroll.current = performance.now() + 1200;
    if (!isMobile) { card.scrollIntoView({ block: 'center', behavior }); return; }
    // Phones: the frame is pinned on top, so place the card just under it.
    const stageBottom = stageRef.current?.closest('.story-stage')?.getBoundingClientRect().bottom ?? 0;
    window.scrollTo({ top: scrollY + card.getBoundingClientRect().top - stageBottom - 16, behavior });
  }
  goToRef.current = goTo;

  function toggleDetail(index) {
    setOpenDetail((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index); else next.add(index);
      return next;
    });
  }

  const progress = label.branch
    ? { bn: `ধাপ ${label.bn.slice(0, -1)}-এর পাশের পথ`, en: `Side path after step ${label.main}` }
    : { bn: `ধাপ ${label.bn}/${bnNum(mainTotal)}`, en: `Step ${label.en} of ${mainTotal}` };

  if (isMobile) {
    const isOpen = openDetail.has(active);
    const back = () => goTo(endOpen ? story.steps.length - 1 : active - 1);
    const next = () => goTo(active + 1);
    const onTouchStart = (e) => { const t = e.touches[0]; swipe.current = { x: t.clientX, y: t.clientY }; };
    const onTouchEnd = (e) => {
      const start = swipe.current; swipe.current = null;
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x; const dy = t.clientY - start.y;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0 && !endOpen) next(); else if (dx > 0 && (active > 0 || endOpen)) back();
    };
    return <div className="mstory" data-device="phone">
      <header className="mstory-top">
        <div className="mstory-top__row">
          <IconButton icon="arrow" label="All stories" className="mstory-back" onClick={onExit} />
          <Avatar initials={story.initials} tone={story.tone} />
          <span className="mstory-top__name">
            <b>{who.en} story</b>
            <small>{endOpen ? 'The end' : <><span lang="bn">{progress.bn}</span> · {progress.en}</>}</small>
          </span>
          <IconButton icon={auto ? 'close' : 'bolt'} label={auto ? 'Stop auto-play' : 'Auto-play'} className={`mstory-auto ${auto ? 'is-on' : ''}`} onClick={() => setAuto((v) => !v)} />
          <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label="Switch theme" className="mstory-theme" onClick={(event) => toggleTheme(event.currentTarget)} />
        </div>
        <nav className="mstory-bars" aria-label="Story steps">
          {story.steps.map((st, i) => (
            <button key={i} type="button" aria-label={`${labels[i].en}. ${st.title.en}`} aria-current={i === active && !endOpen ? 'step' : undefined}
              className={`mstory-bar ${labels[i].branch ? 'mstory-bar--branch' : ''} ${i < active || endOpen ? 'is-done' : ''} ${i === active && !endOpen ? 'is-active' : ''}`}
              onClick={() => goTo(i)}><span /></button>
          ))}
        </nav>
      </header>

      <div className="mstory-screen" ref={mStageRef} aria-label="Live app preview">
        <div className="mstory-screen__clip" style={{ width: fit.w, height: fit.h }}>
          <iframe key="frame" ref={frameRef} title="Ashshash live app preview" src={`${location.pathname}?embed=1&bare=1#/`}
            style={{ width: fit.w, height: fit.h }} />
        </div>
      </div>

      <section className="mstory-sheet" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} aria-live="polite">
        <div className="mstory-text" key={endOpen ? 'end' : active}>
          {endOpen ? <>
            <h2 lang="bn">{who.bn} গল্প এখানেই শেষ</h2>
            <p className="mstory-en"><b>That’s {who.en} story.</b> See how the same installment looks to everyone else.</p>
            <div className="story-next">
              {otherStories.map((o) => (
                <a key={o.id} className="story-next__item" href={`#/story/${o.id}`}>
                  <Avatar initials={o.initials} tone={o.tone} />
                  <span><b lang="bn">{o.roleLabel.bn}</b><small>{o.roleLabel.en} · {o.name.en.split(' (')[0]}</small></span>
                  <Icon name="right" size={16} />
                </a>
              ))}
            </div>
          </> : <>
            {label.branch && <span className="story-card__aside"><span lang="bn">সবার বেলায় ঘটে না</span> · Not everyone</span>}
            <h2 lang="bn">{step.title.bn}</h2>
            <p lang="bn">{step.body.bn}</p>
            <p className="mstory-en"><b>{step.title.en}.</b> {step.body.en}</p>
            <button type="button" className="story-card__why" aria-expanded={isOpen} onClick={() => toggleDetail(active)}>
              {isOpen ? 'লুকান · Hide' : 'কেন দরকার? · Why?'}
            </button>
            {isOpen && <p className="story-card__note"><span lang="bn">{step.detail.why.bn}</span> <span>{step.detail.why.en}</span></p>}
          </>}
        </div>
        <div className="mstory-nav">
          <Button variant="soft-blue" className="mstory-nav__back" disabled={active === 0 && !endOpen} onClick={back}>
            <span className="mstory-flip"><Icon name="right" size={16} /></span><span className="mstory-nav__label"><span lang="bn">আগে</span><span className="mstory-nav__en"> · Back</span></span>
          </Button>
          {!endOpen && <Button variant="blue" className="mstory-nav__next" onClick={next}>
            <span className="mstory-nav__label"><span lang="bn">{active === story.steps.length - 1 ? 'শেষ' : 'পরের ধাপ'}</span><span className="mstory-nav__en"> · {active === story.steps.length - 1 ? 'Finish' : 'Next'}</span></span><Icon name="right" size={16} />
          </Button>}
        </div>
      </section>
    </div>;
  }

  return <div className="story" data-device={device}>
    <header className="story-top">
      <div className="story-top__row">
        <button type="button" className="story-back" onClick={onExit}>
          <Icon name="arrow" size={16} /><span>সব গল্প · All stories</span>
        </button>
        <div className="story-top__who">
          <Avatar initials={story.initials} tone={story.tone} />
          <span className="story-top__name"><b>{story.name.en}</b><small lang="bn">{story.name.bn} · {story.roleLabel.bn}</small></span>
        </div>
        <div className="story-top__tools">
          <Button variant={auto ? 'terra' : 'soft-blue'} icon={auto ? 'close' : 'bolt'} onClick={() => setAuto((v) => !v)}>
            {auto ? <><span className="story-auto__bn">থামুন · </span>Stop</> : <><span className="story-auto__bn">নিজে চলুক · </span>Auto-scroll</>}
          </Button>
          <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label="Switch theme" onClick={(event) => toggleTheme(event.currentTarget)} />
        </div>
      </div>
      <nav className="story-dots" aria-label="Story steps">
        {story.steps.map((s, i) => (
          <button key={i} type="button"
            className={`story-dot ${labels[i].branch ? 'story-dot--branch' : ''} ${i === active ? 'is-active' : ''} ${i < active ? 'is-done' : ''}`}
            aria-current={i === active ? 'step' : undefined} title={`${labels[i].en}. ${s.title.en}`} onClick={() => goTo(i)}>
            <span>{labels[i].en}</span>
          </button>
        ))}
        <span className="story-dots__label"><span lang="bn">{progress.bn}</span> · {progress.en}: {step.title.en}</span>
      </nav>
    </header>

    <div className="story-grid">
      <ol className="story-steps">
        {story.steps.map((s, i) => {
          const isOpen = openDetail.has(i);
          const l = labels[i];
          return <li key={i} data-index={i} ref={(el) => { stepRefs.current[i] = el; }}
            className={`story-step ${l.branch ? 'story-step--branch' : ''} ${i === active ? 'is-active' : ''} ${i < active ? 'is-done' : ''}`}>
            <span className="story-step__num" aria-hidden="true">{l.en}</span>
            <article className="story-card" onClick={() => goTo(i)}>
              {l.branch && <span className="story-card__aside"><span lang="bn">সবার বেলায় ঘটে না</span> · Not everyone</span>}
              <h2 lang="bn">{s.title.bn}</h2>
              <p lang="bn">{s.body.bn}</p>
              {s.who && <p className="story-who">
                {s.who.map((w, k) => <React.Fragment key={k}>
                  {k > 0 && <span className="story-who__arrow" aria-hidden="true">→</span>}
                  <span className="story-who__item">
                    <Avatar initials={PEOPLE[w.person].initials} tone={PEOPLE[w.person].tone} />
                    <span lang="bn">{w.bn}</span>
                  </span>
                </React.Fragment>)}
              </p>}
              <p className="story-card__en"><b>{s.title.en}.</b> {s.body.en}</p>
              <button type="button" className="story-card__why" aria-expanded={isOpen}
                onClick={(event) => { event.stopPropagation(); toggleDetail(i); }}>
                {isOpen ? 'লুকান · Hide' : 'কেন দরকার? · Why?'}
              </button>
              {isOpen && <p className="story-card__note"><span lang="bn">{s.detail.why.bn}</span> <span>{s.detail.why.en}</span></p>}
            </article>
          </li>;
        })}
        <li className="story-end" ref={endRef}>
          <article className="story-card story-card--end">
            <h2 lang="bn">{who.bn} গল্প এখানেই শেষ</h2>
            <p lang="bn">একই কিস্তি বাকিদের পর্দায় কেমন দেখায়, সেটাও দেখে নিন।</p>
            <p className="story-card__en"><b>That’s {who.en} story.</b> See how the same installment looks to everyone else.</p>
            <div className="story-next">
              {otherStories.map((s) => (
                <a key={s.id} className="story-next__item" href={`#/story/${s.id}`}>
                  <Avatar initials={s.initials} tone={s.tone} />
                  <span><b lang="bn">{s.roleLabel.bn}</b><small>{s.roleLabel.en} · {s.name.en.split(' (')[0]}</small></span>
                  <Icon name="right" size={16} />
                </a>
              ))}
            </div>
          </article>
        </li>
      </ol>

      <aside className="story-stage" aria-label="Live app preview">
        <div className="story-stage__frame" ref={stageRef}>
          <div className="story-device-wrap" style={{ width: fullW * scale, height: fullH * scale }}>
            <div style={{ width: fullW, height: fullH, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              <DeviceFrame device={device} route={peek ? ROLE_ACCOUNT[peek].route : step.route}>
                <iframe key="frame" ref={frameRef} title="Ashshash live app preview" src={`${location.pathname}?embed=1#/`}
                  style={{ width: view.w, height: view.h }} />
              </DeviceFrame>
            </div>
          </div>
        </div>

        <section className="story-screens" aria-label="Every user's screen right now">
          <div className="story-screens__head">
            <span className="quick-accounts__label"><span lang="bn">এই মুহূর্তে কার পর্দায় কী</span> · On each screen right now</span>
            {peek
              ? <button type="button" className="link-button" onClick={() => setPeek(null)}>← <span lang="bn">গল্পে ফিরুন</span> · Back to the story</button>
              : <span className="quick-accounts__label" lang="bn">কার্ডে চাপলে তাঁর পর্দা দেখাবে</span>}
          </div>
          <div className="kpi-grid kpi-grid--4 story-screens__grid">
            {Object.entries(ROLE_ACCOUNT).map(([role, meta]) => {
              const o = others[role];
              const self = role === story.role;
              return <button key={role} type="button"
                className={`kpi-card kpi-card--btn ${o.tone ? `kpi-card--${o.tone}` : ''} ${self ? 'is-self' : ''} ${peek === role ? 'is-peek' : ''}`}
                aria-pressed={peek === role}
                onClick={() => setPeek(peek === role || (self && !peek) ? null : role)}>
                <small>{meta.label.bn} · {meta.label.en}{self && <em lang="bn"> (এই গল্প)</em>}</small>
                <strong key={`${o.figure}|${o.bn}`} className={changed(role) ? 'is-changed' : ''}>{o.figure}</strong>
                <span lang="bn">{o.bn}</span>
                <span>{o.en}</span>
              </button>;
            })}
          </div>
        </section>
      </aside>
    </div>
  </div>;
}

/** Four story cards for the landing page; follows the page's language switch. */
export function StoryCards({ lang = 'bi' }) {
  const bn = lang !== 'en';
  const en = lang !== 'bn';
  const pair = (b, e) => (bn && en ? `${b} · ${e}` : bn ? b : e);
  return <section className="story-cards" aria-label="Guided stories">
    <div className="story-cards__head">
      <span className="quick-accounts__label">{pair('গল্পে দেখুন', 'Watch how it works')}</span>
      <h2>{bn && <span lang="bn">একটি কিস্তি, চারজন মানুষ</span>}{bn && en && ' · '}{en && 'One installment, four people'}</h2>
      <p>{bn && <span lang="bn">প্রতিটি গল্প লগইন থেকে শুরু হয়, তারপর স্ক্রল করলে ধাপে ধাপে আসল অ্যাপটা দেখা যায়।</span>}{bn && en && ' · '}{en && 'Each story starts at sign-in, then walks through the real app as you scroll.'}</p>
    </div>
    <div className="story-cards__grid">
      {STORIES.map((story, i) => (
        <a key={story.id} className={`story-pick story-pick--${story.tone}`} href={`#/story/${story.id}`}>
          <span className="story-pick__num">{i + 1}</span>
          <Avatar initials={story.initials} tone={story.tone} />
          <b>{en ? story.roleLabel.en : <span lang="bn">{story.roleLabel.bn}</span>}{bn && en && <small lang="bn"> · {story.roleLabel.bn}</small>}</b>
          <span className="story-pick__name">{en ? story.name.en : story.name.bn}</span>
          {bn && <p lang="bn">{story.summary.bn}</p>}
          {en && <p className={bn ? 'story-pick__en' : ''}>{story.summary.en}</p>}
          <span className="story-pick__go">▶ {pair('গল্পটা দেখুন', 'Watch the story')}</span>
        </a>
      ))}
    </div>
  </section>;
}
