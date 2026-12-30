import React, { useEffect, useState } from 'react';
import { Moon, Pause, Play, Plus, SunDim, Volume2, X } from 'lucide-react';
import { SOUNDS, SoundId } from '../data/sounds';

interface TabletopNightstandProps {
  activeSounds: Partial<Record<SoundId, number>>;
  isPlaying: boolean;
  masterVolume: number;
  timerRemainingSec: number | null;
  timerTotalSec: number | null;
  onTogglePlay: () => void;
  onMasterVolumeChange: (val: number) => void;
  onExtendTimer: (minutes: number) => void;
  onExit: () => void;
}

function formatClock(date: Date): { time: string; period: string } {
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return { time: `${hours}:${minutes}`, period };
}

function formatCountdown(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export const TabletopNightstand: React.FC<TabletopNightstandProps> = ({
  activeSounds,
  isPlaying,
  masterVolume,
  timerRemainingSec,
  timerTotalSec,
  onTogglePlay,
  onMasterVolumeChange,
  onExtendTimer,
  onExit,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [dimmed, setDimmed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const clock = formatClock(now);
  const activeIds = Object.keys(activeSounds) as SoundId[];
  const activeNames = activeIds
    .map((id) => SOUNDS.find((s) => s.id === id)?.name)
    .filter(Boolean)
    .slice(0, 3)
    .join(' · ');

  const progress =
    timerRemainingSec !== null && timerTotalSec && timerTotalSec > 0
      ? timerRemainingSec / timerTotalSec
      : 0;

  const sliderPct = `${Math.round(((masterVolume - 0.05) / 0.95) * 100)}%`;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col fold-tabletop-split transition-opacity duration-300 dark"
      style={{
        backgroundColor: '#0A0D14',
        color: '#EAEFF9',
      }}
    >
      {/* Top Half: Upward-Facing Nightstand Display (Foldable Flex Mode Top Screen) */}
      <div
        className="flex-1 flex flex-col items-center justify-center px-6 py-8 text-center transition-opacity duration-300"
        style={{ opacity: dimmed ? 0.28 : 1 }}
      >
        <div className="flex items-baseline justify-center gap-2">
          <span className="font-mono-tabular text-6xl sm:text-7xl md:text-8xl font-medium tracking-tight">
            {clock.time}
          </span>
          <span className="font-display text-xl sm:text-2xl opacity-60">{clock.period}</span>
        </div>

        <p className="mt-3 text-sm sm:text-base opacity-70 max-w-md truncate">
          {activeIds.length > 0
            ? `${activeNames}${activeIds.length > 3 ? ` +${activeIds.length - 3}` : ''}`
            : 'No sounds selected'}
        </p>

        {timerRemainingSec !== null && (
          <div className="mt-6 w-full max-w-xs">
            <div className="flex items-center justify-between text-xs opacity-75 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" />
                Sleep timer
              </span>
              <span className="font-mono-tabular text-sm font-medium">
                {formatCountdown(timerRemainingSec)}
              </span>
            </div>
            <div className="tactile-well h-2.5 w-full rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(4, progress * 100)}%`,
                  backgroundColor: 'var(--t3d-glow-mid)',
                  boxShadow: '0 0 10px var(--t3d-glow-outer)',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Subtle Fold Crease Divider */}
      <div className="h-px w-full bg-white/10 shrink-0" aria-hidden="true" />

      {/* Bottom Half: Flat Nightstand 3D Touch Deck */}
      <div
        className="flex-1 flex flex-col justify-center px-6 py-6 max-w-xl w-full mx-auto transition-opacity duration-300"
        style={{ opacity: dimmed ? 0.35 : 1 }}
      >
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className="tactile-btn-primary col-span-2 min-h-[64px] rounded-full flex items-center justify-center gap-3 font-display text-base font-bold"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            <span>{isPlaying ? 'Pause Soundscape' : 'Resume Soundscape'}</span>
          </button>

          <button
            type="button"
            onClick={() => onExtendTimer(15)}
            className="tactile-key min-h-[56px] rounded-full flex items-center justify-center gap-2 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>{timerRemainingSec !== null ? 'Add 15 min' : 'Set 15 min Timer'}</span>
          </button>

          <button
            type="button"
            onClick={() => setDimmed((d) => !d)}
            className="tactile-key min-h-[56px] rounded-full flex items-center justify-center gap-2 text-sm font-semibold"
          >
            <SunDim className="w-4 h-4" />
            <span>{dimmed ? 'Restore Brightness' : 'Dim Display'}</span>
          </button>
        </div>

        <div className="tactile-box mt-5 flex items-center gap-4 rounded-full px-5 py-3">
          <Volume2 className="w-5 h-5 opacity-75 shrink-0" />
          <input
            type="range"
            aria-label="Master volume"
            min={0.05}
            max={1}
            step={0.01}
            value={masterVolume}
            onChange={(e) => onMasterVolumeChange(parseFloat(e.target.value))}
            className="m3-slider flex-1"
            style={{ '--slider-pct': sliderPct } as React.CSSProperties}
          />
          <span className="font-mono-tabular text-xs w-10 text-right opacity-75">
            {Math.round(masterVolume * 100)}%
          </span>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="mt-5 mx-auto inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-sm opacity-75 hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
          <span>Exit Nightstand Mode</span>
        </button>
      </div>
    </div>
  );
};
