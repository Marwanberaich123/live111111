import { useState } from 'react';
import {
  Check,
  Plus,
  Radio,
  RotateCcw,
  Trash2,
  Trophy,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { CountryDef } from '../data/countries';
import { CountryFlag } from './CountryFlag';

export type ModalTab = 'countries' | 'settings' | 'leaderboard' | 'live' | null;

export interface WinRecord {
  countryId: string;
  wins: number;
  totalCoins: number;
}

interface SettingsModalsProps {
  activeTab: ModalTab;
  onClose: () => void;
  allCountries: CountryDef[];
  activeCountryIds: string[];
  onToggleCountry: (id: string) => void;
  onAddCustomCountry: (name: string) => void;
  onRemoveCustomCountry: (id: string) => void;
  trackDistance: number;
  onChangeTrackDistance: (d: number) => void;
  giftMultiplier: number;
  onChangeGiftMultiplier: (m: number) => void;
  crowdSpeed: 'slow' | 'normal' | 'intense';
  onChangeCrowdSpeed: (s: 'slow' | 'normal' | 'intense') => void;
  allowCommentsBoost: boolean;
  onToggleCommentsBoost: () => void;
  winRecords: Record<string, WinRecord>;
  onClearLeaderboard: () => void;
  wsUrl: string;
  onChangeWsUrl: (url: string) => void;
  wsStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  wsMessage: string;
  onConnectWs: () => void;
  onDisconnectWs: () => void;
}

export function SettingsModals({
  activeTab,
  onClose,
  allCountries,
  activeCountryIds,
  onToggleCountry,
  onAddCustomCountry,
  onRemoveCustomCountry,
  trackDistance,
  onChangeTrackDistance,
  giftMultiplier,
  onChangeGiftMultiplier,
  crowdSpeed,
  onChangeCrowdSpeed,
  allowCommentsBoost,
  onToggleCommentsBoost,
  winRecords,
  onClearLeaderboard,
  wsUrl,
  onChangeWsUrl,
  wsStatus,
  wsMessage,
  onConnectWs,
  onDisconnectWs,
}: SettingsModalsProps) {
  const [customName, setCustomName] = useState('');

  if (!activeTab) return null;

  const titles: Record<Exclude<ModalTab, null>, string> = {
    countries: 'إدارة الدول المشاركة',
    settings: 'إعدادات السباق',
    leaderboard: 'سجل البطولة والانتصارات',
    live: 'ربط البث المباشر (WebSocket)',
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    onAddCustomCountry(trimmed);
    setCustomName('');
  };

  const leaderboardList = allCountries
    .map((country) => ({
      country,
      wins: winRecords[country.id]?.wins ?? 0,
      totalCoins: winRecords[country.id]?.totalCoins ?? 0,
    }))
    .filter((item) => item.wins > 0 || item.totalCoins > 0)
    .sort((a, b) => b.wins - a.wins || b.totalCoins - a.totalCoins);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0c1424] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 id="modal-heading" className="font-display font-bold text-xl text-white">
            {titles[activeTab]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            aria-label="إغلاق النافذة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto scrollbar-thin">
          {activeTab === 'countries' && (
            <div className="space-y-5">
              <p className="text-xs text-slate-400">
                اختر الدول التي تظهر على خط البداية (الحد الأدنى دولتان، والحد الأقصى 12 دولة).
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {allCountries.map((country) => {
                  const isActive = activeCountryIds.includes(country.id);
                  const disableUncheck = isActive && activeCountryIds.length <= 2;

                  return (
                    <div
                      key={country.id}
                      className={`relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-colors ${
                        isActive
                          ? 'border-amber-400/50 bg-amber-500/10 text-white'
                          : 'border-white/10 bg-[#111a2c] text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={disableUncheck || (!isActive && activeCountryIds.length >= 12)}
                        onClick={() => onToggleCountry(country.id)}
                        className="flex-1 flex items-center gap-2 text-right disabled:opacity-50"
                      >
                        <CountryFlag country={country} className="w-6 h-4 rounded-[3px]" />
                        <span className="text-sm font-semibold truncate">{country.name}</span>
                      </button>

                      {country.isCustom ? (
                        <button
                          type="button"
                          onClick={() => onRemoveCustomCountry(country.id)}
                          className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                          aria-label={`حذف ${country.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                            isActive ? 'bg-amber-400 text-slate-950' : 'border border-white/25'
                          }`}
                          aria-hidden="true"
                        >
                          {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleAddCustom} className="pt-4 border-t border-white/10 flex gap-2">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  maxLength={16}
                  placeholder="أضف دولة أو فريق جديد (مثال: اليمن، عمان...)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-white/15 bg-[#080d16] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <button
                  type="submit"
                  disabled={!customName.trim() || allCountries.length >= 16}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-sm whitespace-nowrap transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  إضافة
                </button>
              </form>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-200 mb-2.5">
                  مسافة السباق (نفس خط البداية والنهاية للجميع)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[100, 200, 500, 1000].map((dist) => (
                    <button
                      key={dist}
                      type="button"
                      onClick={() => onChangeTrackDistance(dist)}
                      className={`py-2.5 rounded-xl font-mono text-sm font-semibold tabular-nums border transition-colors ${
                        trackDistance === dist
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-white/10 bg-[#111a2c] text-slate-200 hover:bg-white/[0.08]'
                      }`}
                    >
                      {dist}م
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="gift-mult-range" className="text-sm font-bold text-slate-200">
                    قوة دفع الهدايا
                  </label>
                  <span className="font-mono text-sm text-amber-400 tabular-nums">
                    ×{giftMultiplier.toFixed(1)}
                  </span>
                </div>
                <input
                  id="gift-mult-range"
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={giftMultiplier}
                  onChange={(e) => onChangeGiftMultiplier(parseFloat(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>سباق طويل</span>
                  <span>متوازن</span>
                  <span>سريع جداً</span>
                </div>
              </div>

              <div>
                <span className="block text-sm font-bold text-slate-200 mb-2.5">
                  سرعة محاكاة تفاعل الجمهور
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'slow', label: 'هادئ' },
                    { id: 'normal', label: 'حماسي' },
                    { id: 'intense', label: 'مجنون' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeCrowdSpeed(opt.id)}
                      className={`py-2 rounded-xl text-sm font-semibold border transition-colors ${
                        crowdSpeed === opt.id
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-white/10 bg-[#111a2c] text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div>
                  <div className="text-sm font-bold text-slate-200">دفع بالتعليقات (عند ربط البث)</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    كل تعليق يكتب فيه المشاهد اسم دولته يمنحها دفعة خفيفة (+1م)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={allowCommentsBoost}
                  onClick={onToggleCommentsBoost}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    allowCommentsBoost ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                      allowCommentsBoost ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              {leaderboardList.length === 0 ? (
                <div className="py-10 text-center text-slate-400">
                  <Trophy className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                  <p className="text-sm font-semibold">لا توجد سباقات مكتملة بعد</p>
                  <p className="text-xs mt-1">ابدأ أول سباق لتسجيل ألقاب الدول هنا.</p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-white/[0.08] border border-white/10 rounded-xl overflow-hidden bg-[#101829]">
                    {leaderboardList.map((row, i) => (
                      <div
                        key={row.country.id}
                        className="flex items-center justify-between px-4 py-3 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 text-center font-mono font-semibold tabular-nums ${
                              i === 0 ? 'text-amber-400' : 'text-slate-400'
                            }`}
                          >
                            {i + 1}
                          </span>
                          <CountryFlag country={row.country} className="w-7 h-5 rounded-[3px]" />
                          <span className="font-bold text-slate-100">{row.country.name}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                          <span className="text-amber-400 font-semibold">{row.wins} فوز</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-300">
                            {row.totalCoins.toLocaleString('en-US')} عملة
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onClearLeaderboard}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-500/15 border border-rose-500/25 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      تصفير سجل البطولة
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'live' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                لتحويل هدايا بث تيكتوك الحقيقي تلقائياً إلى سرعة داخل اللعبة، اربط عنوان جسر{' '}
                <span className="font-mono text-xs text-amber-300">WebSocket</span> المحلي (مثل TikFinity
                أو خادم Node على جهازك):
              </p>

              <div className="flex gap-2" dir="ltr">
                <input
                  type="text"
                  value={wsUrl}
                  onChange={(e) => onChangeWsUrl(e.target.value)}
                  placeholder="ws://localhost:21213/"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#080d16] font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                {wsStatus === 'connected' ? (
                  <button
                    type="button"
                    onClick={onDisconnectWs}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm whitespace-nowrap transition-colors"
                  >
                    <WifiOff className="w-4 h-4" />
                    قطع
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onConnectWs}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm whitespace-nowrap transition-colors"
                  >
                    <Wifi className="w-4 h-4" />
                    اتصال
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Radio
                  className={`w-4 h-4 ${
                    wsStatus === 'connected'
                      ? 'text-emerald-400'
                      : wsStatus === 'error'
                      ? 'text-rose-400'
                      : wsStatus === 'connecting'
                      ? 'text-amber-400'
                      : 'text-slate-500'
                  }`}
                />
                <span className="text-slate-300">{wsMessage}</span>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#080d16] p-3.5 text-xs text-slate-400 leading-relaxed space-y-1.5">
                <div className="font-bold text-slate-200">صيغة البيانات المدعومة (JSON):</div>
                <pre className="font-mono text-[11px] text-amber-300/90 overflow-x-auto" dir="ltr">
                  {`{ "country": "المغرب", "gift": "rose", "coins": 1, "count": 5, "user": "Ali" }`}
                </pre>
                <p>كما يتعرف تلقائياً على أحداث TikFinity (`event: "gift"` و `event: "chat"`).</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
