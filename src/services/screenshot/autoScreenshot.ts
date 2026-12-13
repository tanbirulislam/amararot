/**
 * Safety copy of the Daily Toka (দৈনিক টোকা) screen on the user's own device.
 *
 * For every logged-in arot user, while the Toka screen is open and visible,
 * an image of it is saved every 10 minutes on that device:
 *  - laptop / PC Chrome or Edge with a folder chosen once: saved quietly into that folder,
 *    one sub-folder per day;
 *  - otherwise (phone, tablet, or no folder chosen): downloaded into the device's
 *    Downloads folder. Chrome asks once to allow automatic downloads.
 *
 * Nothing is sent to the server. Settings are kept per device in a small IndexedDB.
 */
import { invalidateView } from '@/src/lib/viewStore';
import { authService } from '@/src/services/auth/authService';

export const AUTO_SCREENSHOT_VIEW = 'auto-screenshot';
export const AUTO_SCREENSHOT_INTERVAL_MS = 10 * 60 * 1000;
/** Market hours, Bangladesh time: the timer saves only from 8:00 AM until 6:00 PM. */
export const MARKET_START_HOUR = 8;
export const MARKET_END_HOUR = 18;

/** True between 8:00 AM and 6:00 PM in Bangladesh, whatever the device's own time zone. */
export function isMarketTime(now = new Date()): boolean {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Dhaka' }).format(now),
  );
  return hour >= MARKET_START_HOUR && hour < MARKET_END_HOUR;
}

const DB_NAME = 'amararot-device';
const STORE = 'settings';
const KEY_HANDLE = 'autoScreenshotDir';
const KEY_DISABLED = 'autoScreenshotDisabled';

type PermissionMode = { mode: 'readwrite' };
interface DirHandle extends FileSystemDirectoryHandle {
  queryPermission(d: PermissionMode): Promise<PermissionState>;
  requestPermission(d: PermissionMode): Promise<PermissionState>;
}
type PickerWindow = Window & {
  showDirectoryPicker?: (o?: { id?: string; mode?: 'readwrite'; startIn?: string }) => Promise<DirHandle>;
};

export type SaveTarget = 'folder' | 'folder-needs-permission' | 'downloads';

const state = {
  loaded: false,
  disabled: false,
  handle: null as DirHandle | null,
  permission: null as PermissionState | null,
  lastSavedAt: null as number | null,
  lastFileName: null as string | null,
  lastError: null as string | null,
  capturing: false,
};

let timer: ReturnType<typeof setInterval> | null = null;
let initPromise: Promise<void> | null = null;

export function canUseFolder(): boolean {
  return typeof window !== 'undefined' && typeof (window as PickerWindow).showDirectoryPicker === 'function';
}

function saveTarget(): SaveTarget {
  if (!state.handle) return 'downloads';
  return state.permission === 'granted' ? 'folder' : 'folder-needs-permission';
}

export function getAutoScreenshotState() {
  return {
    loaded: state.loaded,
    enabled: !state.disabled,
    target: saveTarget(),
    canUseFolder: canUseFolder(),
    folderName: state.handle?.name ?? null,
    lastSavedAt: state.lastSavedAt,
    lastFileName: state.lastFileName,
    lastError: state.lastError,
    capturing: state.capturing,
  };
}

function notify() {
  invalidateView(AUTO_SCREENSHOT_VIEW);
}

/* ---------- device-level IndexedDB ---------- */

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

async function dbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/* ---------- lifecycle ---------- */

/** Loads this device's settings and starts the 10-minute timer. Safe to call many times. */
export function initAutoScreenshot(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (!initPromise) {
    initPromise = (async () => {
      try {
        state.disabled = (await dbGet<boolean>(KEY_DISABLED)) === true;
        if (canUseFolder()) {
          state.handle = (await dbGet<DirHandle>(KEY_HANDLE)) ?? null;
          if (state.handle) state.permission = await state.handle.queryPermission({ mode: 'readwrite' });
        }
      } catch (e) {
        console.warn('[AutoScreenshot] load failed:', e);
      }
      state.loaded = true;
      if (!timer) timer = setInterval(() => void captureNow(), AUTO_SCREENSHOT_INTERVAL_MS);
      notify();
    })();
  }
  return initPromise;
}

/** From a click (laptop / PC): pick the folder the images go into. */
export async function chooseFolder(): Promise<boolean> {
  const picker = (window as PickerWindow).showDirectoryPicker;
  if (!picker) return false;
  try {
    const handle = await picker({ id: 'amararot-screenshots', mode: 'readwrite', startIn: 'pictures' });
    state.handle = handle;
    state.permission = await handle.queryPermission({ mode: 'readwrite' });
    if (state.permission !== 'granted') state.permission = await handle.requestPermission({ mode: 'readwrite' });
    state.lastError = null;
    await dbSet(KEY_HANDLE, handle);
    notify();
    return state.permission === 'granted';
  } catch (e) {
    if ((e as DOMException)?.name !== 'AbortError') {
      state.lastError = 'ফোল্ডার বেছে নেওয়া যায়নি।';
      notify();
    }
    return false;
  }
}

/** From a click: allow the saved folder again after a browser restart. */
export async function allowFolderAgain(): Promise<boolean> {
  if (!state.handle) return false;
  try {
    state.permission = await state.handle.requestPermission({ mode: 'readwrite' });
  } catch {
    state.permission = 'denied';
  }
  notify();
  return state.permission === 'granted';
}

/** Back to saving into Downloads. */
export async function forgetFolder(): Promise<void> {
  state.handle = null;
  state.permission = null;
  notify();
  try {
    await dbSet(KEY_HANDLE, null);
  } catch {
    /* kept in memory */
  }
}

/** Arot admin only (checked by the UI): turn auto screenshot off / on for this device. */
export async function setAutoScreenshotEnabled(enabled: boolean): Promise<void> {
  state.disabled = !enabled;
  notify();
  try {
    await dbSet(KEY_DISABLED, !enabled);
  } catch {
    /* kept in memory */
  }
}

/* ---------- capture ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

/** Only the Daily Toka screen is captured. */
export function isTokaScreenOpen(): boolean {
  const shell = document.getElementById('app-shell-root');
  if (!shell || shell.style.display === 'none') return false;
  const view = document.getElementById('view-toka');
  return !!view && view.offsetParent !== null;
}

/** The arot's own users only, not a super admin who is inspecting. */
function recordableUserName(): string | null {
  if (!authService.isAuthenticated() || authService.isPlatformSuperAdmin()) return null;
  const user = authService.getCurrentUser();
  const name = (user?.username || user?.displayName || 'user').trim();
  return name.replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40) || 'user';
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Saves one image of the Toka screen. `manual` (a button press) skips the
 * enabled / visible / market-hours checks that only apply to the timer.
 */
export async function captureNow(manual = false): Promise<boolean> {
  if (state.capturing) return false;
  if (!manual && (state.disabled || document.hidden || !isMarketTime())) return false;
  if (!isTokaScreenOpen()) return false;
  const userName = recordableUserName();
  if (!userName) return false;
  // When the folder needs a click again, wait for it instead of filling Downloads.
  if (saveTarget() === 'folder-needs-permission') return false;

  state.capturing = true;
  notify();
  try {
    const { domToBlob } = await import('modern-screenshot');
    const blob = await domToBlob(document.body, {
      type: 'image/jpeg',
      quality: 0.85,
      scale: 1,
      backgroundColor: '#ffffff',
      // keep print-only helpers and this feature's own dialog out of the image
      filter: (node) =>
        !(
          node instanceof HTMLElement &&
          (node.classList.contains('print-only') || node.hasAttribute('data-screenshot-ignore'))
        ),
    });

    const now = new Date();
    const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}-${pad(now.getMinutes())}`;
    const fileName = `toka_${day}_${time}_${userName}.jpg`;

    if (state.handle && saveTarget() === 'folder') {
      const dayDir = await state.handle.getDirectoryHandle(day, { create: true });
      const file = await dayDir.getFileHandle(fileName, { create: true });
      const writable = await file.createWritable();
      await writable.write(blob);
      await writable.close();
      state.lastFileName = `${state.handle.name}/${day}/${fileName}`;
    } else {
      downloadBlob(blob, fileName);
      state.lastFileName = `Downloads/${fileName}`;
    }
    state.lastSavedAt = now.getTime();
    state.lastError = null;
    return true;
  } catch (e) {
    console.warn('[AutoScreenshot] capture failed:', e);
    const name = (e as DOMException)?.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      state.permission = 'prompt';
      state.lastError = 'ফোল্ডারের অনুমতি নেই — আবার অনুমতি দিন।';
    } else if (name === 'NotFoundError') {
      state.lastError = 'ফোল্ডারটি পাওয়া যায়নি — নতুন ফোল্ডার বেছে নিন।';
    } else {
      state.lastError = 'স্ক্রিনশট সেভ করা যায়নি।';
    }
    return false;
  } finally {
    state.capturing = false;
    notify();
  }
}
