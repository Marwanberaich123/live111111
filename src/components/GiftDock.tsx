import { Coins } from 'lucide-react';
import type { CountryDef } from '../data/countries';
import { TIKTOK_GIFTS, type GiftDef } from '../data/gifts';
import { CountryFlag } from './CountryFlag';
import { GiftIcon } from './GiftIcon';

interface GiftDockProps {
  countries: CountryDef[];
  selectedCountryId: string;
  onSelectCountry: (id: string) => void;
  combo: 1 | 5 | 10;
  onChangeCombo: (combo: 1 | 5 | 10) => void;
  giftMultiplier: number;
  onSendGift: (countryId: string, gift: GiftDef, count: number) => void;
  disabled: boolean;
}

export function GiftDock({
  countries,
  selectedCountryId,
  onSelectCountry,
  combo,
  onChangeCombo,
  giftMultiplier,
  onSendGift,
  disabled,
}: GiftDockProps) {
  const selectedCountry = countries.find((c) => c.id === selectedCountryId) ?? countries[0];

  return (
    <section
      className="w-full rounded-2xl border border-white/10 bg-[#0b1220]/95 p-4 sm:p-5 shadow-xl"
      aria-label="لوحة إرسال هدايا تيكتوك"
    >
      {/* Top Row: Country Quick Selector + Combo Switch */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 ml-1 whitespace-nowrap">
            الدولة المختارة:
          </span>
          {countries.map((country, idx) => {
            const active = country.id === selectedCountry?.id;
            return (
              <button
                key={country.id}
                type="button"
                onClick={() => onSelectCountry(country.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1] border border-white/10'
                }`}
              >
                <CountryFlag country={country} className="w-5 h-3.5 rounded-[2px]" />
                <span>{country.name}</span>
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    active ? 'text-slate-900/75' : 'text-slate-400'
                  }`}
                >
                  {idx < 9 ? idx + 1 : ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Combo Multiplier Segmented Control */}
        <div className="flex items-center gap-2 shrink-0 self-start lg:self-auto">
          <span className="text-xs text-slate-400 whitespace-nowrap">مضاعف الإرسال</span>
          <div className="inline-flex items-center p-1 rounded-lg bg-[#0f172a] border border-white/10">
            {([1, 5, 10] as const).map((val) => {
              const active = combo === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeCombo(val)}
                  className={`px-3 py-1 rounded-md font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  ×{val}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gift Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 pt-4">
        {TIKTOK_GIFTS.map((gift) => {
          const totalMeters = Math.round(gift.baseMeters * giftMultiplier * combo);
          const totalCoins = gift.coins * combo;

          return (
            <button
              key={gift.id}
              type="button"
              disabled={disabled || !selectedCountry}
              onClick={() => selectedCountry && onSendGift(selectedCountry.id, gift, combo)}
              className="group relative flex flex-col items-center justify-center gap-2 px-3 py-3.5 rounded-xl border border-white/10 bg-[#111a2c] hover:bg-[#17233b] hover:border-amber-400/50 active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] group-hover:scale-110 transition-transform duration-150">
                <GiftIcon id={gift.id} className="w-7 h-7" />
              </div>

              <div className="text-center leading-tight">
                <div className="text-sm font-bold text-slate-100 whitespace-nowrap">
                  {gift.name}
                  {combo > 1 ? ` ×${combo}` : ''}
                </div>
                <div className="mt-1 flex items-center justify-center gap-1.5 font-mono text-[11px] tabular-nums">
                  <span className="inline-flex items-center gap-0.5 text-amber-400">
                    <Coins className="w-3 h-3" aria-hidden="true" />
                    {totalCoins}
                  </span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="text-emerald-400 font-semibold">+{totalMeters}م</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
