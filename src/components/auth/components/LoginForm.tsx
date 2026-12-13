'use client';

import { Check, Leaf, LockKeyhole, UserRound } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { handleAuthLoginSubmit, toggleAuthPasswordVisibility } from '../authViewManager';
import { useAuthScreenData } from '../data/useAuthScreenData';
import { AuthBanner, AuthError } from './AuthParts';

const FEATURES = [
  'সুরক্ষিত মাল্টি-আড়ত ও ভূমিকা-ভিত্তিক প্রবেশাধিকার',
  'তাৎক্ষণিক খতিয়ান, চালান ও থার্মাল ক্যাশ মেমো প্রিন্টিং',
  'নির্ভরযোগ্য ডেটা সংরক্ষণ ও স্বচ্ছ হিসাব পরিচালনা',
];

function BrandPanel() {
  return (
    <div className="relative overflow-hidden bg-[#1f4d2b] px-6 py-7 text-white sm:px-10 sm:py-10 lg:w-[52%] lg:px-12 lg:py-12">
      {/* subtle grid + rings */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/10" />
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full border border-white/10" />

      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 sm:size-13">
            <Leaf className="size-5 text-lime-200 sm:size-6" />
          </div>
          <span className="text-[13px] font-medium text-white/85 sm:text-sm">ডিজিটাল আড়ত হিসাব প্ল্যাটফর্ম</span>
        </div>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:mt-9 sm:text-4xl">Amar Arot</h1>
        <div className="mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-yellow-300 to-lime-400" />
        <div className="mt-4 text-lg font-bold sm:text-xl">Amar Arot Management Software</div>
        <p className="mt-2 text-[14px] leading-relaxed text-white/80 sm:text-[15px]">
          দৈনিক টোকা, খতিয়ান, চালান, বাকি ও নগদ হিসাবের সমন্বিত ও সুরক্ষিত ডিজিটাল আড়ত ব্যবস্থাপনা।
        </p>

        <ul className="mt-6 hidden space-y-3 border-t border-white/10 pt-5 sm:block">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-[14px] text-white/90">
              <Check className="mt-0.5 size-4 shrink-0 text-lime-300" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 hidden border-t border-white/10 pt-5 text-[13px] text-white/70 sm:block">
          <span className="font-semibold text-white">Amar Arot</span> · নিরাপদ লগইন পোর্টাল
        </div>
      </div>
    </div>
  );
}

export function LoginForm() {
  const { banner, passwordVisible, error, submitting } = useAuthScreenData();
  return (
    <div className="auth-card flex w-full max-w-[1040px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-300/50 lg:flex-row">
      <BrandPanel />

      <div className="flex flex-1 flex-col justify-center px-6 py-7 sm:px-10 sm:py-10 lg:px-12">
        <div className="text-[13px] font-bold text-[#2f6b3a]">Amar Arot Management Software</div>
        <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-[28px]">অ্যাকাউন্টে লগইন করুন</h2>
        <p className="mt-1.5 text-[14px] text-slate-600">আপনার নির্ধারিত ইউজারনেম ও পাসওয়ার্ড দিয়ে প্রবেশ করুন</p>

        {banner && (
          <div className="mt-4">
            <AuthBanner text={banner.text} type={banner.type} />
          </div>
        )}

        <form
          id="auth-login-form"
          noValidate
          onSubmit={(e) => void handleAuthLoginSubmit(e.nativeEvent)}
          className="mt-6 flex flex-col gap-4"
        >
          <div>
            <Label htmlFor="auth-login-username" className="mb-1.5 block text-[13px] font-bold text-slate-800">
              ইউজারনেম (Username) <span className="text-red-600">*</span>
            </Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-slate-500" />
              <Input
                id="auth-login-username"
                name="username"
                required
                autoFocus
                autoComplete="username"
                placeholder="আপনার ইউজারনেম লিখুন"
                className="h-11 rounded-lg pl-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="auth-login-password" className="mb-1.5 block text-[13px] font-bold text-slate-800">
              পাসওয়ার্ড (Password) <span className="text-red-600">*</span>
            </Label>
            <div className="relative flex items-center">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-slate-500" />
              <Input
                type={passwordVisible ? 'text' : 'password'}
                id="auth-login-password"
                name="password"
                autoComplete="current-password"
                placeholder="আপনার পাসওয়ার্ড লিখুন"
                required
                className="h-11 rounded-lg pl-10 pr-20"
              />
              <Button
                id="auth-toggle-pwd-btn"
                type="button"
                size="sm"
                variant="outline"
                className="absolute right-1.5 h-8 px-3 font-bold"
                onClick={toggleAuthPasswordVisibility}
              >
                {passwordVisible ? 'লুকান' : 'দেখুন'}
              </Button>
            </div>
          </div>

          <AuthError id="auth-login-error" message={error} />

          <Button
            type="submit"
            id="auth-login-submit"
            size="lg"
            className="mt-1 h-12 w-full rounded-lg bg-gradient-to-b from-[#3d7a46] to-[#2a5c32] text-[16px] font-extrabold text-white shadow-md hover:from-[#357040] hover:to-[#24522c]"
            disabled={submitting}
          >
            {submitting ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4 text-[13px] leading-relaxed text-slate-500">
          সুপার অ্যাডমিন, আড়ত অ্যাডমিন, মডারেটর বা স্টাফ নিজ নিজ নির্ধারিত ইউজারনেম ও পাসওয়ার্ড ব্যবহার করে প্রবেশ করুন। আপনার
          অ্যাকাউন্ট না থাকলে আড়ত অ্যাডমিনের সাথে যোগাযোগ করুন।
        </div>
      </div>
    </div>
  );
}
