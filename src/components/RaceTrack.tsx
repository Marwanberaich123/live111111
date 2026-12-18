import { Crown, Flag, Zap } from 'lucide-react';
import type { CountryDef } from '../data/countries';
import type { GiftId } from '../data/gifts';
import { CountryFlag } from './CountryFlag';
import { GiftIcon } from './GiftIcon';

export interface RacerState {
  country: CountryDef;
  targetDistance: number;
  displayDistance: number;
  coins: number;
  giftCount: number;
  lastBoostTime: number;
  lastBoostColor: string;
  lastSupporter: string;
  supporters: Record<string, number>;
  finishedAt: number | null;
}

export interface FloatingCallout {
  id: number;
  countryId: string;
  meters: number;
  giftId: GiftId;
  color: string;
  supporter: string;
}

interface RaceTrackProps {
  racers: RacerState[];
  trackDistance: number;
  selectedCountryId: string;
  onSelectCountry: (id: string) => void;
  layoutMode: 'horizontal' | 'vertical';
  isRacing: boolean;
  countdownValue: number | null;
  floatingCallouts: FloatingCallout[];
  shakeActive: boolean;
  onSendQuickRose?: (countryId: string) => void;
}

export function RaceTrack({
  racers,
  trackDistance,
  selectedCountryId,
  onSelectCountry,
  layoutMode,
  isRacing,
  countdownValue,
  floatingCallouts,
  shakeActive,
  onSendQuickRose,
}: RaceTrackProps) {
  const sortedByProgress = [...racers].sort((a, b) => {
    if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
    if (a.finishedAt !== null) return -1;
    if (b.finishedAt !== null) return 1;
    return b.targetDistance - a.targetDistance;
  });

  const rankMap = new Map<string, number>();
  sortedByProgress.forEach((r, idx) => rankMap.set(r.country.id, idx + 1));

  const leaderId =
    sortedByProgress.length > 0 && sortedByProgress[0].targetDistance > 0
      ? sortedByProgress[0].country.id
      : null;

  const now = Date.now();

  if (layoutMode === 'vertical') {
    const laneCount = racers.length;
    const minFrameWidth = Math.max(360, Math.min(540, laneCount * 76));

    return (
      <div
        className={`relative mx-auto w-full rounded-2xl overflow-hidden border border-white/10 bg-[#0b1220]/95 shadow-2xl ${
          shakeActive ? 'animate-lion-shake' : ''
        }`}
        style={{ maxWidth: `${minFrameWidth}px` }}
      >
        {/* Checkered Finish Gantry at the Top */}
        <div className="relative h-14 px-4 flex items-center justify-between border-b border-amber-400/30 bg-[#0f172a]">
          <div className="flex items-center gap-2 text-amber-400">
            <Flag className="w-4 h-4" />
            <span className="font-display font-bold text-sm tracking-wide">خط النهاية</span>
          </div>
          <span className="font-mono text-xs text-slate-300 tabular-nums">{trackDistance} م</span>
        </div>
        <div className="h-3.5 w-full finish-checkers border-b border-white/15" aria-hidden="true" />

        {/* Vertical Parallel Lanes */}
        <div className="relative h-[470px] sm:h-[520px] flex" dir="ltr">
          {/* Distance Gridlines */}
          {[25, 50, 75].map((pct) => (
            <div
              key={pct}
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/10 flex justify-end pr-2"
              style={{ bottom: `${pct}%` }}
            >
              <span className="-mt-4 text-[10px] font-mono text-slate-400/80 tabular-nums">
                {Math.round((trackDistance * pct) / 100)}m
              </span>
            </div>
          ))}

          {racers.map((racer, index) => {
            const pct = Math.min(100, (racer.displayDistance / trackDistance) * 100);
            const isSelected = racer.country.id === selectedCountryId;
            const isLeader = racer.country.id === leaderId;
            const rank = rankMap.get(racer.country.id) ?? index + 1;
            const recentlyBoosted = now - racer.lastBoostTime < 550;
            const laneCallouts = floatingCallouts.filter((c) => c.countryId === racer.country.id);

            return (
              <button
                key={racer.country.id}
                type="button"
                onClick={() => onSelectCountry(racer.country.id)}
                className={`group relative flex-1 h-full track-asphalt-vertical border-r border-white/10 last:border-r-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 ${
                  isSelected ? 'bg-amber-500/[0.06]' : 'hover:bg-white/[0.03]'
                }`}
                aria-label={`اختيار مسار ${racer.country.name}، الترتيب ${rank}، المسافة ${Math.round(
                  racer.targetDistance
                )} متر`}
              >
                {/* Lane subtle center dash */}
                <span
                  className="pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 w-[1px] border-l border-dashed border-white/10"
                  aria-hidden="true"
                />

                {/* Active colored track progress ribbon */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 opacity-20 transition-opacity"
                  style={{
                    height: `${pct}%`,
                    background: `linear-gradient(0deg, ${racer.country.primaryColor} 0%, transparent 100%)`,
                  }}
                  aria-hidden="true"
                />

                {/* Racer Flag Capsule gliding Bottom → Top */}
                <div className="pointer-events-none absolute inset-x-0 bottom-2 top-12 z-10">
                  <div
                    className="relative w-full h-full will-change-transform flex items-end justify-center"
                    style={{
                      transform: `translateY(-${pct}%)`,
                    }}
                  >
                    <div className="relative flex flex-col items-center">
                      {laneCallouts.map((c) => (
                        <div
                          key={c.id}
                          className="animate-float-up absolute -top-9 left-1/2 flex items-center gap-1 whitespace-nowrap font-mono text-xs font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                          style={{ color: c.color }}
                        >
                          <GiftIcon id={c.giftId} className="w-4 h-4" />
                          <span>+{c.meters}</span>
                        </div>
                      ))}

                      {isLeader && (
                        <Crown
                          className="w-4 h-4 text-amber-400 mb-0.5 drop-shadow-[0_1px_6px_rgba(245,158,11,0.8)]"
                          aria-hidden="true"
                        />
                      )}

                      <div
                        className={`relative p-1 rounded-xl border transition-transform duration-150 ${
                          isSelected
                            ? 'border-amber-400 bg-slate-900/95 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                            : 'border-white/25 bg-slate-900/90'
                        } ${recentlyBoosted ? 'scale-110' : 'scale-100'}`}
                      >
                        <CountryFlag country={racer.country} className="w-9 h-6 rounded-[4px]" />
                        {recentlyBoosted && (
                          <span
                            className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full blur-md opacity-80"
                            style={{ backgroundColor: racer.lastBoostColor }}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Countdown overlay */}
          {countdownValue !== null && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] z-30">
              <div
                key={countdownValue}
                className="animate-countdown-pop font-display font-bold text-7xl text-amber-400 drop-shadow-[0_8px_28px_rgba(245,158,11,0.65)]"
              >
                {countdownValue === 0 ? 'انطلاق!' : countdownValue}
              </div>
            </div>
          )}
        </div>

        {/* Same Starting Line for All Countries */}
        <div className="h-2.5 w-full start-line-stripes-h border-y border-white/20" aria-hidden="true" />

        {/* Country Base Labels & Rank */}
        <div className="flex bg-[#0d1526] divide-x divide-x-reverse divide-white/10" dir="ltr">
          {racers.map((racer, idx) => {
            const isSelected = racer.country.id === selectedCountryId;
            const rank = rankMap.get(racer.country.id) ?? idx + 1;
            return (
              <button
                key={racer.country.id}
                type="button"
                onClick={() => onSelectCountry(racer.country.id)}
                className={`flex-1 py-2.5 px-1 flex flex-col items-center gap-0.5 transition-colors ${
                  isSelected ? 'bg-amber-500/15 text-amber-200' : 'hover:bg-white/5 text-slate-200'
                }`}
              >
                <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                  #{rank} · {idx + 1}
                </span>
                <span className="text-xs font-bold truncate max-w-full" dir="rtl">
                  {racer.country.name}
                </span>
                <span className="font-mono text-[11px] text-amber-400 tabular-nums">
                  {Math.round(racer.targetDistance)}م
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Horizontal Stadium Broadcast Track (Default wide layout)
  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-white/10 bg-[#0b1220]/95 shadow-2xl ${
        shakeActive ? 'animate-lion-shake' : ''
      }`}
    >
      {/* Top Track Scale Ruler */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#0f172a]/90 text-xs text-slate-400"
        dir="ltr"
      >
        <div className="w-36 sm:w-44 shrink-0 text-right pr-2 font-sans font-semibold text-slate-300" dir="rtl">
          خط البداية (0 م) · {racers.length} مسارات
        </div>
        <div className="relative flex-1 flex items-center justify-between font-mono text-[11px] tabular-nums pr-8">
          <span>0m</span>
          <span>{Math.round(trackDistance * 0.25)}m</span>
          <span>{Math.round(trackDistance * 0.5)}m</span>
          <span>{Math.round(trackDistance * 0.75)}m</span>
          <span className="flex items-center gap-1 text-amber-400 font-semibold">
            <Flag className="w-3.5 h-3.5" />
            {trackDistance}m
          </span>
        </div>
      </div>

      {/* Lanes Container (physical LTR so Start is Left and Checkered Finish is Right) */}
      <div className="relative divide-y divide-white/[0.08]" dir="ltr">
        {/* Distance vertical gridlines across all lanes */}
        <div className="pointer-events-none absolute inset-y-0 left-36 sm:left-44 right-6 z-0">
          {[25, 50, 75].map((pct) => (
            <div
              key={pct}
              className="absolute inset-y-0 border-l border-dashed border-white/[0.08]"
              style={{ left: `${pct}%` }}
            />
          ))}
        </div>

        {/* Continuous Checkered Finish Line on the Right */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-6 finish-checkers border-l border-white/25 z-20"
          aria-hidden="true"
        />

        {racers.map((racer, idx) => {
          const pct = Math.min(100, (racer.displayDistance / trackDistance) * 100);
          const isSelected = racer.country.id === selectedCountryId;
          const isLeader = racer.country.id === leaderId;
          const rank = rankMap.get(racer.country.id) ?? idx + 1;
          const recentlyBoosted = now - racer.lastBoostTime < 550;
          const laneCallouts = floatingCallouts.filter((c) => c.countryId === racer.country.id);
          const laneHeight = racers.length > 8 ? 'h-14' : 'h-[66px] sm:h-[72px]';

          return (
            <div
              key={racer.country.id}
              onClick={() => onSelectCountry(racer.country.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCountry(racer.country.id);
                }
              }}
              className={`group relative flex items-center ${laneHeight} transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 ${
                isSelected ? 'bg-amber-500/[0.07]' : 'hover:bg-white/[0.025]'
              }`}
              aria-label={`مسار ${racer.country.name}، الترتيب ${rank}، ${Math.round(racer.targetDistance)} متر`}
            >
              {/* Left Country Control Block (Arabic RTL inside) */}
              <div
                className={`relative z-10 w-36 sm:w-44 h-full shrink-0 px-3 flex items-center justify-between gap-2 border-r border-white/15 transition-colors ${
                  isSelected ? 'bg-[#172136]' : 'bg-[#0d1526]'
                }`}
                dir="rtl"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-5 text-center font-mono text-xs tabular-nums shrink-0 ${
                      rank === 1 && racer.targetDistance > 0
                        ? 'text-amber-400 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-sm font-bold truncate ${
                          isSelected ? 'text-amber-300' : 'text-slate-100'
                        }`}
                      >
                        {racer.country.name}
                      </span>
                      {isLeader && (
                        <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 tabular-nums">
                      <span className="text-slate-200">{Math.round(racer.targetDistance)}م</span>
                      <span aria-hidden="true">·</span>
                      <span>#{rank}</span>
                    </div>
                  </div>
                </div>

                {onSendQuickRose && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCountry(racer.country.id);
                      onSendQuickRose(racer.country.id);
                    }}
                    className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/25 text-rose-300 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    title={`أرسل وردة إلى ${racer.country.name}`}
                    aria-label={`أرسل وردة سريعة إلى ${racer.country.name}`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Start Gate Line (Exact same X for every lane) */}
              <div className="relative z-10 w-2 h-full start-line-stripes shrink-0 opacity-90" aria-hidden="true" />

              {/* Racing Asphalt Track Area */}
              <div className="relative flex-1 h-full track-asphalt overflow-visible mr-6">
                {/* Subtle lane center line */}
                <div
                  className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] border-t border-dashed border-white/[0.11] ${
                    isRacing ? 'lane-dash-motion' : ''
                  }`}
                  aria-hidden="true"
                />

                {/* Country color progress wake behind racer */}
                <div
                  className="pointer-events-none absolute inset-y-2 left-0 rounded-r-full opacity-25 origin-left will-change-transform"
                  style={{
                    width: '100%',
                    transform: `scaleX(${Math.max(0, pct / 100)})`,
                    background: `linear-gradient(90deg, transparent 0%, ${racer.country.primaryColor} 78%, ${racer.country.accentColor} 100%)`,
                  }}
                  aria-hidden="true"
                />

                {/* Racer Position Wrapper (left % mapped inside padded inner width so flag never clips finish line) */}
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 right-12 flex items-center"
                >
                  <div
                    className="relative will-change-transform"
                    style={{
                      width: '100%',
                      transform: `translateX(${pct}%)`,
                    }}
                  >
                    <div className="relative inline-flex items-center -ml-1">
                      {/* Speed boost flame trail */}
                      {recentlyBoosted && (
                        <div
                          className="animate-boost-trail absolute right-full top-1/2 -translate-y-1/2 h-4 w-16 rounded-l-full origin-right blur-[3px]"
                          style={{
                            background: `linear-gradient(90deg, transparent, ${racer.lastBoostColor})`,
                          }}
                          aria-hidden="true"
                        />
                      )}

                      {/* Floating gift callouts */}
                      {laneCallouts.map((c) => (
                        <div
                          key={c.id}
                          className="animate-float-up absolute -top-6 left-1/2 z-30 flex items-center gap-1 whitespace-nowrap font-mono text-xs font-semibold drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                          style={{ color: c.color }}
                        >
                          <GiftIcon id={c.giftId} className="w-4 h-4" />
                          <span>+{c.meters}م</span>
                        </div>
                      ))}

                      {/* Sleek Flag Racer Pod */}
                      <div
                        className={`relative flex items-center gap-1.5 px-1.5 py-1 rounded-xl border bg-[#0f172a]/95 shadow-lg transition-transform duration-150 ${
                          isSelected
                            ? 'border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                            : isLeader
                            ? 'border-amber-400/60'
                            : 'border-white/25'
                        } ${recentlyBoosted ? 'scale-110' : 'scale-100'}`}
                      >
                        <CountryFlag country={racer.country} className="w-10 h-[26px] rounded-[4px]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Countdown Overlay */}
        {countdownValue !== null && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] z-30">
            <div
              key={countdownValue}
              className="animate-countdown-pop font-display font-bold text-7xl sm:text-8xl text-amber-400 drop-shadow-[0_8px_32px_rgba(245,158,11,0.7)]"
            >
              {countdownValue === 0 ? 'انطلاق!' : countdownValue}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
