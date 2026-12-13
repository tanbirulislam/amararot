/** Globals that main.ts puts on window for the plain-TS managers and inline handlers. */
export {};

type ToastType = 'success' | 'warning' | 'error' | 'info';

declare global {
  interface Window {
    showToast?: (message: string, type?: ToastType) => void;
    cleanupDagSomostiDomListeners?: () => void;
    flushAllPendingDataSaves?: () => void | Promise<void>;
    handleToggleSameDagMark?: (kachiId: string, rowId: string, event?: Event) => void;
    handleSameDagDblClick?: (kachiId: string, rowId: string, event?: Event) => void;
    updateKachiDagLines?: (kachiId: string) => void;
  }
}
