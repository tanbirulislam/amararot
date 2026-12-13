/**
 * Restore retention: a deleted record stays in Restore for RESTORE_RETENTION_DAYS days.
 * After that it is only *due* for permanent deletion: nothing is removed until an admin
 * approves it in the Restore screen.
 */
export const RESTORE_RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface RetentionInfo {
  /** When the record becomes due for permanent deletion; null if the delete time is unknown. */
  dueAt: Date | null;
  /** Whole days left before it is due (0 once due). */
  daysLeft: number;
  /** 30 days are over: waiting for the admin's approval. */
  expired: boolean;
}

export function getRetentionInfo(deletedAt: string | number | undefined, now: number = Date.now()): RetentionInfo {
  const deletedMs = typeof deletedAt === 'number' ? deletedAt : Date.parse(deletedAt || '');
  // Unknown delete time: never treat it as due, so it can't be swept by mistake.
  if (!Number.isFinite(deletedMs)) return { dueAt: null, daysLeft: RESTORE_RETENTION_DAYS, expired: false };
  const dueMs = deletedMs + RESTORE_RETENTION_DAYS * DAY_MS;
  return {
    dueAt: new Date(dueMs),
    daysLeft: Math.max(0, Math.ceil((dueMs - now) / DAY_MS)),
    expired: now >= dueMs,
  };
}
