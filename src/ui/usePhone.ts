import { useEffect, useState } from 'preact/hooks';

/** Phones and small tablets: the side panes are slide-outs and fights use compact cards. The CSS has the same limit. */
const PHONE = '(max-width: 900px)';

export function usePhone(): boolean {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const m = window.matchMedia(PHONE);
    const f = () => setPhone(m.matches);
    f(); // the window may have been resized while the page loaded
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return phone;
}
