import { toCanonicalDateKey } from '../../../utils/bengali';

export type BakiDateRangeOption = 'lifetime' | 'current_month' | 'custom';

/**
 * Entries inside the selected ledger period ("চলতি মাসের হিসাব", "কাস্টম তারিখ", "সারাজীবনের হিসাব").
 * The accounting date (entry.date) wins over createdAt. Entries without any date stay visible.
 * Custom: start only = from start onwards, end only = up to end, same day = that day;
 * dates picked in reverse order mean the same range.
 */
export function filterEntriesByDateRange<T extends { date: string; createdAt?: string }>(
  entries: T[],
  option: BakiDateRangeOption,
  customStart: string,
  customEnd: string,
  now: Date = new Date()
): T[] {
  if (option === 'lifetime') return entries;

  let startKey = '';
  let endKey = '';
  if (option === 'current_month') {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
    startKey = `${y}-${m}-01`;
    endKey = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
  } else {
    startKey = customStart ? toCanonicalDateKey(customStart) : '';
    endKey = customEnd ? toCanonicalDateKey(customEnd) : '';
    if (startKey && endKey && startKey > endKey) [startKey, endKey] = [endKey, startKey];
  }

  return entries.filter((e) => {
    const key = toCanonicalDateKey(e.date || e.createdAt);
    if (!key) return true;
    if (startKey && key < startKey) return false;
    if (endKey && key > endKey) return false;
    return true;
  });
}
