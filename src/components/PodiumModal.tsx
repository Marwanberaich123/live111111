import { useState } from 'react';
import { Coins, RotateCcw, Trophy } from 'lucide-react';
import { CountryFlag } from './CountryFlag';
import type { RacerState } from './RaceTrack';

interface PodiumModalProps {
  standings: RacerState[];
  trackDistance: number;
  onPlayAgain: () => void;
  onCloseToTrack: () => void;
}

const TROPHY_IMG = '/src/assets/images/trophy_champion_gold_1797626049525.jpg';

export function PodiumModal({
  standings,
  trackDistance,
  onPlayAgain,
  onCloseToTrack,
}: PodiumModalProps) {
  const [imgError, setImgError] = useState(false);
  const first = standings[0];
  const second = standings[1];
  const third = standings[2];

  const getTopSupporter = (racer?: RacerState) => {
    if (!racer) return '—';
    const entries = Object.entries(racer.supporters);
    if (entries.length === 0) return 'الجمهور';
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  };

  if (!first) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="podium-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-amber-400/35 bg-[#0c1424] shadow-2xl overflow-hidden">
        {/* Top Gold Hairline */}
        <div className="h-1 w-full bg-gradient-to-l from-amber-500 via-yellow-300 to-amber-500" aria-hidden="true" />

        <div className="p-6 sm:p-8 text-center">
          {/* Generated Trophy Showcase with clean CSS fallback */}
          <div className="mx-auto w-24 h-24 rounded-2xl overflow-hidden border border-amber-400/40 bg-[#0b1220] shadow-[0_0_32px_rgba(245,158,11,0.28)] flex items-center justify-center">
            {!imgError ? (
              <img
                src={TROPHY_IMG}
                alt="كأس البطولة الذهبي"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <Trophy className="w-10 h-10 text-amber-400" aria-hidden="true" />
            )}
          </div>

          <h2 id="podium-title" className="mt-4 font-display font-bold text-3xl sm:text-4xl text-white">
            البطل: <span className="text-amber-400">{first.country.name}</span>
          </h2>
          <p className="mt-1.5 text-sm text-slate-300 tabular-nums">
            أكملت مسافة {trackDistance} متر · {first.coins.toLocaleString('en-US')} عملة · أبرز داعم:{' '}
            <span className="text-amber-300 font-semibold">{getTopSupporter(first)}</span>
          </p>

          {/* Podium Steps (2nd - 1st - 3rd) */}
          <div className="mt-7 grid grid-cols-3 gap-3 items-end">
            {/* 2nd Place */}
            {second ? (
              <div className="rounded-xl border border-white/10 bg-[#131d31] p-3.5 flex flex-col items-center">
                <span className="font-mono text-xs text-slate-300 mb-2">المركز 2</span>
                <CountryFlag country={second.country} className="w-12 h-8 rounded-[4px]" />
                <div className="mt-2 font-bold text-sm text-slate-100 truncate max-w-full">
                  {second.country.name}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                  {Math.round(second.targetDistance)}م · {second.coins} عملة
                </div>
              </div>
            ) : (
              <div />
            )}

            {/* 1st Place */}
            <div className="rounded-xl border border-amber-400/50 bg-gradient-to-b from-amber-500/20 to-[#141e33] p-4 sm:p-5 flex flex-col items-center shadow-lg">
              <span className="font-mono text-xs font-semibold text-amber-300 mb-2.5">المركز 1</span>
              <CountryFlag country={first.country} className="w-16 h-11 rounded-[5px]" />
              <div className="mt-2.5 font-display font-bold text-lg text-white truncate max-w-full">
                {first.country.name}
              </div>
              <div className="mt-1 flex items-center gap-1 font-mono text-xs text-amber-300 tabular-nums">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                {first.coins.toLocaleString('en-US')}
              </div>
            </div>

            {/* 3rd Place */}
            {third ? (
              <div className="rounded-xl border border-white/10 bg-[#131d31] p-3 flex flex-col items-center">
                <span className="font-mono text-xs text-amber-600 mb-2">المركز 3</span>
                <CountryFlag country={third.country} className="w-11 h-7 rounded-[4px]" />
                <div className="mt-2 font-bold text-sm text-slate-200 truncate max-w-full">
                  {third.country.name}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                  {Math.round(third.targetDistance)}م · {third.coins} عملة
                </div>
              </div>
            ) : (
              <div />
            )}
          </div>

          {/* Remaining Finishers compact list */}
          {standings.length > 3 && (
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-300">
              {standings.slice(3).map((r, i) => (
                <span key={r.country.id} className="inline-flex items-center gap-1.5 tabular-nums">
                  <span className="font-mono text-slate-500">#{i + 4}</span>
                  <span>{r.country.name}</span>
                  <span className="font-mono text-slate-400">{Math.round(r.targetDistance)}م</span>
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <RotateCcw className="w-4 h-4" />
              سباق جديد
            </button>
            <button
              type="button"
              onClick={onCloseToTrack}
              className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 font-semibold text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              مشاهدة المسارات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
