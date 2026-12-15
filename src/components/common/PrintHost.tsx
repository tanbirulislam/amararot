'use client';

import { useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { registerPrinter, type PrintOptions } from '@/src/lib/print/printDocument';

const PRINT_SAFETY_TIMEOUT_MS = 120000;

/** Writes the standalone HTML into the react-to-print iframe and waits for its own script to print. */
function printIntoIframe(iframe: HTMLIFrameElement, html: string, options: PrintOptions): Promise<void> {
  return new Promise((resolve) => {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || !doc) {
      resolve();
      return;
    }
    // Give the iframe a real page-sized viewport so the fit-to-page scripts measure correctly.
    // Park it fully off-screen: react-to-print only offsets it by -1000px, so a 1200x1700 frame
    // would poke into the page and show as a white box (it is preserved after printing).
    iframe.style.position = 'fixed';
    iframe.style.left = '-20000px';
    iframe.style.top = '0';
    iframe.style.pointerEvents = 'none';
    iframe.style.width = '1200px';
    iframe.style.height = '1700px';

    doc.open();
    doc.write(html);
    doc.close();

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, PRINT_SAFETY_TIMEOUT_MS);
    // The document's own script calls window.print(); afterprint fires once the dialog closes.
    win.addEventListener('afterprint', () => setTimeout(finish, 300));

    if (options.selfPrinting === false) {
      const fontsReady = doc.fonts?.ready ?? Promise.resolve();
      const timeout = new Promise((r) => setTimeout(r, 1500));
      void Promise.race([fontsReady, timeout]).then(() => {
        setTimeout(() => {
          try {
            win.focus();
            win.print();
          } catch (err) {
            console.error('[PRINT] iframe print failed:', err);
            finish();
          }
        }, 300);
      });
    }
  });
}

export default function PrintHost() {
  const contentRef = useRef<HTMLDivElement>(null);
  const pendingHtml = useRef('');
  const pendingOptions = useRef<PrintOptions>({});
  const pendingResolve = useRef<(() => void) | null>(null);

  const reactToPrint = useReactToPrint({
    contentRef,
    copyShadowRoots: false,
    ignoreGlobalStyles: true,
    // Mobile Chrome's print() does not block: keep the iframe until the next print so the dialog
    // never loses its document (react-to-print removes the old one before printing again).
    preserveAfterPrint: true,
    print: (iframe) => printIntoIframe(iframe, pendingHtml.current, pendingOptions.current),
    onAfterPrint: () => {
      pendingResolve.current?.();
      pendingResolve.current = null;
    },
    onPrintError: (location, error) => {
      console.error('[PRINT] react-to-print failed at', location, error);
      pendingResolve.current?.();
      pendingResolve.current = null;
    },
  });

  useEffect(() => {
    registerPrinter((html, options) => {
      pendingHtml.current = html;
      pendingOptions.current = options;
      return new Promise<void>((resolve) => {
        pendingResolve.current = resolve;
        reactToPrint();
      });
    });
    return () => registerPrinter(null);
  }, [reactToPrint]);

  return <div ref={contentRef} hidden aria-hidden="true" />;
}
