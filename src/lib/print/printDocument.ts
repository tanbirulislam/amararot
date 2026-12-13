/**
 * Bridge between the plain-TS print managers and react-to-print.
 * <PrintHost /> (mounted in the root layout) registers the printer; managers call
 * printHtmlDocument(fullHtml). The standalone document (its own styles, fonts and
 * fit-to-page scripts) is written into react-to-print's iframe, so the printout
 * looks exactly like the old popup print.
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

/** Returns false if the print host is not mounted, so callers can use their in-page fallback. */
export function printHtmlDocument(html: string, options: PrintOptions = {}): boolean {
  if (!printer) return false;
  void printer(html, options);
  return true;
}
