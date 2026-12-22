// Birth data never leaves the browser. localStorage only (may be unavailable: private mode, blocked storage).
import type { BirthInput } from '@laso/engines/time';

const KEY = 'laso:last-input';
export function loadLast(): BirthInput | null {
  try {
    const last = localStorage.getItem(KEY); // gone after "Xoá dữ liệu của tôi" in any tab: then nothing is shown
    const v = last ? JSON.parse(sessionStorage.getItem(KEY) ?? last) : null, r = v?.input ?? v; // v.input: records saved by the 15-minute version
    return r?.date && r?.place ? r : null;
  } catch { return null; }
}
// Deleted in another tab: this tab's copy goes too.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue === null) try { sessionStorage.removeItem(KEY); } catch { /* nothing stored */ } });
export function saveLast(input: BirthInput) {
  // the tab's own copy first: with two people open in two tabs, a reload keeps each one
  try { sessionStorage.setItem(KEY, JSON.stringify(input)); localStorage.setItem(KEY, JSON.stringify(input)); } catch { /* storage unavailable: nothing to remember */ }
}
/** "Xoá dữ liệu của tôi": remove everything NurtuRealm stored on this device. */
export function clearAll() {
  try { for (const s of [localStorage, sessionStorage]) for (const k of Object.keys(s)) if (k.startsWith('laso:')) s.removeItem(k); } catch { /* nothing stored */ }
}
