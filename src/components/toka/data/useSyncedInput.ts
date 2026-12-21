import { useLayoutEffect, useRef } from 'react';

/**
 * Ref for an uncontrolled input that follows `value` from data after every render,
 * except while the user is typing in it (the focused input is never overwritten).
 * Lets rows keep a stable key across re-renders, so the DOM input (and the mobile
 * keyboard attached to it) survives saves and cloud syncs.
 */
export function useSyncedInput<T extends HTMLInputElement = HTMLInputElement>(value: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || el === document.activeElement) return;
    if (el.value !== value) el.value = value;
  });
  return ref;
}
