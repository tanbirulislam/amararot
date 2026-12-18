/**
 * Bridge between the plain-TS print managers and the browser's print.
 * Managers call printHtmlDocument(fullHtml) with a standalone document (its own styles, fonts and
 * fit-to-page scripts). How it is printed depends on the browser:
 * - Chrome (not on iOS): written into react-to-print's hidden iframe (<PrintHost /> in the root
 *   layout registers that printer), so no extra tab opens.
 * - Every other browser (Edge, Samsung Internet, Firefox, Opera, Safari, any iOS browser): opened in a
 *   new tab. These often ignore print() from a hidden iframe (nothing happens, or it works only the first
 *   time), while a normal tab prints and also shows the document's own Print button as a fallback.
 */
export interface PrintOptions {
  /** true when the document's own script calls window.print() (default). */
  selfPrinting?: boolean;
}

type Printer = (html: string, options: PrintOptions) => Promise<void>;

let printer: Printer | null = null;

export function registerPrinter(fn: Printer | null): void {
  printer = fn;
}

/** True for Google Chrome itself (desktop / Android), where the hidden-iframe print is reliable. */
function isChromeIframePrintReliable(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (!/Chrome\/\d+/.test(ua)) return false;
  return !/Edg(e|A|iOS)?\/|OPR\/|Opera|SamsungBrowser|YaBrowser|UCBrowser|Vivaldi|MiuiBrowser|HeyTapBrowser|Silk|CriOS|FxiOS/i.test(ua);
}

/**
 * Opens the document in a new tab. Must run inside the click that asked for the print (the managers
 * call this synchronously), or the browser blocks the tab. Returns false if the tab could not be opened.
 */
function printInNewTab(html: string, options: PrintOptions): boolean {
  let win: Window | null = null;
  try {
    win = window.open('', '_blank');
  } catch {
    win = null;
  }
  if (!win) return false;
  try {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } catch (err) {
    console.warn('[PRINT] writing the print tab failed:', err);
    try {
      win.close();
    } catch {
      // ignore
    }
    return false;
  }
  if (options.selfPrinting === false) {
    const tab = win;
    const fontsReady = tab.document.fonts?.ready ?? Promise.resolve();
    const timeout = new Promise((r) => setTimeout(r, 1500));
    void Promise.race([fontsReady, timeout]).then(() => {
      setTimeout(() => {
        try {
          tab.focus();
          tab.print();
        } catch (err) {
          console.error('[PRINT] print tab failed:', err);
        }
      }, 300);
    });
  }
  try {
    win.focus();
  } catch {
    // ignore
  }
  return true;
}

/** Returns false if nothing could print it, so callers can use their in-page fallback. */
export function printHtmlDocument(html: string, options: PrintOptions = {}): boolean {
  if (!isChromeIframePrintReliable() && printInNewTab(html, options)) return true;
  if (!printer) return false;
  void printer(html, options);
  return true;
}
