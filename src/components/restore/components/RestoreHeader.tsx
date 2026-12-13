'use client';

import { RotateCcw, TriangleAlert } from 'lucide-react';
import { toBengaliNumber } from '../../../utils/bengali';
import { Button } from '../../ui/button';
import { useRestoreData } from '../data/useRestoreData';
import { RESTORE_RETENTION_DAYS } from '../data/retention';
import { openPurgeExpiredConfirmModal, setRestoreCategoryFilter } from '../restoreManager';

export function RestoreHeader() {
  const { total } = useRestoreData();
  return (
    <>
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-green-900">
            <RotateCcw className="size-5" aria-hidden /> Restore / মুছে ফেলা হিসাব
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            মুছে ফেলা টোকা সারি, কাঁচি, ক্যাশ জমা, ক্যাশ খরচ এবং বাকি রেকর্ডসমূহ নিরাপদে পুনরুদ্ধার বা স্থায়ীভাবে মুছে ফেলুন
          </p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-slate-600">
            মুছে ফেলা ডেটা Restore-এ {toBengaliNumber(RESTORE_RETENTION_DAYS)} দিন সংরক্ষিত থাকে। মেয়াদ শেষে অ্যাডমিনের অনুমোদনে স্থায়ীভাবে মুছে ফেলা
            হয় — অনুমতি ছাড়া কখনোই স্বয়ংক্রিয়ভাবে মুছবে না।
          </p>
        </div>
        <span className="rounded-md border border-red-300 bg-red-100 px-3 py-1 text-[12.5px] font-bold text-red-800">
          মোট মুছে ফেলা এন্ট্রি: {toBengaliNumber(total)} টি
        </span>
      </header>
      <ExpiredApprovalBanner />
    </>
  );
}

/** Asks the admin for the final approval once records have spent 30 days in Restore. */
function ExpiredApprovalBanner() {
  const { counts, canDelete, purgeRunning } = useRestoreData();
  if (counts.expired === 0 && !purgeRunning) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border-[1.5px] border-amber-300 bg-amber-50 px-4 py-3">
      <div className="flex items-start gap-2 text-[13.5px] text-amber-900">
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
        <div>
          <div className="font-extrabold">
            {purgeRunning
              ? 'স্থায়ীভাবে মুছে ফেলা হচ্ছে...'
              : `${toBengaliNumber(counts.expired)} টি এন্ট্রির ${toBengaliNumber(RESTORE_RETENTION_DAYS)} দিন পূর্ণ হয়েছে`}
          </div>
          <div className="text-xs font-semibold text-amber-800">
            {canDelete
              ? 'আপনার অনুমোদন ছাড়া এগুলো মুছবে না। দেখে নিশ্চিত হয়ে অনুমোদন দিন, অথবা প্রয়োজনীয়গুলো রিস্টোর করুন।'
              : 'স্থায়ীভাবে মুছতে অ্যাডমিনের অনুমোদন প্রয়োজন।'}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="font-bold" disabled={purgeRunning} onClick={() => setRestoreCategoryFilter('expired')}>
          তালিকা দেখুন
        </Button>
        {canDelete && (
          <Button size="sm" variant="destructive" className="font-bold" disabled={purgeRunning} onClick={openPurgeExpiredConfirmModal}>
            অনুমোদন দিন ও স্থায়ী ডিলিট
          </Button>
        )}
      </div>
    </div>
  );
}
