'use client';

import { useEffect, useState } from 'react';
import { Pencil, Store } from 'lucide-react';
import { authService } from '../../../services/auth/authService';
import { storageService } from '../../../services/storage/storageService';
import { toBengaliNumber } from '../../../utils/bengali';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';

type ProfileKey = 'bismillahText' | 'name' | 'proxyName' | 'ownerName' | 'founder' | 'phone' | 'altPhone' | 'marka' | 'address';
type Profile = Record<ProfileKey, string>;

const FIELDS: { key: ProfileKey; label: string; placeholder: string; wide?: boolean; accent?: boolean }[] = [
  { key: 'bismillahText', label: 'উপরের শিরোনাম / বিসমিল্লাহ', placeholder: 'যেমন: বিসমিল্লাহির রাহমানির রাহিম' },
  { key: 'name', label: 'আড়তের নাম', placeholder: 'আড়তের নাম লিখুন' },
  { key: 'proxyName', label: 'প্রোপাটি নাম (প্রযোজ্য ক্ষেত্রে)', placeholder: 'প্রযোজ্য হলে লিখুন' },
  { key: 'ownerName', label: 'প্রোপ্রাইটর / মালিক', placeholder: 'মালিকের নাম' },
  { key: 'founder', label: 'প্রতিষ্ঠাতা', placeholder: 'প্রতিষ্ঠাতার নাম' },
  { key: 'phone', label: 'মোবাইল নম্বর', placeholder: 'একাধিক হলে কমা দিয়ে লিখুন' },
  { key: 'altPhone', label: 'বিকল্প মোবাইল', placeholder: 'বিকল্প নম্বর' },
  { key: 'marka', label: 'মার্কা বিবরণ', placeholder: 'যেমন: H+N মার্কায় পান বিক্রয় করা হয়', accent: true },
  { key: 'address', label: 'ঠিকানা', placeholder: 'পূর্ণ ঠিকানা', wide: true },
];

function readProfile(): { profile: Profile; code: string; arotId: string } {
  const arot = authService.getActiveArot();
  const bp = storageService.getBusinessProfile();
  return {
    arotId: arot?.arotId || '',
    code: arot?.code || '',
    profile: {
      bismillahText: arot?.bismillahText ?? bp.bismillahText ?? '',
      name: arot?.name || bp.aratName || '',
      proxyName: arot?.proxyName ?? bp.proxyName ?? '',
      ownerName: arot?.ownerName ?? bp.ownerName ?? '',
      founder: arot?.founder ?? bp.founder ?? '',
      phone: arot?.phone ?? bp.phone ?? '',
      altPhone: arot?.altPhone ?? bp.altPhone ?? '',
      marka: arot?.marka ?? bp.marka ?? '',
      address: arot?.address ?? bp.address ?? '',
    },
  };
}

/** Arot profile on the live dashboard; the arot admin can edit it. */
export function ArotProfileCard() {
  const [data, setData] = useState(readProfile);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Profile>(data.profile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => authService.subscribe(() => setData(readProfile())), []);

  const user = authService.getCurrentUser();
  const canEdit = (user?.role === 'arot_admin' || user?.role === 'platform_super_admin') && !authService.isReadOnlyInspection() && Boolean(data.arotId);

  const startEdit = () => {
    setForm(data.profile);
    setError('');
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      setError('আড়তের নাম খালি রাখা যাবে না।');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await authService.updateArotProfile(data.arotId, form);
      if (!res.ok) {
        setError(res.error || 'সংরক্ষণ করা যায়নি।');
        return;
      }
      // keep local business profile (used by prints / memos) in step
      storageService.saveBusinessProfile({
        bismillahText: form.bismillahText,
        aratName: form.name,
        proxyName: form.proxyName,
        ownerName: form.ownerName,
        founder: form.founder,
        phone: form.phone,
        altPhone: form.altPhone,
        marka: form.marka,
        address: form.address,
      });
      setData(readProfile());
      setOpen(false);
    } catch {
      setError('সার্ভারের সাথে সংযোগ হয়নি। আবার চেষ্টা করুন।');
    } finally {
      setSaving(false);
    }
  };

  if (!data.arotId) return null;

  return (
    <Card className="mb-5 overflow-hidden shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Store className="size-5 text-[#15803d]" aria-hidden />
          <h3 className="text-[17px] font-extrabold text-slate-900">আড়ত প্রোফাইল (Arot Profile)</h3>
          {data.code && (
            <Badge variant="outline" className="border-green-300 bg-green-50 font-bold text-green-800">
              {data.code}
            </Badge>
          )}
        </div>
        {canEdit && (
          <Button onClick={startEdit} className="gap-1.5 font-bold">
            <Pencil className="size-4" aria-hidden /> প্রোফাইল সম্পাদনা করুন
          </Button>
        )}
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3">
        {FIELDS.map((f) => {
          const raw = data.profile[f.key].trim();
          const value = f.key === 'phone' || f.key === 'altPhone' ? toBengaliNumber(raw) : raw;
          return (
            <div key={f.key} className={f.wide ? 'sm:col-span-2 lg:col-span-3' : ''}>
              <dt className="text-[12.5px] font-semibold text-slate-500">{f.label}</dt>
              <dd className={`mt-0.5 break-words text-[14.5px] font-bold ${f.accent && raw ? 'text-[#15803d]' : 'text-slate-900'}`}>
                {value || '—'}
              </dd>
            </div>
          );
        })}
      </dl>

      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="max-h-[90vh] w-[min(640px,calc(100vw-24px))] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>আড়ত প্রোফাইল সম্পাদনা</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
          >
            {FIELDS.map((f) => (
              <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
                <Label htmlFor={`arot-profile-${f.key}`} className="mb-1 block text-[13px] font-bold text-slate-700">
                  {f.label} {f.key === 'name' && <span className="text-red-600">*</span>}
                </Label>
                <Input
                  id={`arot-profile-${f.key}`}
                  value={form[f.key]}
                  maxLength={300}
                  placeholder={f.placeholder}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="h-10"
                />
              </div>
            ))}
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[13.5px] font-semibold text-red-700 sm:col-span-2">
                {error}
              </div>
            )}
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={saving}>
                বাতিল
              </Button>
              <Button type="submit" disabled={saving} className="font-bold">
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
