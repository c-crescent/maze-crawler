// Optional browser notifications (ui.md → Decision stops): one per stop reached while the tab is hidden.
// The switch is kept per browser, not in the save, because the permission is too (H5).
const KEY = 'maze-crawler-notify';
let shown: Notification | null = null;

function stored(): boolean { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } }
function store(on: boolean): void { try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* the switch just won't be remembered */ } }

/** Why notifications can't be turned on here, or null. */
export function notifyBlocked(): string | null {
  // Android browsers have the API but only allow it from a service worker, which a static page like this has not.
  if (!('Notification' in window) || !window.isSecureContext || /Android/i.test(navigator.userAgent)) return "This browser can't show them.";
  if (Notification.permission === 'denied') return "Blocked for this site. Allow notifications in the browser's site settings first.";
  return null;
}

export function notifyOn(): boolean { return stored() && !notifyBlocked() && Notification.permission === 'granted'; }

/** Turn them on (asks the browser the first time) or off. Returns why it didn't work. */
export async function setNotify(on: boolean): Promise<string | null> {
  if (!on) { store(false); clearNotice(); return null; }
  const why = notifyBlocked();
  if (why) return why;
  const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  store(p === 'granted');
  return p === 'granted' ? null : "The browser didn't allow it.";
}

export function notice(body: string): void {
  if (!notifyOn()) return;
  try {
    clearNotice();
    const n = new Notification('Maze Crawler', { body, tag: 'maze-crawler-stop' });
    n.onclick = () => { window.focus(); n.close(); };
    shown = n;
  } catch { store(false); }
}

/** The player is back, or the stop is answered. */
export function clearNotice(): void { shown?.close(); shown = null; }
