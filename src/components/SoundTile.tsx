import React from 'react';
import { SoundDefinition } from '../data/sounds';
import { SoundIcon } from './SoundIcon';

interface SoundTileProps {
  sound: SoundDefinition;
  isActive: boolean;
  volume: number;
  onToggle: () => void;
  onVolumeChange: (value: number) => void;
}

export const SoundTile: React.FC<SoundTileProps> = ({
  sound,
  isActive,
  volume,
  onToggle,
  onVolumeChange,
}) => {
  const percent = Math.round(volume * 100);
  const sliderPct = `${Math.round(((volume - 0.05) / 0.95) * 100)}%`;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-[26px] p-4 select-none ${
        isActive ? 'tactile-box-active' : 'tactile-box tactile-box-interactive'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isActive}
        className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl min-h-[56px]"
        style={{ outlineColor: 'var(--md-primary)' }}
      >
        {/* Reference-inspired horizontal 3D ceramic switch layout: Title/Sub left, Raised Glowing 3D Knob right */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 pr-1">
            <h3 className="font-display text-[15px] font-bold leading-snug tracking-tight">
              {sound.name}
            </h3>
            <p
              className="mt-1 text-xs leading-relaxed line-clamp-2"
              style={{ color: 'var(--md-on-surface-muted)' }}
            >
              {sound.subtitle}
            </p>
            {sound.headphonesRecommended && (
              <p
                className="mt-1 text-[11px] font-semibold"
                style={{ color: 'var(--md-primary)' }}
              >
                Headphones recommended
              </p>
            )}
          </div>

          {/* Sculpted 3D Raised Physical Knob (illuminates with warm radial glow when active) */}
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              isActive ? 'tactile-knob-lit' : 'tactile-knob'
            }`}
            style={!isActive ? { color: 'var(--md-on-surface)' } : undefined}
          >
            <SoundIcon name={sound.icon} className="w-[18px] h-[18px]" />
          </div>
        </div>
      </button>

      {isActive ? (
        <div
          className="mt-3.5 pt-2.5 border-t flex items-center gap-2.5"
          style={{ borderColor: 'var(--md-outline-variant)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <label className="sr-only" htmlFor={`vol-${sound.id}`}>
            {sound.name} volume
          </label>
          <input
            id={`vol-${sound.id}`}
            type="range"
            min={0.05}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="m3-slider flex-1"
            style={{ '--slider-pct': sliderPct } as React.CSSProperties}
          />
          <span
            className="font-mono-tabular text-[11px] font-medium w-8 text-right shrink-0"
            style={{ color: 'var(--md-on-surface-muted)' }}
          >
            {percent}%
          </span>
        </div>
      ) : (
        <div
          className="mt-3.5 pt-2 flex items-center justify-between gap-2 text-[11px]"
          style={{ color: 'var(--md-on-surface-muted)' }}
        >
          <span className="truncate">{sound.character}</span>
          <span className="font-mono-tabular opacity-65 shrink-0">Off</span>
        </div>
      )}
    </div>
  );
};
