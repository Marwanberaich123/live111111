import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutPanelLeft,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CUSTOM_PALETTES,
  DEFAULT_COUNTRIES,
  type CountryDef,
} from './data/countries';
import {
  matchGiftByNameOrCoins,
  SAMPLE_SUPPORTERS,
  TIKTOK_GIFTS,
  type GiftDef,
  type GiftId,
} from './data/gifts';
import { soundEngine } from './utils/sound';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { CountryFlag } from './components/CountryFlag';
import { GiftDock } from './components/GiftDock';
import { GiftIcon } from './components/GiftIcon';
import { PodiumModal } from './components/PodiumModal';
import {
  RaceTrack,
  type FloatingCallout,
  type RacerState,
} from './components/RaceTrack';
import {
  SettingsModals,
  type ModalTab,
  type WinRecord,
} from './components/SettingsModals';

type GameState = 'TITLE' | 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED';

interface FeedItem {
  id: number;
  country: CountryDef;
  giftId: GiftId;
  giftName: string;
  count: number;
  meters: number;
  supporter: string;
  color: string;
}

const STORAGE_KEY_WINS = 'sibaq_duwal_wins_v1';
const STORAGE_KEY_CUSTOM_COUNTRIES = 'sibaq_duwal_custom_v1';
const STADIUM_BG = '/src/assets/images/stadium_arena_backdrop_1797626048423.jpg';

function createInitialRacers(countries: CountryDef[]): RacerState[] {
  return countries.map((country) => ({
    country,
    targetDistance: 0,
    displayDistance: 0,
    coins: 0,
    giftCount: 0,
    lastBoostTime: 0,
    lastBoostColor: country.accentColor,
    lastSupporter: '',
    supporters: {},
    finishedAt: null,
  }));
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [customCountries, setCustomCountries] = useState<CountryDef[]>(() =>
    loadJson<CountryDef[]>(STORAGE_KEY_CUSTOM_COUNTRIES, [])
  );
  const allCountries = useMemo(
    () => [...DEFAULT_COUNTRIES, ...customCountries],
    [customCountries]
  );

  const [activeCountryIds, setActiveCountryIds] = useState<string[]>(() =>
    DEFAULT_COUNTRIES.filter((c) => c.defaultActive).map((c) => c.id)
  );
  const activeCountries = useMemo(
    () =>
      activeCountryIds
        .map((id) => allCountries.find((c) => c.id === id))
        .filter((c): c is CountryDef => Boolean(c)),
    [activeCountryIds, allCountries]
  );

  const [selectedCountryId, setSelectedCountryId] = useState<string>('ma');
  const [gameState, setGameState] = useState<GameState>('TITLE');
  const [showPodium, setShowPodium] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);

  const [trackDistance, setTrackDistance] = useState<number>(200);
  const [giftMultiplier, setGiftMultiplier] = useState<number>(1.0);
  const [combo, setCombo] = useState<1 | 5 | 10>(1);
  const [layoutMode, setLayoutMode] = useState<'horizontal' | 'vertical'>('horizontal');
  const [muted, setMuted] = useState<boolean>(false);
  const [crowdSimActive, setCrowdSimActive] = useState<boolean>(false);
  const [crowdSpeed, setCrowdSpeed] = useState<'slow' | 'normal' | 'intense'>('normal');
  const [allowCommentsBoost, setAllowCommentsBoost] = useState<boolean>(true);

  const [racers, setRacers] = useState<RacerState[]>(() =>
    createInitialRacers(DEFAULT_COUNTRIES.filter((c) => c.defaultActive))
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [floatingCallouts, setFloatingCallouts] = useState<FloatingCallout[]>([]);
  const [confettiKey, setConfettiKey] = useState<number>(0);
  const [confettiIntensity, setConfettiIntensity] = useState<'medium' | 'victory'>('victory');
  const [shakeActive, setShakeActive] = useState<boolean>(false);

  const [activeModal, setActiveModal] = useState<ModalTab>(null);
  const [winRecords, setWinRecords] = useState<Record<string, WinRecord>>(() =>
    loadJson<Record<string, WinRecord>>(STORAGE_KEY_WINS, {})
  );

  // WebSocket Live Bridge state
  const [wsUrl, setWsUrl] = useState<string>('ws://localhost:21213/');
  const [wsStatus, setWsStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>(
    'disconnected'
  );
  const [wsMessage, setWsMessage] = useState<string>('غير متصل بأي جسر بث حالياً.');

  const wsRef = useRef<WebSocket | null>(null);
  const eventIdRef = useRef<number>(1);
  const leaderRef = useRef<string | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const raceStartRef = useRef<number>(0);
  const finishedTriggeredRef = useRef<boolean>(false);

  // Keep refs fresh for callbacks/intervals/WebSocket
  const gameStateRef = useRef(gameState);
  const trackDistanceRef = useRef(trackDistance);
  const giftMultiplierRef = useRef(giftMultiplier);
  const allCountriesRef = useRef(allCountries);
  const activeCountryIdsRef = useRef(activeCountryIds);
  const allowCommentsRef = useRef(allowCommentsBoost);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    trackDistanceRef.current = trackDistance;
  }, [trackDistance]);
  useEffect(() => {
    giftMultiplierRef.current = giftMultiplier;
  }, [giftMultiplier]);
  useEffect(() => {
    allCountriesRef.current = allCountries;
  }, [allCountries]);
  useEffect(() => {
    activeCountryIdsRef.current = activeCountryIds;
  }, [activeCountryIds]);
  useEffect(() => {
    allowCommentsRef.current = allowCommentsBoost;
  }, [allowCommentsBoost]);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_WINS, JSON.stringify(winRecords));
    } catch {
      // ignore storage quota errors
    }
  }, [winRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM_COUNTRIES, JSON.stringify(customCountries));
    } catch {
      // ignore storage quota errors
    }
  }, [customCountries]);

  // Keep selectedCountryId valid if active list changes
  useEffect(() => {
    if (!activeCountryIds.includes(selectedCountryId) && activeCountryIds.length > 0) {
      setSelectedCountryId(activeCountryIds[0]);
    }
  }, [activeCountryIds, selectedCountryId]);

  // Reset racers whenever active country list changes while idle
  const resetRace = useCallback(
    (countriesOverride?: CountryDef[], keepFinished = false) => {
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      finishedTriggeredRef.current = false;
      leaderRef.current = null;
      setCountdownValue(null);
      setElapsedSeconds(0);
      setFloatingCallouts([]);
      setFeed([]);
      setShowPodium(false);
      setRacers(createInitialRacers(countriesOverride ?? activeCountries));
      if (!keepFinished) {
        setGameState('TITLE');
      }
    },
    [activeCountries]
  );

  // Smooth 60fps visual interpolation loop
  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setRacers((prev) => {
        let changed = false;
        const next = prev.map((r) => {
          const diff = r.targetDistance - r.displayDistance;
          if (Math.abs(diff) > 0.08) {
            changed = true;
            const step = diff * Math.min(1, dt * 8.5);
            return { ...r, displayDistance: r.displayDistance + step };
          }
          if (r.displayDistance !== r.targetDistance) {
            changed = true;
            return { ...r, displayDistance: r.targetDistance };
          }
          return r;
        });
        return changed ? next : prev;
      });

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Elapsed race clock
  useEffect(() => {
    if (gameState !== 'RACING') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [gameState]);

  const recordRaceVictory = useCallback((finalRacers: RacerState[]) => {
    const sorted = [...finalRacers].sort((a, b) => {
      if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
      if (a.finishedAt !== null) return -1;
      if (b.finishedAt !== null) return 1;
      return b.targetDistance - a.targetDistance;
    });
    const winner = sorted[0];
    if (!winner) return;

    setWinRecords((prev) => {
      const next = { ...prev };
      sorted.forEach((r) => {
        const existing = next[r.country.id] ?? {
          countryId: r.country.id,
          wins: 0,
          totalCoins: 0,
        };
        next[r.country.id] = {
          countryId: r.country.id,
          wins: existing.wins + (r.country.id === winner.country.id ? 1 : 0),
          totalCoins: existing.totalCoins + r.coins,
        };
      });
      return next;
    });
  }, []);

  const triggerGiftBoost = useCallback(
    (countryId: string, gift: GiftDef, count = 1, supporterName?: string) => {
      if (gameStateRef.current === 'FINISHED' || gameStateRef.current === 'PAUSED') {
        return;
      }

      if (gameStateRef.current === 'TITLE') {
        raceStartRef.current = performance.now();
        setGameState('RACING');
      }

      const targetCountry = allCountriesRef.current.find((c) => c.id === countryId);
      if (!targetCountry || !activeCountryIdsRef.current.includes(countryId)) return;

      const supporter =
        supporterName ||
        SAMPLE_SUPPORTERS[Math.floor(Math.random() * SAMPLE_SUPPORTERS.length)];
      const gainMeters = Math.max(
        1,
        Math.round(gift.baseMeters * giftMultiplierRef.current * count)
      );
      const gainCoins = gift.coins * count;
      const evId = eventIdRef.current++;

      soundEngine.playGiftBoost(gift.tier);

      if (gift.tier === 'mega') {
        setShakeActive(true);
        setConfettiIntensity('medium');
        setConfettiKey((k) => k + 1);
        window.setTimeout(() => setShakeActive(false), 450);
      }

      setFloatingCallouts((prev) => [
        ...prev.slice(-14),
        {
          id: evId,
          countryId,
          meters: gainMeters,
          giftId: gift.id,
          color: gift.color,
          supporter,
        },
      ]);
      window.setTimeout(() => {
        setFloatingCallouts((prev) => prev.filter((item) => item.id !== evId));
      }, 1200);

      setFeed((prev) => [
        {
          id: evId,
          country: targetCountry,
          giftId: gift.id,
          giftName: gift.name,
          count,
          meters: gainMeters,
          supporter,
          color: gift.color,
        },
        ...prev.slice(0, 5),
      ]);

      setRacers((prev) => {
        const now = Date.now();
        const maxDist = trackDistanceRef.current;
        let hitFinish = false;

        const updated = prev.map((r) => {
          if (r.country.id !== countryId) return r;
          const nextDist = Math.min(maxDist, r.targetDistance + gainMeters);
          const crossed = nextDist >= maxDist && r.finishedAt === null;
          if (crossed) hitFinish = true;
          return {
            ...r,
            targetDistance: nextDist,
            coins: r.coins + gainCoins,
            giftCount: r.giftCount + count,
            lastBoostTime: now,
            lastBoostColor: gift.color,
            lastSupporter: supporter,
            supporters: {
              ...r.supporters,
              [supporter]: (r.supporters[supporter] ?? 0) + gainCoins,
            },
            finishedAt: crossed ? now : r.finishedAt,
          };
        });

        // Detect lead change
        const sorted = [...updated].sort((a, b) => b.targetDistance - a.targetDistance);
        const top = sorted[0];
        if (top && top.targetDistance > 0 && leaderRef.current !== top.country.id) {
          if (leaderRef.current !== null && !hitFinish) {
            soundEngine.playLeadChange();
          }
          leaderRef.current = top.country.id;
        }

        if (hitFinish && !finishedTriggeredRef.current) {
          finishedTriggeredRef.current = true;
          window.setTimeout(() => {
            setGameState('FINISHED');
            setCrowdSimActive(false);
            setShowPodium(true);
            setConfettiIntensity('victory');
            setConfettiKey((k) => k + 1);
            soundEngine.playVictoryFanfare();
            recordRaceVictory(updated);
          }, 350);
        }

        return updated;
      });
    },
    [recordRaceVictory]
  );

  // Subtle comment boost (from live WebSocket chat events)
  const triggerCommentBoost = useCallback((countryId: string, supporter: string) => {
    if (gameStateRef.current !== 'RACING') return;
    setRacers((prev) =>
      prev.map((r) =>
        r.country.id === countryId
          ? {
              ...r,
              targetDistance: Math.min(trackDistanceRef.current, r.targetDistance + 1),
              lastBoostTime: Date.now(),
              lastBoostColor: r.country.accentColor,
              lastSupporter: supporter,
            }
          : r
      )
    );
  }, []);

  const startRaceCountdown = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
    }
    finishedTriggeredRef.current = false;
    leaderRef.current = null;
    setShowPodium(false);
    setElapsedSeconds(0);
    setFeed([]);
    setFloatingCallouts([]);
    setRacers(createInitialRacers(activeCountries));
    setGameState('COUNTDOWN');

    let current = 3;
    setCountdownValue(current);
    soundEngine.playCountdownTick(false);

    countdownTimerRef.current = window.setInterval(() => {
      current -= 1;
      if (current > 0) {
        setCountdownValue(current);
        soundEngine.playCountdownTick(false);
      } else if (current === 0) {
        setCountdownValue(0);
        soundEngine.playCountdownTick(true);
        raceStartRef.current = performance.now();
        setGameState('RACING');
      } else {
        setCountdownValue(null);
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
      }
    }, 780);
  }, [activeCountries]);

  // Auto-Live Crowd Simulation loop
  useEffect(() => {
    if (!crowdSimActive || gameState !== 'RACING') return;

    const delayMs = crowdSpeed === 'slow' ? 1150 : crowdSpeed === 'intense' ? 310 : 620;
    const timer = window.setInterval(() => {
      const ids = activeCountryIdsRef.current;
      if (ids.length === 0) return;

      const randomCountryId = ids[Math.floor(Math.random() * ids.length)];
      const roll = Math.random();
      let gift: GiftDef = TIKTOK_GIFTS[0]; // rose
      let count = 1;
      if (roll > 0.975) {
        gift = TIKTOK_GIFTS[5]; // lion (rare hype moment)
      } else if (roll > 0.92) {
        gift = TIKTOK_GIFTS[4]; // car
      } else if (roll > 0.83) {
        gift = TIKTOK_GIFTS[3]; // crown
      } else if (roll > 0.65) {
        gift = TIKTOK_GIFTS[2]; // doughnut
      } else if (roll > 0.36) {
        gift = TIKTOK_GIFTS[1]; // heart
      } else {
        count = Math.random() > 0.65 ? 3 : 1;
      }

      triggerGiftBoost(randomCountryId, gift, count);
    }, delayMs);

    return () => window.clearInterval(timer);
  }, [crowdSimActive, crowdSpeed, gameState, triggerGiftBoost]);

  // Keyboard shortcuts for ultra-fast hosting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (gameStateRef.current === 'RACING') setGameState('PAUSED');
        else if (gameStateRef.current === 'PAUSED') setGameState('RACING');
        else if (gameStateRef.current === 'TITLE') startRaceCountdown();
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        resetRace();
        return;
      }

      const num = parseInt(e.key, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= 9) {
        const target = activeCountryIdsRef.current[num - 1];
        if (target) {
          setSelectedCountryId(target);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetRace, startRaceCountdown]);

  // Optional WebSocket live bridge connect/disconnect
  const disconnectWs = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setWsStatus('disconnected');
    setWsMessage('تم قطع الاتصال بجسر البث.');
  }, []);

  const findCountryByText = useCallback((text: string): CountryDef | undefined => {
    const norm = text.trim().toLowerCase();
    return allCountriesRef.current.find(
      (c) =>
        activeCountryIdsRef.current.includes(c.id) &&
        (c.name.toLowerCase() === norm ||
          c.id.toLowerCase() === norm ||
          c.aliases.some((alias) => norm.includes(alias.toLowerCase())))
    );
  }, []);

  const connectWs = useCallback(() => {
    const cleaned = wsUrl.trim();
    if (!cleaned.startsWith('ws://') && !cleaned.startsWith('wss://')) {
      setWsStatus('error');
      setWsMessage('يجب أن يبدأ العنوان بـ ws:// أو wss://');
      return;
    }

    if (wsRef.current) {
      wsRef.current.close();
    }

    setWsStatus('connecting');
    setWsMessage('جارٍ الاتصال بجسر البث...');

    try {
      const socket = new WebSocket(cleaned);
      wsRef.current = socket;

      socket.onopen = () => {
        setWsStatus('connected');
        setWsMessage('متصل — الهدايا الواردة تُحول تلقائياً إلى سرعة.');
      };

      socket.onerror = () => {
        setWsStatus('error');
        setWsMessage('تعذر الاتصال. تأكد أن جسر WebSocket يعمل على العنوان المدخل.');
      };

      socket.onclose = () => {
        setWsStatus((prev) => (prev === 'error' ? 'error' : 'disconnected'));
        setWsMessage((prev) =>
          prev.includes('تعذر') ? prev : 'انتهى الاتصال بجسر البث.'
        );
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data as string);
          const data = payload?.data ?? payload;
          const user = data?.uniqueId || data?.nickname || data?.user || 'مشاهد';

          // Chat comment boost support (TikFinity or custom JSON)
          if (payload?.event === 'chat' || typeof data?.comment === 'string') {
            if (!allowCommentsRef.current) return;
            const matched = findCountryByText(String(data.comment || ''));
            if (matched) triggerCommentBoost(matched.id, String(user));
            return;
          }

          // Gift event support
          const countryText = String(data?.country || data?.comment || data?.target || '');
          let matchedCountry = countryText ? findCountryByText(countryText) : undefined;
          if (!matchedCountry && activeCountryIdsRef.current.length > 0) {
            matchedCountry = allCountriesRef.current.find(
              (c) => c.id === activeCountryIdsRef.current[0]
            );
          }
          if (!matchedCountry) return;

          const gift = matchGiftByNameOrCoins(
            data?.giftName || data?.gift,
            Number(data?.diamondCount || data?.coins || 0)
          );
          const count = Math.max(1, Number(data?.repeatCount || data?.count || 1));
          triggerGiftBoost(matchedCountry.id, gift, count, String(user));
        } catch {
          // ignore malformed messages
        }
      };
    } catch {
      setWsStatus('error');
      setWsMessage('تعذر إنشاء الاتصال — تحقق من صيغة الرابط.');
    }
  }, [findCountryByText, triggerCommentBoost, triggerGiftBoost, wsUrl]);

  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (countdownTimerRef.current !== null) window.clearInterval(countdownTimerRef.current);
    };
  }, []);

  const handleToggleCountry = (id: string) => {
    setActiveCountryIds((prev) => {
      let next: string[];
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        next = prev.filter((item) => item !== id);
      } else {
        if (prev.length >= 12) return prev;
        next = [...prev, id];
      }
      const nextCountries = next
        .map((cid) => allCountries.find((c) => c.id === cid))
        .filter((c): c is CountryDef => Boolean(c));
      resetRace(nextCountries);
      return next;
    });
  };

  const handleAddCustomCountry = (name: string) => {
    const id = `custom_${Date.now()}`;
    const palette = CUSTOM_PALETTES[customCountries.length % CUSTOM_PALETTES.length];
    const newCountry: CountryDef = {
      id,
      name,
      code: name.slice(0, 2).toUpperCase(),
      primaryColor: palette.primary,
      secondaryColor: palette.secondary,
      accentColor: palette.accent,
      defaultActive: true,
      aliases: [name],
      isCustom: true,
    };
    setCustomCountries((prev) => [...prev, newCountry]);
    if (activeCountryIds.length < 12) {
      const nextIds = [...activeCountryIds, id];
      setActiveCountryIds(nextIds);
      const nextCountries = [...activeCountries, newCountry];
      resetRace(nextCountries);
    }
  };

  const handleRemoveCustomCountry = (id: string) => {
    setCustomCountries((prev) => prev.filter((c) => c.id !== id));
    if (activeCountryIds.includes(id) && activeCountryIds.length > 2) {
      const nextIds = activeCountryIds.filter((cid) => cid !== id);
      setActiveCountryIds(nextIds);
      const nextCountries = activeCountries.filter((c) => c.id !== id);
      resetRace(nextCountries);
    }
  };

  const handlePrimaryAction = () => {
    if (gameState === 'TITLE' || gameState === 'FINISHED') {
      startRaceCountdown();
    } else if (gameState === 'RACING') {
      setGameState('PAUSED');
    } else if (gameState === 'PAUSED') {
      setGameState('RACING');
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const totalCoinsInRace = useMemo(
    () => racers.reduce((sum, r) => sum + r.coins, 0),
    [racers]
  );

  const sortedStandings = useMemo(
    () =>
      [...racers].sort((a, b) => {
        if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
        if (a.finishedAt !== null) return -1;
        if (b.finishedAt !== null) return 1;
        return b.targetDistance - a.targetDistance;
      }),
    [racers]
  );

  const primaryButtonLabel =
    gameState === 'RACING'
      ? 'إيقاف مؤقت'
      : gameState === 'PAUSED'
      ? 'استئناف'
      : gameState === 'FINISHED'
      ? 'سباق جديد'
      : 'ابدأ السباق';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#080d16] text-slate-100">
      {/* Generated Night Stadium Backdrop with measured scrim for WCAG contrast */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={STADIUM_BG}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-30"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080d16]/75 via-[#080d16]/90 to-[#080d16]" />
      </div>

      {/* Lightweight Canvas Confetti */}
      <ConfettiCanvas burstKey={confettiKey} intensity={confettiIntensity} />

      {/* Top Bar Contract: strictly 3 single-line zones separated by gap-8 */}
      <header className="relative z-20 border-b border-white/[0.09] bg-[#080d16]/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text brand wordmark */}
          <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-white whitespace-nowrap shrink-0">
            سباق الدول
          </h1>

          {/* Zone 2: 4 concise single-line nav actions */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-300">
            <button
              type="button"
              onClick={() => setActiveModal('countries')}
              className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              الدول
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('leaderboard')}
              className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              البطولة
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              الإعدادات
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('live')}
              className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              ربط البث
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={handlePrimaryAction}
            disabled={gameState === 'COUNTDOWN'}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {gameState === 'RACING' ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>{primaryButtonLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-[1360px] px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4 sm:gap-5">
        {/* Compact Workspace Toolbar: Stats + Layout Switch + Simulation + Reset */}
        <section
          className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]"
          aria-label="شريط التحكم في السباق"
        >
          {/* Quiet unboxed race metadata (Zero-Pill discipline) */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-slate-300 tabular-nums">
            <span className="font-semibold text-white">
              {gameState === 'TITLE'
                ? 'جاهز على خط البداية'
                : gameState === 'COUNTDOWN'
                ? 'استعد للانطلاق'
                : gameState === 'RACING'
                ? 'السباق جارٍ'
                : gameState === 'PAUSED'
                ? 'متوقف مؤقتاً'
                : 'انتهى السباق'}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono">{trackDistance} م</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono">{formatTimer(elapsedSeconds)}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-amber-400">
              {totalCoinsInRace.toLocaleString('en-US')} عملة
            </span>
            {wsStatus === 'connected' && (
              <>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-emerald-400 font-semibold">البث متصل</span>
              </>
            )}
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Layout Mode Switch (Landscape vs Vertical TikTok 9:16) */}
            <div className="inline-flex items-center p-1 rounded-lg bg-[#0f172a] border border-white/10">
              <button
                type="button"
                onClick={() => setLayoutMode('horizontal')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  layoutMode === 'horizontal'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutPanelLeft className="w-3.5 h-3.5" />
                عرضي
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('vertical')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  layoutMode === 'vertical'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                تيكتوك 9:16
              </button>
            </div>

            {/* Auto-Live Crowd Simulation Toggle */}
            <button
              type="button"
              onClick={() => {
                if (!crowdSimActive && gameState === 'TITLE') {
                  startRaceCountdown();
                }
                setCrowdSimActive((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                crowdSimActive
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-[#0f172a] text-slate-200 hover:bg-white/[0.08]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {crowdSimActive ? 'إيقاف المحاكاة' : 'محاكاة البث'}
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="p-2 rounded-lg border border-white/10 bg-[#0f172a] text-slate-200 hover:bg-white/[0.08] transition-colors"
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setCrowdSimActive(false);
                resetRace();
              }}
              className="p-2 rounded-lg border border-white/10 bg-[#0f172a] text-slate-200 hover:bg-white/[0.08] transition-colors"
              aria-label="إعادة ضبط السباق"
              title="إعادة ضبط السباق (R)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Mobile Quick Modal Links (keeps header strictly 3-zone) */}
        <div className="flex md:hidden items-center justify-around gap-2 py-1 text-xs font-semibold text-slate-300 border-b border-white/[0.06]">
          <button type="button" onClick={() => setActiveModal('countries')} className="py-1.5 px-2">
            الدول ({activeCountries.length})
          </button>
          <button type="button" onClick={() => setActiveModal('leaderboard')} className="py-1.5 px-2">
            البطولة
          </button>
          <button type="button" onClick={() => setActiveModal('settings')} className="py-1.5 px-2">
            الإعدادات
          </button>
          <button type="button" onClick={() => setActiveModal('live')} className="py-1.5 px-2">
            ربط البث
          </button>
        </div>

        {/* Race Arena + Recent Gift Activity Feed */}
        <div
          className={
            layoutMode === 'vertical'
              ? 'grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start'
              : 'flex flex-col gap-4'
          }
        >
          <RaceTrack
            racers={racers}
            trackDistance={trackDistance}
            selectedCountryId={selectedCountryId}
            onSelectCountry={setSelectedCountryId}
            layoutMode={layoutMode}
            isRacing={gameState === 'RACING'}
            countdownValue={countdownValue}
            floatingCallouts={floatingCallouts}
            shakeActive={shakeActive}
            onSendQuickRose={(countryId) =>
              triggerGiftBoost(countryId, TIKTOK_GIFTS[0], 1)
            }
          />

          {/* Compact Live Gift Ticker (Unboxed rows, zero pills) */}
          <aside
            className={`rounded-2xl border border-white/10 bg-[#0b1220]/90 p-4 ${
              layoutMode === 'vertical' ? '' : 'w-full'
            }`}
            aria-label="آخر الهدايا المرسلة"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
              <h2 className="font-display font-bold text-sm text-slate-200">
                آخر الهدايا
              </h2>
              <span className="text-xs text-slate-400">
                اضغط على أي مسار أو اختر هدية من الأسفل
              </span>
            </div>

            {feed.length === 0 ? (
              <p className="py-3 text-xs text-slate-400">
                جميع الدول تقف الآن على نفس خط البداية (0 م). أرسل وردة أو شغّل «محاكاة البث»
                لانطلاق الحماس!
              </p>
            ) : (
              <ul
                className={
                  layoutMode === 'vertical'
                    ? 'divide-y divide-white/[0.06]'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 pt-2.5'
                }
              >
                {feed.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 text-xs ${
                      layoutMode === 'vertical' ? 'py-2.5' : 'py-1'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <GiftIcon id={item.giftId} className="w-4 h-4 shrink-0" />
                      <CountryFlag
                        country={item.country}
                        className="w-5 h-3.5 rounded-[2px] shrink-0"
                      />
                      <span className="text-slate-200 font-semibold truncate">
                        {item.supporter}
                      </span>
                      <span className="text-slate-500 shrink-0">← {item.country.name}</span>
                    </div>
                    <span
                      className="font-mono font-semibold tabular-nums shrink-0"
                      style={{ color: item.color }}
                    >
                      +{item.meters}م
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>

        {/* Tactile TikTok Gift Trigger Dock */}
        <GiftDock
          countries={activeCountries}
          selectedCountryId={selectedCountryId}
          onSelectCountry={setSelectedCountryId}
          combo={combo}
          onChangeCombo={setCombo}
          giftMultiplier={giftMultiplier}
          onSendGift={(countryId, gift, count) => triggerGiftBoost(countryId, gift, count)}
          disabled={gameState === 'PAUSED' || gameState === 'COUNTDOWN' || gameState === 'FINISHED'}
        />
      </main>

      {/* Modals */}
      {showPodium && (
        <PodiumModal
          standings={sortedStandings}
          trackDistance={trackDistance}
          onPlayAgain={startRaceCountdown}
          onCloseToTrack={() => setShowPodium(false)}
        />
      )}

      <SettingsModals
        activeTab={activeModal}
        onClose={() => setActiveModal(null)}
        allCountries={allCountries}
        activeCountryIds={activeCountryIds}
        onToggleCountry={handleToggleCountry}
        onAddCustomCountry={handleAddCustomCountry}
        onRemoveCustomCountry={handleRemoveCustomCountry}
        trackDistance={trackDistance}
        onChangeTrackDistance={(d) => {
          setTrackDistance(d);
          resetRace();
        }}
        giftMultiplier={giftMultiplier}
        onChangeGiftMultiplier={setGiftMultiplier}
        crowdSpeed={crowdSpeed}
        onChangeCrowdSpeed={setCrowdSpeed}
        allowCommentsBoost={allowCommentsBoost}
        onToggleCommentsBoost={() => setAllowCommentsBoost((v) => !v)}
        winRecords={winRecords}
        onClearLeaderboard={() => setWinRecords({})}
        wsUrl={wsUrl}
        onChangeWsUrl={setWsUrl}
        wsStatus={wsStatus}
        wsMessage={wsMessage}
        onConnectWs={connectWs}
        onDisconnectWs={disconnectWs}
      />
    </div>
  );
}
