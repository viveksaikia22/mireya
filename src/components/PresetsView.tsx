import React, { useState } from 'react';
import { Play, Trash2 } from 'lucide-react';
import { CURATED_PRESETS, PresetMix, SOUNDS, SoundId } from '../data/sounds';

interface PresetsViewProps {
  customMixes: PresetMix[];
  activePresetId: string | null;
  onSelectPreset: (preset: PresetMix) => void;
  onDeleteCustomMix: (id: string) => void;
}

const FeaturedSceneCard: React.FC<{
  preset: PresetMix;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ preset, isSelected, onSelect }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const soundCount = Object.keys(preset.sounds).length;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative overflow-hidden rounded-[28px] text-left aspect-[16/10] w-full flex flex-col justify-end p-5 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        isSelected ? 'tactile-box-active' : 'tactile-box tactile-box-interactive'
      }`}
      style={{
        outlineColor: 'var(--md-primary)',
        backgroundColor: '#141926',
      }}
    >
      {preset.image && !imgFailed ? (
        <img
          src={preset.image}
          alt={preset.imageAlt || preset.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(105,134,218,0.32), transparent 60%), linear-gradient(160deg, #161D2F 0%, #0E121B 100%)',
          }}
        />
      )}

      {/* Measured contrast scrim for 4.5:1+ WCAG legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/10"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs text-white/75 flex items-center gap-1.5">
            <span>{preset.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{soundCount} layers</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{preset.suggestedMinutes} min</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-white leading-snug">
            {preset.name}
          </h3>
          <p className="mt-1 text-xs text-white/80 line-clamp-2 leading-relaxed">
            {preset.subtitle}
          </p>
        </div>

        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-105 ${
            isSelected ? 'tactile-knob-lit' : 'tactile-knob'
          }`}
          style={!isSelected ? { color: 'var(--md-on-surface)' } : undefined}
        >
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </span>
      </div>
    </button>
  );
};

export const PresetsView: React.FC<PresetsViewProps> = ({
  customMixes,
  activePresetId,
  onSelectPreset,
  onDeleteCustomMix,
}) => {
  const featured = CURATED_PRESETS.filter((p) => Boolean(p.image));
  const secondary = CURATED_PRESETS.filter((p) => !p.image);

  const describeLayers = (sounds: Partial<Record<SoundId, number>>) =>
    (Object.keys(sounds) as SoundId[])
      .map((id) => SOUNDS.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .join(' · ');

  return (
    <div className="space-y-8">
      {/* User Saved Custom Mixes */}
      {customMixes.length > 0 && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg font-bold tracking-tight">Your Saved Mixes</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
              Stored locally on your device for instant offline playback
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {customMixes.map((mix) => {
              const isSelected = activePresetId === mix.id;
              return (
                <div
                  key={mix.id}
                  className={`flex items-center justify-between gap-3 rounded-[26px] p-4 ${
                    isSelected ? 'tactile-box-active' : 'tactile-box'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPreset(mix)}
                    className="flex-1 text-left min-w-0 min-h-[44px]"
                  >
                    <div className="font-display text-[15px] font-bold truncate">{mix.name}</div>
                    <div
                      className="text-xs mt-0.5 truncate"
                      style={{ color: 'var(--md-on-surface-muted)' }}
                    >
                      {describeLayers(mix.sounds)}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectPreset(mix)}
                      aria-label={`Play ${mix.name}`}
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        isSelected ? 'tactile-knob-lit' : 'tactile-knob'
                      }`}
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomMix(mix.id)}
                      aria-label={`Delete ${mix.name}`}
                      className="tactile-knob flex h-10 w-10 items-center justify-center rounded-full"
                      style={{ color: 'var(--md-on-surface-muted)' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Atmospheric Soundscapes */}
      <section>
        <div className="mb-3.5">
          <h2 className="font-display text-lg font-bold tracking-tight">Featured Soundscapes</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
            Hand-tuned multi-layer mixes with recommended sleep timers
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {featured.map((preset) => (
            <FeaturedSceneCard
              key={preset.id}
              preset={preset}
              isSelected={activePresetId === preset.id}
              onSelect={() => onSelectPreset(preset)}
            />
          ))}
        </div>
      </section>

      {/* Essential Sleep & Focus Mixes */}
      <section>
        <div className="mb-3.5">
          <h2 className="font-display text-lg font-bold tracking-tight">
            Quick Sleep & Focus Blends
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
            Distraction-free acoustic blends inspired by clinical sleep hygiene
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2">
          {secondary.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`flex items-center justify-between gap-4 rounded-[26px] p-4 text-left min-h-[76px] ${
                  isSelected ? 'tactile-box-active' : 'tactile-box tactile-box-interactive'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className="text-xs flex items-center gap-1.5"
                    style={{ color: 'var(--md-on-surface-muted)' }}
                  >
                    <span>{preset.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{preset.suggestedMinutes} min</span>
                  </div>
                  <div className="font-display text-[15px] font-bold mt-0.5 truncate">
                    {preset.name}
                  </div>
                  <div
                    className="text-xs mt-0.5 line-clamp-1"
                    style={{ color: 'var(--md-on-surface-muted)' }}
                  >
                    {describeLayers(preset.sounds)}
                  </div>
                </div>

                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    isSelected ? 'tactile-knob-lit' : 'tactile-knob'
                  }`}
                  style={!isSelected ? { color: 'var(--md-on-surface)' } : undefined}
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
