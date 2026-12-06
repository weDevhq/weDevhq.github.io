// Hand-drawn inline SVG icons — no icon pack (§2), no emoji (§3).
// All use currentColor; size comes from className on the <svg>.

type P = { className?: string };

const s = "none";
const sw = 1.6;

export function IconWhatsApp({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.65 15L2 22l5.15-1.33A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 0 1 6.94 12.55l-.3.44.7 2.55-2.6-.68-.43.28A8.2 8.2 0 1 1 12 3.8Zm-3.1 4.9c-.24 0-.63.09-.96.42-.33.34-.9 1.05-.9 2.03 0 1 .72 2.06.82 2.2.1.14 1.4 2.26 3.5 3.07 1.74.68 2.1.55 2.48.52.38-.04 1.23-.5 1.4-.99.18-.48.18-.9.13-.98-.05-.08-.19-.14-.4-.24-.2-.11-1.23-.61-1.42-.68-.19-.07-.33-.1-.47.1-.13.21-.52.68-.64.82-.12.14-.23.16-.43.05-.2-.1-.85-.31-1.62-1a6.3 6.3 0 0 1-1.15-1.43c-.12-.2-.01-.31.09-.41.1-.1.22-.25.33-.38.11-.13.15-.23.22-.37.08-.15.04-.28-.01-.38-.05-.1-.46-1.13-.64-1.54-.16-.4-.32-.35-.45-.35h-.02Z" />
    </svg>
  );
}

export function IconInstagram({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconArrow({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconMenu({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function IconClose({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconCheck({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

export function IconAlert({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 9v5M12 17.5v.5M10.3 3.8 2.6 17.6A2 2 0 0 0 4.4 20.6h15.2a2 2 0 0 0 1.8-3L13.7 3.8a2 2 0 0 0-3.4 0Z" />
    </svg>
  );
}

export function IconUpload({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
    </svg>
  );
}

export function IconPin({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function IconBriefcase({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
  );
}

export function IconPhone({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={s} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}
