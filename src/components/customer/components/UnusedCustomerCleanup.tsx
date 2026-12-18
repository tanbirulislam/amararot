'use client';

import { useState } from 'react';
import { Eraser } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../../services/auth/authService';
import { storageService } from '../../../services/storage/storageService';
import type { Customer } from '../../../types/index';
import { formatCustomerCode } from '../../../utils/calculations';
import { updateCustomerCountBadge } from '../../common/navigation';
import { Button } from '../../ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { renderCustomerTable } from '../customerManager';

/**
 * Admin tool: lists paikar with no address/mobile that nothing uses (mostly half-typed names the old app
 * saved by itself) and deletes the ones the admin keeps ticked.
 */
export function UnusedCustomerCleanup() {
  const [candidates, setCandidates] = useState<Customer[] | null>(null);
  const [unticked, setUnticked] = useState<Set<string>>(new Set());

  const role = authService.getSession()?.user.role;
  const isAdmin = role === 'arot_admin' || role === 'platform_super_admin';
  if (!isAdmin || authService.isReadOnlyInspection() || !storageService.canPerformAction('customer', 'delete')) {
    return null;
  }

  const open = () => {
    const list = storageService.findUnusedBlankCustomers();
    if (list.length === 0) {
      toast.success('অব্যবহৃত অতিরিক্ত পাইকার নেই।');
      return;
    }
    setUnticked(new Set());
    setCandidates(list);
  };
  const close = () => setCandidates(null);
  const toggle = (id: string) =>
    setUnticked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selected = (candidates || []).filter((c) => !unticked.has(c.customerId));
  const confirm = () => {
    const count = storageService.deleteCustomers(selected.map((c) => c.customerId));
    close();
    updateCustomerCountBadge();
    renderCustomerTable();
    toast.success(`${count} টি অব্যবহৃত পাইকার মুছে ফেলা হয়েছে।`);
  };

  return (
    <>
      <Button variant="outline" className="border-red-200 bg-red-50 text-red-700 hover:bg-red-100" onClick={open}>
        <Eraser className="size-4" aria-hidden /> অব্যবহৃত পাইকার মুছুন
      </Button>
      <Dialog open={candidates !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>অব্যবহৃত পাইকার মুছুন ({candidates?.length ?? 0} টি)</DialogTitle>
            <p className="m-0 text-[13px] text-slate-600">
              এই পাইকারদের ঠিকানা বা মোবাইল নেই এবং কোনো টোকা, বাকি, ক্যাশ বা চালানে ব্যবহার হয়নি। যাদের রাখতে চান তাদের টিক তুলে দিন।
            </p>
          </DialogHeader>
          <ul className="m-0 max-h-[50vh] list-none overflow-y-auto rounded-md border border-slate-200 p-0">
            {(candidates || []).map((c) => (
              <li key={c.customerId} className="border-b border-slate-100 last:border-b-0">
                <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-[14px]">
                  <input
                    type="checkbox"
                    className="size-4 accent-red-600"
                    checked={!unticked.has(c.customerId)}
                    onChange={() => toggle(c.customerId)}
                  />
                  <span className="w-12 shrink-0 font-semibold text-slate-500">{formatCustomerCode(c.customerCode)}</span>
                  <span className="font-semibold text-slate-900">{c.name}</span>
                </label>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={close}>
              বাতিল
            </Button>
            <Button variant="destructive" disabled={selected.length === 0} onClick={confirm}>
              {selected.length} টি মুছুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
