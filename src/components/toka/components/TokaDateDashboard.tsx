'use client';

import { useEffect, useMemo, useState } from 'react';
import { storageService } from '../../../services/storage/storageService';
import { toBengaliNumber } from '../../../utils/bengali';
import { formatCurrency } from '../../../utils/calculations';
import { Card } from '../../ui/card';
import { DatePicker } from '../../ui/date-picker';
import { Tabs, TabsList, TabsTrigger } from '../../ui/tabs';

type Mode = 'today' | 'date' | 'range';

export const TOKA_TOTALS_EVENT = 'toka-totals-updated';

function todayKey(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function bnDate(key: string): string {
  if (!key) return '';
  const [y, m, d] = key.split('-');
  return toBengaliNumber(`${d}/${m}/${y}`);
}

const MODES: { id: Mode; label: string }[] = [
  { id: 'today', label: 'আজকের কাঁচি' },
  { id: 'date', label: 'নির্দিষ্ট তারিখ' },
  { id: 'range', label: 'শুরু তারিখ – শেষ তারিখ' },
];

const EMPTY = { kachiCount: 0, entryCount: 0, totalBira: 0, totalTaka: 0 };

/** Date-wise summary of kachi totals on the daily toka page (today / one date / date range). */
/**
 * Reads "today" and the local store while rendering, so it must sit inside <Suspense> (see
 * TokaDaySections): Next then leaves it out of the prerendered HTML and renders it in the browser.
 */
export function TokaDateDashboard() {
  const [mode, setMode] = useState<Mode>('today');
  const [date, setDate] = useState(todayKey);
  const [from, setFrom] = useState(todayKey);
  const [to, setTo] = useState(todayKey);
  // Bumped whenever toka totals change, so the summary below is recomputed.
  const [version, setVersion] = useState(0);
  const today = todayKey();

  useEffect(() => {
    const onTotalsChanged = () => setVersion((v) => v + 1);
    window.addEventListener(TOKA_TOTALS_EVENT, onTotalsChanged);
    return () => window.removeEventListener(TOKA_TOTALS_EVENT, onTotalsChanged);
  }, []);

  const summary = useMemo(() => {
    void version;
    const filter = mode === 'today' ? today : mode === 'date' ? date : { fromDate: from, toDate: to };
    try {
      const s = storageService.getTokaSummaryForCurrentUser(filter);
      return { kachiCount: s.kachiCount, entryCount: s.entryCount, totalBira: s.totalBira, totalTaka: s.totalTaka };
    } catch {
      return EMPTY;
    }
  }, [mode, today, date, from, to, version]);

  const label =
    mode === 'today'
      ? `আজকের তারিখ: ${bnDate(today)}`
      : mode === 'date'
        ? `তারিখ: ${bnDate(date)}`
        : `${bnDate(from)} থেকে ${bnDate(to)}`;

  const cards = [
    { label: 'মোট কাঁচি', value: toBengaliNumber(summary.kachiCount) },
    { label: 'মোট এন্ট্রি', value: toBengaliNumber(summary.entryCount) },
    { label: 'মোট বীরা', value: toBengaliNumber(summary.totalBira) },
    { label: 'মোট টাকা', value: formatCurrency(summary.totalTaka), highlight: true },
  ];

  return (
    <Card id="grand-summary-card" className="mb-6 overflow-hidden border-t-[3px] border-t-[#15803d] shadow-sm print:hidden!">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-[17px] font-extrabold text-slate-900 sm:text-[19px]">কাঁচি হিসাব ড্যাশবোর্ড (তারিখ-ভিত্তিক)</h3>
          <div className="mt-0.5 text-[13px] font-bold text-[#15803d]">{label}</div>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="w-auto">
            <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto">
              {MODES.map((m) => (
                <TabsTrigger key={m.id} value={m.id} className="px-2 text-[12.5px] font-bold sm:px-3.5 sm:text-[13.5px]">
                  {m.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {mode === 'date' && <DatePicker value={date} onChange={setDate} title="তারিখ" />}
          {mode === 'range' && (
            <div className="flex flex-wrap items-center gap-2">
              <DatePicker value={from} onChange={setFrom} max={to} title="শুরু তারিখ" />
              <span className="text-[13px] font-semibold text-slate-500">থেকে</span>
              <DatePicker value={to} onChange={setTo} min={from} title="শেষ তারিখ" />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 sm:p-5 lg:grid-cols-4">
        {cards.map((c) => (
          <Card
            key={c.label}
            className={`px-4 py-3.5 shadow-none ${c.highlight ? 'border-[#bbf7d0] bg-[#f0fdf4]' : 'bg-slate-50'}`}
          >
            <div className="text-[13px] font-semibold text-slate-600">{c.label}</div>
            <div
              className={`mt-1.5 break-words font-extrabold tabular-nums ${
                c.highlight ? 'text-[19px] text-[#14532d] sm:text-[24px]' : 'text-[20px] text-slate-900 sm:text-[24px]'
              }`}
            >
              {c.value}
            </div>
          </Card>
        ))}
      </div>
    </Card>
  );
}
