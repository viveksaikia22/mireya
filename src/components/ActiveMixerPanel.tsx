import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Clock,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';
import { SOUNDS, SoundId, TIMER_PRESETS } from '../data/sounds';
import { SoundIcon } from './SoundIcon';

interface ActiveMixerPanelProps {
  activeSounds: Partial<Record<SoundId, number>>;
  isPlaying: boolean;
  masterVolume: number;
  timerRemainingSec: number | null;
  timerTotalSec: number | null;
  fadeSeconds: number;
  onTogglePlay: () => void;
  onMasterVolumeChange: (val: number) => void;
  onSoundVolumeChange: (id: SoundId, val: number) => void;
  onRemoveSound: (id: SoundId) => void;
  onClearAll: () => void;
  onSetTimer: (minutes: number | null) => void;
  onExtendTimer: (minutes: number) => void;
  onSaveMix: (name: string) => void;
  onEnterNightstand: () => void;
  onCloseSheet?: () => void;
}

function formatTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export const ActiveMixerPanel: React.FC<ActiveMixerPanelProps> = ({
  activeSounds,
  isPlaying,
  masterVolume,
  timerRemainingSec,
  timerTotalSec,
  fadeSeconds,
  onTogglePlay,
  onMasterVolumeChange,
  onSoundVolumeChange,
  onRemoveSound,
  onClearAll,
  onSetTimer,
  onExtendTimer,
  onSaveMix,
  onEnterNightstand,
  onCloseSheet,
}) => {
  const [bars, setBars] = useState<number[]>(() => new Array(20).fill(0.08));
  const [savingOpen, setSavingOpen] = useState(false);
  const [mixName, setMixName] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(25);
  const rafRef = useRef<number | null>(null);

  const activeEntries = (Object.entries(activeSounds) as [SoundId, number][]).filter(
    ([, v]) => typeof v === 'number'
  );
  const hasSounds = activeEntries.length > 0;

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (!active) return;
      if (isPlaying && hasSounds) {
        setBars(soundEngine.getFrequencyBars(20));
      } else {
        setBars((prev) => prev.map((v) => Math.max(0.08, v * 0.86)));
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, hasSounds]);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mixName.trim();
    if (!trimmed || !hasSounds) return;
    onSaveMix(trimmed);
    setMixName('');
    setSavingOpen(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2200);
  };

  const timerProgress =
    timerRemainingSec !== null && timerTotalSec && timerTotalSec > 0
      ? timerRemainingSec / timerTotalSec
      : 0;

  const isFadingOut =
    timerRemainingSec !== null && timerRemainingSec <= fadeSeconds && timerRemainingSec > 0;

  const masterSliderPct = `${Math.round(((masterVolume - 0.05) / 0.95) * 100)}%`;

  return (
    <div className="flex flex-col h-full">
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-4 pb-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold tracking-tight truncate">
            Active Mix
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
            {hasSounds
              ? `${activeEntries.length} ${activeEntries.length === 1 ? 'layer' : 'layers'} · ${
                  isPlaying ? 'Playing offline' : 'Paused'
                }`
              : 'Tap any sound to begin mixing'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onEnterNightstand}
            title="Nightstand & Foldable Flex Mode"
            className="tactile-key inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap"
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Nightstand</span>
          </button>

          {onCloseSheet && (
            <button
              type="button"
              onClick={onCloseSheet}
              aria-label="Close mixer"
              className="tactile-knob flex h-10 w-10 items-center justify-center rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sculpted 3D Main Transport & Acoustic Visualizer Deck */}
      <div className="tactile-box rounded-[28px] p-5">
        {/* Recessed 3D Acoustic Wave Well */}
        <div
          className="tactile-well rounded-2xl h-14 flex items-center justify-between gap-1 px-3 py-2.5 mb-5"
          aria-hidden="true"
        >
          {bars.map((v, idx) => (
            <div
              key={idx}
              className="flex-1 rounded-full transition-transform duration-100 origin-center"
              style={{
                height: '100%',
                transform: `scaleY(${Math.max(0.12, v)})`,
                backgroundColor:
                  isPlaying && hasSounds ? 'var(--t3d-glow-mid)' : 'var(--md-outline)',
                boxShadow:
                  isPlaying && hasSounds ? '0 0 8px var(--t3d-glow-outer)' : 'none',
                opacity: isPlaying && hasSounds ? 0.72 + v * 0.28 : 0.35,
              }}
            />
          ))}
        </div>

        {/* Sculpted 3D Play / Pause + Quick Clear Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={!hasSounds}
            onClick={onTogglePlay}
            className="tactile-btn-primary flex-1 min-h-[52px] rounded-full px-6 flex items-center justify-center gap-2.5 font-display text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            <span>{isPlaying ? 'Pause' : 'Play Mix'}</span>
          </button>

          {hasSounds && (
            <button
              type="button"
              onClick={onClearAll}
              aria-label="Clear all active sounds"
              title="Clear all active sounds"
              className="tactile-key flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full"
              style={{ color: 'var(--md-on-surface-muted)' }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 3D Master Volume Groove Slider */}
        <div className="mt-5 flex items-center gap-3">
          <div
            className="tactile-knob flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ color: 'var(--md-on-surface-muted)' }}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <label className="sr-only" htmlFor="master-volume">
            Master volume
          </label>
          <input
            id="master-volume"
            type="range"
            min={0.05}
            max={1}
            step={0.01}
            value={masterVolume}
            onChange={(e) => onMasterVolumeChange(parseFloat(e.target.value))}
            className="m3-slider flex-1"
            style={{ '--slider-pct': masterSliderPct } as React.CSSProperties}
          />
          <span
            className="font-mono-tabular text-xs font-semibold w-9 text-right shrink-0"
            style={{ color: 'var(--md-on-surface-muted)' }}
          >
            {Math.round(masterVolume * 100)}%
          </span>
        </div>
      </div>

      {/* Sleep Timer Section */}
      <div className="mt-7">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" style={{ color: 'var(--md-primary)' }} />
            <h3 className="font-display text-sm font-bold">Sleep Timer</h3>
          </div>
          <span
            className="font-mono-tabular text-xs"
            style={{ color: 'var(--md-on-surface-muted)' }}
          >
            {timerRemainingSec !== null
              ? isFadingOut
                ? `Fading out · ${formatTime(timerRemainingSec)}`
                : `Stops in ${formatTime(timerRemainingSec)}`
              : 'Continuous playback'}
          </span>
        </div>

        {timerRemainingSec !== null && (
          <div className="tactile-box-active mb-4 rounded-[24px] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono-tabular text-2xl font-semibold tracking-tight">
                  {formatTime(timerRemainingSec)}
                </div>
                <div
                  className="text-[11px] mt-0.5"
                  style={{ color: 'var(--md-on-surface-muted)' }}
                >
                  Gentle {fadeSeconds}s volume fade-out before stopping
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onExtendTimer(5)}
                  className="tactile-key inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>5m</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetTimer(null)}
                  className="tactile-key min-h-[40px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap"
                  style={{ color: 'var(--md-on-surface-muted)' }}
                >
                  Cancel
                </button>
              </div>
            </div>
            <div className="tactile-well mt-3.5 h-2.5 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(4, timerProgress * 100)}%`,
                  backgroundColor: 'var(--t3d-glow-mid)',
                  boxShadow: '0 0 8px var(--t3d-glow-outer)',
                }}
              />
            </div>
          </div>
        )}

        {/* 3D Hardware Timer Keycaps */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onSetTimer(null)}
            className={`min-h-[42px] rounded-full text-xs font-semibold whitespace-nowrap ${
              timerRemainingSec === null ? 'tactile-key-active' : 'tactile-key'
            }`}
          >
            Off
          </button>
          {TIMER_PRESETS.map((min) => {
            const isSelected = timerTotalSec === min * 60 && timerRemainingSec !== null;
            return (
              <button
                key={min}
                type="button"
                onClick={() => onSetTimer(min)}
                className={`min-h-[42px] rounded-full font-mono-tabular text-xs font-semibold whitespace-nowrap ${
                  isSelected ? 'tactile-key-active' : 'tactile-key'
                }`}
              >
                {min >= 60 ? `${min / 60}h` : `${min}m`}
              </button>
            );
          })}
        </div>

        {/* Custom Minutes 3D Stepper */}
        <div className="mt-3 flex items-center gap-2.5">
          <div className="tactile-well flex-1 flex items-center justify-between rounded-full px-3.5 py-1.5 min-h-[46px]">
            <span
              className="text-xs font-medium pl-1"
              style={{ color: 'var(--md-on-surface-muted)' }}
            >
              Custom
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease custom minutes"
                onClick={() => setCustomMinutes((m) => Math.max(1, m - 5))}
                className="tactile-knob h-8 w-8 rounded-full text-sm font-bold flex items-center justify-center active:translate-y-[1px]"
              >
                −
              </button>
              <span className="font-mono-tabular text-xs font-semibold w-12 text-center">
                {customMinutes} min
              </span>
              <button
                type="button"
                aria-label="Increase custom minutes"
                onClick={() => setCustomMinutes((m) => Math.min(480, m + 5))}
                className="tactile-knob h-8 w-8 rounded-full text-sm font-bold flex items-center justify-center active:translate-y-[1px]"
              >
                +
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSetTimer(customMinutes)}
            className="tactile-key min-h-[46px] px-5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Start
          </button>
        </div>
      </div>

      {/* Active Sound Layers */}
      <div className="mt-7 flex-1 min-h-0 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="font-display text-sm font-bold">Sound Layers</h3>
          {hasSounds && !savingOpen && (
            <button
              type="button"
              onClick={() => setSavingOpen(true)}
              className="tactile-key inline-flex items-center gap-1.5 text-xs font-semibold min-h-[36px] px-3.5 rounded-full whitespace-nowrap"
              style={{ color: 'var(--md-primary)' }}
            >
              {justSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Save Mix</span>
                </>
              )}
            </button>
          )}
        </div>

        {savingOpen && (
          <form onSubmit={handleSaveSubmit} className="mb-3 flex items-center gap-2">
            <input
              type="text"
              value={mixName}
              onChange={(e) => setMixName(e.target.value)}
              placeholder="Name this mix (e.g. Rainy Sunday)"
              maxLength={36}
              autoFocus
              className="tactile-well flex-1 min-h-[44px] rounded-full px-4 text-sm outline-none"
              style={{ color: 'var(--md-on-surface)' }}
            />
            <button
              type="submit"
              className="tactile-btn-primary min-h-[44px] px-4 rounded-full text-xs font-bold whitespace-nowrap"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setSavingOpen(false)}
              aria-label="Cancel save mix"
              className="tactile-knob flex h-10 w-10 items-center justify-center rounded-full shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        )}

        {!hasSounds ? (
          <div
            className="tactile-well rounded-[24px] p-6 text-center text-sm"
            style={{ color: 'var(--md-on-surface-muted)' }}
          >
            Select one or more 3D sound switches to craft a custom sleep or meditation mix.
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto px-0.5 py-1 pb-3">
            {activeEntries.map(([id, vol]) => {
              const def = SOUNDS.find((s) => s.id === id);
              if (!def) return null;
              const pct = `${Math.round(((vol - 0.05) / 0.95) * 100)}%`;
              return (
                <div key={id} className="tactile-box rounded-[22px] px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="tactile-knob-lit flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                        <SoundIcon name={def.icon} className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-display text-sm font-bold truncate">{def.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="font-mono-tabular text-xs font-semibold w-9 text-right"
                        style={{ color: 'var(--md-on-surface-muted)' }}
                      >
                        {Math.round(vol * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveSound(id)}
                        aria-label={`Remove ${def.name}`}
                        className="tactile-knob flex h-8 w-8 items-center justify-center rounded-full"
                        style={{ color: 'var(--md-on-surface-muted)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2">
                    <input
                      type="range"
                      aria-label={`${def.name} volume`}
                      min={0.05}
                      max={1}
                      step={0.01}
                      value={vol}
                      onChange={(e) => onSoundVolumeChange(id, parseFloat(e.target.value))}
                      className="m3-slider"
                      style={{ '--slider-pct': pct } as React.CSSProperties}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
