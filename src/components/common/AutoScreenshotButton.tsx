'use client';

import { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useHydrated, useViewVersion } from '@/src/lib/viewStore';
import { cn } from '@/src/lib/utils';
import { authService } from '@/src/services/auth/authService';
import {
  AUTO_SCREENSHOT_VIEW,
  allowFolderAgain,
  captureNow,
  chooseFolder,
  forgetFolder,
  getAutoScreenshotState,
  initAutoScreenshot,
  isTokaScreenOpen,
  setAutoScreenshotEnabled,
} from '@/src/services/screenshot/autoScreenshot';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';

/**
 * Starts the 10-minute Toka safety screenshot (8 AM–6 PM Bangladesh time) on this device and shows its
 * status. Every arot user sees it; only the arot admin can turn it off.
 */
export function AutoScreenshotButton() {
  const hydrated = useHydrated();
  useViewVersion(AUTO_SCREENSHOT_VIEW);
  useViewVersion('header-auth');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    void initAutoScreenshot();
  }, []);

  if (!hydrated || !authService.isAuthenticated() || authService.isPlatformSuperAdmin()) return null;
  const s = getAutoScreenshotState();
  const isAdmin = authService.isArotAdmin();

  const dot = !s.enabled
    ? 'bg-slate-400'
    : s.target === 'folder-needs-permission'
      ? 'bg-amber-500'
      : 'bg-green-500';

  return (
    <>
      {s.enabled && s.target === 'folder-needs-permission' && (
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 rounded-full border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
          title="টোকা স্ক্রিনশট ফোল্ডারে সেভ করতে অনুমতি দিন"
          onClick={() => void allowFolderAgain()}
        >
          <Camera className="mr-1 size-3.5" aria-hidden />
          স্ক্রিনশট চালু করুন
        </Button>
      )}
      <Button
        size="icon"
        variant="outline"
        className="relative shrink-0 rounded-full"
        title="টোকা স্ক্রিনশট (সকাল ৮টা – সন্ধ্যা ৬টা, প্রতি ১০ মিনিট)"
        aria-label="টোকা স্ক্রিনশট"
        onClick={() => setOpen(true)}
      >
        <Camera className="size-4" aria-hidden />
        <span className={cn('absolute right-1 top-1 size-2 rounded-full ring-2 ring-white', dot)} />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-screenshot-ignore className="max-w-md">
          <DialogHeader>
            <DialogTitle>দৈনিক টোকা — স্ক্রিনশট</DialogTitle>
            <p className="text-sm text-slate-600">
              নিরাপত্তার জন্য বাজারের সময় (সকাল ৮টা থেকে সন্ধ্যা ৬টা) দৈনিক টোকা স্ক্রিন খোলা থাকলে প্রতি ১০ মিনিট পরপর তার একটি ছবি এই ডিভাইসেই সেভ হয়। কোনো সমস্যা
              হলে এই ছবি দেখে হিসাব মিলিয়ে নেওয়া যাবে।
            </p>
          </DialogHeader>

          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
            <Row label="অবস্থা">
              {!s.enabled ? (
                <span className="font-bold text-slate-600">এই ডিভাইসে বন্ধ</span>
              ) : s.target === 'folder-needs-permission' ? (
                <span className="font-bold text-amber-700">ফোল্ডারের অনুমতির অপেক্ষায়</span>
              ) : (
                <span className="font-bold text-green-700">চালু আছে</span>
              )}
            </Row>
            <Row label="কোথায় সেভ হয়">
              {s.target === 'downloads' ? 'Downloads ফোল্ডার' : `ফোল্ডার: ${s.folderName}`}
            </Row>
            <Row label="শেষ স্ক্রিনশট">
              {s.capturing
                ? 'সেভ হচ্ছে…'
                : s.lastSavedAt
                  ? new Date(s.lastSavedAt).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
                  : '—'}
            </Row>
            {s.lastFileName && <p className="break-all text-xs text-slate-500">{s.lastFileName}</p>}
            {s.lastError && <p className="text-xs font-bold text-red-700">{s.lastError}</p>}
            <p className="pt-1 text-xs text-slate-500">
              {s.target === 'downloads'
                ? 'প্রথমবার ব্রাউজার "একাধিক ফাইল ডাউনলোড" করার অনুমতি চাইলে "Allow" দিন।'
                : 'ব্রাউজার বন্ধ করে আবার খুললে একবার "অনুমতি দিন" চাপতে হতে পারে।'}
              {s.canUseFolder && s.target === 'downloads' && ' চাইলে Downloads-এর বদলে একটি আলাদা ফোল্ডার বেছে নিতে পারেন।'}
            </p>
          </div>

          <DialogFooter className="flex-wrap">
            <Button variant="outline" onClick={() => setOpen(false)}>
              বন্ধ করুন
            </Button>
            {isAdmin && (
              <Button
                variant="outline"
                className={s.enabled ? 'border-red-200 text-red-700 hover:bg-red-50' : ''}
                onClick={() => void setAutoScreenshotEnabled(!s.enabled)}
              >
                {s.enabled ? 'এই ডিভাইসে বন্ধ করুন' : 'এই ডিভাইসে চালু করুন'}
              </Button>
            )}
            {s.target === 'folder-needs-permission' && (
              <Button variant="outline" onClick={() => void allowFolderAgain()}>
                অনুমতি দিন
              </Button>
            )}
            {s.canUseFolder && (
              <Button
                variant="outline"
                onClick={async () => {
                  if (await chooseFolder()) toast.success('এখন থেকে এই ফোল্ডারে সেভ হবে');
                }}
              >
                {s.folderName ? 'ফোল্ডার পরিবর্তন' : 'ফোল্ডার বেছে নিন'}
              </Button>
            )}
            {s.folderName && (
              <Button variant="outline" onClick={() => void forgetFolder()}>
                Downloads-এ সেভ করুন
              </Button>
            )}
            <Button
              disabled={s.capturing || s.target === 'folder-needs-permission'}
              onClick={async () => {
                if (!isTokaScreenOpen()) {
                  toast.error('আগে দৈনিক টোকা স্ক্রিন খুলুন');
                  return;
                }
                setOpen(false);
                // let the dialog close so it is not in the picture
                await new Promise((r) => setTimeout(r, 300));
                if (await captureNow(true)) toast.success('স্ক্রিনশট সেভ হয়েছে');
                else toast.error('স্ক্রিনশট সেভ করা যায়নি');
              }}
            >
              এখনই একটি নিন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className="min-w-0 truncate text-right font-semibold text-slate-900">{children}</span>
    </div>
  );
}
