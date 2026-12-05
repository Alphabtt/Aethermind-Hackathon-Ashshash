import React, { useId, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { bnDigits, fmtMoney, tr } from './i18n.js';

const glyphs = {
  home: <path d="m3.5 10 8.5-7 8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5A1.5 1.5 0 0 1 3.5 19z" />,
  nodes: <><circle cx="5.5" cy="12" r="2.5" /><circle cx="18.5" cy="6" r="2.5" /><circle cx="18.5" cy="18" r="2.5" /><path d="M8 12h3.5c1.5 0 2-1 2.5-2.5S15 6 16 6M11.5 12c1.5 0 2 1 2.5 2.5S15 18 16 18" /></>,
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  chart: <path d="M4 19h16M7 15v-4m5 4V6m5 9V9" />,
  users: <><circle cx="9" cy="8" r="3" /><path d="M2.5 19a6.5 6.5 0 0 1 13 0M16 5a3 3 0 0 1 0 6m2 2.5a5.5 5.5 0 0 1 3.5 5.5" /></>,
  alert: <><path d="M12 4 3.4 19h17.2zM12 9.5v4" /><path d="M12 16.5h.01" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3 9.5h18M6.5 15h4" /></>,
  book: <><path d="M5 3.5h13a1.5 1.5 0 0 1 1.5 1.5v15.5h-13A2.5 2.5 0 0 1 4 18V5a1.5 1.5 0 0 1 1-1.5ZM4 17h15.5M8 7.5h7M8 11h5" /></>,
  wallet: <><path d="M19.5 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h13.5v7a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3V7m16.5 5h-4a1.5 1.5 0 0 0 0 3h4" /></>,
  cash: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 12h.01m11 0h.01" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.4 9a2.6 2.6 0 0 1 5.2 0c0 1.8-2.6 2.1-2.6 4M12 16.4h.01" /></>,
  gear: <><path d="M9.5 3.5h5l.6 2.4 2 .9 2.2-.8 2.5 4.3-1.7 1.7v1.7l1.3 1.6-2.5 4.3-2.2-.6-1.6.8-.6 2.2h-5l-.6-2.2-1.7-.9-2.2.7-2.5-4.3L4 13.6v-1.8l-1.6-1.6 2.4-4.3 2.3.8 1.8-.9z" /><circle cx="12" cy="12.5" r="3" /></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1.4" /><rect x="14" y="4" width="6" height="6" rx="1.4" /><rect x="4" y="14" width="6" height="6" rx="1.4" /><rect x="14" y="14" width="6" height="6" rx="1.4" /></>,
  search: <><circle cx="10.6" cy="10.6" r="5.6" /><path d="m14.8 14.8 4.7 4.7" /></>,
  moon: <path d="M20.5 14.4A8.5 8.5 0 0 1 9.6 3.5 8.6 8.6 0 1 0 20.5 14.4Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" /></>,
  bell: <path d="M5 17h14l-1.8-3v-4a5.2 5.2 0 0 0-10.4 0v4zM10 20a2.2 2.2 0 0 0 4 0" />,
  down: <path d="m6 9 6 6 6-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  right: <path d="M4.5 12h15m-6-6 6 6-6 6" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
  check: <path d="m5.2 12.2 4.1 4.1 9.3-9.2" />,
  bolt: <path d="m13.5 2.8-8 10.4h6l-1 8 8-10.4h-6z" />,
  receipt: <><path d="M5 3.5 8.5 5l3.5-1.5L15.5 5 19 3.5v17l-3.5-1.5-3.5 1.5L8.5 19 5 20.5zM8.5 9h7m-7 4h7m-7 4H12" /></>,
  phone: <path d="M6.4 3.8 9 3.5l1.5 4-2.4 1.8a13 13 0 0 0 6.6 6.6l1.8-2.4 4 1.5-.3 2.6a3 3 0 0 1-3.4 2.7A16.8 16.8 0 0 1 3.7 7.2a3 3 0 0 1 2.7-3.4Z" />,
  refresh: <path d="M19.5 9A8 8 0 0 0 6.4 5.9L4 8.5m0 0v-5m0 5h5m-4.5 6.4a8 8 0 0 0 13.1 3.2l2.4-2.6m0 0v5m0-5h-5" />,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" /></>,
  logout: <><path d="M9.5 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3.5M15.5 16.5 20 12l-4.5-4.5M20 12H9.5" /></>,
  eye: <><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></>,
  eyeOff: <><path d="M3 3l18 18M10.6 10.6a2.8 2.8 0 0 0 3.8 3.8M9.4 5.8A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.8 16.8 0 0 1-3.6 4.4M6.1 7.6A16.7 16.7 0 0 0 2.5 12s3.5 6.5 9.5 6.5c1.5 0 2.8-.3 4-.9" /></>,
  shield: <path d="M12 3.2 5 6.2v5.4c0 4.6 3 8.1 7 9.4 4-1.3 7-4.8 7-9.4V6.2z" />,
  qr: <><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2" /><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2" /><path d="M6.8 6.8h.01M17.2 6.8h.01M6.8 17.2h.01M14 14h2.5v2.5M18 14h2.5M14 20.5h3.5M20.5 17.5v3" /></>,
  wifi: <><path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.8 13a8 8 0 0 1 10.4 0M10 16.5a3.5 3.5 0 0 1 4 0" /><circle cx="12" cy="19.5" r=".8" fill="currentColor" /></>,
  wifiOff: <><path d="M3 3l18 18M6.8 13a8 8 0 0 1 4.2-1.8M15.6 12a8 8 0 0 1 1.6 1M10 16.5a3.5 3.5 0 0 1 4 0" /><circle cx="12" cy="19.5" r=".8" fill="currentColor" /></>,
  file: <><path d="M6 3.5h8l4.5 4.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" /></>,
  upload: <><path d="M12 15.5V4.5m0 0-4 4m4-4 4 4M4.5 16.5v2A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-2" /></>,
  download: <><path d="M12 4.5v11m0 0-4-4m4 4 4-4M4.5 16.5v2A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-2" /></>,
  sliders: <><path d="M4 7h16M4 12h16M4 17h16" /><circle cx="9" cy="7" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /><circle cx="10" cy="17" r="2" fill="currentColor" /></>,
  sms: <><path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17.5H9.5L5 21v-3.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M7.5 10.5h9M7.5 13.5h5.5" /></>,
  repeat: <><path d="M17 3.5 20 6.5 17 9.5M4 11V8.5a2 2 0 0 1 2-2h14M7 20.5l-3-3 3-3M20 13v2.5a2 2 0 0 1-2 2H4" /></>,
};

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phoneLayout = () => matchMedia('(max-width: 760px)').matches;
export const searchShortcut = () => (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K');

export function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" className="ico" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{glyphs[name] ?? glyphs.check}</svg>;
}

/** A "বাংলা · English" label that, when it has to wrap, breaks between the two languages (never mid-phrase)
 *  and drops the separator dot at the start of the new line. Other children pass through unchanged. */
function biLabel(node) {
  if (typeof node !== 'string') return node;
  const i = node.indexOf(' · ');
  if (i <= 0) return node;
  return <span className="bi"><span>{node.slice(0, i)}</span><span className="bi__en">{node.slice(i + 3)}</span></span>;
}
const withBi = (children) => React.Children.map(children, biLabel);

export function Button({ children, icon, variant = '', magnetic: _magnetic = false, className = '', ...props }) {
  return <button type="button" className={`btn ${variant ? `btn--${variant}` : ''} ${className}`} {...props}>
    {icon && <Icon name={icon} size={16} />}{withBi(children)}
  </button>;
}

export function IconButton({ icon, label, className = '', children, ...props }) {
  return <button type="button" className={`ibtn ${className}`} aria-label={label} title={label} {...props}><Icon name={icon} size={18} />{children}</button>;
}

const asset = (file) => `${import.meta.env.BASE_URL}${file}`;

export function Brand() {
  return <span className="brand-mark"><img src={asset('mark.svg')} alt="" width="26" height="26" /></span>;
}

export function Logo({ className = '' }) {
  return <span className={`logo ${className}`}>
    <img className="logo__img logo__img--light" src={asset('logo.svg')} alt="Ashshash (আশ্বাস)" />
    <img className="logo__img logo__img--dark" src={asset('logo-dark.svg')} alt="" aria-hidden="true" />
  </span>;
}

export function Avatar({ initials, tone = 'blue' }) {
  return <span aria-hidden="true" className={`avatar avatar--${tone}`}>{initials}</span>;
}

export function Status({ tone = 'plain', children }) {
  return <span className={`status status--${tone}`}>{withBi(children)}</span>;
}

export function LanguageSwitch({ lang, onChange, onDark = false }) {
  const options = [
    ['bn', 'বাংলা', 'Bangla'],
    ['bi', 'বাং+EN', 'Bilingual'],
    ['en', 'EN', 'English'],
  ];
  return (
    <div className={`lang-switch ${onDark ? 'lang-switch--dark' : ''}`} role="group" aria-label="Language">
      {options.map(([key, label, aria]) => (
        <button
          key={key}
          type="button"
          aria-label={aria}
          aria-pressed={lang === key}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function CardHead({ title, subtitle, children }) {
  return <header className="card-head">
    <div className="card-head__text"><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
    {children}
  </header>;
}

export function FeedRow({ title, detail, lead, end, onClick, className = '', label }) {
  return <button type="button" className={`feed-row ${className}`} onClick={onClick} aria-label={label}>
    {lead}<span className="feed-row__text"><b>{title}</b><small>{detail}</small></span>
    {end && <span className="feed-row__end">{end}</span>}
  </button>;
}

export function Summary({ entries, className = '' }) {
  return <dl className={`summary ${className}`}>{entries.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function NotificationCopy({ reference, amount = 200, lang = 'bi' }) {
  const bnAmt = bnDigits(amount);
  return <div className="notice-copy" lang={lang === 'en' ? 'en' : 'bn'}>
    <b>{tr(lang, 'পেমেন্ট নিশ্চিত হয়েছে (ডেমো SMS)', 'Payment confirmed (Simulated SMS)')}</b>
    {lang === 'en' ? (
      <p>Cash payment of {fmtMoney(amount, 'en')} confirmed. Remaining due: ৳0. Receipt ref <span lang="en">{reference}</span>. <small className="muted">(Bangla SMS: আপনার ৳{bnAmt} নগদ পরিশোধ নিশ্চিত। রসিদ {reference}।)</small></p>
    ) : (
      <p>আপনার ৳{bnAmt} নগদ পেমেন্ট নিশ্চিত হয়েছে। এই কিস্তির বাকি ৳০। রসিদ নম্বর <span lang="en">{reference}</span>।</p>
    )}
  </div>;
}

export function Layer({ title, subtitle, kind = 'drawer', onClose, children }) {
  const panel = useRef(null);
  const closing = useRef(false);
  const backdropPress = useRef(false);
  const label = useId();

  useLayoutEffect(() => {
    const element = panel.current;
    const previous = document.activeElement;
    const mobile = phoneLayout();
    element.showModal();
    document.documentElement.classList.add('layer-open');
    element.querySelector('[data-initial-focus]')?.focus({ preventScroll: true });
    let animation;
    if (!reduceMotion()) {
      animation = kind === 'finder'
        ? gsap.fromTo(element, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: .15, ease: 'power2.out', clearProps: 'transform,opacity' })
        : kind === 'drawer'
          ? gsap.fromTo(element, mobile ? { yPercent: 100 } : { xPercent: 100 }, { xPercent: 0, yPercent: 0, duration: .18, ease: 'power2.out', clearProps: 'transform' })
          : mobile
            ? gsap.fromTo(element, { yPercent: 100 }, { yPercent: 0, duration: .18, ease: 'power2.out', clearProps: 'transform' })
            : gsap.fromTo(element, { scale: .98, opacity: 0 }, { scale: 1, opacity: 1, duration: .15, ease: 'power2.out', clearProps: 'transform,opacity' });
    }

    return () => {
      animation?.kill();
      gsap.killTweensOf(element);
      if (element.open) element.close();
      document.documentElement.classList.remove('layer-open');
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [kind]);

  function close() {
    if (closing.current) return;
    closing.current = true;
    if (reduceMotion()) { onClose(); return; }
    panel.current.classList.add('is-closing');
    const motion = kind === 'drawer'
      ? (phoneLayout() ? { yPercent: 100 } : { xPercent: 100 })
      : kind === 'modal' && phoneLayout() ? { yPercent: 100 } : { y: kind === 'finder' ? -6 : 6, scale: .98, opacity: 0 };
    gsap.to(panel.current, { ...motion, duration: .15, ease: 'power2.in', onComplete: onClose, overwrite: true });
  }

  return <dialog ref={panel} className={`layer layer--${kind}`} aria-labelledby={label}
    onCancel={(event) => { event.preventDefault(); close(); }}
    onPointerDown={(event) => { backdropPress.current = event.target === event.currentTarget; }}
    onClick={(event) => { if (backdropPress.current && event.target === event.currentTarget) close(); }}>
    <div className="layer__shell">
      <header className="layer__head">
        <div><h2 id={label}>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
        <IconButton icon="close" label="Close" className="ibtn--flat" onClick={close} />
      </header>
      <div className="layer__body">{children(close)}</div>
    </div>
  </dialog>;
}
