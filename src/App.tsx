import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronUp,
  Clock,
  Compass,
  Moon,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { soundEngine } from './audio/SoundEngine';
import { ActiveMixerPanel } from './components/ActiveMixerPanel';
import { ColorSeed, DeviceInstallView, ThemeMode } from './components/DeviceInstallView';
import { MeditateView } from './components/MeditateView';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';
import { PresetsView } from './components/PresetsView';
import { SoundTile } from './components/SoundTile';
import { TabletopNightstand } from './components/TabletopNightstand';
import {
  PresetMix,
  SOUND_CATEGORIES,
  SOUNDS,
  SoundCategory,
  SoundId,
} from './data/sounds';
import { useFoldableLayout } from './hooks/useFoldableLayout';

type NavTab = 'sounds' | 'scenes' | 'meditate' | 'device';

const FADE_OUT_SECONDS = 30;

const STORAGE_KEYS = {
  theme: 'lull_theme_mode',
  seed: 'lull_color_seed',
  customMixes: 'lull_custom_mixes',
  masterVol: 'lull_master_volume',
  lastMix: 'lull_last_mix',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatMiniTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function App() {
  const foldable = useFoldableLayout();
  const isCompact = foldable.sizeClass === 'compact';

  const [activeTab, setActiveTab] = useState<NavTab>('sounds');
  const [category, setCategory] = useState<SoundCategory>('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [nightstandMode, setNightstandMode] = useState(false);

  // Theme & Material You Color Seed
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
  });
  const [colorSeed, setColorSeed] = useState<ColorSeed>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.seed);
    return saved === 'indigo' || saved === 'sage' || saved === 'amber' || saved === 'rose'
      ? saved
      : 'indigo';
  });

  // Sound & Mix State
  const [activeSounds, setActiveSounds] = useState<Partial<Record<SoundId, number>>>(() =>
    loadJSON<Partial<Record<SoundId, number>>>(STORAGE_KEYS.lastMix, {
      gentle_rain: 0.65,
      distant_thunder: 0.45,
    })
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [masterVolume, setMasterVolume] = useState<number>(() => {
    const saved = parseFloat(localStorage.getItem(STORAGE_KEYS.masterVol) || '0.8');
    return Number.isFinite(saved) ? Math.max(0.05, Math.min(1, saved)) : 0.8;
  });
  const [customMixes, setCustomMixes] = useState<PresetMix[]>(() =>
    loadJSON<PresetMix[]>(STORAGE_KEYS.customMixes, [])
  );

  // Sleep Timer State
  const [timerRemainingSec, setTimerRemainingSec] = useState<number | null>(null);
  const [timerTotalSec, setTimerTotalSec] = useState<number | null>(null);

  const audioInitializedRef = useRef(false);

  // Sync dark/light class, color seed attribute, and PWA theme-color meta tag
  useEffect(() => {
    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.setAttribute('data-seed', colorSeed);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', isDark ? '#11151E' : '#EAEEF3');
      }
    };

    applyTheme();
    localStorage.setItem(STORAGE_KEYS.theme, themeMode);
    localStorage.setItem(STORAGE_KEYS.seed, colorSeed);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', applyTheme);
    return () => mq.removeEventListener?.('change', applyTheme);
  }, [themeMode, colorSeed]);

  // Persist custom mixes, master volume, and last sound mix
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customMixes, JSON.stringify(customMixes));
  }, [customMixes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.masterVol, String(masterVolume));
    soundEngine.setMasterVolume(masterVolume);
  }, [masterVolume]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lastMix, JSON.stringify(activeSounds));
  }, [activeSounds]);

  // Automatically snap into Nightstand mode if foldable enters hardware tabletop posture
  useEffect(() => {
    if (foldable.posture === 'tabletop') {
      setNightstandMode(true);
    }
  }, [foldable.posture]);

  // Close mobile bottom sheet when unfolding into dual-pane display
  useEffect(() => {
    if (!isCompact && sheetOpen) {
      setSheetOpen(false);
    }
  }, [isCompact, sheetOpen]);

  // Sync Web Audio Engine with activeSounds & isPlaying (only after user interaction)
  const syncAudioNodes = useCallback(
    (sounds: Partial<Record<SoundId, number>>, playing: boolean) => {
      if (!playing) {
        soundEngine.setPaused(true);
        return;
      }
      audioInitializedRef.current = true;
      soundEngine.setMasterVolume(masterVolume);
      soundEngine.setFadeMultiplier(1);
      soundEngine.setPaused(false);

      const desiredIds = new Set(Object.keys(sounds) as SoundId[]);
      SOUNDS.forEach((def) => {
        if (desiredIds.has(def.id)) {
          soundEngine.startSound(def.id, sounds[def.id] ?? def.defaultVolume);
        } else {
          soundEngine.stopSound(def.id);
        }
      });
    },
    [masterVolume]
  );

  // Sleep Timer countdown & gentle 30-second fade-out
  useEffect(() => {
    if (!isPlaying || timerRemainingSec === null) {
      if (timerRemainingSec === null) {
        soundEngine.setFadeMultiplier(1);
      }
      return;
    }

    const tick = window.setInterval(() => {
      setTimerRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          soundEngine.setPaused(true);
          soundEngine.setFadeMultiplier(1);
          setIsPlaying(false);
          setTimerTotalSec(null);
          return null;
        }
        const next = prev - 1;
        if (next <= FADE_OUT_SECONDS) {
          soundEngine.setFadeMultiplier(Math.max(0.02, next / FADE_OUT_SECONDS));
        } else {
          soundEngine.setFadeMultiplier(1);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(tick);
  }, [isPlaying, timerRemainingSec !== null]);

  // Android Lock Screen / Notification Media Session API
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const activeNames = (Object.keys(activeSounds) as SoundId[])
      .map((id) => SOUNDS.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .slice(0, 3)
      .join(' · ');

    navigator.mediaSession.metadata = new MediaMetadata({
      title: activeNames || 'Mireya Soundscape',
      artist: 'Mireya Sleep & Meditation',
      album: 'Offline Sound Mixer',
    });
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

    navigator.mediaSession.setActionHandler('play', () => {
      if (Object.keys(activeSounds).length > 0) {
        setIsPlaying(true);
        syncAudioNodes(activeSounds, true);
      }
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      setIsPlaying(false);
      soundEngine.setPaused(true);
    });
    navigator.mediaSession.setActionHandler('stop', () => {
      setIsPlaying(false);
      soundEngine.stopAll();
    });
  }, [activeSounds, isPlaying, syncAudioNodes]);

  // Handlers
  const handleToggleSound = (id: SoundId) => {
    setActivePresetId(null);
    setActiveSounds((prev) => {
      const next = { ...prev };
      if (typeof next[id] === 'number') {
        delete next[id];
        soundEngine.stopSound(id);
        if (Object.keys(next).length === 0) {
          setIsPlaying(false);
          soundEngine.setPaused(true);
        }
      } else {
        const def = SOUNDS.find((s) => s.id === id);
        const vol = def?.defaultVolume ?? 0.55;
        next[id] = vol;
        setIsPlaying(true);
        audioInitializedRef.current = true;
        soundEngine.setMasterVolume(masterVolume);
        soundEngine.setPaused(false);
        (Object.entries(next) as [SoundId, number][]).forEach(([sId, sVol]) => {
          soundEngine.startSound(sId, sVol);
        });
      }
      return next;
    });
  };

  const handleSoundVolumeChange = (id: SoundId, val: number) => {
    setActiveSounds((prev) => ({ ...prev, [id]: val }));
    if (isPlaying) {
      soundEngine.setSoundVolume(id, val);
    }
  };

  const handleTogglePlay = () => {
    const hasAny = Object.keys(activeSounds).length > 0;
    if (!hasAny) return;
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    syncAudioNodes(activeSounds, nextPlaying);
  };

  const handleClearAll = () => {
    soundEngine.stopAll();
    soundEngine.setPaused(true);
    setActiveSounds({});
    setActivePresetId(null);
    setIsPlaying(false);
    setTimerRemainingSec(null);
    setTimerTotalSec(null);
  };

  const handleSelectPreset = (preset: PresetMix) => {
    const nextSounds = { ...preset.sounds };
    setActiveSounds(nextSounds);
    setActivePresetId(preset.id);
    setIsPlaying(true);
    syncAudioNodes(nextSounds, true);
    if (timerRemainingSec === null && preset.suggestedMinutes > 0) {
      const total = preset.suggestedMinutes * 60;
      setTimerRemainingSec(total);
      setTimerTotalSec(total);
    }
  };

  const handleSetTimer = (minutes: number | null) => {
    if (minutes === null) {
      setTimerRemainingSec(null);
      setTimerTotalSec(null);
      soundEngine.setFadeMultiplier(1);
      return;
    }
    const sec = minutes * 60;
    setTimerRemainingSec(sec);
    setTimerTotalSec(sec);
    soundEngine.setFadeMultiplier(1);
  };

  const handleExtendTimer = (minutes: number) => {
    const addSec = minutes * 60;
    soundEngine.setFadeMultiplier(1);
    setTimerRemainingSec((prev) => {
      const next = (prev ?? 0) + addSec;
      setTimerTotalSec((tot) => Math.max(tot ?? 0, next));
      return next;
    });
  };

  const handleSaveMix = (name: string) => {
    const newMix: PresetMix = {
      id: `custom-${Date.now()}`,
      name,
      subtitle: 'Custom local mix',
      category: 'Custom',
      sounds: { ...activeSounds },
      suggestedMinutes: timerTotalSec ? Math.round(timerTotalSec / 60) : 45,
      isCustom: true,
    };
    setCustomMixes((prev) => [newMix, ...prev]);
    setActivePresetId(newMix.id);
  };

  const handleDeleteCustomMix = (id: string) => {
    setCustomMixes((prev) => prev.filter((m) => m.id !== id));
    if (activePresetId === id) setActivePresetId(null);
  };

  const toggleLightDark = () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    setThemeMode(isCurrentlyDark ? 'light' : 'dark');
  };

  const filteredSounds = useMemo(
    () => (category === 'all' ? SOUNDS : SOUNDS.filter((s) => s.category === category)),
    [category]
  );

  const activeCount = Object.keys(activeSounds).length;
  const activeSummary = useMemo(() => {
    const names = (Object.keys(activeSounds) as SoundId[])
      .map((id) => SOUNDS.find((s) => s.id === id)?.name)
      .filter(Boolean);
    if (names.length === 0) return 'No sounds active';
    if (names.length <= 2) return names.join(' · ');
    return `${names.slice(0, 2).join(' · ')} +${names.length - 2}`;
  }, [activeSounds]);

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'sounds', label: 'Sounds', icon: SlidersHorizontal },
    { id: 'scenes', label: 'Scenes', icon: Compass },
    { id: 'meditate', label: 'Meditate', icon: Wind },
    { id: 'device', label: 'Theme & APK', icon: Sparkles },
  ];

  const isDarkActive =
    themeMode === 'dark' ||
    (themeMode === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const renderPrimaryPane = () => {
    switch (activeTab) {
      case 'sounds':
        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight [text-wrap:balance]">
                  Sleep & Meditation Sounds
                </h1>
                <p className="text-sm mt-1" style={{ color: 'var(--md-on-surface-muted)' }}>
                  Tap switches to layer multiple sounds · 18 offline instruments
                </p>
              </div>
              {activeCount > 0 && (
                <div
                  className="text-xs font-mono-tabular font-semibold shrink-0"
                  style={{ color: 'var(--md-primary)' }}
                >
                  {activeCount} active {activeCount === 1 ? 'sound' : 'sounds'}
                </div>
              )}
            </div>

            {/* 3D Ceramic Category Filter Capsules */}
            <div
              className="flex items-center gap-2.5 overflow-x-auto py-2.5 px-1 -mx-1"
              role="tablist"
              aria-label="Sound categories"
            >
              {SOUND_CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      selected ? 'tactile-key-active' : 'tactile-key'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {selected && (
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0 tactile-knob-lit"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sculpted 3D Sound Switches Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
              {filteredSounds.map((sound) => {
                const vol = activeSounds[sound.id];
                const isActive = typeof vol === 'number';
                return (
                  <SoundTile
                    key={sound.id}
                    sound={sound}
                    isActive={isActive}
                    volume={vol ?? sound.defaultVolume}
                    onToggle={() => handleToggleSound(sound.id)}
                    onVolumeChange={(v) => handleSoundVolumeChange(sound.id, v)}
                  />
                );
              })}
            </div>
          </div>
        );

      case 'scenes':
        return (
          <PresetsView
            customMixes={customMixes}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onDeleteCustomMix={handleDeleteCustomMix}
          />
        );

      case 'meditate':
        return <MeditateView onLoadMeditationMix={handleSelectPreset} />;

      case 'device':
        return (
          <DeviceInstallView
            themeMode={themeMode}
            colorSeed={colorSeed}
            onThemeModeChange={setThemeMode}
            onColorSeedChange={setColorSeed}
            onEnterNightstand={() => setNightstandMode(true)}
          />
        );
    }
  };

  return (
    <div
      className="min-h-dvh flex flex-col sm:flex-row"
      style={{ backgroundColor: 'var(--md-bg)', color: 'var(--md-on-surface)' }}
    >
      <OfflineBanner />

      {/* =====================================================================
          UNFOLDED FOLDABLE / TABLET / DESKTOP NAVIGATION RAIL (>= 640px)
         ===================================================================== */}
      {!isCompact && (
        <aside
          className="sticky top-0 h-dvh shrink-0 flex flex-col justify-between py-5 px-3 xl:px-4 w-[88px] xl:w-[224px] border-r"
          style={{
            backgroundColor: 'var(--md-surface)',
            borderColor: 'var(--md-outline-variant)',
          }}
        >
          <div>
            {/* Brand Wordmark */}
            <div className="flex items-center justify-center xl:justify-start gap-3 px-2 pb-6">
              <div className="tactile-knob-lit flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                <Moon className="w-5 h-5" />
              </div>
              <span className="hidden xl:inline font-display text-xl font-bold tracking-tight whitespace-nowrap">
                Mireya
              </span>
            </div>

            {/* Sculpted 3D Rail Destinations */}
            <nav className="space-y-2.5" aria-label="Primary navigation">
              {navItems.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full min-h-[50px] rounded-2xl px-2 xl:px-3.5 py-2 flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 ${
                      active ? 'tactile-key-active' : 'tactile-key'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        active ? 'tactile-knob-lit' : ''
                      }`}
                      style={!active ? { color: 'var(--md-on-surface-muted)' } : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                    </span>
                    <span
                      className="text-[11px] xl:text-sm font-semibold whitespace-nowrap"
                      style={{
                        color: active ? 'var(--md-on-surface)' : 'var(--md-on-surface-muted)',
                      }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Rail Bottom Controls: 3D Theme Toggle & Install */}
          <div className="space-y-2.5 flex flex-col items-center xl:items-stretch">
            <button
              type="button"
              onClick={toggleLightDark}
              aria-label={isDarkActive ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="tactile-key w-full min-h-[44px] rounded-full px-2 xl:px-4 flex items-center justify-center xl:justify-start gap-3 text-sm font-semibold"
            >
              {isDarkActive ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden xl:inline whitespace-nowrap">
                {isDarkActive ? 'Light Mode' : 'Dark Mode'}
              </span>
            </button>

            <div className="w-full flex justify-center xl:block">
              <PWAInstallButton compact onOpenInstallTab={() => setActiveTab('device')} />
            </div>
          </div>
        </aside>
      )}

      {/* =====================================================================
          COMPACT PHONE / GALAXY FOLD COVER SCREEN TOP HEADER
         ===================================================================== */}
      {isCompact && (
        <header
          className="px-4 pt-safe py-3.5 flex items-center justify-between gap-4 border-b"
          style={{
            backgroundColor: 'var(--md-surface)',
            borderColor: 'var(--md-outline-variant)',
          }}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="tactile-knob-lit flex h-9 w-9 items-center justify-center rounded-full">
              <Moon className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
              Mireya
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLightDark}
              aria-label={isDarkActive ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="tactile-knob flex h-10 w-10 items-center justify-center rounded-full"
            >
              {isDarkActive ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <PWAInstallButton compact onOpenInstallTab={() => setActiveTab('device')} />
          </div>
        </header>
      )}

      {/* =====================================================================
          MAIN ADAPTIVE WORKSPACE (Single Pane on Compact, Master-Detail Dual Pane on Unfolded/Desktop)
         ===================================================================== */}
      <div className="flex-1 min-w-0 flex flex-col sm:flex-row fold-dual-pane">
        {/* Left Primary Scrollable Pane */}
        <main
          className={`flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-7 overflow-y-auto ${
            isCompact ? (activeCount > 0 ? 'pb-36' : 'pb-24') : 'pb-10'
          }`}
        >
          <div className="max-w-4xl mx-auto">{renderPrimaryPane()}</div>
        </main>

        {/* Right Persistent Mixer & Sleep Timer Detail Pane (Galaxy Fold Unfolded / Tablet / Desktop) */}
        {!isCompact && (
          <aside
            className="sticky top-0 h-dvh shrink-0 w-[336px] lg:w-[384px] xl:w-[412px] border-l px-5 lg:px-6 py-6 overflow-y-auto"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderColor: 'var(--md-outline-variant)',
            }}
          >
            <ActiveMixerPanel
              activeSounds={activeSounds}
              isPlaying={isPlaying}
              masterVolume={masterVolume}
              timerRemainingSec={timerRemainingSec}
              timerTotalSec={timerTotalSec}
              fadeSeconds={FADE_OUT_SECONDS}
              onTogglePlay={handleTogglePlay}
              onMasterVolumeChange={setMasterVolume}
              onSoundVolumeChange={handleSoundVolumeChange}
              onRemoveSound={handleToggleSound}
              onClearAll={handleClearAll}
              onSetTimer={handleSetTimer}
              onExtendTimer={handleExtendTimer}
              onSaveMix={handleSaveMix}
              onEnterNightstand={() => setNightstandMode(true)}
            />
          </aside>
        )}
      </div>

      {/* =====================================================================
          COMPACT PHONE 3D FLOATING MINI-PLAYER + FIXED BOTTOM NAVIGATION BAR
         ===================================================================== */}
      {isCompact && (
        <div className="fixed bottom-0 left-0 right-0 z-40">
          {activeCount > 0 && (
            <div className="tactile-box-active mx-3 mb-2.5 rounded-full px-4 py-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="flex-1 min-w-0 flex items-center gap-2.5 text-left min-h-[44px]"
              >
                <ChevronUp className="w-4 h-4 shrink-0 opacity-75" />
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold truncate">{activeSummary}</div>
                  <div
                    className="text-[11px] flex items-center gap-1.5 font-mono-tabular"
                    style={{ color: 'var(--md-on-surface-muted)' }}
                  >
                    <span>{isPlaying ? 'Playing' : 'Paused'}</span>
                    {timerRemainingSec !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <Clock className="w-3 h-3 inline" />
                        <span>{formatMiniTimer(timerRemainingSec)}</span>
                      </>
                    )}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="tactile-btn-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
            </div>
          )}

          {/* Compact Bottom Navigation Bar */}
          <nav
            aria-label="Mobile navigation"
            className="grid grid-cols-4 items-center h-16 pb-safe border-t backdrop-blur-md"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderColor: 'var(--md-outline-variant)',
            }}
          >
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className="flex flex-col items-center justify-center min-h-[48px] gap-1"
                  style={{
                    color: active ? 'var(--md-on-surface)' : 'var(--md-on-surface-muted)',
                  }}
                >
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition-all ${
                      active ? 'tactile-knob-lit' : ''
                    }`}
                  >
                    <Icon className="w-[17px] h-[17px]" />
                  </span>
                  <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                    {label === 'Theme & APK' ? 'Setup' : label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* =====================================================================
          COMPACT PHONE MATERIAL 3 BOTTOM SHEET MIXER & TIMER DRAWER
         ===================================================================== */}
      {isCompact && sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-xs"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full max-h-[88dvh] rounded-t-[32px] px-5 pt-3 pb-safe overflow-y-auto shadow-2xl"
            style={{
              backgroundColor: 'var(--md-surface)',
              color: 'var(--md-on-surface)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-10 h-1.5 rounded-full mx-auto mb-3 opacity-35"
              style={{ backgroundColor: 'var(--md-on-surface-muted)' }}
              aria-hidden="true"
            />
            <div className="pb-6">
              <ActiveMixerPanel
                activeSounds={activeSounds}
                isPlaying={isPlaying}
                masterVolume={masterVolume}
                timerRemainingSec={timerRemainingSec}
                timerTotalSec={timerTotalSec}
                fadeSeconds={FADE_OUT_SECONDS}
                onTogglePlay={handleTogglePlay}
                onMasterVolumeChange={setMasterVolume}
                onSoundVolumeChange={handleSoundVolumeChange}
                onRemoveSound={handleToggleSound}
                onClearAll={handleClearAll}
                onSetTimer={handleSetTimer}
                onExtendTimer={handleExtendTimer}
                onSaveMix={handleSaveMix}
                onEnterNightstand={() => {
                  setSheetOpen(false);
                  setNightstandMode(true);
                }}
                onCloseSheet={() => setSheetOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FOLDABLE FLEX / TABLETOP NIGHTSTAND CLOCK OVERLAY
         ===================================================================== */}
      {nightstandMode && (
        <TabletopNightstand
          activeSounds={activeSounds}
          isPlaying={isPlaying}
          masterVolume={masterVolume}
          timerRemainingSec={timerRemainingSec}
          timerTotalSec={timerTotalSec}
          onTogglePlay={handleTogglePlay}
          onMasterVolumeChange={setMasterVolume}
          onExtendTimer={handleExtendTimer}
          onExit={() => setNightstandMode(false)}
        />
      )}
    </div>
  );
}
